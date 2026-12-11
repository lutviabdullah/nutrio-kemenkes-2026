// Kurikulum Gizi Nasional Kemenkes RI 2026 (Dwi-Bahasa ID & EN, Inklusif)
// Referensi:
// - KMK No. HK.01.07/MENKES/301/2026 (Label Gizi Nutri Level A-D Pangan Siap Saji)
// - Pedoman Gizi Seimbang & Rumus G4 G1 L5 Kemenkes RI
// - Permenkes No. 28 Tahun 2019 (AKG & Mikronutrien Masyarakat Indonesia)
// - Tabel Komposisi Pangan Indonesia (TKPI) & Pedoman Isi Piringku

export const GGL_DAILY_LIMITS = {
  sugarG: 50,
  saltG: 5,
  sodiumMg: 2000,
  fatG: 67,
  saturatedFatG: 20,
};

export const TKPI_MICRO_TARGETS = {
  calciumMg: 1000,
  ironMg: 15,
  vitaminCMg: 75,
};

export const ISI_PIRINGKU_TARGET = {
  pokok: 33,
  sayur: 33,
  lauk: 17,
  buah: 17,
};

export const AKG_PROFILES = {
  remaja_l: {
    id: 'remaja_l',
    label: 'Remaja Laki-laki (16-18 th)',
    labelEn: 'Teen Boys (16-18 yrs)',
    calories: 2650,
    proteinG: 75,
    carbsG: 400,
    fatG: 85,
    fiberG: 37,
    waterMl: 2300,
  },
  remaja_p: {
    id: 'remaja_p',
    label: 'Remaja Perempuan (16-18 th)',
    labelEn: 'Teen Girls (16-18 yrs)',
    calories: 2100,
    proteinG: 65,
    carbsG: 300,
    fatG: 70,
    fiberG: 29,
    waterMl: 2150,
  },
  dewasa_muda_l: {
    id: 'dewasa_muda_l',
    label: 'Dewasa Muda Laki-laki (19-29 th)',
    labelEn: 'Young Adult Men (19-29 yrs)',
    calories: 2650,
    proteinG: 65,
    carbsG: 430,
    fatG: 75,
    fiberG: 37,
    waterMl: 2500,
  },
  dewasa_muda_p: {
    id: 'dewasa_muda_p',
    label: 'Dewasa Muda Perempuan (19-29 th)',
    labelEn: 'Young Adult Women (19-29 yrs)',
    calories: 2250,
    proteinG: 60,
    carbsG: 360,
    fatG: 65,
    fiberG: 32,
    waterMl: 2350,
  },
  dewasa_l: {
    id: 'dewasa_l',
    label: 'Dewasa Laki-laki (30-49 th)',
    labelEn: 'Adult Men (30-49 yrs)',
    calories: 2550,
    proteinG: 65,
    carbsG: 415,
    fatG: 70,
    fiberG: 36,
    waterMl: 2500,
  },
  dewasa_p: {
    id: 'dewasa_p',
    label: 'Dewasa Perempuan (30-49 th)',
    labelEn: 'Adult Women (30-49 yrs)',
    calories: 2150,
    proteinG: 60,
    carbsG: 340,
    fatG: 60,
    fiberG: 30,
    waterMl: 2350,
  },
  lansia_umum: {
    id: 'lansia_umum',
    label: 'Pra-Lansia & Lansia (50+ th)',
    labelEn: 'Older Adults (50+ yrs)',
    calories: 1950,
    proteinG: 62,
    carbsG: 300,
    fatG: 55,
    fiberG: 28,
    waterMl: 2100,
  },
};

export const ACTIVITY_MULTIPLIERS = {
  ringan: {
    id: 'ringan',
    label: 'Ringan (banyak duduk / bekerja di meja)',
    labelEn: 'Light (mostly seated / desk work)',
    factor: 0.92,
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang (jalan kaki / gerak 30 menit per hari)',
    labelEn: 'Moderate (walking / 30 min daily movement)',
    factor: 1.0,
  },
  aktif: {
    id: 'aktif',
    label: 'Aktif (olahraga rutin / mobilitas tinggi)',
    labelEn: 'Active (regular exercise / physically active)',
    factor: 1.12,
  },
};

export function calculatePersonalAKG(profileKey = 'dewasa_muda_p', activityKey = 'sedang') {
  const base = AKG_PROFILES[profileKey] || AKG_PROFILES.dewasa_muda_p;
  const act = ACTIVITY_MULTIPLIERS[activityKey] || ACTIVITY_MULTIPLIERS.sedang;
  return {
    ...base,
    activityLabel: act.label,
    activityLabelEn: act.labelEn,
    calories: Math.round(base.calories * act.factor),
    proteinG: Math.round(base.proteinG * (0.5 + 0.5 * act.factor)),
    carbsG: Math.round(base.carbsG * act.factor),
    fatG: Math.min(GGL_DAILY_LIMITS.fatG, Math.round(base.fatG * act.factor)),
    fiberG: base.fiberG,
    waterMl: base.waterMl,
    sugarMaxG: GGL_DAILY_LIMITS.sugarG,
    sodiumMaxMg: GGL_DAILY_LIMITS.sodiumMg,
  };
}

