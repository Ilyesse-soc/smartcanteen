import type { AiPredictionRequest, AiJourSemaine, AiMenuType } from "@/types";

export type CantineCsvImport = {
  version: 1;
  importedAt: string;
  sourceFileName: string;
  source: {
    date: string | null;
    cantineId: number | null;
  };
  payload: AiPredictionRequest;
};

const STORAGE_KEY = "smartcantine:last_csv_import_v1";

function stripDiacritics(value: string): string {
  try {
    return value.normalize("NFD").replace(/\p{Diacritic}/gu, "");
  } catch {
    // Fallback environments without Unicode property escapes.
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
}

function normalizeHeader(header: string): string {
  return stripDiacritics(header)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Parse CSV en gérant les guillemets, virgules et fins de ligne \r\n/\n.
 * Retourne un tableau de lignes (tableau de cellules string) sans cast.
 */
export function parseCsv(text: string, maxRows: number = 50_000): string[][] {
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  // Normalise BOM éventuel
  let i = 0;
  if (text.charCodeAt(0) === 0xfeff) i = 1;

  for (; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        const next = text[i + 1];
        if (next === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === delimiter) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";

      // Skip trailing empty last line
      if (row.length > 1 || (row.length === 1 && row[0].trim() !== "")) {
        rows.push(row);
        if (rows.length >= maxRows) return rows;
      }

      row = [];
      continue;
    }

    cell += ch;
  }

  // last cell
  if (inQuotes) {
    // on tolère les guillemets non fermés, mais on ne casse pas
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function detectDelimiter(text: string): string {
  // Heuristique simple sur la première ligne non vide
  const firstLine = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .find((l) => l.trim().length > 0);

  if (!firstLine) return ",";

  const comma = (firstLine.match(/,/g) || []).length;
  const semicolon = (firstLine.match(/;/g) || []).length;
  const tab = (firstLine.match(/\t/g) || []).length;
  const pipe = (firstLine.match(/\|/g) || []).length;

  const best: Array<{ d: string; c: number }> = [
    { d: ";", c: semicolon },
    { d: ",", c: comma },
    { d: "\t", c: tab },
    { d: "|", c: pipe },
  ].sort((a, b) => b.c - a.c);

  return best[0].c > 0 ? best[0].d : ",";
}

function toNumber(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const v = value.trim().replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function isJourSemaine(value: unknown): value is AiJourSemaine {
  return (
    value === "Lundi" ||
    value === "Mardi" ||
    value === "Mercredi" ||
    value === "Jeudi" ||
    value === "Vendredi" ||
    value === "Samedi" ||
    value === "Dimanche"
  );
}

function isMenuType(value: unknown): value is AiMenuType {
  return (
    value === "standard" ||
    value === "poisson" ||
    value === "vegetarien" ||
    value === "pizza" ||
    value === "pates" ||
    value === "fete" ||
    value === "eco" ||
    value === "gourmet"
  );
}

type ParsedRow = Record<string, string>;

function firstNonEmpty(row: ParsedRow, keys: string[]): string | null {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === "string" && v.trim() !== "") return v;
  }
  return null;
}

export function mealsFromRow(row: ParsedRow): number | null {
  const raw = firstNonEmpty(row, [
    "nb_repas_consommes",
    "repas_consommes",
    "nb_repas",
    "repas",
    "nombre_repas",
    "nbrepas",
  ]);
  const n = toNumber(raw);
  return n == null ? null : Math.max(0, Math.round(n));
}

export function wasteKgFromRow(row: ParsedRow): number | null {
  const kgRaw = firstNonEmpty(row, [
    "gaspillage_kg",
    "gasp_kg",
    "gaspillagekg",
    "gaspillage",
    "gaspillage_total_kg",
  ]);
  const kg = toNumber(kgRaw);
  if (kg != null) return kg;

  const gRaw = firstNonEmpty(row, [
    "gaspillage_g",
    "gasp_g",
    "gaspillage_grammes",
    "gaspillage_gramme",
  ]);
  const g = toNumber(gRaw);
  if (g == null) return null;
  return g / 1000;
}

export function parseCantineRows(csvText: string): { headers: string[]; rows: ParsedRow[] } {
  const matrix = parseCsv(csvText);
  if (matrix.length < 2) throw new Error("CSV vide ou invalide.");

  const rawHeaders = matrix[0].map((h) => h.trim());
  const headers = rawHeaders.map(normalizeHeader);

  const rows: ParsedRow[] = [];
  for (let idx = 1; idx < matrix.length; idx++) {
    const values = matrix[idx];
    if (values.every((v) => String(v ?? "").trim() === "")) continue;
    const row: ParsedRow = {};
    for (let col = 0; col < headers.length; col++) {
      const key = headers[col];
      if (!key) continue;
      row[key] = (values[col] ?? "").trim();
    }
    rows.push(row);
  }
  return { headers, rows };
}

function formatDateIso(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseDateIso(value: string): number | null {
  // return timestamp; assumes YYYY-MM-DD
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (!m) return null;
  const t = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(t) ? t : null;
}

export function pickDefaultPredictionRow(rows: ParsedRow[]): { row: ParsedRow; date: string | null; cantineId: number | null } {
  if (rows.length === 0) throw new Error("Aucune ligne de données détectée dans le CSV.");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const targetDate = formatDateIso(tomorrow);

  const withDate = rows
    .map((r) => {
      const date = r.date;
      const dateTs = date ? parseDateIso(date) : null;
      const cantineId = toNumber(r.cantine_id) ?? toNumber(r.cantineid);
      return { r, date: date ?? null, dateTs, cantineId: cantineId != null ? Math.trunc(cantineId) : null };
    })
    .filter((x) => x.dateTs != null);

  // 1) Demain + cantine_id=1 si possible
  const tomorrowCantine1 = withDate.find((x) => x.date === targetDate && x.cantineId === 1);
  if (tomorrowCantine1) return { row: tomorrowCantine1.r, date: tomorrowCantine1.date, cantineId: tomorrowCantine1.cantineId };

  // 2) Demain + première cantine
  const tomorrowAny = withDate.find((x) => x.date === targetDate);
  if (tomorrowAny) return { row: tomorrowAny.r, date: tomorrowAny.date, cantineId: tomorrowAny.cantineId };

  // 3) Date max + cantine_id=1
  const cantine1 = withDate.filter((x) => x.cantineId === 1).sort((a, b) => (b.dateTs! - a.dateTs!));
  if (cantine1[0]) return { row: cantine1[0].r, date: cantine1[0].date, cantineId: cantine1[0].cantineId };

  // 4) Date max globale
  if (withDate.length > 0) {
    const best = withDate.sort((a, b) => (b.dateTs! - a.dateTs!))[0];
    return { row: best.r, date: best.date, cantineId: best.cantineId };
  }

  // 5) fallback: première ligne
  const cantineId = toNumber(rows[0].cantine_id) ?? toNumber(rows[0].cantineid);
  return { row: rows[0], date: rows[0].date ?? null, cantineId: cantineId != null ? Math.trunc(cantineId) : null };
}

export function toAiPredictionRequestFromRow(row: ParsedRow): AiPredictionRequest {
  const jour = row.jour_semaine;
  const menu = row.menu_type;

  if (!isJourSemaine(jour)) throw new Error("Colonne 'jour_semaine' invalide ou manquante.");
  if (!isMenuType(menu)) throw new Error("Colonne 'menu_type' invalide ou manquante.");

  const mois = toNumber(row.mois);
  const nbInscrits = toNumber(row.nb_inscrits);
  const nbAbsentsPrevus = toNumber(row.nb_absents_prevus);
  const stock = toNumber(row.stock_disponible_kg);
  const produced = toNumber(row.quantite_produite_kg);
  const portion = toNumber(row.portion_moyenne_kg);

  if (mois == null) throw new Error("Colonne 'mois' invalide ou manquante.");
  if (nbInscrits == null) throw new Error("Colonne 'nb_inscrits' invalide ou manquante.");
  if (nbAbsentsPrevus == null) throw new Error("Colonne 'nb_absents_prevus' invalide ou manquante.");
  if (stock == null) throw new Error("Colonne 'stock_disponible_kg' invalide ou manquante.");
  if (produced == null) throw new Error("Colonne 'quantite_produite_kg' invalide ou manquante.");
  if (portion == null) throw new Error("Colonne 'portion_moyenne_kg' invalide ou manquante.");

  return {
    jour_semaine: jour,
    mois: Math.round(mois),
    nb_inscrits: Math.round(nbInscrits),
    nb_absents_prevus: Math.round(nbAbsentsPrevus),
    menu_type: menu,
    stock_disponible_kg: stock,
    quantite_produite_kg: produced,
    portion_moyenne_kg: portion,
  };
}

export function saveLastCsvImport(payload: CantineCsvImport): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function loadLastCsvImport(): CantineCsvImport | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CantineCsvImport;
    if (!parsed || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearLastCsvImport(): void {
  localStorage.removeItem(STORAGE_KEY);
}
