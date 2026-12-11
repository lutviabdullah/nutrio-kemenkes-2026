// Interactive Curriculum Modules & Applicable Challenges (Kemenkes 2026 & ESG Indonesia)
// Bilingual (ID & EN), inclusive, practical, and directly synced with daily meal logs and ESG actions.

import { GGL_DAILY_LIMITS } from './kemenkesCurriculum.js';

export const CHALLENGE_PACK_CODE = 'CH-ALL';

export const CURRICULUM_MODULES = [
  {
    id: 'mod-ggl',
    order: 1,
    tone: 'mint',
    regulation: 'KMK 301/2026',
    shortLabel: '1. G4 G1 L5',
    shortLabelEn: '1. G4 G1 L5',
    title: 'Nutri Level A-D & Batas G4 G1 L5',
    titleEn: 'Nutri Level A-D & G4 G1 L5 Limits',
    summary: 'Pahami cara membaca peringkat gizi A-D pada hidangan siap saji dan menjaga gula, garam, serta lemak harian tetap nyaman.',
    summaryEn: 'Read A-D nutrition badges at a glance and keep daily sugar, salt, and fat within comfortable bounds.',
    durationMin: 3,
    keyPoints: [
      {
        title: 'Arti Warna Nutri Level A hingga D',
        titleEn: 'What Nutri Level A to D Colors Mean',
        detail: 'Level A (Hijau Tua) dan Level B (Hijau Muda) menandakan gula, natrium, dan lemak jenuh rendah. Level C (Kuning) serta D (Merah) mengajak kita mengatur porsi atau melengkapinya dengan sayur.',
        detailEn: 'Level A (Dark Green) and B (Light Green) signal lower sugar, sodium, and saturated fat. Level C (Yellow) and D (Red) invite smaller portions paired with fresh veggies.',
      },
      {
        title: 'Patokan Mudah G4 G1 L5',
        titleEn: 'The Simple G4 G1 L5 Daily Rule',
        detail: 'Batas anjuran Kemenkes per orang dewasa per hari: Gula maksimal 50 g (4 sendok makan), Garam 5 g (1 sendok teh atau 2.000 mg natrium), dan Lemak total 67 g (5 sendok makan).',
        detailEn: 'Daily Kemenkes adult guide: max 50 g sugar (4 tbsp), 5 g salt (1 tsp or 2,000 mg sodium), and 67 g fat (5 tbsp).',
      },
      {
        title: 'Trik Minuman Harian Rendah Gula',
        titleEn: 'Smart Everyday Drink Swaps',
        detail: 'Satu gelas es teh manis atau kopi gula aren penuh bisa menghabiskan lebih dari separuh batas gula harian. Ganti dengan air putih, teh tawar, atau minta kurang gula.',
        detailEn: 'A single full-sugar iced tea or palm-sugar coffee uses over half your daily sugar budget. Swap for water, unsweetened tea, or ask for less syrup.',
      },
    ],
    mythFact: {
      myth: 'Mitos: Makanan atau minuman yang tidak terasa manis pasti aman dari batas GGL harian.',
      mythEn: 'Myth: Foods that do not taste sweet are automatically low in sugar, salt, and fat.',
      fact: 'Fakta: Banyak kuah gurih, gorengan krispi, dan bumbu kemasan menyumbang natrium serta lemak jenuh tinggi tanpa rasa manis.',
      factEn: 'Fact: Many savory broths, battered fried foods, and sauces carry high sodium and saturated fat even with zero sweetness.',
    },
    microCheck: {
      question: 'Batas harian Gula, Garam, dan Lemak (G4 G1 L5) menurut Kemenkes RI adalah?',
      questionEn: 'What are the daily Sugar, Salt, and Fat caps under the Kemenkes G4 G1 L5 rule?',
      options: [
        'Gula 50 g, Garam 5 g (2.000 mg natrium), Lemak 67 g',
        'Gula 100 g, Garam 12 g, Lemak 95 g',
        'Gula 15 g, Garam 1 g, Lemak 20 g',
      ],
      optionsEn: [
        '50 g sugar, 5 g salt (2,000 mg sodium), 67 g fat',
        '100 g sugar, 12 g salt, 95 g fat',
        '15 g sugar, 1 g salt, 20 g fat',
      ],
      answerIndex: 0,
      explanation: 'Tepat! G4 = 4 sdm gula (50 g), G1 = 1 sdt garam (5 g / 2.000 mg natrium), L5 = 5 sdm lemak (67 g).',
      explanationEn: 'Spot on. G4 = 4 tbsp sugar (50 g), G1 = 1 tsp salt (5 g / 2,000 mg sodium), and L5 = 5 tbsp fat (67 g).',
    },
    challenge: {
      code: 'CH-GGL',
      title: 'Tantangan Cerdas GGL & Nutri Level',
      titleEn: 'Smart GGL & Nutri Level Challenge',
      goal: 'Catat minimal 2 menu Nutri Level A atau B hari ini dan jaga total Gula <= 50g, Natrium <= 2000mg, serta Lemak <= 67g.',
      goalEn: 'Log at least 2 Nutri Level A or B meals today while staying within Sugar <= 50g, Sodium <= 2000mg, and Fat <= 67g.',
      badge: 'Penjaga GGL',
      badgeEn: 'GGL Guardian',
      targetPage: 'scan',
      ctaLabel: 'Foto AI',
      ctaLabelEn: 'AI Snap',
      steps: [
        {
          id: 'ggl-1',
          text: 'Foto atau catat 2 hidangan berlabel Nutri Level A atau B ke Jurnal Hari Ini.',
          textEn: 'Snap or log 2 dishes rated Nutri Level A or B into Today’s Log.',
        },
        {
          id: 'ggl-2',
          text: 'Pilih minuman tawar atau kurang gula sebagai pendamping makan.',
          textEn: 'Choose plain water, unsweetened tea, or less-sugar drinks with meals.',
        },
        {
          id: 'ggl-3',
          text: 'Pantau bar G4 G1 L5 di Beranda agar seluruh indikator tetap di zona Aman.',
          textEn: 'Keep the Home G4 G1 L5 progress bars inside the green Good zone.',
        },
      ],
    },
  },
  {
    id: 'mod-piring',
    order: 2,
    tone: 'apricot',
    regulation: 'Permenkes 41/2014 & 28/2019',
    shortLabel: '2. Piringku',
    shortLabelEn: '2. My Plate',
    title: 'Isi Piringku & 4 Pilar Gizi Seimbang',
    titleEn: 'Isi Piringku & 4 Balanced Pillars',
    summary: 'Susun porsi piring makan harian yang ramah tubuh untuk semua usia: sepertiga pokok, sepertiga sayur, seperenam lauk, seperenam buah.',
    summaryEn: 'Build inclusive, joyful plates for every age: one-third staples, one-third veggies, one-sixth protein, one-sixth fruit.',
    durationMin: 3,
    keyPoints: [
      {
        title: 'Formula Visual Isi Piringku',
        titleEn: 'The Visual Isi Piringku Formula',
        detail: 'Setengah piring diisi sayuran (1/3) dan buah lokal (1/6) sebagai sumber serat, vitamin C, dan mineral. Setengah lainnya diisi makanan pokok (1/3) dan lauk berprotein (1/6).',
        detailEn: 'Fill half your plate with vegetables (1/3) and fruit (1/6) for fiber and vitamins, and the other half with staples (1/3) and protein (1/6).',
      },
      {
        title: '4 Pilar Seimbang Kemenkes',
        titleEn: '4 Kemenkes Balanced Pillars',
        detail: 'Makan beragam pangan, cuci tangan pakai sabun (CTPS), gerak aktif minimal 30 menit sehari, serta memantau berat badan dan IMT dengan nyaman.',
        detailEn: 'Eat varied foods, wash hands with soap before meals, move joyfully for 30 minutes daily, and check balance gently.',
      },
      {
        title: 'Hidrasi Tropis 8 Gelas',
        titleEn: '8 Cups Tropical Hydration',
        detail: 'Air putih mendukung konsentrasi dan penyerapan zat gizi mikro tanpa menambah kalori atau beban emisi kemasan.',
        detailEn: 'Plain water keeps focus sharp and aids nutrient absorption without extra sugar or packaging waste.',
      },
    ],
    mythFact: {
      myth: 'Mitos: Makan sehat berarti hanya makan nasi sangat sedikit dan menghindari karbohidrat sama sekali.',
      mythEn: 'Myth: Balanced eating means skipping staples or cutting out all carbohydrates.',
      fact: 'Fakta: Isi Piringku tetap menyediakan 1/3 porsi makanan pokok lokal sebagai energi utama otak dan aktivitas harian.',
      factEn: 'Fact: Isi Piringku allocates 1/3 of your plate to local staple carbs to fuel steady energy and daily focus.',
    },
    microCheck: {
      question: 'Menurut pedoman Isi Piringku Kemenkes, setengah piring makan idealnya diisi oleh?',
      questionEn: 'Under Kemenkes Isi Piringku, what should fill half of every main plate?',
      options: [
        'Sayuran (1/3 piring) dan buah-buahan (1/6 piring)',
        'Hanya nasi putih dan kerupuk',
        'Minuman manis dan gorengan saja',
      ],
      optionsEn: [
        'Vegetables (1/3 plate) and fresh fruit (1/6 plate)',
        'Only white rice and crackers',
        'Sweetened drinks and fried snacks only',
      ],
      answerIndex: 0,
      explanation: 'Benar! Setengah piring sayur dan buah memasok serat serta vitamin C agar penyerapan zat besi lebih optimal.',
      explanationEn: 'Right. Half a plate of veggies and fruit boosts fiber and vitamin C to aid iron absorption.',
    },
    challenge: {
      code: 'CH-PIRING',
      title: 'Tantangan Rakit Isi Piringku',
      titleEn: 'Isi Piringku Builder Challenge',
      goal: 'Gunakan fitur Rakit Isi Piringku untuk mencatat 1 piring seimbang hari ini atau capai minimal 15 g serat harian.',
      goalEn: 'Use the Isi Piringku builder to log 1 balanced plate today or reach at least 15 g daily fiber.',
      badge: 'Arsitek Piringku',
      badgeEn: 'Plate Architect',
      targetPage: 'home',
      ctaLabel: 'Rakit Piring',
      ctaLabelEn: 'Build Plate',
      steps: [
        {
          id: 'piring-1',
          text: 'Buka Rakit Isi Piringku di Beranda dan susun 1/3 pokok, 1/3 sayur, 1/6 lauk, 1/6 buah.',
          textEn: 'Open Build Isi Piringku on Home and compose staples, veggies, protein, and fruit.',
        },
        {
          id: 'piring-2',
          text: 'Tekan Catat pada Rakit Isi Piringku untuk menyimpan kombinasi piring Anda.',
          textEn: 'Tap Log inside the plate builder to save your custom balanced plate.',
        },
        {
          id: 'piring-3',
          text: 'Cuci tangan pakai sabun sebelum makan dan minum air putih cukup hari ini.',
          textEn: 'Wash hands with soap before eating and drink plain water throughout the day.',
        },
      ],
    },
  },
  {
    id: 'mod-tkpi',
    order: 3,
    tone: 'sky',
    regulation: 'TKPI Kemenkes RI',
    shortLabel: '3. TKPI Lokal',
    shortLabelEn: '3. Local TKPI',
    title: 'Ragam Pangan Lokal & Data TKPI Indonesia',
    titleEn: 'Indonesian Food Diversity & TKPI Data',
    summary: 'Kenali 9 golongan Tabel Komposisi Pangan Indonesia (TKPI) dan kekayaan pangan daerah dari Sabang hingga Merauke.',
    summaryEn: 'Explore the 9 Indonesian Food Composition Table (TKPI) groups and regional dishes from Sumatra to Papua.',
    durationMin: 4,
    keyPoints: [
      {
        title: 'Diversifikasi Makanan Pokok Nusantara',
        titleEn: 'Diverse Regional Staples',
        detail: 'Selain beras putih, TKPI memuat beras merah, jagung (Madura/NTT), sagu & papeda (Papua/Maluku), ubi ungu, dan singkong yang tahan iklim serta rendah emisi air.',
        detailEn: 'Beyond white rice, TKPI tracks red rice, corn, sago papeda (Papua/Maluku), purple sweet potato, and climate-resilient cassava.',
      },
      {
        title: 'Lauk Lokal Kaya Mikronutrien',
        titleEn: 'Micronutrient-Rich Local Proteins',
        detail: 'Ikan kembung & cakalang memasok protein serta kalsium tinggi, sementara tempe, tahu, dan daun kelor atau kangkung kaya zat besi dan serat.',
        detailEn: 'Local mackerel and skipjack deliver lean protein and calcium, while tempe, tofu, and leafy greens supply iron and fiber.',
      },
      {
        title: 'Dukungan Sosial Petani & UMKM',
        titleEn: 'Backing Local Farmers & SMEs',
        detail: 'Memilih menu dengan bahan baku lokal >= 90% memperkuat rantai pasok petani Nusantara dan memangkas emisi angkut jarak jauh.',
        detailEn: 'Picking dishes with >= 90% Indonesian-grown ingredients supports small farmers while cutting long-haul transport carbon.',
      },
    ],
    mythFact: {
      myth: 'Mitos: Gizi terbaik hanya berasal dari bahan pangan atau makanan super (superfood) impor yang mahal.',
      mythEn: 'Myth: High nutrition requires expensive imported superfoods.',
      fact: 'Fakta: Menurut TKPI Kemenkes, tempe, ikan kembung, bayam, dan buah pepaya lokal menyamai atau melampaui nilai gizi bahan impor.',
      factEn: 'Fact: Kemenkes TKPI data shows local tempe, mackerel, spinach, and papaya rival or exceed costly imported alternatives.',
    },
    microCheck: {
      question: 'Hidangan pokok Nusantara manakah yang termasuk pangan non-beras lokal berjejak karbon rendah di TKPI?',
      questionEn: 'Which regional Indonesian staple is a low-carbon local alternative to white rice in TKPI?',
      options: [
        'Sagu Papeda, Nasi Jagung, dan Ubi Ungu Kukus',
        'Roti gandum impor dengan mentega kemasan',
        'Mi instan cup impor',
      ],
      optionsEn: [
        'Sago Papeda, Corn Rice, and Steamed Purple Sweet Potato',
        'Imported wheat pastry with packaged butter',
        'Imported instant cup noodles',
      ],
      answerIndex: 0,
      explanation: 'Tepat! Sagu, jagung, singkong, dan ubi jalar merupakan keragaman pangan lokal unggulan TKPI Kemenkes.',
      explanationEn: 'Correct. Sago, corn, cassava, and sweet potato celebrate regional Indonesian food biodiversity.',
    },
    challenge: {
      code: 'CH-LOKAL',
      title: 'Tantangan Eksplorasi TKPI Lokal',
      titleEn: 'Local TKPI Explorer Challenge',
      goal: 'Catat minimal 2 hidangan Nusantara dengan bahan lokal >= 90% atau dari 2 kelompok pangan TKPI yang berbeda.',
      goalEn: 'Log at least 2 Indonesian dishes with >= 90% local sourcing or spanning 2 distinct TKPI food groups.',
      badge: 'Sahabat TKPI',
      badgeEn: 'TKPI Explorer',
      targetPage: 'catalog',
      ctaLabel: 'Buka TKPI',
      ctaLabelEn: 'Open TKPI',
      steps: [
        {
          id: 'tkpi-1',
          text: 'Jelajahi tab TKPI dan filter minimal 1 kelompok pangan daerah (misalnya Umbi & Sagu atau Ikan).',
          textEn: 'Open the TKPI catalog and filter a regional group such as Tubers & Sago or Seafood.',
        },
        {
          id: 'tkpi-2',
          text: 'Catat 2 hidangan dari kelompok TKPI berbeda ke jurnal hari ini.',
          textEn: 'Log 2 meals from different TKPI groups into Today’s Meal Log.',
        },
        {
          id: 'tkpi-3',
          text: 'Cek angka kalsium, zat besi, dan vitamin C pada lembar detail TKPI.',
          textEn: 'Inspect calcium, iron, and vitamin C levels inside a dish’s TKPI detail sheet.',
        },
      ],
    },
  },
  {
    id: 'mod-tkbi',
    order: 4,
    tone: 'lilac',
    regulation: 'OJK TKBI v3 · POJK 51',
    shortLabel: '4. TKBI v3',
    shortLabelEn: '4. TKBI v3',
    title: 'Ekonomi Hijau Pangan & Standar OJK TKBI v3',
    titleEn: 'Green Food Taxonomy & OJK TKBI v3 ESG',
    summary: 'Hubungkan pilihan makanan harian dengan 3 kategori Taksonomi Keuangan Berkelanjutan Indonesia (OJK TKBI Versi 3) dan 9 parameter ESG.',
    summaryEn: 'Connect everyday meal choices to OJK Sustainable Finance Taxonomy v3 tiers and 9 Indonesian ESG benchmarks.',
    durationMin: 4,
    keyPoints: [
      {
        title: 'Sandi 3 Hijau, Sandi 2 Transisi, Sandi 1 Perbaikan',
        titleEn: 'Green (Code 3), Transition (Code 2), High Impact (Code 1)',
        detail: 'Menu diklasifikasikan Hijau (TKBI Sandi 3) bila skor ESG >= 78 dan emisi <= 1,05 kg CO2e per porsi. Di atas batas itu masuk Transisi atau Perlu Perbaikan.',
        detailEn: 'Meals earn Green (Code 3) when composite ESG >= 78 and carbon <= 1.05 kg CO2e per serving, guiding low-impact choices.',
      },
      {
        title: 'Bobot E 50% · S 30% · G 20%',
        titleEn: 'Weighted E 50% · S 30% · G 20% Model',
        detail: 'Lingkungan (karbon, air, FLW, nabati, kemasan) berbobot 50%, Sosial (petani lokal, keterjangkauan, proteksi PTM) 30%, dan Tata Kelola anti-greenwashing 20%.',
        detailEn: 'Environment carries 50% weight (carbon, water, FLW, plant share, packaging), Social 30% (farmers, equity), and Governance 20% (honest labeling).',
      },
      {
        title: 'Simulasi Pilihan Lebih Hijau',
        titleEn: 'Greener Choice Simulator',
        detail: 'Di tab ESG & Gizi, menukar teknik goreng ke kukus/panggang, menambah sayur lokal, dan memakai wadah guna ulang langsung menaikkan skor TKBI menu.',
        detailEn: 'Inside ESG & Nutri, switching to steamed cooking, adding greens, or bringing a reusable box boosts a dish’s TKBI score in real time.',
      },
    ],
    mythFact: {
      myth: 'Mitos: Klaim "ramah lingkungan" sudah cukup tanpa pengukuran angka karbon dan gizi.',
      mythEn: 'Myth: Calling a menu "eco-friendly" is enough without measurable metrics.',
      fact: 'Fakta: POJK 51, PSPK 1-2, dan prinsip anti-greenwashing TKBI mewajibkan transparansi angka CO2e, air, dan GGL yang dapat diverifikasi.',
      factEn: 'Fact: POJK 51, PSPK 1-2, and TKBI anti-greenwashing principles rely on verifiable CO2e, water, and GGL data.',
    },
    microCheck: {
      question: 'Apa pembobotan pilar Eco-Nutri ESG Indonesia dalam aplikasi Nutrio?',
      questionEn: 'How are the three Indonesian Eco-Nutri ESG pillars weighted in Nutrio?',
      options: [
        'Lingkungan (E) 50%, Sosial (S) 30%, Tata Kelola (G) 20%',
        'Lingkungan (E) 10%, Sosial (S) 10%, Tata Kelola (G) 80%',
        'Hanya mengukur harga makanan saja',
      ],
      optionsEn: [
        'Environment (E) 50%, Social (S) 30%, Governance (G) 20%',
        'Environment (E) 10%, Social (S) 10%, Governance (G) 80%',
        'Measured solely by retail menu price',
      ],
      answerIndex: 0,
      explanation: 'Benar! Pilar E (50%), S (30%), dan G (20%) menyelaraskan dampak iklim, pemberdayaan lokal, serta keterbukaan label.',
      explanationEn: 'Exact! E (50%), S (30%), and G (20%) balance climate footprint, farmer fairness, and transparent labels.',
    },
    challenge: {
      code: 'CH-TKBI',
      title: 'Tantangan Menu Hijau TKBI v3',
      titleEn: 'TKBI v3 Green Menu Challenge',
      goal: 'Catat minimal 2 menu berstatus Hijau · TKBI (Sandi 3) hari ini atau catat 1 hasil simulasi audit dengan skor ESG >= 78.',
      goalEn: 'Log at least 2 TKBI Green (Code 3) dishes today or log 1 ESG Audit simulation scoring >= 78/100.',
      badge: 'Juara TKBI',
      badgeEn: 'TKBI Champion',
      targetPage: 'audit',
      ctaLabel: 'ESG & Gizi',
      ctaLabelEn: 'ESG & Nutri',
      steps: [
        {
          id: 'tkbi-1',
          text: 'Buka tab ESG & Gizi dan aktifkan sakelar Wadah Guna Ulang serta Mitra Petani Lokal.',
          textEn: 'Open ESG & Nutri and switch on Reusable Container and Local Farmer/SME.',
        },
        {
          id: 'tkbi-2',
          text: 'Catat minimal 1 menu hasil simulasi atau pilih 2 menu Hijau · TKBI ke jurnal.',
          textEn: 'Log at least 1 simulated dish or pick 2 TKBI Green meals for Today’s Log.',
        },
        {
          id: 'tkbi-3',
          text: 'Bandingkan 2 hidangan di sub-tab Banding untuk melihat selisih kg CO2e dan liter air.',
          textEn: 'Compare 2 dishes under Audit > Compare to spot CO2e and water savings.',
        },
      ],
    },
  },
  {
    id: 'mod-flw',
    order: 5,
    tone: 'butter',
    regulation: 'Bappenas FLW 2045 · Permen LH 11/2026',
    shortLabel: '5. FLW 2045',
    shortLabelEn: '5. Zero Waste',
    title: 'Bebas Sisa Pangan (Bappenas FLW 2045)',
    titleEn: 'Zero Food Waste & Bappenas FLW 2045',
    summary: 'Pelajari mengapa susut dan sisa pangan menyumbang ~7,3% emisi Indonesia dan cara menekan limbah piring setiap hari.',
    summaryEn: 'Understand why food loss & waste drives ~7.3% of Indonesia emissions and how right-sized portions cut it.',
    durationMin: 3,
    keyPoints: [
      {
        title: 'Dampak Iklim Sisa Makanan',
        titleEn: 'Climate Cost of Leftovers',
        detail: 'Kajian Bappenas menunjukkan jutaan ton sisa pangan di Indonesia memicu metana di TPA dan menyumbang ~7,3% emisi gas rumah kaca nasional.',
        detailEn: 'Bappenas data shows food waste creates landfill methane and accounts for roughly 7.3% of national GHG emissions.',
      },
      {
        title: 'Sesuaikan Porsi (0.5x hingga 2x)',
        titleEn: 'Right-Size Portions (0.5x to 2x)',
        detail: 'Ambil porsi setengah bila tidak terlalu lapar. Menghabiskan seluruh makanan di piring menekan risiko FLW hingga 9 poin persen.',
        detailEn: 'Pick 0.5x portions when less hungry. Finishing every bite lowers food waste risk dramatically.',
      },
      {
        title: 'Wadah Guna Ulang & Daun Alami',
        titleEn: 'Reusable Boxes & Natural Wraps',
        detail: 'Kurangi plastik sekali pakai (Permen LH 11/2026) dengan membawa kotak makan atau memilih bungkus daun pisang alami seperti pepes.',
        detailEn: 'Avoid single-use plastics by carrying a reusable container or picking traditional banana-leaf dishes like pepes.',
      },
    ],
    mythFact: {
      myth: 'Mitos: Menyisakan nasi atau sayur di piring tidak berdampak karena sisa makanan bisa terurai cepat.',
      mythEn: 'Myth: Leaving food scraps behind causes no harm since organic matter decomposes.',
      fact: 'Fakta: Sisa makanan yang tertimbun di TPA tanpa oksigen menghasilkan gas metana (GRK kuat) sekaligus memboroskan air dan energi tanam.',
      factEn: 'Fact: Food buried in landfills generates potent methane gas while wasting all the water and energy used to grow it.',
    },
    microCheck: {
      question: 'Langkah harian manakah yang langsung mendukung target penurunan 50% FLW Bappenas 2045?',
      questionEn: 'Which daily action directly supports Bappenas’s 50% food waste reduction goal for 2045?',
      options: [
        'Mengambil porsi sesuai kebutuhan dan menghabiskannya tanpa sisa',
        'Memesan porsi ekstra lalu membuang separuhnya',
        'Memakai tiga lapis plastik sekali pakai tiap makan',
      ],
      optionsEn: [
        'Taking right-sized portions and finishing the meal without leftovers',
        'Ordering extra portions and throwing half away',
        'Using triple single-use plastic bags every meal',
      ],
      answerIndex: 0,
      explanation: 'Betul! Porsi terukur tanpa sisa dan wadah guna ulang adalah kontribusi konkret menuju Indonesia Emas 2045.',
      explanationEn: 'Right! Right-sized portions with zero leftovers and reusable containers directly support Indonesia 2045 goals.',
    },
    challenge: {
      code: 'CH-FLW',
      title: 'Tantangan Piring Bersih Tanpa Sisa',
      titleEn: 'Zero Leftovers Plate Challenge',
      goal: 'Aktifkan kebiasaan "Habiskan makan tanpa sisa", catat minimal 1 menu hari ini, dan jaga total emisi <= 1,50 kg CO2e.',
      goalEn: 'Turn on the "Finish meals with no waste" habit, log at least 1 dish today, and stay <= 1.50 kg CO2e total.',
      badge: 'Pahlawan FLW',
      badgeEn: 'Zero-Waste Hero',
      targetPage: 'audit',
      ctaLabel: 'ESG & Gizi',
      ctaLabelEn: 'ESG & Nutri',
      steps: [
        {
          id: 'flw-1',
          text: 'Aktifkan sakelar "Habiskan makan tanpa sisa" di Profil & AKG atau di challenge ini.',
          textEn: 'Switch on "Finish meals with no waste" inside Profile & RDA or below.',
        },
        {
          id: 'flw-2',
          text: 'Gunakan pemilih porsi 0.5x atau 1x di Foto AI agar porsi pas dengan rasa lapar.',
          textEn: 'Adjust serving size (0.5x or 1x) in AI Snap to match your actual appetite.',
        },
        {
          id: 'flw-3',
          text: 'Bawa wadah guna ulang atau tumbler saat membeli makan di luar.',
          textEn: 'Carry a reusable meal box or tumbler when grabbing food outside.',
        },
      ],
    },
  },
];

