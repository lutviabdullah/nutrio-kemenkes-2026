import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Calculator,
  CircleDot,
  Cloud,
  Home,
  Leaf,
  LockKeyhole,
  LogIn,
  Mail,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { initOptionalAppCheck } from './firebaseClient';
import {
  fetchCatalogViaPipeline,
  fetchPublishedEducationViaPipeline,
  formatFirebaseAuthError,
  recordMealLogTransaction,
  saveUserProfileToFirestore,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  subscribeAuthState,
  subscribeCatalog,
  subscribeTodayMealLogs,
  subscribeUserProfile,
} from './services/firebaseService';
import { t } from './data/i18n';
import { TKPI_GROUPS, indonesianMenuCatalog } from './data/foodCatalog';
import {
  ACTIVITY_MULTIPLIERS,
  AKG_PROFILES,
  CURRICULUM_QUIZ_QUESTIONS,
  GGL_DAILY_LIMITS,
  TKPI_MICRO_TARGETS,
  calculateIMTKemenkes,
  calculateNutriLevel,
  calculatePersonalAKG,
  evaluateIsiPiringku,
} from './data/kemenkesCurriculum';
import {
  CURRICULUM_MODULES,
  evaluateChallengeProgress,
} from './data/curriculumModules';
import {
  DEFAULT_ESG_MODIFIERS,
  calculateIndonesiaESG,
} from './data/esgIndonesia';
import IsiPiringkuPlate from './components/IsiPiringkuPlate';
import FoodPhotoScanner from './components/FoodPhotoScanner';
import InteractiveCurriculum from './components/InteractiveCurriculum';
import './styles.css';

const INITIAL_HABITS = [
  { id: 'air', labelId: 'Minum 8 gelas air putih', labelEn: 'Drink 8 cups of plain water', tag: 'Isi Piringku', done: true },
  { id: 'sayur', labelId: 'Setengah piring sayur & buah', labelEn: 'Half plate veggies & fruit', tag: 'Kemenkes 2026', done: true },
  { id: 'ggl', labelId: 'Pilih Nutri Level A atau B', labelEn: 'Pick Nutri Level A or B', tag: 'KMK 301/2026', done: false },
  { id: 'nabati', labelId: 'Makan protein nabati lokal', labelEn: 'Eat local plant proteins', tag: 'ESG EO1', done: true },
  { id: 'flw', labelId: 'Habiskan makan tanpa sisa', labelEn: 'Finish meals with no waste', tag: 'Bappenas FLW', done: true },
  { id: 'wadah', labelId: 'Pakai tumbler / wadah guna ulang', labelEn: 'Use reusable tumbler/box', tag: 'Permen LH 11', done: false },
  { id: 'gerak', labelId: 'Bergerak aktif 30 menit', labelEn: 'Move actively 30 mins', tag: 'Pilar 3', done: false },
];

function formatIDR(amountMinor, currencyCode = 'IDR') {
  const safeCode = /^[A-Z]{3}$/.test(currencyCode) ? currencyCode : 'IDR';
  const fractionDigits = new Intl.NumberFormat('en', {
    style: 'currency',
    currency: safeCode,
  }).resolvedOptions().maximumFractionDigits;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: safeCode,
    maximumFractionDigits: fractionDigits,
  }).format(Number(amountMinor || 0) / 10 ** fractionDigits);
}

function enrichMenu(row, lang) {
  const base = {
    ...row,
    basePriceMinor: Number(row.basePriceMinor ?? row.basePrice ?? 0),
    currencyCode: row.currencyCode || 'IDR',
    priceYear: Number(row.priceYear || 2026),
    servingLabel: row.servingLabel || '1 porsi standar',
    servingLabelEn: row.servingLabelEn || '1 standard serving',
  };
  const nutriLevel = calculateNutriLevel(base, lang);
  const plateEval = evaluateIsiPiringku(base.isiPiringku, lang);
  const esg = calculateIndonesiaESG(base, DEFAULT_ESG_MODIFIERS, lang);
  return { ...base, nutriLevel, plateEval, esg };
}

function mapFirestoreCatalogRow(id, row) {
  const localMatch = indonesianMenuCatalog.find((item) => item.id === id) || {};
  return {
    ...localMatch,
    id,
    tkpiCode: row.tkpi_code || localMatch.tkpiCode || 'TKPI',
    tkpiGroup: row.tkpi_group || localMatch.tkpiGroup || 'A',
    region: row.region || localMatch.region || 'Indonesia',
    name: row.name || localMatch.name || id,
    nameEn: row.name_en || localMatch.nameEn || row.name || id,
    subtitle: row.subtitle || row.description || localMatch.subtitle || '',
    subtitleEn: row.subtitle_en || localMatch.subtitleEn || row.subtitle || '',
    emoji: row.emoji || localMatch.emoji || '🥗',
    category: row.category_name || row.category || localMatch.category || 'Menu',
    basePriceMinor: Number(row.base_price_minor ?? row.base_price ?? localMatch.basePrice ?? 0),
    currencyCode: row.currency_code || 'IDR',
    priceYear: Number(row.price_year || 2026),
    servingLabel: row.serving_label || localMatch.servingLabel || '1 porsi',
    servingLabelEn: localMatch.servingLabelEn || '1 serving',
    caloriesKcal: row.calories_kcal != null ? Number(row.calories_kcal) : localMatch.caloriesKcal ?? 400,
    proteinG: row.protein_g != null ? Number(row.protein_g) : localMatch.proteinG ?? 15,
    fiberG: row.fiber_g != null ? Number(row.fiber_g) : localMatch.fiberG ?? 5,
    recommendation: row.recommendation || localMatch.recommendation || '',
    recommendationEn: localMatch.recommendationEn || row.recommendation || '',
  };
}

