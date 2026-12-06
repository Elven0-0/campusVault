# CampusVault — SRM KTR Academic Resource Hub & Student Dashboard

Production-ready React + TypeScript + Tailwind CSS + Vite application branded for **SRM INSTITUTE OF SCIENCE & TECHNOLOGY (Kattankulathur Campus)**. Configured for zero-config Vercel deployment (`vercel.json` SPA rewrites) with no Cloud SQL dependency.

## Quick Start

```bash
npm install
npm run dev
```

## Production Build & Vercel Deploy

```bash
npm run build
```

Deploy directly to Vercel by importing this folder/repository. Set optional environment variables in Vercel Project Settings:
- `VITE_SRM_API_BASE_URL` & `VITE_SRM_API_KEY` (optional read-only academic API; falls back to Demo Mode when unconfigured)
- `VITE_GEMINI_API_KEY` or `GEMINI_API_KEY` (enables live `@google/genai` summaries and practice questions)

## Adding Original PDFs

Placeholder PDFs are pre-mapped in `public/resources/<SUBJECT_CODE>/` matching all 24 exact filenames across the 4 SRM KTR subjects (`26EEE1001T`, `26CSE1002J`, `26MAB1001T`, `26PYB1001J`). Replace any file in `public/resources/` with your original PDF keeping the same filename.