export function calculateIMTKemenkes(weightKg, heightCm, lang = 'id') {
  const w = Number(weightKg);
  const h = Number(heightCm) / 100;
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null;
  }
  const bmi = w / (h * h);
  const isEn = lang === 'en';
  if (bmi < 17.0) {
    return {
      bmi,
      category: isEn ? 'Underweight · needs extra nourishment' : 'Kekurangan berat badan · butuh tambahan gizi',
      tone: 'sky',
      advice: isEn
        ? 'Focus on nutrient-dense balanced meals and consider checking with a local health clinic.'
        : 'Tambah porsi makanan padat energi dan protein secara bertahap, dan konsultasikan ke Puskesmas bila perlu.',
    };
  }
  if (bmi < 18.5) {
    return {
      bmi,
      category: isEn ? 'Slightly below ideal range' : 'Sedikit di bawah rentang ideal',
      tone: 'sky',
      advice: isEn
        ? 'Add healthy plant and animal proteins plus nourishing snacks between meals.'
        : 'Tambahkan lauk berprotein nabati atau hewani serta selingan buah dan kacang-kacangan.',
    };
  }
  if (bmi <= 25.0) {
    return {
      bmi,
      category: isEn ? 'Ideal range (Kemenkes RI 18.5-25.0)' : 'Rentang ideal (Kemenkes RI 18,5-25,0)',
      tone: 'mint',
      advice: isEn
        ? 'Great balance. Keep up Isi Piringku, G4 G1 L5 limits, hydration, and joyful daily movement.'
        : 'Terus pertahankan pola Isi Piringku, batas G4 G1 L5, cukup air putih, dan gerak rutin 30 menit.',
    };
  }
  if (bmi <= 27.0) {
    return {
      bmi,
      category: isEn ? 'Slightly above ideal · gentle steps help' : 'Sedikit di atas ideal · langkah kecil tetap berarti',
      tone: 'butter',
      advice: isEn
        ? 'Fill half your plate with colorful veggies and swap sweet drinks for plain water or unsweetened tea.'
        : 'Isi setengah piring dengan sayur dan buah, serta pilih minuman rendah gula sesuai label Nutri Level.',
    };
  }
  return {
    bmi,
    category: isEn ? 'Above ideal range · steady small steps help' : 'Di atas rentang ideal · langkah kecil tetap berarti',
    tone: 'rose',
    advice: isEn
      ? 'Prioritize Nutri Level A-B foods, stay hydrated, and enjoy regular movement at a comfortable pace.'
      : 'Prioritaskan menu Nutri Level A-B, minum air putih cukup, dan bergerak aktif secara nyaman setiap hari.',
  };
}

