"""app/routers/csv_imports.py — Import CSV (historique)"""

from __future__ import annotations

import csv
import io
import re
import unicodedata
from datetime import datetime, timedelta
from typing import Annotated, Any

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies.auth import require_role
from app.models.csv_import import CsvImport
from app.models.user import User
from app.schemas.csv_import import (
    CsvImportListItem,
    CsvImportListResponse,
    CsvImportResponse,
    CsvImportSource,
)

router = APIRouter(prefix="/data", tags=["Data"])


def _normalize_header(value: str) -> str:
    v = value.strip().lower()
    v = unicodedata.normalize("NFD", v)
    v = "".join(ch for ch in v if unicodedata.category(ch) != "Mn")
    v = re.sub(r"\s+", "_", v)
    v = re.sub(r"[^a-z0-9_]", "_", v)
    v = re.sub(r"_+", "_", v)
    v = v.strip("_")
    return v


def _to_float(value: Any) -> float | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if not isinstance(value, str):
        return None
    s = value.strip().replace(",", ".")
    if not s:
        return None
    try:
        return float(s)
    except ValueError:
        return None


def _parse_date_iso(value: str) -> datetime | None:
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value or ""):
        return None
    try:
        return datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        return None


def _pick_default_row(rows: list[dict[str, str]]) -> tuple[dict[str, str], str | None, int | None]:
    if not rows:
        raise ValueError("Aucune ligne de données détectée dans le CSV.")

    tomorrow = (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d")

    def meta(r: dict[str, str]) -> tuple[str | None, datetime | None, int | None]:
        date_s = r.get("date")
        date_dt = _parse_date_iso(date_s) if date_s else None
        cantine = _to_float(r.get("cantine_id") or r.get("cantineid"))
        cantine_id = int(cantine) if cantine is not None else None
        return date_s, date_dt, cantine_id

    metas: list[tuple[dict[str, str], str | None, datetime | None, int | None]] = []
    for r in rows:
        d_s, d_dt, c_id = meta(r)
        metas.append((r, d_s, d_dt, c_id))

    # 1) Demain + cantine_id=1
    for r, d_s, _d_dt, c_id in metas:
        if d_s == tomorrow and c_id == 1:
            return r, d_s, c_id

    # 2) Demain + première cantine
    for r, d_s, _d_dt, c_id in metas:
        if d_s == tomorrow:
            return r, d_s, c_id

    # 3) Date max + cantine_id=1
    dated = [m for m in metas if m[2] is not None]
    cantine1 = [m for m in dated if m[3] == 1]
    cantine1.sort(key=lambda x: x[2], reverse=True)
    if cantine1:
        r, d_s, _d_dt, c_id = cantine1[0]
        return r, d_s, c_id

    # 4) Date max globale
    dated.sort(key=lambda x: x[2], reverse=True)
    if dated:
        r, d_s, _d_dt, c_id = dated[0]
        return r, d_s, c_id

    # 5) fallback: première ligne
    _r0 = rows[0]
    c = _to_float(_r0.get("cantine_id") or _r0.get("cantineid"))
    c_id = int(c) if c is not None else None
    return _r0, _r0.get("date"), c_id


def _build_ai_payload(row: dict[str, str]) -> dict[str, Any]:
    jour = row.get("jour_semaine")
    menu = row.get("menu_type")
    required_str = {"jour_semaine": jour, "menu_type": menu}
    for k, v in required_str.items():
        if not v:
            raise ValueError(f"Colonne '{k}' invalide ou manquante.")

    def req_num(key: str) -> float:
        n = _to_float(row.get(key))
        if n is None:
            raise ValueError(f"Colonne '{key}' invalide ou manquante.")
        return n

    payload: dict[str, Any] = {
        "jour_semaine": jour,
        "mois": int(round(req_num("mois"))),
        "nb_inscrits": int(round(req_num("nb_inscrits"))),
        "nb_absents_prevus": int(round(req_num("nb_absents_prevus"))),
        "menu_type": menu,
        "stock_disponible_kg": req_num("stock_disponible_kg"),
        "quantite_produite_kg": req_num("quantite_produite_kg"),
        "portion_moyenne_kg": req_num("portion_moyenne_kg"),
    }
    return payload


@router.post("/csv-imports", response_model=CsvImportResponse)
async def import_csv(
    file: Annotated[UploadFile, File(...)],
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_role("admin"))],
):
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "MISSING_FILE", "message": "Fichier manquant."},
        )

    raw = await file.read()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "INVALID_ENCODING", "message": "CSV doit être encodé en UTF-8."},
        )

    # Parse (détection séparateur: ',' / ';' / tab / '|')
    sample = "\n".join(text.splitlines()[:5])
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except Exception:
        dialect = csv.excel

    reader = csv.reader(io.StringIO(text), dialect)
    try:
        headers_raw = next(reader)
    except StopIteration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "EMPTY_CSV", "message": "CSV vide."},
        )

    headers = [_normalize_header(h) for h in headers_raw]
    if not any(headers):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "INVALID_HEADERS", "message": "En-têtes CSV invalides."},
        )

    rows: list[dict[str, str]] = []
    for values in reader:
        if not values or all((v or "").strip() == "" for v in values):
            continue
        row: dict[str, str] = {}
        for idx, key in enumerate(headers):
            if not key:
                continue
            row[key] = (values[idx] if idx < len(values) else "").strip()
        rows.append(row)

    try:
        picked_row, selected_date, cantine_id = _pick_default_row(rows)
        payload = _build_ai_payload(picked_row)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "INVALID_CSV", "message": str(e)},
        )

    entity = CsvImport(
        imported_by_ulid=current_user.ulid,
        file_name=file.filename,
        row_count=len(rows),
        selected_date=selected_date,
        cantine_id=cantine_id,
        ai_payload=payload,
        csv_text=text,
    )
    db.add(entity)
    await db.flush()

    return CsvImportResponse(
        id=entity.id,
        importedAt=entity.imported_at.isoformat(),
        sourceFileName=entity.file_name,
        rowCount=entity.row_count,
        source=CsvImportSource(date=entity.selected_date, cantineId=entity.cantine_id),
        payload=entity.ai_payload,
    )