export function evaluateChallengeProgress(moduleObj, context = {}) {
  const {
    journal = [],
    dailyTotals = {},
    habits = [],
    menuList = [],
    stepChecks = {},
    esgAuditLoggedCount = 0,
    lang = 'id',
  } = context;
  const isEn = lang === 'en';
  const ch = moduleObj.challenge;

  let autoMet = false;
  let autoStatusText = '';

  if (moduleObj.id === 'mod-ggl') {
    const abCount = journal.filter((e) => e.nutriGrade === 'A' || e.nutriGrade === 'B').length;
    const gglSafe =
      Number(dailyTotals.sugarG || 0) <= GGL_DAILY_LIMITS.sugarG &&
      Number(dailyTotals.sodiumMg || 0) <= GGL_DAILY_LIMITS.sodiumMg &&
      Number(dailyTotals.fatG || 0) <= GGL_DAILY_LIMITS.fatG;
    autoMet = abCount >= 2 && gglSafe;
    autoStatusText = isEn
      ? `${abCount}/2 Level A-B · GGL ${gglSafe ? 'safe' : 'over cap'}`
      : `${abCount}/2 menu Level A-B · GGL ${gglSafe ? 'aman' : 'tinggi'}`;
  } else if (moduleObj.id === 'mod-piring') {
    const hasCustomPlate = journal.some((e) => String(e.foodId || '').startsWith('isi-piringku-'));
    const fiberVal = Number(dailyTotals.fiberG || 0);
    autoMet = hasCustomPlate || fiberVal >= 15;
    autoStatusText = hasCustomPlate
      ? isEn ? 'Isi Piringku plate logged' : 'Piring seimbang tercatat'
      : isEn ? `Daily fiber ${fiberVal}/15g` : `Serat ${fiberVal}/15g`;
  } else if (moduleObj.id === 'mod-tkpi') {
    const menuById = new Map(menuList.map((m) => [m.id, m]));
    const groups = new Set();
    let highLocalCount = 0;
    journal.forEach((e) => {
      const m = menuById.get(e.foodId);
      if (m?.tkpiGroup) groups.add(m.tkpiGroup);
      if ((m?.localFarmerPct ?? 0) >= 90) highLocalCount += 1;
    });
    autoMet = highLocalCount >= 2 || groups.size >= 2;
    autoStatusText = isEn
      ? `${highLocalCount}/2 local >=90% · ${groups.size} TKPI groups`
      : `${highLocalCount}/2 lokal >=90% · ${groups.size} grup TKPI`;
  } else if (moduleObj.id === 'mod-tkbi') {
    const greenCount = journal.filter((e) => e.tkbiCode === 'Sandi 3').length;
    const avgEsg = Number(dailyTotals.avgEsg || 0);
    autoMet = greenCount >= 2 || (esgAuditLoggedCount >= 1 && avgEsg >= 78);
    autoStatusText = isEn
      ? `${greenCount}/2 TKBI Green · ESG ${avgEsg}/100`
      : `${greenCount}/2 TKBI Hijau · ESG ${avgEsg}/100`;
  } else if (moduleObj.id === 'mod-flw') {
    const flwHabitOn = habits.some((h) => h.id === 'flw' && h.done);
    const totalCo2 = Number(dailyTotals.co2eKg || 0);
    const co2Ok = journal.length >= 1 && totalCo2 <= 1.5;
    autoMet = (flwHabitOn || esgAuditLoggedCount >= 1) && co2Ok;
    autoStatusText = isEn
      ? `Waste habit ${flwHabitOn ? 'ON' : 'OFF'} · ${totalCo2}kg CO2e`
      : `Tanpa sisa ${flwHabitOn ? 'Aktif' : 'Belum'} · ${totalCo2}kg CO2e`;
  }

  const checkedCount = ch.steps.reduce((acc, s) => acc + (stepChecks[s.id] ? 1 : 0), 0);
  const completedMilestones = checkedCount + (autoMet ? 1 : 0);
  const progressPct = Math.round((completedMilestones / (ch.steps.length + 1)) * 100);
  const isCompleted = progressPct >= 100 || (autoMet && checkedCount >= 2);

  return {
    autoMet,
    autoStatusText,
    checkedCount,
    totalSteps: ch.steps.length,
    progressPct,
    isCompleted,
  };
}