export function calculateNutriLevel(item, lang = 'id') {
  const isEn = lang === 'en';
  const sugarG = Number(item?.sugarG ?? 0);
  const sodiumMg = Number(item?.sodiumMg ?? 0);
  const fatG = Number(item?.fatG ?? 0);
  const saturatedFatG = Number(item?.saturatedFatG ?? Math.round(fatG * 0.35));
  const fiberG = Number(item?.fiberG ?? 0);

  const sugarPct = Math.round((sugarG / GGL_DAILY_LIMITS.sugarG) * 100);
  const sodiumPct = Math.round((sodiumMg / GGL_DAILY_LIMITS.sodiumMg) * 100);
  const fatPct = Math.round((fatG / GGL_DAILY_LIMITS.fatG) * 100);
  const satFatPct = Math.round((saturatedFatG / GGL_DAILY_LIMITS.saturatedFatG) * 100);

  const rawLoad = sugarPct * 0.34 + sodiumPct * 0.32 + fatPct * 0.22 + satFatPct * 0.12;
  const fiberCredit = Math.min(8, fiberG * 1.1);
  const gglLoadScore = Math.max(0, Math.round(rawLoad - fiberCredit));

  const triggers = [];
  if (sugarPct >= 28) triggers.push(isEn ? `Sugar ${sugarG}g (${sugarPct}% G4 limit)` : `Gula ${sugarG}g (${sugarPct}% batas G4)`);
  if (sodiumPct >= 35) triggers.push(isEn ? `Sodium ${sodiumMg}mg (${sodiumPct}% G1 limit)` : `Natrium ${sodiumMg}mg (${sodiumPct}% batas G1)`);
  if (fatPct >= 30 || satFatPct >= 40) triggers.push(isEn ? `Fat ${fatG}g (${fatPct}% L5 limit)` : `Lemak ${fatG}g (${fatPct}% batas L5)`);

  let grade = 'A';
  if (gglLoadScore > 42 || sugarPct >= 50 || sodiumPct >= 52 || satFatPct >= 58) {
    grade = 'D';
  } else if (gglLoadScore > 28 || sugarPct >= 34 || sodiumPct >= 40 || fatPct >= 36) {
    grade = 'C';
  } else if (gglLoadScore > 16 || sodiumPct >= 26 || fatPct >= 22) {
    grade = 'B';
  }

  const meta = {
    A: {
      grade: 'A',
      name: 'Nutri Level A',
      badgeText: isEn ? 'Lowest Sugar, Salt & Fat' : 'Sangat Baik · Rendah GGL',
      colorName: isEn ? 'Dark Green' : 'Hijau Tua',
      tone: 'level-a',
      message: isEn
        ? 'Lowest sugar, salt, and fat under KMK 301/2026. Great for everyday meals.'
        : 'Kandungan Gula, Garam, dan Lemak paling rendah sesuai KMK 301/2026. Nyaman untuk makan harian.',
    },
    B: {
      grade: 'B',
      name: 'Nutri Level B',
      badgeText: isEn ? 'Balanced · Moderate GGL' : 'Baik · GGL Terkendali',
      colorName: isEn ? 'Light Green' : 'Hijau Muda',
      tone: 'level-b',
      message: isEn
        ? 'Controlled sugar, salt, and fat. Pair with vegetables and plain water.'
        : 'Kandungan GGL rendah sampai sedang. Cocok rutin bila ditemani sayur dan air putih.',
    },
    C: {
      grade: 'C',
      name: 'Nutri Level C',
      badgeText: isEn ? 'Mindful · Medium-High GGL' : 'Waspada · GGL Sedang-Tinggi',
      colorName: isEn ? 'Yellow' : 'Kuning',
      tone: 'level-c',
      message: isEn
        ? 'Moderate-high sugar, salt, or fat. Keep portions balanced and add extra fiber.'
        : 'Kandungan GGL cukup tinggi. Atur frekuensi dan lengkapi dengan sayur serta buah segar.',
    },
    D: {
      grade: 'D',
      name: 'Nutri Level D',
      badgeText: isEn ? 'Limit · High Sugar, Salt or Fat' : 'Batasi · Tinggi GGL',
      colorName: isEn ? 'Red' : 'Merah',
      tone: 'level-d',
      message: isEn
        ? 'High sugar, sodium, or saturated fat. Enjoy occasionally in smaller portions.'
        : 'Tinggi Gula, Garam, atau Lemak jenuh. Nikmati sesekali saja atau kecilkan porsinya.',
    },
  };

  return {
    ...meta[grade],
    gglLoadScore,
    sugarPct,
    sodiumPct,
    fatPct,
    satFatPct,
    triggers,
  };
}

export function evaluateIsiPiringku(composition, lang = 'id') {
  const isEn = lang === 'en';
  const pokok = Number(composition?.pokok ?? 0);
  const sayur = Number(composition?.sayur ?? 0);
  const lauk = Number(composition?.lauk ?? 0);
  const buah = Number(composition?.buah ?? 0);
  const total = pokok + sayur + lauk + buah;
  if (total <= 0) {
    return {
      score: 0,
      status: isEn ? 'Not filled' : 'Belum terisi',
      missing: isEn ? ['Staples', 'Veggies', 'Protein', 'Fruit'] : ['Makanan Pokok', 'Sayuran', 'Lauk Pauk', 'Buah-buahan'],
    };
  }

  const norm = {
    pokok: (pokok / total) * 100,
    sayur: (sayur / total) * 100,
    lauk: (lauk / total) * 100,
    buah: (buah / total) * 100,
  };

  const diff =
    Math.abs(norm.pokok - ISI_PIRINGKU_TARGET.pokok) +
    Math.abs(norm.sayur - ISI_PIRINGKU_TARGET.sayur) +
    Math.abs(norm.lauk - ISI_PIRINGKU_TARGET.lauk) +
    Math.abs(norm.buah - ISI_PIRINGKU_TARGET.buah);

  const score = Math.max(0, Math.min(100, Math.round(100 - diff * 0.72)));
  const missing = [];
  if (norm.sayur < 22) missing.push(isEn ? 'Add veggies up to 1/3 plate' : 'Tambah sayur hingga 1/3 piring');
  if (norm.buah < 10) missing.push(isEn ? 'Add local fruit (1/6 plate)' : 'Lengkapi buah lokal 1/6 piring');
  if (norm.lauk < 10) missing.push(isEn ? 'Add plant/animal protein (1/6 plate)' : 'Tambah lauk protein 1/6 piring');
  if (norm.pokok < 18) missing.push(isEn ? 'Add local staple carbs (1/3 plate)' : 'Lengkapi makanan pokok 1/3 piring');

  const status =
    score >= 82
      ? isEn ? 'Aligned with Isi Piringku' : 'Selaras Isi Piringku'
      : score >= 62
        ? isEn ? 'Fairly Balanced' : 'Cukup Seimbang'
        : isEn ? 'Needs More Variety' : 'Perlu Dilengkapi';

  return { score, status, normalized: norm, missing };
}

