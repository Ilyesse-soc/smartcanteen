# SmartCanteen (monorepo)

Ce dépôt regroupe **un seul projet unifié** avec:

- **Backend IA** (FastAPI) : prédictions de fréquentation / production
- **Frontend Dashboard** (Next.js) : interface

## Structure

```
smartcantine-app/
  backend/     # FastAPI IA (ex-smartcanteen-ai-backend)
  frontend/    # Next.js dashboard (ex-SmartCanteen-Dashboard-front)
```

## Démarrage (sans Docker)

### 1) Backend (terminal 1)

```powershell
cd .\backend
python -m pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Vérifier:

- http://localhost:8000/health
- POST http://localhost:8000/api/v1/predictions

> Note: la base de données est **SQLite par défaut** en local.

### 2) Frontend (terminal 2)

```powershell
cd .\frontend
npm install
npm run dev
```

Ouvrir:

- http://localhost:3000

## Connexion Front ↔ Back

- Le frontend appelle **en navigateur**: `/api/ai/predictions`
- Next.js proxy ensuite vers le backend IA via `AI_API_URL` (server-side)
  - Par défaut: `http://localhost:8000/api/v1`

Le proxy est dans: `frontend/src/app/api/ai/predictions/route.ts`.

## Démarrage (Docker)

Depuis la racine `smartcantine-app/`:

```powershell
docker compose up --build
```

Si un port est déjà occupé (ex: `8000`), tu peux le changer sans modifier le YAML:

```powershell
$env:DASHBOARD_API_PORT=8002
$env:AI_API_PORT=8001
$env:FRONTEND_PORT=3000  # ou 3001 si 3000 est déjà pris
docker compose up --build
```

Services exposés:

- Frontend: http://localhost:${FRONTEND_PORT:-3000}
- Backend dashboard (auth/users): http://localhost:${DASHBOARD_API_PORT:-8000}
- Backend IA (predictions): http://localhost:${AI_API_PORT:-8001}

Si tu veux lancer uniquement le backend IA en Docker:

```powershell
cd .\backend
docker compose up --build
```

## Script de dev (optionnel)

Depuis la racine:

```powershell
.\dev.ps1
```

Cela ouvre 2 terminaux (backend + frontend).

## Problème de caractères (Windows)

Si vous voyez des textes du type `EstimÃ©` au lieu de `Estimé`, c'est presque toujours un problème
d'encodage de console PowerShell. Le script `dev.ps1` force UTF‑8 (`chcp 65001` + `PYTHONUTF8=1`).
