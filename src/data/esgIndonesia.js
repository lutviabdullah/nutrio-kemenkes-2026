// Kurikulum & Parameter Eco-Nutrisi Berbasis Kerangka ESG Indonesia 2026 (Dwi-Bahasa ID & EN)
// Referensi:
// 1. OJK TKBI Versi 3 (Februari 2026) — Taksonomi untuk Keuangan Berkelanjutan Indonesia
// 2. POJK No. 51/POJK.03/2017 & PSPK 1-2 (IAI, adopsi IFRS S1-S2)
// 3. Permen LH/BPLH 7/2026 & 11/2026 (Inventarisasi GRK & Limbah)
// 4. Peta Jalan Pengelolaan Susut & Sisa Pangan (FLW) Bappenas menuju Indonesia Emas 2045

import { calculateNutriLevel } from './kemenkesCurriculum';

export const ESG_INDONESIA_FRAMEWORKS = [
  {
    code: 'TKBI v3 (2026)',
    org: 'Otoritas Jasa Keuangan (OJK)',
    tone: 'mint',
    title: 'Taksonomi Keuangan Berkelanjutan Indonesia Versi 3',
    titleEn: 'Indonesia Sustainable Finance Taxonomy (TKBI v3)',
    summary: 'Mengklasifikasikan rantai pangan (sektor AFF & limbah) menjadi Hijau (Sandi 3), Transisi (Sandi 2), atau Perlu Perbaikan (Sandi 1) berbasis 4 Tujuan Lingkungan.',
    summaryEn: 'Classifies food, agriculture, and waste activities into Green (Code 3), Transition (Code 2), or Needs Improvement (Code 1) using 4 Environmental Objectives.',
    objectives: ['EO1: Mitigasi Perubahan Iklim (NZE 2060)', 'EO2: Adaptasi Perubahan Iklim', 'EO3: Perlindungan Ekosistem & Hayati', 'EO4: Transisi Ekonomi Sirkular'],
    objectivesEn: ['EO1: Climate Mitigation (NZE 2060)', 'EO2: Climate Adaptation', 'EO3: Ecosystem & Biodiversity Protection', 'EO4: Circular Economy Transition'],
  },
  {
    code: 'Bappenas FLW 2045',
    org: 'Kementerian PPN / Bappenas & Bapanas',
    tone: 'peach',
    title: 'Peta Jalan Susut & Sisa Pangan (FLW)',
    titleEn: 'Indonesia Food Loss & Waste Roadmap 2045',
    summary: 'Sampah pangan menyumbang ~7,3% emisi GRK Indonesia. Eco-Nutri mengukur risiko sisa pangan (FLW %) dan mendorong porsi terukur tanpa mubazir.',
    summaryEn: 'Food waste drives ~7.3% of Indonesia’s GHG emissions. Eco-Nutri tracks portion waste risk (FLW %) and right-sized servings.',
    objectives: ['Target pengurangan FLW 50% menuju 2045', 'Porsi pas sesuai lapar', 'Pengomposan sisa organik lokal'],
    objectivesEn: ['50% FLW reduction goal toward 2045', 'Right-sized portions to avoid leftovers', 'Local organic waste composting'],
  },
  {
    code: 'POJK 51 & PSPK 1-2',
    org: 'OJK & Dewan Standar Keberlanjutan IAI',
    tone: 'lavender',
    title: 'Pelaporan Keberlanjutan & Inklusi Sosial',
    titleEn: 'Sustainability Disclosure & Social Inclusion',
    summary: 'Menyatukan kinerja Lingkungan (E), Sosial (S), dan Tata Kelola (G) termasuk pemberdayaan petani/UMKM lokal dan transparansi gizi.',
    summaryEn: 'Combines Environmental (E), Social (S), and Governance (G) performance, including local farmer/SME sourcing and honest nutrition labels.',
    objectives: ['Pangan lokal & UMKM Nusantara', 'Keterjangkauan gizi bagi semua kalangan', 'Transparansi data & anti-greenwashing'],
    objectivesEn: ['Local farmer & SME sourcing', 'Affordable nutrition for everyone', 'Honest labeling & anti-greenwashing'],
  },
  {
    code: 'Permen LH 7 & 11/2026',
    org: 'Kementerian Lingkungan Hidup / BPLH',
    tone: 'sky',
    title: 'Inventarisasi Emisi GRK & Limbah',
    titleEn: 'GHG Inventory & Packaging Waste Control',
    summary: 'Standar pencatatan jejak karbon per porsi (kg CO₂e) dan pengurangan kemasan plastik sekali pakai pada pangan siap saji.',
    summaryEn: 'Tracks meal-level GHG emissions (kg CO₂e) and promotes reusable or biodegradable packaging over single-use plastics.',
    objectives: ['Pencatatan kg CO₂e per porsi', 'Wadah guna ulang & daun alami', 'Efisiensi jejak air pangan'],
    objectivesEn: ['Per-serving kg CO₂e tracking', 'Reusable containers & leaf wraps', 'Water footprint efficiency'],
  },
];