export const PLATE_BUILDER_OPTIONS = {
  pokok: [
    { id: 'nasi-merah', name: 'Nasi Merah Lokal', nameEn: 'Local Red Rice', emoji: '🍚', gram: 150, kcal: 165, proteinG: 3.6, fiberG: 2.8, sugarG: 0.4, sodiumMg: 5, fatG: 1.2, co2eKg: 0.24, waterL: 210, localPct: 98, note: 'Karbohidrat kompleks, kaya serat & indeks glikemik rendah', noteEn: 'Complex carbs with higher fiber and gentler blood sugar impact' },
    { id: 'nasi-putih', name: 'Nasi Putih Pulen', nameEn: 'Steamed White Rice', emoji: '🍙', gram: 150, kcal: 195, proteinG: 3.5, fiberG: 0.6, sugarG: 0.2, sodiumMg: 4, fatG: 0.4, co2eKg: 0.28, waterL: 260, localPct: 95, note: 'Sumber tenaga cepat; padukan dengan sayur tinggi serat', noteEn: 'Quick everyday energy; pair with plenty of leafy veggies' },
    { id: 'ubi-jagung', name: 'Ubi & Jagung Kukus', nameEn: 'Steamed Sweet Potato & Corn', emoji: '🌽', gram: 160, kcal: 155, proteinG: 3.4, fiberG: 4.5, sugarG: 4.2, sodiumMg: 12, fatG: 0.8, co2eKg: 0.11, waterL: 95, localPct: 100, note: 'Diversifikasi pangan pokok Kemenkes & sangat rendah emisi', noteEn: 'Local non-rice staple with high fiber and ultra-low emissions' },
    { id: 'singkong-rebus', name: 'Singkong & Kentang Rebus', nameEn: 'Boiled Cassava & Potato', emoji: '🥔', gram: 160, kcal: 170, proteinG: 2.6, fiberG: 3.4, sugarG: 1.8, sodiumMg: 15, fatG: 0.5, co2eKg: 0.09, waterL: 85, localPct: 100, note: 'Pangan lokal tahan iklim & super rendah jejak air', noteEn: 'Climate-resilient root staple with tiny water footprint' },
  ],
  lauk: [
    { id: 'tempe-tahu', name: 'Tempe Bacem & Tahu Kukus', nameEn: 'Braised Tempe & Steamed Tofu', emoji: '🫘', gram: 100, kcal: 168, proteinG: 15.5, fiberG: 4.2, sugarG: 3.5, sodiumMg: 260, fatG: 6.5, co2eKg: 0.16, waterL: 165, localPct: 92, plant: true, note: 'Protein nabati unggulan rendah karbon & kaya isoflavon', noteEn: 'Low-carbon fermented plant protein rich in minerals' },
    { id: 'ikan-kembung', name: 'Ikan Kembung Bakar', nameEn: 'Grilled Local Mackerel', emoji: '🐟', gram: 85, kcal: 158, proteinG: 19.2, fiberG: 0, sugarG: 0.5, sodiumMg: 290, fatG: 7.4, co2eKg: 0.42, waterL: 240, localPct: 96, plant: false, note: 'Protein hewani lokal kaya Omega-3 anjuran Kemenkes', noteEn: 'Local fish rich in Omega-3 recommended by Kemenkes' },
    { id: 'telur-balado', name: 'Telur Rebus Sambal Tomat', nameEn: 'Boiled Egg with Tomato Chili', emoji: '🥚', gram: 80, kcal: 142, proteinG: 11.4, fiberG: 1.1, sugarG: 2.0, sodiumMg: 280, fatG: 9.2, co2eKg: 0.34, waterL: 210, localPct: 95, plant: false, note: 'Protein lengkap terjangkau untuk semua usia', noteEn: 'Affordable complete protein suitable for every age' },
    { id: 'ayam-panggang', name: 'Ayam Panggang Rempah', nameEn: 'Herb-Roasted Chicken Fillet', emoji: '🍗', gram: 85, kcal: 174, proteinG: 21.0, fiberG: 0.4, sugarG: 1.5, sodiumMg: 340, fatG: 7.8, co2eKg: 0.62, waterL: 360, localPct: 90, plant: false, note: 'Tinggi protein tanpa kulit; lebih sehat dibanding goreng tepung', noteEn: 'Lean roasted poultry without heavy batter frying' },
  ],
  sayur: [
    { id: 'bayam-wortel', name: 'Sayur Bening Bayam & Wortel', nameEn: 'Clear Spinach & Carrot Soup', emoji: '🥬', gram: 150, kcal: 48, proteinG: 2.8, fiberG: 4.8, sugarG: 2.1, sodiumMg: 220, fatG: 0.6, co2eKg: 0.08, waterL: 55, localPct: 100, note: 'Kaya zat besi & vitamin A tanpa minyak berlebih', noteEn: 'Rich in iron and vitamin A with virtually no oil' },
    { id: 'tumis-kangkung-buncis', name: 'Tumis Kangkung & Buncis', nameEn: 'Water Spinach & Green Beans', emoji: '🥦', gram: 150, kcal: 68, proteinG: 3.1, fiberG: 5.2, sugarG: 1.8, sodiumMg: 290, fatG: 3.2, co2eKg: 0.09, waterL: 62, localPct: 100, note: 'Sayuran hijau segar lokal rendah karbon & tinggi serat', noteEn: 'Crisp local green veggies with low carbon impact' },
    { id: 'urap-nusantara', name: 'Urap Sayur Nusantara', nameEn: 'Mixed Veggie Coconut Urap', emoji: '🥗', gram: 150, kcal: 96, proteinG: 3.5, fiberG: 6.0, sugarG: 2.4, sodiumMg: 260, fatG: 5.2, co2eKg: 0.11, waterL: 78, localPct: 100, note: '4 jenis sayur lokal rebus dengan kelapa parut segar', noteEn: 'Four local steamed vegetables tossed with fresh coconut' },
    { id: 'capcay-kuah', name: 'Capcay Kuah Brokoli', nameEn: 'Broccoli & Mushroom Broth', emoji: '🍄', gram: 150, kcal: 74, proteinG: 3.8, fiberG: 4.6, sugarG: 2.6, sodiumMg: 330, fatG: 2.8, co2eKg: 0.12, waterL: 74, localPct: 92, note: 'Beragam vitamin & mineral untuk daya tahan tubuh', noteEn: 'Diverse micronutrients to support daily immunity' },
  ],
  buah: [
    { id: 'pepaya', name: 'Pepaya Potong Lokal', nameEn: 'Fresh Local Papaya', emoji: '🥭', gram: 100, kcal: 43, proteinG: 0.5, fiberG: 2.1, sugarG: 7.8, sodiumMg: 8, fatG: 0.2, co2eKg: 0.05, waterL: 42, localPct: 100, note: 'Tinggi vitamin C & A serta melancarkan pencernaan', noteEn: 'Rich in vitamins C and A for smooth digestion' },
    { id: 'pisang', name: 'Pisang Ambon Lokal', nameEn: 'Local Sweet Banana', emoji: '🍌', gram: 100, kcal: 89, proteinG: 1.1, fiberG: 2.6, sugarG: 10.5, sodiumMg: 2, fatG: 0.3, co2eKg: 0.06, waterL: 58, localPct: 100, note: 'Sumber kalium alami untuk tekanan darah stabil', noteEn: 'Natural potassium for steady blood pressure and energy' },
    { id: 'semangka-melon', name: 'Semangka & Melon Segar', nameEn: 'Watermelon & Melon Slices', emoji: '🍉', gram: 110, kcal: 38, proteinG: 0.7, fiberG: 1.4, sugarG: 6.8, sodiumMg: 6, fatG: 0.2, co2eKg: 0.05, waterL: 38, localPct: 100, note: 'Kandungan air tinggi membantu hidrasi iklim tropis', noteEn: 'High water content ideal for warm tropical days' },
    { id: 'jeruk-lokal', name: 'Jeruk Siam Nusantara', nameEn: 'Indonesian Tangerine', emoji: '🍊', gram: 100, kcal: 47, proteinG: 0.9, fiberG: 2.4, sugarG: 8.2, sodiumMg: 2, fatG: 0.1, co2eKg: 0.06, waterL: 48, localPct: 98, note: 'Vitamin C membantu penyerapan zat besi nabati', noteEn: 'Vitamin C boosts absorption of plant-based iron' },
  ],
  minuman: [
    { id: 'air-putih', name: 'Air Putih (1-2 Gelas)', nameEn: 'Plain Water (1-2 Cups)', emoji: '💧', kcal: 0, proteinG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0, fatG: 0, co2eKg: 0.01, waterL: 5, localPct: 100, note: 'Pilihan terbaik Nutri Level A, target 8 gelas per hari', noteEn: 'Best Nutri Level A hydration, aim for 8 cups daily' },
    { id: 'teh-tawar', name: 'Teh Hijau / Melati Tawar', nameEn: 'Unsweetened Jasmine Tea', emoji: '🍵', kcal: 2, proteinG: 0, fiberG: 0, sugarG: 0, sodiumMg: 4, fatG: 0, co2eKg: 0.03, waterL: 28, localPct: 100, note: 'Antioksidan alami, 0 gram gula tambahan', noteEn: 'Natural antioxidants with zero added sugar' },
    { id: 'es-teh-manis', name: 'Es Teh Manis (Gula Penuh)', nameEn: 'Sweet Iced Tea (Full Sugar)', emoji: '🧋', kcal: 135, proteinG: 0, fiberG: 0, sugarG: 28, sodiumMg: 15, fatG: 0, co2eKg: 0.09, waterL: 72, localPct: 90, note: 'Waspada KMK 301/2026: 1 gelas menghabiskan 56% batas gula harian', noteEn: 'KMK 301/2026 alert: one glass uses 56% of daily sugar cap' },
  ],
};