const DEFAULT_PROFILE = {
  full_name: 'Alya Pradana',
  university: '',
  faculty: '',
  semester: null,
  akgKey: 'dewasa_muda_p',
  activityKey: 'sedang',
  weightKg: 54,
  heightCm: 160,
};

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('nutrio_lang') === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });
  const ui = t(lang);
  const isEn = lang === 'en';

  const [activePage, setActivePage] = useState('home'); // 'home' | 'catalog' | 'scan' | 'audit' | 'learn'
  const [showPlateHome, setShowPlateHome] = useState(false);

  // Optional Firebase Auth
  const [authUser, setAuthUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Catalog & Selection
  const [catalogRaw, setCatalogRaw] = useState(indonesianMenuCatalog);
  const [catalogStatus, setCatalogStatus] = useState('local');
  const [selectedMenuId, setSelectedMenuId] = useState('gado-gado');
  const [compareMenuId, setCompareMenuId] = useState('rendang');
  const [sheetDishId, setSheetDishId] = useState('');

  // Catalog Filters
  const [searchText, setSearchText] = useState('');
  const [filterTkpiGroup, setFilterTkpiGroup] = useState('ALL');
  const [filterQuick, setFilterQuick] = useState('ALL'); // 'ALL' | 'LEVEL_A' | 'TKBI_GREEN'

  // Audit Sub-tabs & Simulator
  const [auditTab, setAuditTab] = useState('esg'); // 'esg' | 'tkpi' | 'compare'
  const [simModifiers, setSimModifiers] = useState(DEFAULT_ESG_MODIFIERS);
  const [showAuditDishPicker, setShowAuditDishPicker] = useState(false);

  // Journal
  const [localJournal, setLocalJournal] = useState(() => {
    try {
      const saved = localStorage.getItem('nutrio_2026_journal_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const starter = enrichMenu(indonesianMenuCatalog[0], 'id');
    return [
      {
        logId: 'starter-1',
        foodId: starter.id,
        name: starter.name,
        nameEn: starter.nameEn,
        emoji: starter.emoji,
        servings: 1,
        caloriesKcal: starter.caloriesKcal,
        proteinG: starter.proteinG,
        fiberG: starter.fiberG,
        sugarG: starter.sugarG,
        sodiumMg: starter.sodiumMg,
        fatG: starter.fatG,
        co2eKg: starter.co2eKg,
        waterFootprintL: starter.waterFootprintL,
        esgScore: starter.esg.compositeScore,
        nutriGrade: starter.nutriLevel.grade,
        tkbiCode: starter.esg.tkbi.code,
        amountMinor: starter.basePriceMinor,
        currencyCode: 'IDR',
        photoUrl: '',
      },
    ];
  });
  const [toastMsg, setToastMsg] = useState('');

  // Learn / Curriculum / Quiz / Profile
  const [learnTab, setLearnTab] = useState('curriculum'); // 'curriculum' | 'quiz' | 'profile'
  const [curriculumState, setCurriculumState] = useState(() => {
    const fallback = {
      completedModules: [],
      activeChallenges: [],
      challengeStepChecks: {},
      esgAuditLoggedCount: 0,
    };
    try {
      const saved = localStorage.getItem('nutrio_2026_curriculum_v1');
      if (saved) return { ...fallback, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return fallback;
  });
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('nutrio_2026_profile_v2');
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [profileToast, setProfileToast] = useState('');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = ui.pageTitles[activePage] || ui.pageTitles.home;
    try {
      localStorage.setItem('nutrio_lang', lang);
    } catch {
      // ignore
    }
  }, [lang, activePage, ui]);

  useEffect(() => {
    try {
      localStorage.setItem('nutrio_2026_journal_v2', JSON.stringify(localJournal));
    } catch {
      // ignore
    }
  }, [localJournal]);

  useEffect(() => {
    try {
      localStorage.setItem('nutrio_2026_profile_v2', JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem('nutrio_2026_curriculum_v1', JSON.stringify(curriculumState));
    } catch {
      // ignore
    }
  }, [curriculumState]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowAuthModal(false);
        setSheetDishId('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [firebaseStatus, setFirebaseStatus] = useState('connecting');
  const [cloudJournal, setCloudJournal] = useState([]);
  const [cloudEducation, setCloudEducation] = useState([]);

  useEffect(() => {
    initOptionalAppCheck();
  }, []);

  useEffect(() => {
    const unsub = subscribeAuthState(
      (user) => setAuthUser(user),
      () => setAuthUser(null)
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (!authUser) {
      setCatalogRaw(indonesianMenuCatalog);
      setCatalogStatus('local');
      setCloudJournal([]);
      setCloudEducation([]);
      setFirebaseStatus('offline');
      return undefined;
    }

    let active = true;
    setFirebaseStatus('connecting');

    const mergeRemoteCatalog = (remoteRows) => {
      const mapped = remoteRows.map((row) => mapFirestoreCatalogRow(row.id, row));
      const remoteIds = new Set(mapped.map((r) => r.id));
      const remainingLocal = indonesianMenuCatalog.filter((item) => !remoteIds.has(item.id));
      return [...mapped, ...remainingLocal];
    };

    fetchCatalogViaPipeline().then((pipelineRows) => {
      if (!active || !Array.isArray(pipelineRows) || !pipelineRows.length) return;
      setCatalogRaw(mergeRemoteCatalog(pipelineRows));
      setCatalogStatus('firestore');
      setFirebaseStatus('live');
    });

    fetchPublishedEducationViaPipeline().then((eduRows) => {
      if (!active) return;
      setCloudEducation(Array.isArray(eduRows) ? eduRows : []);
    });

    const unsubCatalog = subscribeCatalog(
      ({ rows, status }) => {
        if (!active) return;
        if (!rows.length) {
          setCatalogRaw(indonesianMenuCatalog);
          setCatalogStatus('local');
          setFirebaseStatus('live');
          return;
        }
        setCatalogRaw(mergeRemoteCatalog(rows));
        setCatalogStatus(status);
        setFirebaseStatus(status === 'cached' ? 'offline' : 'live');
      },
      () => {
        if (!active) return;
        setCatalogRaw(indonesianMenuCatalog);
        setCatalogStatus('local');
        setFirebaseStatus('offline');
      }
    );

    const unsubProfile = subscribeUserProfile(
      authUser.uid,
      authUser.displayName || 'Sahabat Nutrio',
      (cloudProf) => {
        if (!active) return;
        setProfile((prev) => ({
          ...prev,
          full_name: cloudProf.full_name || prev.full_name,
          university: cloudProf.university ?? prev.university,
          faculty: cloudProf.faculty ?? prev.faculty,
          semester: cloudProf.semester ?? prev.semester,
        }));
      },
      () => {}
    );

    const unsubLogs = subscribeTodayMealLogs(
      authUser.uid,
      (logs) => {
        if (!active) return;
        setCloudJournal(logs);
      },
      () => {
        if (!active) return;
        setCloudJournal([]);
      }
    );

    return () => {
      active = false;
      unsubCatalog?.();
      unsubProfile?.();
      unsubLogs?.();
    };
  }, [authUser]);

  const menuList = useMemo(() => catalogRaw.map((row) => enrichMenu(row, lang)), [catalogRaw, lang]);

  const selectedMenu = useMemo(
    () => menuList.find((m) => m.id === selectedMenuId) || menuList[0],
    [menuList, selectedMenuId]
  );

  const compareMenu = useMemo(
    () => menuList.find((m) => m.id === compareMenuId) || menuList[menuList.length - 1],
    [menuList, compareMenuId]
  );

  const sheetDish = useMemo(
    () => menuList.find((m) => m.id === sheetDishId) || null,
    [menuList, sheetDishId]
  );

  const simulatedESG = useMemo(
    () => calculateIndonesiaESG(selectedMenu, simModifiers, lang),
    [selectedMenu, simModifiers, lang]
  );

  const personalAKG = useMemo(
    () => calculatePersonalAKG(profile.akgKey, profile.activityKey),
    [profile.akgKey, profile.activityKey]
  );

  const personalIMT = useMemo(
    () => calculateIMTKemenkes(profile.weightKg, profile.heightCm, lang),
    [profile.weightKg, profile.heightCm, lang]
  );

  const mergedJournal = useMemo(() => {
    const mappedCloud = cloudJournal.map((log) => {
      const matched = menuList.find((m) => m.id === log.food_id);
      const servings = Number(log.servings || 1);
      return {
        logId: `cloud-${log.logId}`,
        cloudDocId: log.logId,
        foodId: log.food_id,
        name: log.food_name || matched?.name || log.food_id,
        nameEn: matched?.nameEn || log.food_name || log.food_id,
        emoji: matched?.emoji || '🥗',
        servings,
        caloriesKcal: Math.round(Number(log.calories_kcal ?? (matched?.caloriesKcal || 400) * servings)),
        proteinG: Number(Number(log.protein_g ?? (matched?.proteinG || 15) * servings).toFixed(1)),
        fiberG: Number(Number(log.fiber_g ?? (matched?.fiberG || 4) * servings).toFixed(1)),
        sugarG: Number(((matched?.sugarG ?? 4) * servings).toFixed(1)),
        sodiumMg: Math.round((matched?.sodiumMg ?? 450) * servings),
        fatG: Number(((matched?.fatG ?? 10) * servings).toFixed(1)),
        co2eKg: Number(((matched?.co2eKg ?? 0.6) * servings).toFixed(2)),
        waterFootprintL: Math.round((matched?.waterFootprintL ?? 180) * servings),
        esgScore: matched?.esg?.compositeScore ?? 78,
        nutriGrade: matched?.nutriLevel?.grade || 'B',
        tkbiCode: matched?.esg?.tkbi?.code || 'Sandi 2',
        amountMinor: Number(log.amount_minor ?? (matched?.basePriceMinor || 0) * servings),
        currencyCode: log.currency_code || matched?.currencyCode || 'IDR',
        photoUrl: '',
        source: 'cloud',
      };
    });

    const localOnly = localJournal.map((entry) => ({
      ...entry,
      source: entry.source || 'local',
    }));

    return [...mappedCloud, ...localOnly];
  }, [cloudJournal, localJournal, menuList]);

  const dailyTotals = useMemo(() => {
    const caloriesKcal = mergedJournal.reduce((s, e) => s + Number(e.caloriesKcal || 0), 0);
    const proteinG = Number(mergedJournal.reduce((s, e) => s + Number(e.proteinG || 0), 0).toFixed(1));
    const fiberG = Number(mergedJournal.reduce((s, e) => s + Number(e.fiberG || 0), 0).toFixed(1));
    const sugarG = Number(mergedJournal.reduce((s, e) => s + Number(e.sugarG || 0), 0).toFixed(1));
    const sodiumMg = Math.round(mergedJournal.reduce((s, e) => s + Number(e.sodiumMg || 0), 0));
    const fatG = Number(mergedJournal.reduce((s, e) => s + Number(e.fatG || 0), 0).toFixed(1));
    const co2eKg = Number(mergedJournal.reduce((s, e) => s + Number(e.co2eKg || 0), 0).toFixed(2));
    const waterFootprintL = Math.round(mergedJournal.reduce((s, e) => s + Number(e.waterFootprintL || 0), 0));
    const totalSpend = mergedJournal.reduce((s, e) => s + Number(e.amountMinor || 0), 0);
    const avgEsg = mergedJournal.length
      ? Math.round(mergedJournal.reduce((s, e) => s + Number(e.esgScore || 0), 0) / mergedJournal.length)
      : 0;
    return {
      count: Number(mergedJournal.reduce((s, e) => s + Number(e.servings || 1), 0).toFixed(1)),
      caloriesKcal,
      proteinG,
      fiberG,
      sugarG,
      sodiumMg,
      fatG,
      co2eKg,
      waterFootprintL,
      totalSpend,
      avgEsg,
      sugarPct: Math.round((sugarG / GGL_DAILY_LIMITS.sugarG) * 100),
      sodiumPct: Math.round((sodiumMg / GGL_DAILY_LIMITS.sodiumMg) * 100),
      fatPct: Math.round((fatG / GGL_DAILY_LIMITS.fatG) * 100),
    };
  }, [mergedJournal]);

  const filteredMenus = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return menuList.filter((item) => {
      if (filterTkpiGroup !== 'ALL' && item.tkpiGroup !== filterTkpiGroup) return false;
      if (filterQuick === 'LEVEL_A' && item.nutriLevel.grade !== 'A') return false;
      if (filterQuick === 'TKBI_GREEN' && item.esg.tkbi.code !== 'Sandi 3') return false;
      if (!q) return true;
      return `${item.name} ${item.nameEn || ''} ${item.tkpiCode} ${item.region || ''} ${item.subtitle}`
        .toLowerCase()
        .includes(q);
    });
  }, [menuList, searchText, filterTkpiGroup, filterQuick]);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const logMenuToJournal = async (item, customEsg = null, photoUrl = '') => {
    const esgData = customEsg || item.esg || calculateIndonesiaESG(item, DEFAULT_ESG_MODIFIERS, lang);
    const servings = esgData.servings || 1;
    const adjNut = esgData.adjustedNutrition || item;

    const newEntry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: item.id,
      name: item.name,
      nameEn: item.nameEn || item.name,
      emoji: item.emoji || '🥗',
      servings,
      caloriesKcal: Math.round((item.caloriesKcal ?? 400) * servings),
      proteinG: Number(((item.proteinG ?? 15) * servings).toFixed(1)),
      fiberG: Number(((adjNut.fiberG ?? item.fiberG ?? 4) * servings).toFixed(1)),
      sugarG: Number(((adjNut.sugarG ?? item.sugarG ?? 4) * servings).toFixed(1)),
      sodiumMg: Math.round((adjNut.sodiumMg ?? item.sodiumMg ?? 450) * servings),
      fatG: Number(((adjNut.fatG ?? item.fatG ?? 10) * servings).toFixed(1)),
      co2eKg: esgData.totals.co2eKg,
      waterFootprintL: esgData.totals.waterFootprintL,
      esgScore: esgData.compositeScore,
      nutriGrade: esgData.nutriLevel.grade,
      tkbiCode: esgData.tkbi.code,
      amountMinor: esgData.totals.priceIdr,
      currencyCode: item.currencyCode || 'IDR',
      photoUrl: photoUrl || '',
      source: 'local',
    };

    setLocalJournal((prev) => [newEntry, ...prev]);

    if (authUser && Number.isInteger(servings) && servings >= 1 && servings <= 10) {
      try {
        const res = await recordMealLogTransaction(authUser.uid, item.id, servings);
        if (res?.synced) {
          setLocalJournal((prev) => prev.filter((e) => e.logId !== newEntry.logId));
        }
      } catch {
        // Local log still succeeded
      }
    }

    const displayDish = isEn ? item.nameEn || item.name : item.name;
    notify(`${displayDish} (${servings}×) ${ui.home.loggedToast}`);
  };

  const removeJournalEntry = (logId) => {
    setLocalJournal((prev) => prev.filter((item) => item.logId !== logId));
    notify(ui.home.removedToast);
  };

  const handleLogAuditSimulation = () => {
    logMenuToJournal(selectedMenu, simulatedESG);
    setCurriculumState((prev) => ({
      ...prev,
      esgAuditLoggedCount: Number(prev.esgAuditLoggedCount || 0) + 1,
    }));
  };

  const markModuleComplete = (modId) => {
    setCurriculumState((prev) => {
      if (prev.completedModules.includes(modId)) return prev;
      return { ...prev, completedModules: [...prev.completedModules, modId] };
    });
  };

  const applyCurriculumChallenges = (moduleIds = []) => {
    if (!moduleIds.length) return;
    setCurriculumState((prev) => {
      const merged = [...new Set([...prev.activeChallenges, ...moduleIds])];
      return { ...prev, activeChallenges: merged };
    });
  };

  const removeCurriculumChallenge = (modId) => {
    setCurriculumState((prev) => ({
      ...prev,
      activeChallenges: prev.activeChallenges.filter((id) => id !== modId),
    }));
  };

  const toggleChallengeStep = (stepId) => {
    setCurriculumState((prev) => ({
      ...prev,
      challengeStepChecks: {
        ...prev.challengeStepChecks,
        [stepId]: !prev.challengeStepChecks?.[stepId],
      },
    }));
  };

  const handleChallengeNavigate = (page, modId) => {
    setActivePage(page);
    if (page === 'home' && modId === 'mod-piring') {
      setShowPlateHome(true);
    }
  };

  const activeChallengeSummaries = useMemo(
    () =>
      CURRICULUM_MODULES.filter((m) => curriculumState.activeChallenges.includes(m.id)).map((mod) => ({
        mod,
        progress: evaluateChallengeProgress(mod, {
          journal: mergedJournal,
          dailyTotals,
          habits,
          menuList,
          stepChecks: curriculumState.challengeStepChecks || {},
          esgAuditLoggedCount: curriculumState.esgAuditLoggedCount || 0,
          lang,
        }),
      })),
    [curriculumState, mergedJournal, dailyTotals, habits, menuList, lang]
  );

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthenticating(true);
    try {
      if (authMode === 'signup') {
        if (!authName.trim()) {
          setAuthError(isEn ? 'Please enter your name.' : 'Nama wajib diisi.');
          setIsAuthenticating(false);
          return;
        }
        const res = await signUpWithEmail(authName, authEmail, authPassword);
        setProfile((prev) => ({ ...prev, full_name: authName.trim() }));
        if (res?.profileWarning) {
          notify(isEn ? 'Account created; profile will sync once online.' : 'Akun dibuat; profil akan tersinkron saat online.');
        }
      } else {
        await signInWithEmail(authEmail, authPassword);
      }
      setShowAuthModal(false);
      setAuthPassword('');
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, lang));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setIsAuthenticating(true);
    try {
      await signInWithGoogle();
      setShowAuthModal(false);
      setAuthPassword('');
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, lang));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (authUser) {
      try {
        const saved = await saveUserProfileToFirestore(authUser.uid, profile);
        setProfile((prev) => ({ ...prev, ...saved }));
      } catch (err) {
        notify(formatFirebaseAuthError(err, lang));
        return;
      }
    }
    setProfileToast(ui.learn.profSavedToast);
    setTimeout(() => setProfileToast(''), 3000);
  };

  const quizScore = useMemo(
    () =>
      CURRICULUM_QUIZ_QUESTIONS.reduce(
        (total, q) => total + (quizAnswers[q.id] === q.answerIndex ? 1 : 0),
        0
      ),
    [quizAnswers]
  );

  const gglStatus = (pct) => {
    if (pct <= 60) return { cls: 'safe', fill: 'mint', text: ui.home.safe };
    if (pct <= 95) return { cls: 'warn', fill: 'butter', text: ui.home.watch };
    return { cls: 'over', fill: 'rose', text: ui.home.over };
  };

  const displayName = authUser?.displayName || profile.full_name || 'Sahabat Nutrio';

  const navItems = [
    { id: 'home', label: ui.nav.home, icon: Home },
    { id: 'catalog', label: ui.nav.catalog, icon: UtensilsCrossed },
    { id: 'scan', label: ui.nav.scan, icon: Camera, isCenter: true },
    { id: 'audit', label: ui.nav.audit, icon: Calculator },
    { id: 'learn', label: ui.nav.learn, icon: User },
  ];

  const tkbiLabelForCode = (code) => {
    if (code === 'Sandi 3') return isEn ? 'TKBI Green' : 'Hijau · TKBI';
    if (code === 'Sandi 2') return isEn ? 'Transition' : 'Transisi';
    return isEn ? 'High Impact' : 'Perlu Perbaikan';
  };

  const tkbiToneForCode = (code) => {
    if (code === 'Sandi 3') return 'tkbi-green';
    if (code === 'Sandi 2') return 'tkbi-amber';
    return 'tkbi-red';
  };

  return (
    <div className="mobile-viewport">
      <div className="mobile-shell">
        <a href="#main-content" className="skip-link visually-hidden">
          {isEn ? 'Skip to content' : 'Lewati ke konten'}
        </a>

        {/* Compact Top Bar */}
        <header className="m-topbar">
          <div className="m-brand">
            <div className="m-brand-mark" aria-hidden="true">
              <Leaf size={18} />
            </div>
            <div className="m-brand-text">
              <h1>{ui.appName}</h1>
              <p>{ui.appSub}</p>
            </div>
          </div>

          <div className="m-topbar-right">
            <div className="lang-pill" role="group" aria-label={isEn ? 'Language switcher' : 'Pilih bahasa'}>
              <button
                type="button"
                className={lang === 'id' ? 'active' : ''}
                aria-pressed={lang === 'id'}
                onClick={() => setLang('id')}
              >
                ID
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            {authUser ? (
              <button
                type="button"
                className="icon-pill-btn live"
                onClick={() => signOutUser().catch(() => {})}
                aria-label={ui.auth.signOut}
              >
                <CircleDot size={12} aria-hidden="true" />
                <span>{ui.auth.signOut}</span>
              </button>
            ) : (
              <button
                type="button"
                className="icon-pill-btn"
                onClick={() => setShowAuthModal(true)}
                aria-label={ui.auth.syncBtn}
              >
                <Cloud size={14} aria-hidden="true" />
                <span>{ui.auth.syncBtn}</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Mobile Feed */}
        <main id="main-content" className="m-main" tabIndex={-1}>
          {toastMsg && (
            <p className="m-toast success" role="status">
              <Check size={14} aria-hidden="true" /> {toastMsg}
            </p>
          )}

          {/* === TAB 1: HOME === */}
          {activePage === 'home' && (
            <>
              <section className="m-card m-mint-soft" aria-labelledby="home-greeting-title">
                <div className="home-hero-grid">
                  <div className="kcal-ring">
                    <strong>{dailyTotals.caloriesKcal}</strong>
                    <small>{ui.home.targetOf} {personalAKG.calories}</small>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="m-chip mint">{dailyTotals.count} {ui.home.portionsUnit}</span>
                    <h2 id="home-greeting-title" className="m-title-md">
                      {ui.home.greeting} {displayName}
                    </h2>
                    <p className="m-muted">{ui.home.subtitle}</p>
                  </div>
                </div>

                <div className="home-kpi-strip">
                  <div className="kpi-mini-tile apricot">
                    <span>{ui.home.proteinLabel}</span>
                    <strong>{dailyTotals.proteinG}g</strong>
                  </div>
                  <div className="kpi-mini-tile mint">
                    <span>{ui.home.fiberLabel}</span>
                    <strong>{dailyTotals.fiberG}g</strong>
                  </div>
                  <div className="kpi-mini-tile lilac">
                    <span>{ui.home.esgLabel}</span>
                    <strong>{dailyTotals.avgEsg}/100</strong>
                  </div>
                  <div className="kpi-mini-tile sky">
                    <span>{ui.home.co2Label}</span>
                    <strong>{dailyTotals.co2eKg}kg</strong>
                  </div>
                </div>
              </section>

              {/* G4 G1 L5 Compact Monitor */}
              <section className="m-card" aria-labelledby="home-ggl-title">
                <strong id="home-ggl-title" style={{ fontSize: '0.84rem', display: 'block' }}>
                  {ui.home.gglTitle}
                </strong>
                <p className="m-muted" style={{ fontSize: '0.73rem', marginTop: '0.18rem' }}>
                  {ui.home.gglHint}
                </p>

                <div className="ggl-3-grid">
                  {[
                    { key: 's', label: ui.home.sugar, val: `${dailyTotals.sugarG}g`, pct: dailyTotals.sugarPct },
                    { key: 'n', label: ui.home.salt, val: `${dailyTotals.sodiumMg}mg`, pct: dailyTotals.sodiumPct },
                    { key: 'f', label: ui.home.fat, val: `${dailyTotals.fatG}g`, pct: dailyTotals.fatPct },
                  ].map((m) => {
                    const st = gglStatus(m.pct);
                    return (
                      <div key={m.key} className={`ggl-mini-box ${st.cls}`}>
                        <div className="ggl-mini-top">
                          <span>{m.label}</span>
                          <span>{m.pct}%</span>
                        </div>
                        <div className="bar-track">
                          <div className={`bar-fill ${st.fill}`} style={{ width: `${Math.min(100, m.pct)}%` }} />
                        </div>
                        <small className="m-muted" style={{ fontSize: '0.67rem' }}>
                          {m.val} · {st.text}
                        </small>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* AI Food Snap Quick Action Card */}
              <section className="m-card m-lilac-soft quick-scan-banner">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="m-chip lilac">
                    <Sparkles size={12} aria-hidden="true" />
                    AI Vision + TKPI
                  </span>
                  <h3 className="m-title-sm" style={{ marginTop: '0.32rem' }}>{ui.home.scanCardTitle}</h3>
                  <p className="m-muted" style={{ fontSize: '0.76rem' }}>{ui.home.scanCardDesc}</p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-lilac-solid"
                  onClick={() => setActivePage('scan')}
                >
                  <Camera size={16} aria-hidden="true" />
                  <span>{ui.home.scanCardBtn}</span>
                </button>
              </section>

              {/* Toggleable Isi Piringku Builder */}
              <div className="compact-btn-row" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="c-btn c-btn-soft"
                  aria-expanded={showPlateHome}
                  onClick={() => setShowPlateHome((v) => !v)}
                >
                  <UtensilsCrossed size={15} aria-hidden="true" />
                  <span>{showPlateHome ? ui.home.plateToggleClose : ui.home.plateToggleOpen}</span>
                </button>
                <button
                  type="button"
                  className="c-btn c-btn-apricot"
                  onClick={() => setActivePage('catalog')}
                >
                  <span>{ui.home.journalActionTkpi}</span>
                </button>
              </div>

              {showPlateHome && (
                <IsiPiringkuPlate lang={lang} onLogCustomPlate={logMenuToJournal} />
              )}

              {activeChallengeSummaries.length > 0 && (() => {
                const doneCount = activeChallengeSummaries.filter((x) => x.progress.isCompleted).length;
                const featured =
                  activeChallengeSummaries.find((x) => !x.progress.isCompleted) || activeChallengeSummaries[0];
                return (
                  <section className="m-card m-lilac-soft" aria-label={ui.home.activeChallengesTitle}>
                    <div className="m-card-head" style={{ marginBottom: '0.35rem' }}>
                      <div>
                        <span className="m-chip lilac mono">
                          {doneCount}/{activeChallengeSummaries.length} {ui.curriculum.doneBadge}
                        </span>
                        <h3 className="m-title-sm" style={{ marginTop: '0.26rem' }}>
                          {ui.home.activeChallengesTitle}
                        </h3>
                      </div>
                      <button
                        type="button"
                        className="c-btn c-btn-lilac-solid c-btn-xs"
                        onClick={() => {
                          setActivePage('learn');
                          setLearnTab('curriculum');
                        }}
                      >
                        {ui.home.openChallengesBtn}
                      </button>
                    </div>
                    <p className="m-muted" style={{ fontSize: '0.75rem', marginBottom: '0.35rem' }}>
                      <strong>{featured.mod.challenge.code}</strong> ·{' '}
                      {isEn ? featured.mod.challenge.titleEn : featured.mod.challenge.title} ({featured.progress.progressPct}%)
                    </p>
                    <progress
                      className="m-progress lilac"
                      max={100}
                      value={featured.progress.progressPct}
                      aria-label={isEn ? featured.mod.challenge.titleEn : featured.mod.challenge.title}
                    />
                  </section>
                );
              })()}

              {/* Today's Journal */}
              <section className="m-card" aria-labelledby="journal-list-title">
                <div className="m-card-head" style={{ marginBottom: '0.5rem' }}>
                  <div>
                    <div className="m-row-wrap" style={{ alignItems: 'center', gap: '0.35rem' }}>
                      <h3 id="journal-list-title" className="m-title-sm">{ui.home.journalTitle}</h3>
                      {authUser && (
                        <span
                          className={`m-chip ${firebaseStatus === 'offline' ? 'butter' : 'mint'}`}
                          style={{ fontSize: '0.68rem' }}
                        >
                          {firebaseStatus === 'offline' ? ui.home.syncStatusOffline : ui.home.syncStatusLive}
                        </span>
                      )}
                    </div>
                    <p className="m-muted" style={{ fontSize: '0.74rem' }}>
                      {dailyTotals.waterFootprintL} L {ui.home.waterLabel.toLowerCase()} · {formatIDR(dailyTotals.totalSpend)}
                    </p>
                  </div>
                  {localJournal.length > 0 && (
                    <button
                      type="button"
                      className="c-btn c-btn-soft c-btn-xs"
                      onClick={() => setLocalJournal([])}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>{ui.home.resetBtn}</span>
                    </button>
                  )}
                </div>

                {mergedJournal.length > 0 ? (
                  <div className="journal-list">
                    {mergedJournal.map((entry) => (
                      <div key={entry.logId} className="journal-item-row">
                        {entry.photoUrl ? (
                          <img src={entry.photoUrl} alt={entry.name} className="journal-thumb" width={38} height={38} />
                        ) : (
                          <div className="journal-emoji-box" aria-hidden="true">{entry.emoji}</div>
                        )}
                        <div className="journal-item-body">
                          <strong>
                            {isEn ? entry.nameEn || entry.name : entry.name} ({entry.servings}×)
                          </strong>
                          <div className="m-row-wrap" style={{ marginTop: '0.16rem' }}>
                            <span className={`nutri-pill level-${String(entry.nutriGrade || 'A').toLowerCase()}`}>
                              <b>{entry.nutriGrade}</b>
                            </span>
                            <span className={`tkbi-pill ${tkbiToneForCode(entry.tkbiCode)}`}>
                              {tkbiLabelForCode(entry.tkbiCode)}
                            </span>
                            <span className="m-muted mono" style={{ fontSize: '0.7rem' }}>
                              {entry.caloriesKcal} kkal · {entry.co2eKg}kg CO₂e
                            </span>
                          </div>
                        </div>
                        {entry.source === 'cloud' ? (
                          <span className="m-chip mint" style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                            <Cloud size={11} aria-hidden="true" />
                            <span>{ui.home.cloudLockedBadge}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="journal-del-btn"
                            aria-label={`${isEn ? 'Remove' : 'Hapus'} ${entry.name}`}
                            onClick={() => removeJournalEntry(entry.logId)}
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '0.75rem 0.25rem' }}>
                    <p className="m-muted" style={{ marginBottom: '0.65rem' }}>{ui.home.journalEmpty}</p>
                    <div className="compact-btn-row" style={{ justifyContent: 'center' }}>
                      <button type="button" className="c-btn c-btn-mint c-btn-xs" onClick={() => setActivePage('scan')}>
                        {ui.home.journalActionScan}
                      </button>
                      <button type="button" className="c-btn c-btn-soft c-btn-xs" onClick={() => setActivePage('catalog')}>
                        {ui.home.journalActionTkpi}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {/* === TAB 2: TKPI CATALOG === */}
          {activePage === 'catalog' && (
            <>
              <section className="m-card m-sky-soft">
                <h2 className="m-title-md" style={{ marginTop: 0 }}>{ui.catalog.title}</h2>
                <p className="m-muted">{ui.catalog.subtitle}</p>

                <label className="m-input-wrap" htmlFor="tkpi-search" style={{ marginTop: '0.65rem' }}>
                  <Search size={15} aria-hidden="true" />
                  <input
                    id="tkpi-search"
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={ui.catalog.searchPlaceholder}
                  />
                </label>

                <div className="h-scroll-chips" style={{ marginTop: '0.55rem' }} role="group" aria-label="TKPI Groups">
                  {TKPI_GROUPS.map((g) => (
                    <button
                      key={g.code}
                      type="button"
                      className={`tab-chip ${filterTkpiGroup === g.code ? 'active' : ''}`}
                      onClick={() => setFilterTkpiGroup(g.code)}
                    >
                      {g.code === 'ALL' ? (isEn ? g.en : g.id) : `${g.code} · ${isEn ? g.en : g.id}`}
                    </button>
                  ))}
                </div>

                <div className="compact-btn-row" style={{ marginTop: '0.45rem' }}>
                  <button
                    type="button"
                    className={`tab-chip ${filterQuick === 'LEVEL_A' ? 'active' : ''}`}
                    onClick={() => setFilterQuick((v) => (v === 'LEVEL_A' ? 'ALL' : 'LEVEL_A'))}
                  >
                    {ui.catalog.filterLevelA}
                  </button>
                  <button
                    type="button"
                    className={`tab-chip lilac ${filterQuick === 'TKBI_GREEN' ? 'active' : ''}`}
                    onClick={() => setFilterQuick((v) => (v === 'TKBI_GREEN' ? 'ALL' : 'TKBI_GREEN'))}
                  >
                    {ui.catalog.filterTkbiGreen}
                  </button>
                  {(searchText || filterTkpiGroup !== 'ALL' || filterQuick !== 'ALL') && (
                    <button
                      type="button"
                      className="tab-chip"
                      onClick={() => {
                        setSearchText('');
                        setFilterTkpiGroup('ALL');
                        setFilterQuick('ALL');
                      }}
                    >
                      {ui.catalog.resetFilter}
                    </button>
                  )}
                </div>
              </section>

              {filteredMenus.length > 0 ? (
                <section className="tkpi-list" aria-label={ui.catalog.title}>
                  {filteredMenus.map((item) => (
                    <article key={item.id} className="tkpi-row">
                      <button
                        type="button"
                        className="tkpi-row-btn"
                        onClick={() => setSheetDishId(item.id)}
                      >
                        <span className="tkpi-emoji" aria-hidden="true">{item.emoji}</span>
                        <div className="tkpi-info">
                          <strong>{isEn ? item.nameEn || item.name : item.name}</strong>
                          <small>
                            {item.tkpiCode} · {item.region} · {item.caloriesKcal} kkal · {item.co2eKg}kg CO₂e
                          </small>
                          <div className="m-row-wrap" style={{ marginTop: '0.24rem' }}>
                            <span className={`nutri-pill ${item.nutriLevel.tone}`}>
                              <b>{item.nutriLevel.grade}</b>
                              <span>{item.nutriLevel.grade}</span>
                            </span>
                            <span className={`tkbi-pill ${item.esg.tkbi.tone}`}>
                              {item.esg.tkbi.shortLabel}
                            </span>
                            <span className="mono m-muted" style={{ fontSize: '0.68rem' }}>
                              {formatIDR(item.basePriceMinor)}
                            </span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="c-circle-add"
                        aria-label={`${ui.catalog.addBtn} ${isEn ? item.nameEn || item.name : item.name}`}
                        onClick={() => logMenuToJournal(item)}
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </section>
              ) : (
                <section className="m-card" style={{ textAlign: 'center' }}>
                  <p className="m-muted">{ui.catalog.empty}</p>
                </section>
              )}
            </>
          )}

          {/* === TAB 3 (CENTER): AI FOOD PICTURE SCANNER === */}
          {activePage === 'scan' && (
            <FoodPhotoScanner
              catalog={menuList}
              lang={lang}
              onSaveMeal={(dish, esgObj, photoUrl) => logMenuToJournal(dish, esgObj, photoUrl)}
              onAuditDish={(dish) => {
                setSelectedMenuId(dish.id);
                setSimModifiers(DEFAULT_ESG_MODIFIERS);
                setActivePage('audit');
              }}
            />
          )}

          {/* === TAB 4: ESG & GIZI AUDIT === */}
          {activePage === 'audit' && (
            <>
              <section className="m-card m-mint-soft">
                <div className="m-card-head">
                  <div>
                    <span className="m-chip mint">{selectedMenu.tkpiCode} · {selectedMenu.region}</span>
                    <h2 className="m-title-md">
                      {selectedMenu.emoji} {isEn ? selectedMenu.nameEn || selectedMenu.name : selectedMenu.name}
                    </h2>
                    <p className="m-muted">
                      {isEn ? selectedMenu.subtitleEn || selectedMenu.subtitle : selectedMenu.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="c-btn c-btn-soft c-btn-xs"
                    aria-expanded={showAuditDishPicker}
                    onClick={() => setShowAuditDishPicker((v) => !v)}
                  >
                    <span>{ui.audit.chooseMenu}</span>
                  </button>
                </div>

                {showAuditDishPicker && (
                  <div className="inline-picker-box" style={{ marginBottom: '0.65rem' }}>
                    <div className="picker-list">
                      {menuList.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className={`picker-row-btn ${m.id === selectedMenu.id ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedMenuId(m.id);
                            setSimModifiers(DEFAULT_ESG_MODIFIERS);
                            setShowAuditDishPicker(false);
                          }}
                        >
                          <span>{m.emoji} {isEn ? m.nameEn || m.name : m.name}</span>
                          <small>{m.tkpiCode}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="m-row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="m-row-wrap">
                    <span className={`nutri-pill ${simulatedESG.nutriLevel.tone}`}>
                      <b>{simulatedESG.nutriLevel.grade}</b>
                      <span>{simulatedESG.nutriLevel.name}</span>
                    </span>
                    <span className={`tkbi-pill ${simulatedESG.tkbi.tone}`}>
                      <Leaf size={11} aria-hidden="true" />
                      {simulatedESG.tkbi.label}
                    </span>
                  </div>
                  <span className="m-chip lilac mono">ESG {simulatedESG.compositeScore}/100</span>
                </div>

                <div className="seg-mini" style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'space-between' }} role="tablist">
                  {[
                    ['esg', ui.audit.subEsg],
                    ['tkpi', ui.audit.subTkpi],
                    ['compare', ui.audit.subCompare],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      aria-selected={auditTab === k}
                      className={auditTab === k ? 'active' : ''}
                      style={{ flex: 1 }}
                      onClick={() => setAuditTab(k)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </section>

              {auditTab === 'esg' && (
                <>
                  <section className="m-card m-lilac-soft">
                    <div className="m-card-head" style={{ marginBottom: '0.45rem' }}>
                      <strong style={{ fontSize: '0.84rem' }}>{ui.audit.simTitle}</strong>
                      <div className="seg-mini">
                        <button
                          type="button"
                          aria-label="-"
                          onClick={() =>
                            setSimModifiers((m) => ({ ...m, servings: Math.max(0.5, Number((m.servings - 0.5).toFixed(1))) }))
                          }
                        >
                          −
                        </button>
                        <span className="mono" style={{ padding: '0 0.4rem', fontSize: '0.74rem', fontWeight: 700, alignSelf: 'center' }}>
                          {simModifiers.servings}×
                        </span>
                        <button
                          type="button"
                          aria-label="+"
                          onClick={() =>
                            setSimModifiers((m) => ({ ...m, servings: Math.min(3, Number((m.servings + 0.5).toFixed(1))) }))
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="stack-gap" style={{ gap: '0.4rem' }}>
                      {[
                        { key: 'reusableContainer', label: ui.audit.swContainer, sub: ui.audit.swContainerSub },
                        { key: 'zeroFoodWaste', label: ui.audit.swNoFlw, sub: ui.audit.swNoFlwSub },
                        { key: 'extraLocalVeggies', label: ui.audit.swVeg, sub: ui.audit.swVegSub },
                        { key: 'lowOilCooking', label: ui.audit.swLowOil, sub: ui.audit.swLowOilSub },
                        { key: 'localFarmerSource', label: ui.audit.swLocal, sub: ui.audit.swLocalSub },
                      ].map((sw) => {
                        const checked = simModifiers[sw.key];
                        return (
                          <label key={sw.key} className={`switch-row ${checked ? 'active' : ''}`}>
                            <span className="switch-copy">
                              <strong>{sw.label}</strong>
                              <small>{sw.sub}</small>
                            </span>
                            <input
                              type="checkbox"
                              switch=""
                              checked={checked}
                              onChange={() => setSimModifiers((prev) => ({ ...prev, [sw.key]: !prev[sw.key] }))}
                            />
                          </label>
                        );
                      })}
                    </div>

                    <div className="compact-btn-row" style={{ justifyContent: 'space-between', marginTop: '0.68rem' }}>
                      <span className="m-chip mint">
                        {ui.audit.savingsPrefix} {simulatedESG.savings.co2eSavedKg}kg CO₂e · {simulatedESG.savings.waterSavedL}L
                      </span>
                      <button
                        type="button"
                        className="c-btn c-btn-mint c-btn-xs"
                        onClick={handleLogAuditSimulation}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>{ui.audit.logSimBtn}</span>
                      </button>
                    </div>
                  </section>

                  <section className="m-card">
                    <h3 className="m-title-sm" style={{ marginBottom: '0.55rem' }}>{ui.audit.pillarsTitle}</h3>
                    <div className="stack-gap" style={{ gap: '0.65rem' }}>
                      {[
                        { p: simulatedESG.pillars.E, fill: 'mint', chip: 'mint' },
                        { p: simulatedESG.pillars.S, fill: 'apricot', chip: 'apricot' },
                        { p: simulatedESG.pillars.G, fill: 'lilac', chip: 'lilac' },
                      ].map(({ p, fill, chip }) => (
                        <div key={p.label} className="cat-panel" style={{ background: 'var(--surface-soft)' }}>
                          <div className="cat-panel-head">
                            <strong>{p.label}</strong>
                            <span className={`m-chip ${chip} mono`}>{p.score}/100</span>
                          </div>
                          <div className="mini-bars">
                            {p.metrics.map((m) => (
                              <div key={m.key}>
                                <div className="mini-bar-row">
                                  <span>{m.label}</span>
                                  <span className="mono">{m.value}</span>
                                </div>
                                <div className="bar-track">
                                  <div className={`bar-fill ${fill}`} style={{ width: `${m.score}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {auditTab === 'tkpi' && (
                <section className="m-card">
                  <h3 className="m-title-sm" style={{ marginBottom: '0.45rem' }}>{ui.audit.nutriCardTitle}</h3>
                  <div className="home-kpi-strip" style={{ marginTop: 0 }}>
                    <div className="kpi-mini-tile apricot"><span>{ui.home.kcalLabel}</span><strong>{selectedMenu.caloriesKcal}</strong></div>
                    <div className="kpi-mini-tile mint"><span>{ui.home.proteinLabel}</span><strong>{selectedMenu.proteinG}g</strong></div>
                    <div className="kpi-mini-tile sky"><span>{isEn ? 'Carbs' : 'Karbo'}</span><strong>{selectedMenu.carbsG || 45}g</strong></div>
                    <div className="kpi-mini-tile lilac"><span>{ui.home.fiberLabel}</span><strong>{selectedMenu.fiberG}g</strong></div>
                  </div>

                  <p className="m-muted" style={{ marginTop: '0.65rem', fontSize: '0.74rem' }}>{ui.audit.gglPerPortion}</p>
                  <div className="mini-bars" style={{ marginTop: '0.35rem' }}>
                    <div className="mini-bar-row"><span>{ui.home.sugar}</span><span className="mono">{selectedMenu.sugarG}g ({selectedMenu.nutriLevel.sugarPct}%)</span></div>
                    <div className="bar-track"><div className="bar-fill mint" style={{ width: `${Math.min(100, selectedMenu.nutriLevel.sugarPct)}%` }} /></div>
                    <div className="mini-bar-row"><span>{ui.home.salt}</span><span className="mono">{selectedMenu.sodiumMg}mg ({selectedMenu.nutriLevel.sodiumPct}%)</span></div>
                    <div className="bar-track"><div className="bar-fill butter" style={{ width: `${Math.min(100, selectedMenu.nutriLevel.sodiumPct)}%` }} /></div>
                    <div className="mini-bar-row"><span>{ui.home.fat}</span><span className="mono">{selectedMenu.fatG}g ({selectedMenu.nutriLevel.fatPct}%)</span></div>
                    <div className="bar-track"><div className="bar-fill apricot" style={{ width: `${Math.min(100, selectedMenu.nutriLevel.fatPct)}%` }} /></div>
                  </div>

                  <h4 className="m-title-sm" style={{ marginTop: '0.85rem', marginBottom: '0.4rem' }}>{ui.audit.microCardTitle}</h4>
                  <div className="mini-bars">
                    <div className="mini-bar-row"><span>{ui.scanner.calcium}</span><span className="mono">{selectedMenu.calciumMg || 80}mg ({Math.round(((selectedMenu.calciumMg || 80) / TKPI_MICRO_TARGETS.calciumMg) * 100)}%)</span></div>
                    <div className="bar-track"><div className="bar-fill sky" style={{ width: `${Math.min(100, Math.round(((selectedMenu.calciumMg || 80) / TKPI_MICRO_TARGETS.calciumMg) * 100))}%` }} /></div>
                    <div className="mini-bar-row"><span>{ui.scanner.iron}</span><span className="mono">{selectedMenu.ironMg || 2.4}mg ({Math.round(((selectedMenu.ironMg || 2.4) / TKPI_MICRO_TARGETS.ironMg) * 100)}%)</span></div>
                    <div className="bar-track"><div className="bar-fill lilac" style={{ width: `${Math.min(100, Math.round(((selectedMenu.ironMg || 2.4) / TKPI_MICRO_TARGETS.ironMg) * 100))}%` }} /></div>
                    <div className="mini-bar-row"><span>{ui.scanner.vitC}</span><span className="mono">{selectedMenu.vitaminCMg || 14}mg ({Math.round(((selectedMenu.vitaminCMg || 14) / TKPI_MICRO_TARGETS.vitaminCMg) * 100)}%)</span></div>
                    <div className="bar-track"><div className="bar-fill mint" style={{ width: `${Math.min(100, Math.round(((selectedMenu.vitaminCMg || 14) / TKPI_MICRO_TARGETS.vitaminCMg) * 100))}%` }} /></div>
                  </div>
                </section>
              )}

              {auditTab === 'compare' && (
                <section className="m-card">
                  <h3 className="m-title-sm">{ui.audit.compareTitle}</h3>
                  <label className="m-field-label" htmlFor="audit-compare-select" style={{ margin: '0.55rem 0 0.7rem' }}>
                    {ui.audit.compareVs}
                    <select
                      id="audit-compare-select"
                      className="m-select"
                      value={compareMenu.id}
                      onChange={(e) => setCompareMenuId(e.target.value)}
                    >
                      {menuList.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.emoji} {isEn ? m.nameEn || m.name : m.name} ({m.tkpiCode})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="compare-2-grid">
                    {[
                      { m: selectedMenu, primary: true },
                      { m: compareMenu, primary: false },
                    ].map(({ m, primary }) => (
                      <div key={m.id} className={`compare-col-card ${primary ? 'primary' : ''}`}>
                        <strong style={{ fontSize: '0.82rem', display: 'block', marginBottom: '0.35rem' }}>
                          {m.emoji} {isEn ? m.nameEn || m.name : m.name}
                        </strong>
                        <div className="compare-metric-line"><span>Level</span><strong>{m.nutriLevel.grade}</strong></div>
                        <div className="compare-metric-line"><span>TKBI</span><strong>{m.esg.compositeScore}</strong></div>
                        <div className="compare-metric-line"><span>{ui.home.kcalLabel}</span><strong>{m.caloriesKcal}</strong></div>
                        <div className="compare-metric-line"><span>{ui.home.proteinLabel}</span><strong>{m.proteinG}g</strong></div>
                        <div className="compare-metric-line"><span>{ui.home.sugar}</span><strong>{m.sugarG}g</strong></div>
                        <div className="compare-metric-line"><span>CO₂e</span><strong>{m.co2eKg}kg</strong></div>
                        <div className="compare-metric-line"><span>{ui.home.waterLabel}</span><strong>{m.waterFootprintL}L</strong></div>
                        <div className="compare-metric-line" style={{ borderBottom: 0 }}><span>Lokal</span><strong>{m.localFarmerPct}%</strong></div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* === TAB 5: LEARN (CURRICULUM + QUIZ + PROFILE & AKG) === */}
          {activePage === 'learn' && (
            <>
              <section className="m-card m-apricot-soft">
                <div className="seg-mini" style={{ width: '100%', justifyContent: 'space-between' }} role="tablist">
                  {[
                    ['curriculum', ui.learn.tabCurr],
                    ['quiz', ui.learn.tabQuiz],
                    ['profile', ui.learn.tabProfile],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={learnTab === id}
                      className={learnTab === id ? 'active' : ''}
                      style={{ flex: 1 }}
                      onClick={() => setLearnTab(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </section>

              {learnTab === 'curriculum' && (
                <InteractiveCurriculum
                  lang={lang}
                  profileName={displayName}
                  journal={mergedJournal}
                  dailyTotals={dailyTotals}
                  habits={habits}
                  menuList={menuList}
                  cloudEducation={cloudEducation}
                  esgAuditLoggedCount={curriculumState.esgAuditLoggedCount || 0}
                  completedModules={curriculumState.completedModules || []}
                  activeChallenges={curriculumState.activeChallenges || []}
                  challengeStepChecks={curriculumState.challengeStepChecks || {}}
                  onMarkModuleComplete={markModuleComplete}
                  onApplyChallenges={applyCurriculumChallenges}
                  onRemoveChallenge={removeCurriculumChallenge}
                  onToggleChallengeStep={toggleChallengeStep}
                  onNavigatePage={handleChallengeNavigate}
                />
              )}

              {learnTab === 'quiz' && (
                <section className="m-card m-lilac-soft">
                  {!quizSubmitted ? (
                    (() => {
                      const q = CURRICULUM_QUIZ_QUESTIONS[quizIdx];
                      const picked = quizAnswers[q.id];
                      const answered = picked !== undefined;
                      const opts = isEn ? q.optionsEn : q.options;
                      return (
                        <>
                          <span className="m-chip lilac">
                            {quizIdx + 1} {ui.learn.quizOf} {CURRICULUM_QUIZ_QUESTIONS.length} · {isEn ? q.topicEn : q.topic}
                          </span>
                          <h2 className="m-title-md" style={{ marginTop: '0.45rem' }}>
                            {isEn ? q.questionEn : q.question}
                          </h2>
                          <div className="stack-gap" style={{ gap: '0.42rem', marginTop: '0.65rem' }}>
                            {opts.map((opt, idx) => {
                              let cls = 'quiz-opt-btn';
                              if (answered && idx === q.answerIndex) cls += ' correct';
                              else if (answered && picked === idx && idx !== q.answerIndex) cls += ' wrong';
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  className={cls}
                                  disabled={answered}
                                  onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                                >
                                  <span>{opt}</span>
                                  {answered && idx === q.answerIndex && <Check size={16} aria-hidden="true" />}
                                  {answered && picked === idx && idx !== q.answerIndex && <X size={16} aria-hidden="true" />}
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <p className="m-toast success" role="status">
                              {isEn ? q.explanationEn : q.explanation}
                            </p>
                          )}
                          <div className="compact-btn-row" style={{ justifyContent: 'space-between', marginTop: '0.75rem' }}>
                            <button
                              type="button"
                              className="c-btn c-btn-soft c-btn-xs"
                              disabled={quizIdx === 0}
                              onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
                            >
                              {ui.learn.quizPrev}
                            </button>
                            {quizIdx < CURRICULUM_QUIZ_QUESTIONS.length - 1 ? (
                              <button
                                type="button"
                                className="c-btn c-btn-lilac-solid c-btn-xs"
                                onClick={() => setQuizIdx((i) => i + 1)}
                              >
                                {ui.learn.quizNext}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="c-btn c-btn-mint c-btn-xs"
                                onClick={() => setQuizSubmitted(true)}
                              >
                                {ui.learn.quizFinish}
                              </button>
                            )}
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <div style={{ textAlign: 'center', padding: '0.65rem 0' }}>
                      <Award size={36} style={{ color: 'var(--mint-accent)' }} aria-hidden="true" />
                      <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--mint-ink)' }}>
                        {Math.round((quizScore / CURRICULUM_QUIZ_QUESTIONS.length) * 100)}%
                      </div>
                      <p className="m-muted" style={{ margin: '0.45rem auto 0.85rem' }}>
                        {quizScore >= 6 ? ui.learn.quizGold : ui.learn.quizGood}
                      </p>
                      <button
                        type="button"
                        className="c-btn c-btn-lilac-solid"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizIdx(0);
                          setQuizSubmitted(false);
                        }}
                      >
                        {ui.learn.quizRetry}
                      </button>
                    </div>
                  )}
                </section>
              )}

              {learnTab === 'profile' && (
                <section className="stack-gap">
                  <div className="m-card m-mint-soft">
                    <h2 className="m-title-md" style={{ marginTop: 0 }}>{ui.learn.profTitle}</h2>
                    <p className="m-muted" style={{ marginBottom: '0.65rem' }}>{ui.learn.profDesc}</p>

                    <form onSubmit={handleSaveProfile} className="stack-gap" style={{ gap: '0.55rem' }}>
                      <label className="m-field-label" htmlFor="prof-name">
                        {ui.learn.profName}
                        <input
                          id="prof-name"
                          className="m-input"
                          value={profile.full_name}
                          onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                          required
                        />
                      </label>
                      <label className="m-field-label" htmlFor="prof-akg">
                        {ui.learn.profGroup}
                        <select
                          id="prof-akg"
                          className="m-select"
                          value={profile.akgKey}
                          onChange={(e) => setProfile({ ...profile, akgKey: e.target.value })}
                        >
                          {Object.values(AKG_PROFILES).map((p) => (
                            <option key={p.id} value={p.id}>{isEn ? p.labelEn : p.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="m-field-label" htmlFor="prof-act">
                        {ui.learn.profActivity}
                        <select
                          id="prof-act"
                          className="m-select"
                          value={profile.activityKey}
                          onChange={(e) => setProfile({ ...profile, activityKey: e.target.value })}
                        >
                          {Object.values(ACTIVITY_MULTIPLIERS).map((a) => (
                            <option key={a.id} value={a.id}>{isEn ? a.labelEn : a.label}</option>
                          ))}
                        </select>
                      </label>
                      <div className="compare-2-grid">
                        <label className="m-field-label" htmlFor="prof-w">
                          {ui.learn.profWeight}
                          <input
                            id="prof-w"
                            type="number"
                            min={25}
                            max={220}
                            className="m-input"
                            value={profile.weightKg}
                            onChange={(e) => setProfile({ ...profile, weightKg: Number(e.target.value) })}
                          />
                        </label>
                        <label className="m-field-label" htmlFor="prof-h">
                          {ui.learn.profHeight}
                          <input
                            id="prof-h"
                            type="number"
                            min={100}
                            max={220}
                            className="m-input"
                            value={profile.heightCm}
                            onChange={(e) => setProfile({ ...profile, heightCm: Number(e.target.value) })}
                          />
                        </label>
                      </div>
                      <button type="submit" className="c-btn c-btn-mint" style={{ alignSelf: 'flex-start' }}>
                        <Check size={15} aria-hidden="true" />
                        <span>{ui.learn.profSave}</span>
                      </button>
                      {profileToast && <p className="m-toast success" role="status">{profileToast}</p>}
                    </form>
                  </div>

                  {personalIMT && (
                    <div className="m-card m-sky-soft">
                      <span className="m-chip sky">{ui.learn.imtTitle}</span>
                      <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.35rem' }}>
                        {personalIMT.bmi.toFixed(1)} kg/m²
                      </div>
                      <strong style={{ fontSize: '0.84rem' }}>{personalIMT.category}</strong>
                      <p className="m-muted" style={{ fontSize: '0.76rem', marginTop: '0.2rem' }}>{personalIMT.advice}</p>

                      <div className="home-kpi-strip" style={{ marginTop: '0.65rem' }}>
                        <div className="kpi-mini-tile apricot"><span>{ui.home.kcalLabel}</span><strong>{personalAKG.calories}</strong></div>
                        <div className="kpi-mini-tile mint"><span>{ui.home.proteinLabel}</span><strong>{personalAKG.proteinG}g</strong></div>
                        <div className="kpi-mini-tile lilac"><span>{ui.home.fiberLabel}</span><strong>{personalAKG.fiberG}g</strong></div>
                        <div className="kpi-mini-tile sky"><span>Air</span><strong>{(personalAKG.waterMl / 1000).toFixed(1)}L</strong></div>
                      </div>
                    </div>
                  )}

                  <div className="m-card">
                    <div className="m-card-head" style={{ marginBottom: '0.45rem' }}>
                      <div>
                        <h3 className="m-title-sm">{ui.learn.habitsTitle}</h3>
                        <p className="m-muted" style={{ fontSize: '0.74rem' }}>{ui.learn.habitsDesc}</p>
                      </div>
                      <span className="m-chip mint mono">
                        {habits.filter((h) => h.done).length}/{habits.length}
                      </span>
                    </div>
                    <div className="stack-gap" style={{ gap: '0.4rem' }}>
                      {habits.map((h) => (
                        <label key={h.id} className={`switch-row ${h.done ? 'active' : ''}`}>
                          <span className="switch-copy">
                            <strong>{isEn ? h.labelEn : h.labelId}</strong>
                            <small>{h.tag}</small>
                          </span>
                          <input
                            type="checkbox"
                            switch=""
                            checked={h.done}
                            onChange={() =>
                              setHabits((prev) => prev.map((x) => (x.id === h.id ? { ...x, done: !x.done } : x)))
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        {/* Fixed 5-Slot Mobile Bottom Dock */}
        <nav className="m-bottom-nav" aria-label={isEn ? 'Bottom navigation' : 'Navigasi bawah'}>
          {navItems.map(({ id, label, icon: Icon, isCenter }) => (
            <button
              key={id}
              type="button"
              className={`m-nav-btn ${isCenter ? 'm-nav-scan' : ''} ${activePage === id ? 'active' : ''}`}
              aria-current={activePage === id ? 'page' : undefined}
              onClick={() => setActivePage(id)}
            >
              <Icon size={isCenter ? 20 : 18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* TKPI & ESG Bottom Sheet Modal */}
        {sheetDish && (
          <div
            className="sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-dish-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSheetDishId('');
            }}
          >
            <div className="sheet-panel">
              <div className="m-card-head">
                <div className="m-row-wrap">
                  <span className="m-chip sky">{sheetDish.tkpiCode}</span>
                  <span className="m-chip oat">{sheetDish.region}</span>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-soft c-btn-xs"
                  aria-label={ui.catalog.closeSheet}
                  onClick={() => setSheetDishId('')}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>

              <h3 id="sheet-dish-title" className="m-title-md">
                {sheetDish.emoji} {isEn ? sheetDish.nameEn || sheetDish.name : sheetDish.name}
              </h3>
              <p className="m-muted">
                {isEn ? sheetDish.subtitleEn || sheetDish.subtitle : sheetDish.subtitle} ·{' '}
                {isEn ? sheetDish.servingLabelEn : sheetDish.servingLabel}
              </p>

              <div className="m-row-wrap" style={{ marginTop: '0.5rem' }}>
                <span className={`nutri-pill ${sheetDish.nutriLevel.tone}`}>
                  <b>{sheetDish.nutriLevel.grade}</b>
                  <span>{sheetDish.nutriLevel.name}</span>
                </span>
                <span className={`tkbi-pill ${sheetDish.esg.tkbi.tone}`}>
                  <Leaf size={11} aria-hidden="true" />
                  {sheetDish.esg.tkbi.label}
                </span>
              </div>

              <div className="home-kpi-strip" style={{ marginTop: '0.65rem' }}>
                <div className="kpi-mini-tile apricot"><span>{ui.home.kcalLabel}</span><strong>{sheetDish.caloriesKcal}</strong></div>
                <div className="kpi-mini-tile mint"><span>{ui.home.proteinLabel}</span><strong>{sheetDish.proteinG}g</strong></div>
                <div className="kpi-mini-tile lilac"><span>{ui.home.fiberLabel}</span><strong>{sheetDish.fiberG}g</strong></div>
                <div className="kpi-mini-tile sky"><span>CO₂e</span><strong>{sheetDish.co2eKg}kg</strong></div>
              </div>

              <div className="cat-panel mint" style={{ marginTop: '0.65rem' }}>
                <strong style={{ fontSize: '0.78rem' }}>{ui.catalog.microSubtitle}</strong>
                <div className="micro-row">
                  <span>{ui.scanner.calcium}: <strong>{sheetDish.calciumMg || 80}mg</strong></span>
                  <span>{ui.scanner.iron}: <strong>{sheetDish.ironMg || 2.4}mg</strong></span>
                  <span>{ui.scanner.vitC}: <strong>{sheetDish.vitaminCMg || 14}mg</strong></span>
                  <span>{ui.home.sugar}: <strong>{sheetDish.sugarG}g</strong></span>
                  <span>{ui.home.salt}: <strong>{sheetDish.sodiumMg}mg</strong></span>
                </div>
              </div>

              <p className="tip-callout">
                {isEn ? sheetDish.recommendationEn || sheetDish.recommendation : sheetDish.recommendation}
              </p>

              <div className="compact-btn-row" style={{ marginTop: '0.75rem' }}>
                <button
                  type="button"
                  className="c-btn c-btn-mint"
                  style={{ flex: 1 }}
                  onClick={() => {
                    logMenuToJournal(sheetDish);
                    setSheetDishId('');
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{ui.catalog.addBtn}</span>
                </button>
                <button
                  type="button"
                  className="c-btn c-btn-lilac"
                  onClick={() => {
                    setSelectedMenuId(sheetDish.id);
                    setSimModifiers(DEFAULT_ESG_MODIFIERS);
                    setSheetDishId('');
                    setActivePage('audit');
                  }}
                >
                  <span>{ui.scanner.auditBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Optional Firebase Auth Bottom Sheet */}
        {showAuthModal && (
          <div
            className="sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAuthModal(false);
            }}
          >
            <div className="sheet-panel">
              <div className="m-card-head">
                <span className="m-chip lilac">{ui.auth.modalTag}</span>
                <button
                  type="button"
                  className="c-btn c-btn-soft c-btn-xs"
                  aria-label={ui.auth.close}
                  onClick={() => setShowAuthModal(false)}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
              <h3 id="auth-modal-title" className="m-title-md">
                {authMode === 'login' ? ui.auth.loginTitle : ui.auth.signupTitle}
              </h3>
              <p className="m-muted" style={{ marginBottom: '0.7rem' }}>{ui.auth.modalDesc}</p>

              <div className="seg-mini" style={{ marginBottom: '0.7rem' }}>
                <button
                  type="button"
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => { setAuthMode('login'); setAuthError(''); }}
                >
                  {ui.auth.tabLogin}
                </button>
                <button
                  type="button"
                  className={authMode === 'signup' ? 'active' : ''}
                  onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                >
                  {ui.auth.tabSignup}
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="stack-gap" style={{ gap: '0.55rem' }}>
                {authMode === 'signup' && (
                  <label className="m-field-label" htmlFor="auth-name">
                    {ui.auth.nameLabel}
                    <input
                      id="auth-name"
                      className="m-input"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder={ui.auth.namePlaceholder}
                      required
                    />
                  </label>
                )}
                <label className="m-field-label" htmlFor="auth-email">
                  {ui.auth.emailLabel}
                  <div className="m-input-wrap" style={{ borderRadius: 'var(--radius-md)' }}>
                    <Mail size={14} aria-hidden="true" />
                    <input
                      id="auth-email"
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder={ui.auth.emailPlaceholder}
                      required
                    />
                  </div>
                </label>
                <label className="m-field-label" htmlFor="auth-pass">
                  {ui.auth.passLabel}
                  <div className="m-input-wrap" style={{ borderRadius: 'var(--radius-md)' }}>
                    <LockKeyhole size={14} aria-hidden="true" />
                    <input
                      id="auth-pass"
                      type="password"
                      minLength={6}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={ui.auth.passPlaceholder}
                      required
                    />
                  </div>
                </label>
                {authError && <p className="m-toast error" role="alert">{authError}</p>}
                <button type="submit" className="c-btn c-btn-mint" disabled={isAuthenticating}>
                  <LogIn size={15} aria-hidden="true" />
                  <span>{isAuthenticating ? ui.auth.processing : authMode === 'signup' ? ui.auth.submitSignup : ui.auth.submitLogin}</span>
                </button>
              </form>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  margin: '0.65rem 0',
                  color: 'var(--muted)',
                  fontSize: '0.75rem',
                }}
              >
                <span style={{ flex: 1, height: '1px', background: 'var(--line)' }} />
                <span>{ui.auth.orDivider}</span>
                <span style={{ flex: 1, height: '1px', background: 'var(--line)' }} />
              </div>

              <button
                type="button"
                className="c-btn c-btn-soft"
                style={{ width: '100%' }}
                disabled={isAuthenticating}
                onClick={handleGoogleSignIn}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>{ui.auth.googleBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
