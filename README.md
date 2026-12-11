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
  - Camera upload, gallery upload, live camera (`getUserMedia`), 6 Indonesian sample SVG photos, instant on-device visual + TKPI recognition, optional multimodal Gemini 4 analysis (`@google/genai`), serving size adjustment (`0.5x` to `2x`), and direct logging into Today's Meal Log
- **Interactive PDF Curriculum & Applied Challenges**:
  - 5 structured learning modules with **Myth vs Fact** cards and comprehension micro-checks (`CH-GGL`, `CH-PIRING`, `CH-LOKAL`, `CH-TKBI`, `CH-FLW`, pack code `CH-ALL`)
  - Client-side A4 PDF workbook and single-module worksheet exports (`Unduh PDF` / `PDF Modul`)
  - Apply PDF challenges by uploading any downloaded Nutrio curriculum PDF back into `Impor PDF` or entering a worksheet code (`CH-GGL`, `CH-ALL`, etc.), syncing live against Today's Meal Log, Isi Piringku, ESG Audit simulations, and Daily Habits
- **Optional Firebase Sync**:
  - Works completely offline/locally in `localStorage` with optional Firebase Auth & Cloud Firestore integration (`src/firebaseClient.js`, `firestore.rules`)

## Tech Stack

- **Frontend**: React 18, Vite 5, Lucide Icons, Botanical Pastel responsive mobile UI (`430px` max shell)
- **AI & PDF**: `@google/genai` (optional Gemini 4 mode) and pure client-side PDF 1.4 worksheet engine (`src/utils/curriculumPdf.js`)
- **Backend (Optional)**: Firebase Auth & Cloud Firestore (`firebase.json`, `firestore.rules`, `firestore.indexes.json`)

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

Review `.env.example` for optional environment variables if integrating external tooling.