export const FOUR_PILLARS_KEMENKES = [
  {
    id: 'pilar-1',
    title: '1. Mengonsumsi Anekaragam Pangan',
    titleEn: '1. Eat a Diverse Range of Foods',
    tone: 'mint',
    detail: 'Terapkan Isi Piringku setiap makan: 1/3 makanan pokok lokal, 1/3 sayuran, 1/6 lauk protein, dan 1/6 buah segar.',
    detailEn: 'Follow Isi Piringku each meal: 1/3 local staples, 1/3 vegetables, 1/6 protein, and 1/6 fresh fruit.',
  },
  {
    id: 'pilar-2',
    title: '2. Membiasakan Perilaku Hidup Bersih',
    titleEn: '2. Practice Clean & Safe Habits',
    tone: 'sky',
    detail: 'Cuci tangan pakai sabun dengan air mengalir (CTPS) sebelum makan dan pilih pangan yang higienis.',
    detailEn: 'Wash hands with soap and clean running water before eating and choose hygienic food.',
  },
  {
    id: 'pilar-3',
    title: '3. Melakukan Aktivitas Fisik',
    titleEn: '3. Move Joyfully Every Day',
    tone: 'peach',
    detail: 'Bergerak aktif minimal 30 menit sehari seperti jalan cepat, bersepeda, atau peregangan sesuai kemampuan tubuh.',
    detailEn: 'Aim for at least 30 minutes of comfortable daily movement like brisk walking, cycling, or stretching.',
  },
  {
    id: 'pilar-4',
    title: '4. Memantau Berat Badan Secara Teratur',
    titleEn: '4. Check Growth & Balance Gently',
    tone: 'lavender',
    detail: 'Jaga berat badan dan IMT di kisaran sehat Kemenkes (18,5-25,0 kg/m²) untuk mencegah penyakit tidak menular.',
    detailEn: 'Monitor your Kemenkes BMI range (18.5-25.0 kg/m²) gently to support long-term vitality.',
  },
];

