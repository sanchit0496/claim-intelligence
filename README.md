# Claims Intelligence Engine — Setup Guide

## Folder Structure

```
loreal-claims-engine/
├── README.md
├── TECHNICAL_PROPOSAL.md
│
├── backend/                        # NestJS API
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   ├── .env.example                # copy to .env and fill in
│   ├── prisma/
│   │   └── schema.prisma           # Claim + Assessment models
│   └── src/
│       ├── main.ts                 # entry point
│       ├── app.module.ts           # registers ClaimsModule
│       ├── claims/
│       │   ├── claims.controller.ts   # POST /api/claims/assess
│       │   ├── claims.logic.ts        # Gemini call + Prisma save (plain functions)
│       │   ├── claims.service.ts      # thin Nest wrapper
│       │   ├── claims.module.ts
│       │   └── dto/
│       │       └── assess-claim.dto.ts
│       └── prisma/
│           ├── prisma.service.ts
│           └── prisma.module.ts
│
└── frontend/                       # React + Vite + Tailwind
    ├── package.json
    ├── vite.config.js              # proxies /api to localhost:3000
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        └── ClaimAssessment.jsx     # the feature UI
```

This is a full, ready-to-install project — every config file is already in place. You just need to install dependencies, add your own `.env`, run the database migration, and start both servers.

---

## What you need installed on your Mac

- **Node.js 18+** — check with `node -v`. If missing: `brew install node`
- **PostgreSQL** — the schema targets Postgres:
  ```bash
  brew install postgresql@16
  brew services start postgresql@16
  createdb claims_db
  ```
- **A Gemini API key** — free, no card required. Get one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

---

## Step 1 — Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and paste in your real Gemini key:

```
DATABASE_URL="postgresql://localhost:5432/claims_db"
GEMINI_API_KEY="AIza...your-real-key..."
```

Run the migration — this creates the `claims` and `assessments` tables and generates the Prisma client:

```bash
npx prisma migrate dev --name init
```

Start the backend:

```bash
npm run start:dev
```

It should print `Backend running on http://localhost:3000`.

Quick test:

```bash
curl -X POST http://localhost:3000/api/claims/assess \
  -H "Content-Type: application/json" \
  -d '{"claim":"Reduces wrinkles by 20%","evidence":"In a 60-person 8-week trial, average wrinkle depth decreased by 18%."}'
```

## Step 2 — Frontend

Open a second terminal tab:

```bash
cd frontend
npm install
npm run dev
```

It'll print a local URL (usually `http://localhost:5173`). Open that in your browser — the form should load, and submitting it calls the backend through Vite's proxy.

---

## Quick sanity checklist

- [ ] `brew services list` shows `postgresql@16` running
- [ ] `backend/.env` exists and has a real `GEMINI_API_KEY`
- [ ] `npx prisma migrate dev` ran with no errors
- [ ] `npm run start:dev` (backend, port 3000) and `npm run dev` (frontend, port 5173) both running at once
- [ ] Submitting the form returns a result card within a few seconds

If the Gemini call fails, it's almost always the API key — double check it's in `backend/.env`, not the frontend, and restart `start:dev` after editing `.env`. Gemini's free tier also has a requests-per-minute limit, so if you're testing in a tight loop and get a 429, just slow down or wait a minute.