export const ESG_PARAMETER_DEFINITIONS = [
  { key: 'co2e', pillar: 'E', weight: '14%', name: 'Emisi GRK Pangan (kg CO₂e/porsi)', nameEn: 'Meal GHG Emissions (kg CO₂e)', benchmark: 'Hijau <= 0,8 kg · Transisi 0,8-1,8 kg', benchmarkEn: 'Green <= 0.8 kg · Transition 0.8-1.8 kg', ref: 'TKBI EO1 · Permen LH 7/2026' },
  { key: 'water', pillar: 'E', weight: '10%', name: 'Jejak Air Pangan (L/porsi)', nameEn: 'Water Footprint (L/serving)', benchmark: 'Hijau <= 450 L · Transisi 450-900 L', benchmarkEn: 'Green <= 450 L · Transition 450-900 L', ref: 'TKBI AFF & WSSWMR' },
  { key: 'flw', pillar: 'E', weight: '10%', name: 'Pengendalian Sisa Pangan (FLW)', nameEn: 'Food Waste Control (FLW)', benchmark: 'Risiko sisa <= 10% · Porsi terukur', benchmarkEn: 'Waste risk <= 10% · Right portion', ref: 'Bappenas FLW 2045 · EO4' },
  { key: 'plantRatio', pillar: 'E', weight: '8%', name: 'Rasio Nabati & Bahan Musiman', nameEn: 'Plant & Seasonal Share', benchmark: '>= 60% berbasis nabati/musiman', benchmarkEn: '>= 60% plant/seasonal ingredients', ref: 'TKBI EO1 & EO3' },
  { key: 'packaging', pillar: 'E', weight: '8%', name: 'Kemasan Sirkular Non-Plastik', nameEn: 'Circular Packaging Score', benchmark: 'Wadah guna ulang / daun pisang', benchmarkEn: 'Reusable container / leaf wrap', ref: 'Permen LH 11/2026 · EO4' },
  { key: 'localFarmer', pillar: 'S', weight: '12%', name: 'Pemberdayaan Petani & UMKM Lokal', nameEn: 'Local Farmer & SME Sourcing', benchmark: '>= 85% bahan pangan Nusantara', benchmarkEn: '>= 85% local Indonesian produce', ref: 'POJK 51/2017' },
  { key: 'affordability', pillar: 'S', weight: '9%', name: 'Keterjangkauan Gizi Inklusif', nameEn: 'Inclusive Nutrition Affordability', benchmark: '<= Rp 20.000/porsi padat protein', benchmarkEn: '<= Rp 20,000 per protein-rich meal', ref: 'POJK 51 Social Inclusion' },
  { key: 'healthEquity', pillar: 'S', weight: '9%', name: 'Perlindungan PTM (Nutri Level)', nameEn: 'NCD Protection (Nutri Level)', benchmark: 'Nutri Level A atau B (G4 G1 L5 aman)', benchmarkEn: 'Nutri Level A or B (G4 G1 L5 safe)', ref: 'KMK 301/2026' },
  { key: 'governance', pillar: 'G', weight: '20%', name: 'Transparansi GGL & Ketertelusuran', nameEn: 'GGL Transparency & Traceability', benchmark: 'Label Nutri Level + Anti-Greenwashing', benchmarkEn: 'Verified Nutri Level + Anti-Greenwash', ref: 'PSPK 1-2 · TKBI DNSH' },
];