@router.get("/csv-imports/latest", response_model=CsvImportResponse)
async def latest_import(
    db: Annotated[AsyncSession, Depends(get_db)],
    _current_user: Annotated[User, Depends(require_role("admin", "predictor"))],
):
    q = select(CsvImport).order_by(desc(CsvImport.imported_at)).limit(1)
    entity = (await db.execute(q)).scalars().first()
    if entity is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NO_IMPORT", "message": "Aucun import CSV n'a été trouvé."},
        )

    return CsvImportResponse(
        id=entity.id,
        importedAt=entity.imported_at.isoformat(),
        sourceFileName=entity.file_name,
        rowCount=entity.row_count,
        source=CsvImportSource(date=entity.selected_date, cantineId=entity.cantine_id),
        payload=entity.ai_payload,
    )


@router.get("/csv-imports", response_model=CsvImportListResponse)
async def list_imports(
    db: Annotated[AsyncSession, Depends(get_db)],
    _current_user: Annotated[User, Depends(require_role("admin"))],
    limit: int = 10,
):
    safe_limit = max(1, min(int(limit), 50))
    q = select(CsvImport).order_by(desc(CsvImport.imported_at)).limit(safe_limit)
    entities = (await db.execute(q)).scalars().all()
    return CsvImportListResponse(
        items=[
            CsvImportListItem(
                id=e.id,
                importedAt=e.imported_at.isoformat(),
                sourceFileName=e.file_name,
                rowCount=e.row_count,
            )
            for e in entities
        ]
    )