export const TEN_GIZI_SEIMBANG_MESSAGES = [
  { id: 1, title: 'Syukuri dan nikmati anekaragam makanan', titleEn: 'Enjoy diverse foods mindfully', tag: 'Anti-FLW', summary: 'Ambil porsi sesuai kebutuhan dan habiskan makanan untuk menekan sampah pangan.', summaryEn: 'Take portions you can finish to honor farmers and reduce food waste.' },
  { id: 2, title: 'Banyak makan sayuran dan cukup buah-buahan', titleEn: 'Eat plenty of veggies and fruits', tag: 'Isi Piringku', summary: 'Target Kemenkes: 400 g sayur dan buah per hari (setengah piring makan).', summaryEn: 'Aim for 400 g of vegetables and fruits daily (half of every plate).' },
  { id: 3, title: 'Biasakan mengonsumsi lauk berprotein tinggi', titleEn: 'Include protein at every meal', tag: 'Protein', summary: 'Padukan protein nabati lokal (tempe, tahu, kacang) dan hewani (ikan, telur).', summaryEn: 'Combine local plant protein (tempe, tofu, beans) with fish or eggs.' },
  { id: 4, title: 'Variasikan makanan pokok lokal Nusantara', titleEn: 'Vary your staple carbohydrates', tag: 'TKPI Lokal', summary: 'Ganti nasi putih sesekali dengan nasi merah, jagung, ubi, singkong, atau sagu.', summaryEn: 'Rotate white rice with red rice, corn, sweet potato, cassava, or sago.' },
  { id: 5, title: 'Batasi manis, asin, dan lemak (G4 G1 L5)', titleEn: 'Limit sugar, salt, and fat (G4 G1 L5)', tag: 'G4 G1 L5', summary: 'Maksimal per hari: Gula 50 g (4 sdm), Garam 5 g (1 sdt), Lemak 67 g (5 sdm).', summaryEn: 'Daily cap: max 50 g sugar (4 tbsp), 5 g salt (1 tsp), and 67 g fat (5 tbsp).' },
  { id: 6, title: 'Biasakan sarapan pagi bergizi', titleEn: 'Start your day with breakfast', tag: 'Energi', summary: 'Sarapan membantu konsentrasi bekerja atau belajar dan menjaga energi stabil.', summaryEn: 'Breakfast supports focus and steady energy across the morning.' },
  { id: 7, title: 'Minum air putih cukup dan aman', titleEn: 'Drink plenty of plain water', tag: '8 Gelas', summary: 'Minimal 8 gelas (~2 liter) per hari; kurangi minuman manis kemasan.', summaryEn: 'Drink around 8 cups (~2 L) daily and cut back on sweetened drinks.' },
  { id: 8, title: 'Baca label gizi & Nutri Level 2026', titleEn: 'Read 2026 Nutri Level labels', tag: 'KMK 301/2026', summary: 'Cek peringkat Nutri Level A-D dan kandungan GGL sebelum membeli siap saji.', summaryEn: 'Check Nutri Level A-D ratings before buying ready-to-eat drinks and meals.' },
  { id: 9, title: 'Cuci tangan pakai sabun (CTPS)', titleEn: 'Wash hands with soap', tag: 'PHBS', summary: 'Mencegah infeksi pencernaan yang menghambat penyerapan zat gizi.', summaryEn: 'Clean hands help protect digestion and nutrient absorption.' },
  { id: 10, title: 'Aktif bergerak & pantau IMT sehat', titleEn: 'Stay active & track healthy balance', tag: 'IMT 18,5-25', summary: 'Aktivitas fisik 30 menit sehari membantu menjaga kebugaran semua usia.', summaryEn: 'Daily movement supports strength and heart health at every age.' },
];