export const DEFAULT_ESG_MODIFIERS = {
  servings: 1,
  reusableContainer: false,
  zeroFoodWaste: false,
  extraLocalVeggies: false,
  lowOilCooking: false,
  localFarmerSource: false,
};

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function calculateIndonesiaESG(menu, modifiers = DEFAULT_ESG_MODIFIERS, lang = 'id') {
  const isEn = lang === 'en';
  const m = { ...DEFAULT_ESG_MODIFIERS, ...modifiers };
  const servings = Math.max(0.5, Math.min(5, Number(m.servings || 1)));

  const baseCo2e = Number(menu?.co2eKg ?? 0.9);
  const baseWater = Number(menu?.waterFootprintL ?? 450);
  const baseFlwPct = Number(menu?.flwRiskPct ?? 12);
  const basePlant = Number(menu?.plantProteinRatio ?? 55);
  const baseLocal = Number(menu?.localFarmerPct ?? 84);
  const basePack = Number(menu?.circularPackagingScore ?? 72);
  const baseGov = Number(menu?.traceabilityScore ?? 78);

  const co2ePerServing = Math.max(
    0.12,
    Number(
      (
        baseCo2e +
        (m.extraLocalVeggies ? 0.06 : 0) -
        (m.zeroFoodWaste ? baseCo2e * 0.14 : 0) -
        (m.reusableContainer ? 0.08 : 0) -
        (m.localFarmerSource ? baseCo2e * 0.1 : 0) -
        (m.lowOilCooking ? 0.05 : 0)
      ).toFixed(2)
    )
  );

  const waterPerServing = Math.max(
    65,
    Math.round(
      baseWater +
        (m.extraLocalVeggies ? 45 : 0) -
        (m.zeroFoodWaste ? baseWater * 0.12 : 0) -
        (m.lowOilCooking ? 35 : 0)
    )
  );

  const flwRiskPct = Math.max(
    2,
    Math.round(baseFlwPct - (m.zeroFoodWaste ? 9 : 0) - (m.reusableContainer ? 2 : 0))
  );

  const plantRatio = clamp(basePlant + (m.extraLocalVeggies ? 12 : 0));
  const packagingScore = clamp(basePack + (m.reusableContainer ? 22 : 0));
  const localFarmerPct = clamp(baseLocal + (m.localFarmerSource ? 12 : 0) + (m.extraLocalVeggies ? 4 : 0));

  const adjustedMenuForKemenkes = {
    ...menu,
    fatG: Math.max(0, Math.round((menu?.fatG ?? 10) * (m.lowOilCooking ? 0.72 : 1))),
    saturatedFatG: Math.max(0, Number((((menu?.saturatedFatG ?? 3) * (m.lowOilCooking ? 0.7 : 1))).toFixed(1))),
    fiberG: Number(((menu?.fiberG ?? 4) + (m.extraLocalVeggies ? 4.5 : 0)).toFixed(1)),
    sugarG: menu?.sugarG ?? 4,
    sodiumMg: Math.round((menu?.sodiumMg ?? 450) * (m.lowOilCooking ? 0.92 : 1)),
  };
  const nutriLevel = calculateNutriLevel(adjustedMenuForKemenkes, lang);

  const co2Score = clamp(104 - co2ePerServing * 26);
  const waterScore = clamp(104 - waterPerServing * 0.052);
  const flwScore = clamp(100 - flwRiskPct * 2.5);
  const plantScore = clamp(plantRatio);

  const environmentalScore = clamp(
    co2Score * 0.28 +
      waterScore * 0.2 +
      flwScore * 0.2 +
      plantScore * 0.16 +
      packagingScore * 0.16
  );

  const priceIdr = Number(menu?.basePriceMinor ?? menu?.basePrice ?? 15000);
  const proteinG = Math.max(1, Number(menu?.proteinG ?? 12));
  const idrPer10gProtein = Math.round((priceIdr / proteinG) * 10);
  const affordabilityScore = clamp(108 - priceIdr / 420 + Math.min(12, proteinG * 0.45));
  const healthEquityScore =
    nutriLevel.grade === 'A' ? 96 : nutriLevel.grade === 'B' ? 84 : nutriLevel.grade === 'C' ? 66 : 44;

  const socialScore = clamp(
    localFarmerPct * 0.4 + affordabilityScore * 0.3 + healthEquityScore * 0.3
  );

  const labelComplianceBonus = nutriLevel.grade === 'A' || nutriLevel.grade === 'B' ? 6 : 0;
  const governanceScore = clamp(
    baseGov + (m.localFarmerSource ? 8 : 0) + (m.reusableContainer ? 4 : 0) + labelComplianceBonus
  );

  const compositeScore = clamp(
    environmentalScore * 0.5 + socialScore * 0.3 + governanceScore * 0.2
  );

  let tkbi = {
    code: 'Sandi 1',
    label: isEn ? 'Needs Improvement (Code 1)' : 'Perlu Perbaikan (Sandi 1)',
    shortLabel: isEn ? 'High Impact' : 'Perlu Perbaikan',
    tone: 'tkbi-red',
    description: isEn
      ? 'Carbon, water footprint, or sugar/fat load is high. Balance with extra local greens and plant proteins.'
      : 'Emisi karbon, jejak air, atau GGL melebihi ambang transisi. Imbangi dengan sayur dan protein nabati.',
  };

  if (compositeScore >= 78 && co2ePerServing <= 1.05) {
    tkbi = {
      code: 'Sandi 3',
      label: isEn ? 'Green · TKBI v3 (Code 3)' : 'Hijau · TKBI v3 (Sandi 3)',
      shortLabel: isEn ? 'TKBI Green' : 'Hijau · TKBI',
      tone: 'tkbi-green',
      description: isEn
        ? 'Aligned with Indonesia NZE 2060, low GHG emissions, local farmers, and circular packaging (EO1-EO4).'
        : 'Selaras jalur NZE 2060, rendah emisi GRK, mendukung petani lokal, dan kemasan sirkular (EO1-EO4).',
    };
  } else if (compositeScore >= 62) {
    tkbi = {
      code: 'Sandi 2',
      label: isEn ? 'Transition · TKBI v3 (Code 2)' : 'Transisi · TKBI v3 (Sandi 2)',
      shortLabel: isEn ? 'TKBI Transition' : 'Transisi · TKBI',
      tone: 'tkbi-amber',
      description: isEn
        ? 'On track toward Green. Upgrade easily by adding local veggies, reusable containers, and zero leftovers.'
        : 'Menuju standar Hijau. Dapat naik kelas dengan tambah sayur lokal, wadah guna ulang, dan tanpa sisa.',
    };
  }

  const co2eSavedKg = Math.max(0, Number(((baseCo2e - co2ePerServing) * servings).toFixed(2)));
  const waterSavedL = Math.max(0, Math.round((baseWater - waterPerServing) * servings));
  const flwReducedPct = Math.max(0, baseFlwPct - flwRiskPct);

  const metObjectives = [];
  if (co2ePerServing <= 0.95) metObjectives.push(isEn ? 'EO1 Climate Mitigation' : 'EO1 Mitigasi Iklim');
  if (localFarmerPct >= 85) metObjectives.push(isEn ? 'EO2 Local Adaptation' : 'EO2 Adaptasi Pangan Lokal');
  if (plantRatio >= 55) metObjectives.push(isEn ? 'EO3 Biodiversity' : 'EO3 Keanekaragaman Hayati');
  if (flwRiskPct <= 10 || packagingScore >= 82) metObjectives.push(isEn ? 'EO4 Circular Economy' : 'EO4 Ekonomi Sirkular');

  const tags = isEn
    ? menu?.traceabilityTagsEn || ['KMK 301/2026 Label', 'TKPI Verified']
    : menu?.traceabilityTags || ['Label GGL KMK 301/2026', 'Selaras TKPI'];

  return {
    compositeScore,
    tkbi,
    nutriLevel,
    adjustedNutrition: adjustedMenuForKemenkes,
    servings,
    totals: {
      co2eKg: Number((co2ePerServing * servings).toFixed(2)),
      waterFootprintL: Math.round(waterPerServing * servings),
      priceIdr: Math.round(priceIdr * servings),
      caloriesKcal: Math.round((menu?.caloriesKcal ?? 400) * servings),
      proteinG: Number((proteinG * servings).toFixed(1)),
      fiberG: Number((adjustedMenuForKemenkes.fiberG * servings).toFixed(1)),
    },
    savings: {
      co2eSavedKg,
      waterSavedL,
      flwReducedPct,
    },
    pillars: {
      E: {
        label: isEn ? 'Environment (E · 50%)' : 'Lingkungan (E · 50%)',
        score: environmentalScore,
        metrics: [
          { key: 'co2e', label: isEn ? 'Meal GHG Emissions' : 'Emisi GRK Pangan', value: `${co2ePerServing} kg CO₂e`, score: co2Score, ref: 'Permen LH 7/2026' },
          { key: 'water', label: isEn ? 'Water Footprint' : 'Jejak Air Pangan', value: `${waterPerServing} L`, score: waterScore, ref: 'TKBI AFF/WSSWMR' },
          { key: 'flw', label: isEn ? 'Waste Risk (FLW)' : 'Risiko Sisa (FLW)', value: `${flwRiskPct}%`, score: flwScore, ref: 'Bappenas FLW 2045' },
          { key: 'plantRatio', label: isEn ? 'Plant & Seasonal Share' : 'Rasio Nabati Lokal', value: `${plantRatio}%`, score: plantScore, ref: 'TKBI EO1 & EO3' },
          { key: 'packaging', label: isEn ? 'Circular Packaging' : 'Kemasan Sirkular', value: `${packagingScore}/100`, score: packagingScore, ref: 'Permen LH 11/2026' },
        ],
      },
      S: {
        label: isEn ? 'Social & Local Food (S · 30%)' : 'Sosial & Pangan Lokal (S · 30%)',
        score: socialScore,
        metrics: [
          { key: 'localFarmer', label: isEn ? 'Local Farmer / SME' : 'Petani & UMKM Lokal', value: `${localFarmerPct}%`, score: localFarmerPct, ref: 'POJK 51/2017' },
          { key: 'affordability', label: isEn ? 'Affordability' : 'Keterjangkauan Gizi', value: `Rp ${idrPer10gProtein.toLocaleString('id-ID')}/10g`, score: affordabilityScore, ref: 'POJK 51 Inklusi' },
          { key: 'healthEquity', label: isEn ? 'NCD Protection' : 'Perlindungan PTM', value: `Level ${nutriLevel.grade}`, score: healthEquityScore, ref: 'KMK 301/2026' },
        ],
      },
      G: {
        label: isEn ? 'Governance & Label (G · 20%)' : 'Tata Kelola & Label (G · 20%)',
        score: governanceScore,
        metrics: [
          { key: 'governance', label: isEn ? 'Transparency & Traceability' : 'Transparansi GGL & Sumber', value: `${governanceScore}/100`, score: governanceScore, ref: 'PSPK 1-2 & TKBI' },
        ],
        tags,
      },
    },
    metObjectives,
  };
}
