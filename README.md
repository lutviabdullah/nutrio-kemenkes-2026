# Nutrio Kemenkes 2026 & ESG Indonesia

Mobile-first bilingual web application (**Bahasa Indonesia / English**) built with React and Vite to make **Kemenkes RI 2026 balanced nutrition standards** and **Indonesia ESG food sustainability frameworks** practical, visual, and interactive.

## Core Features

- **Kemenkes RI 2026 Nutrition Curriculum**:
  - **Nutri Level A to D** grading (`KMK No. HK.01.07/MENKES/301/2026`)
  - Daily **G4 G1 L5** monitor (max 50 g sugar, 5 g salt / 2,000 mg sodium, 67 g fat)
  - Interactive **Isi Piringku** balanced plate builder (1/3 local staples, 1/3 vegetables, 1/6 protein, 1/6 fruit, plus 8 cups water)
  - Inclusive **AKG / RDA** targets (`Permenkes No. 28/2019`) and Kemenkes BMI (`IMT`) check
- **9 Indonesia Eco-Nutri ESG Parameters (`E 50% · S 30% · G 20%`)**:
  - Aligned with **OJK TKBI Version 3 (2026)** (`Hijau / Sandi 3`, `Transisi / Sandi 2`, `Perlu Perbaikan / Sandi 1`), **POJK No. 51/POJK.03/2017**, **PSPK 1-2**, **Permen LH/BPLH 7 & 11/2026**, and the **Bappenas FLW 2045 Roadmap**
  - Interactive ESG modifier switches (`Reusable container`, `Zero leftovers`, `Add local veggies`, `Steamed/grilled`, `Local farmer/SME`) and dish-vs-dish comparison
- **43-Item TKPI Indonesia Catalog**:
  - Regional Indonesian meals and drinks across 9 TKPI food groups from Sumatra to Papua with energy, macros, micronutrients (`Ca`, `Fe`, `Vitamin C`), and per-serving carbon/water footprints
- **AI Food Picture Scanner**:
  - Camera upload, gallery upload, live camera (`getUserMedia`), 6 Indonesian sample SVG photos, and serving size adjustment (`0.5x` to `2x`) with direct logging into Today's Meal Log
  - 3 engines: `Lokal` (instant on-device visual + TKPI matching), `Firebase AI` (Firebase AI Logic `firebase/ai` with structured JSON schema), and `Gemini` (optional personal API key via `@google/genai`). Remote engines fall back to on-device recognition automatically if unavailable.
- **Interactive PDF Curriculum & Applied Challenges**:
  - 5 structured learning modules with **Myth vs Fact** cards and comprehension micro-checks (`CH-GGL`, `CH-PIRING`, `CH-LOKAL`, `CH-TKBI`, `CH-FLW`, pack code `CH-ALL`)
  - Client-side A4 PDF workbook and single-module worksheet exports (`Unduh PDF` / `PDF Modul`)
  - Apply PDF challenges by uploading any downloaded Nutrio curriculum PDF back into `Impor PDF` or entering a worksheet code (`CH-GGL`, `CH-ALL`, etc.), syncing live against Today's Meal Log, Isi Piringku, ESG Audit simulations, and Daily Habits
- **Optional Firebase Cloud Sync (Firebase Web SDK v13)**:
  - Works fully offline in `localStorage`; signing in (Email/Password or Google) adds cloud sync for profile, today's meal logs, catalog, and published education content
  - Cloud meal logs are read-only in the app (shown with a `Cloud` badge) because `firestore.rules` forbids updates and deletes

## Firebase Architecture

- **SDK**: `firebase@^13.5.0`
- **`src/firebaseClient.js`**: single app instance, env overrides (`VITE_FIREBASE_*`), HMR-safe `initializeFirestore` with persistent multi-tab IndexedDB cache on database `nutrio`, optional emulator connection, lazy App Check (reCAPTCHA Enterprise) and lazy Firebase AI Logic (`getAI` + `GoogleAIBackend`, default model `gemini-4-hydrogen`)
- **`src/services/firebaseService.js`**: Auth helpers (Email, Google popup, sign out, localized error messages), rules-compliant profile writes (exact 4 keys), and `meal_logs` transactions that copy values from `food_catalog` so they match `firestore.rules`
- **Firestore Enterprise Edition** (`nutrio`, `asia-southeast1`):
  - One-shot reads use Pipelines (`firebase/firestore/pipelines`) for `food_catalog` and published `education`
  - Real-time `onSnapshot` listeners are kept for catalog, profile, and today's meal logs because the app needs live multi-tab updates and offline cache reads, which Pipelines do not provide
  - `firestore.indexes.json` uses `SPARSE_ANY` density

## Tech Stack

- **Frontend**: React 18, Vite 5, Lucide Icons, Botanical Pastel responsive mobile UI (`430px` max shell)
- **AI & PDF**: Firebase AI Logic (`firebase/ai`), optional `@google/genai`, and pure client-side PDF 1.4 worksheet engine (`src/utils/curriculumPdf.js`)
- **Backend (Optional)**: Firebase Auth & Cloud Firestore Enterprise (`.firebaserc`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`)

## Local Development

```bash
npm install
npm run dev
```

Build for production and preview locally:

```bash
npm run build
npm run preview
```

## Configuration

Copy `.env.example` to `.env.local` to point the app at your own Firebase project. Empty values fall back to the bundled `nutrioproject` config.

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Firebase web app config |
| `VITE_FIREBASE_DATABASE_ID` | Firestore database ID (default `nutrio`) |
| `VITE_FIREBASE_AI_MODEL` | Firebase AI Logic model (default `gemini-4-hydrogen`) |
| `VITE_FIREBASE_APPCHECK_SITE_KEY` | Optional reCAPTCHA Enterprise site key for App Check |
| `VITE_FIREBASE_USE_EMULATORS` | `true` to use the local Emulator Suite |

Firebase Emulator Suite ports (`firebase.json`): Auth `9099`, Firestore `8080`, Hosting `5000`.

```bash
npx -y firebase-tools@latest emulators:start
```

Google Sign-In and Firebase AI Logic must be enabled for the project in the Firebase Console before they work live.