export const CURRICULUM_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    topic: 'Kemenkes 2026 · KMK 301/2026',
    topicEn: 'Kemenkes 2026 · KMK 301/2026',
    question: 'Menurut KMK No. HK.01.07/MENKES/301/2026, label Nutri Level manakah yang menandakan kadar Gula, Garam, dan Lemak paling rendah?',
    questionEn: 'Under Kemenkes Decree 301/2026, which Nutri Level badge indicates the lowest sugar, salt, and fat?',
    options: ['Level A (Hijau Tua)', 'Level B (Hijau Muda)', 'Level C (Kuning)', 'Level D (Merah)'],
    optionsEn: ['Level A (Dark Green)', 'Level B (Light Green)', 'Level C (Yellow)', 'Level D (Red)'],
    answerIndex: 0,
    explanation: 'KMK 301/2026 menetapkan Level A (Hijau Tua) sebagai kadar GGL terendah dan Level D (Merah) tertinggi.',
    explanationEn: 'KMK 301/2026 defines Level A (Dark Green) as the lowest GGL tier and Level D (Red) as the highest.',
  },
  {
    id: 'q2',
    topic: 'Rumus G4 G1 L5',
    topicEn: 'G4 G1 L5 Rule',
    question: 'Berapakah batas maksimal harian Gula, Garam, dan Lemak (G4 G1 L5) menurut Kemenkes RI?',
    questionEn: 'What are the daily Kemenkes RI limits for Sugar, Salt, and Fat (G4 G1 L5)?',
    options: [
      'Gula 100g, Garam 10g, Lemak 90g',
      'Gula 50g (4 sdm), Garam 5g (1 sdt), Lemak 67g (5 sdm)',
      'Gula 25g, Garam 2g, Lemak 30g',
      'Gula 75g, Garam 8g, Lemak 80g',
    ],
    optionsEn: [
      'Sugar 100g, Salt 10g, Fat 90g',
      'Sugar 50g (4 tbsp), Salt 5g (1 tsp), Fat 67g (5 tbsp)',
      'Sugar 25g, Salt 2g, Fat 30g',
      'Sugar 75g, Salt 8g, Fat 80g',
    ],
    answerIndex: 1,
    explanation: 'Rumus G4 G1 L5 Kemenkes RI adalah Gula maks 50g (4 sdm), Garam maks 5g (1 sdt / 2.000 mg Na), dan Lemak maks 67g (5 sdm).',
    explanationEn: 'The G4 G1 L5 rule sets daily caps at 50g sugar (4 tbsp), 5g salt (1 tsp / 2,000 mg Na), and 67g fat (5 tbsp).',
  },
  {
    id: 'q3',
    topic: 'Isi Piringku',
    topicEn: 'Isi Piringku Plate',
    question: 'Dalam pedoman Isi Piringku Kemenkes RI, bagaimana proporsi ideal satu piring makan utama?',
    questionEn: 'In Kemenkes Isi Piringku, what is the ideal proportion of a single balanced plate?',
    options: [
      '1/2 Makanan Pokok, 1/2 Lauk',
      '1/3 Makanan Pokok, 1/3 Sayuran, 1/6 Lauk Pauk, 1/6 Buah',
      '2/3 Makanan Pokok, 1/3 Sayur tanpa buah',
      '1/4 Pokok, 1/4 Lauk, 1/2 Gorengan',
    ],
    optionsEn: [
      '1/2 Staples, 1/2 Protein',
      '1/3 Staples, 1/3 Vegetables, 1/6 Protein, 1/6 Fruit',
      '2/3 Staples, 1/3 Veggies without fruit',
      '1/4 Staples, 1/4 Protein, 1/2 Fried snacks',
    ],
    answerIndex: 1,
    explanation: 'Setengah piring diisi sayur (1/3) & buah (1/6); setengah lainnya diisi makanan pokok (1/3) & lauk pauk (1/6).',
    explanationEn: 'Half the plate holds veggies (1/3) and fruit (1/6); the other half holds staples (1/3) and protein (1/6).',
  },
  {
    id: 'q4',
    topic: 'ESG · OJK TKBI Versi 3 (2026)',
    topicEn: 'ESG · OJK TKBI Version 3 (2026)',
    question: 'Dalam Taksonomi Keuangan Berkelanjutan Indonesia (TKBI) Versi 3 OJK, apa 3 klasifikasi aktivitas keberlanjutan?',
    questionEn: 'In OJK’s Indonesia Sustainable Finance Taxonomy (TKBI v3), what are the 3 activity classifications?',
    options: [
      'Bronze, Silver, Gold',
      'Hijau (Sandi 3), Transisi (Sandi 2), Tidak Memenuhi (Sandi 1)',
      'Rendah, Menengah, Tinggi',
      'Lokal, Nasional, Global',
    ],
    optionsEn: [
      'Bronze, Silver, Gold',
      'Green (Code 3), Transition (Code 2), Unclassified / Needs Improvement (Code 1)',
      'Low, Medium, High',
      'Local, National, Global',
    ],
    answerIndex: 1,
    explanation: 'TKBI Versi 3 (Februari 2026) menilai sektor pangan/pertanian dan limbah ke dalam kategori Hijau, Transisi, atau Tidak Memenuhi.',
    explanationEn: 'TKBI v3 (2026) classifies food, agriculture, and waste activities as Green, Transition, or Unclassified.',
  },
  {
    id: 'q5',
    topic: 'ESG · Bappenas FLW 2045',
    topicEn: 'ESG · Bappenas FLW 2045',
    question: 'Menurut kajian Bappenas, berapa rata-rata sumbangan Food Loss & Waste (FLW) terhadap emisi gas rumah kaca Indonesia?',
    questionEn: 'According to Bappenas, roughly what share of Indonesia’s GHG emissions comes from Food Loss & Waste?',
    options: ['Sekitar 1,2%', 'Sekitar 7,3%', 'Sekitar 25%', 'Tidak ada pengaruh'],
    optionsEn: ['About 1.2%', 'About 7.3%', 'About 25%', 'Zero impact'],
    answerIndex: 1,
    explanation: 'Sampah pangan menyumbang sekitar 7,3% emisi GRK nasional. Menghabiskan porsi makan adalah langkah ESG yang nyata.',
    explanationEn: 'Food waste contributes roughly 7.3% of Indonesia’s GHG emissions. Finishing your portion makes a real difference.',
  },
  {
    id: 'q6',
    topic: 'TKPI Indonesia',
    topicEn: 'TKPI Indonesia',
    question: 'Apa fungsi utama Tabel Komposisi Pangan Indonesia (TKPI) Kemenkes RI?',
    questionEn: 'What is the main role of Kemenkes RI’s TKPI (Indonesian Food Composition Table)?',
    options: [
      'Mengetahui harga eceran makanan di pasar',
      'Menjadi acuan resmi energi, makro, mineral (Ca, Fe), dan vitamin bahan pangan Nusantara',
      'Mengukur berat kemasan plastik',
      'Menggantikan label halal',
    ],
    optionsEn: [
      'Listing supermarket retail prices',
      'Providing official energy, macro, mineral (Ca, Fe), and vitamin values for Indonesian foods',
      'Weighing plastic food packaging',
      'Replacing halal certification',
    ],
    answerIndex: 1,
    explanation: 'TKPI mencatat nilai gizi terstandar berbagai pangan tunggal dan olahan Indonesia sebagai dasar perhitungan AKG.',
    explanationEn: 'TKPI provides standardized nutrient values across local Indonesian ingredients and dishes for RDA planning.',
  },
  {
    id: 'q7',
    topic: 'ESG · Pilar E',
    topicEn: 'ESG · Pillar E',
    question: 'Lauk Nusantara manakah yang memiliki emisi karbon (CO₂e) dan jejak air paling rendah per porsi?',
    questionEn: 'Which Indonesian protein dish has the lowest carbon emissions and water footprint per serving?',
    options: ['Rendang Daging Sapi', 'Tempe & Tahu Lokal', 'Steak Daging Impor', 'Sosis Olahan'],
    optionsEn: ['Beef Rendang', 'Local Tempe & Tofu', 'Imported Beef Steak', 'Processed Sausage'],
    answerIndex: 1,
    explanation: 'Tempe dan tahu lokal memiliki emisi karbon < 0,3 kg CO₂e per porsi, jauh lebih rendah dibanding daging ruminansia.',
    explanationEn: 'Local tempe and tofu produce under 0.3 kg CO₂e per serving, far lower than ruminant red meats.',
  },
  {
    id: 'q8',
    topic: 'ESG · Pilar G',
    topicEn: 'ESG · Pillar G',
    question: 'Apa peran Pilar Tata Kelola (Governance) sesuai POJK 51, PSPK 1-2, dan KMK 301/2026?',
    questionEn: 'What does the Governance (G) pillar ensure under POJK 51, PSPK 1-2, and KMK 301/2026?',
    options: [
      'Transparansi data GGL/Nutri Level, ketertelusuran sumber, dan pencegahan greenwashing',
      'Menghilangkan informasi gizi pada menu',
      'Hanya berlaku untuk restoran luar negeri',
      'Melarang makanan tradisional',
    ],
    optionsEn: [
      'Transparent GGL/Nutri Level labels, source traceability, and anti-greenwashing',
      'Hiding nutrition facts from menus',
      'Applying only to foreign restaurant chains',
      'Banning traditional dishes',
    ],
    answerIndex: 0,
    explanation: 'Pilar Governance menuntut pelaporan jujur berbasis bukti untuk melindungi konsumen dari greenwashing dan risiko PTM.',
    explanationEn: 'Governance requires honest, verifiable disclosure to protect consumers from greenwashing and diet-related risks.',
  },
];
