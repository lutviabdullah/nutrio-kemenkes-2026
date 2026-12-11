import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  KeyRound,
  Leaf,
  RefreshCw,
  Search,
  Sparkles,
  Utensils,
  Video,
  VideoOff,
} from 'lucide-react';
import { t } from '../data/i18n';
import { GGL_DAILY_LIMITS, TKPI_MICRO_TARGETS, evaluateIsiPiringku } from '../data/kemenkesCurriculum';
import { calculateIndonesiaESG } from '../data/esgIndonesia';
import {
  SAMPLE_MEAL_PHOTOS,
  analyzeImageOnDevice,
  analyzeImageWithFirebaseAI,
  analyzeImageWithGemini,
} from '../utils/aiFoodAnalyzer';

const PORTION_STEPS = [0.5, 1, 1.5, 2];

export default function FoodPhotoScanner({ catalog, lang, onSaveMeal, onAuditDish }) {
  const ui = t(lang).scanner;
  const isEn = lang === 'en';

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [engine, setEngine] = useState('local'); // 'local' | 'firebase-ai' | 'gemini'
  const [geminiKey, setGeminiKey] = useState(() => {
    try {
      return sessionStorage.getItem('nutrio_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [userHint, setUserHint] = useState('');
  const [liveCamOpen, setLiveCamOpen] = useState(false);
  const [camError, setCamError] = useState('');

  const [photoUrl, setPhotoUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [chosenDish, setChosenDish] = useState(null);
  const [portion, setPortion] = useState(1);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    try {
      if (geminiKey) sessionStorage.setItem('nutrio_gemini_key', geminiKey);
      else sessionStorage.removeItem('nutrio_gemini_key');
    } catch {
      // ignore
    }
  }, [geminiKey]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setLiveCamOpen(false);
  };

  useEffect(() => stopCameraStream, []);

  const runAnalysis = async (dataUrl, mimeType = 'image/png', fileName = '', sampleId = '') => {
    setPhotoUrl(dataUrl);
    setIsScanning(true);
    setSavedNotice('');
    setShowPicker(false);
    setPortion(1);

    try {
      let result;
      if (engine === 'firebase-ai') {
        result = await analyzeImageWithFirebaseAI(dataUrl, mimeType, userHint, catalog, lang, sampleId);
      } else if (engine === 'gemini' && geminiKey.trim()) {
        result = await analyzeImageWithGemini(
          dataUrl,
          mimeType,
          geminiKey,
          userHint,
          catalog,
          lang,
          sampleId
        );
      } else {
        result = await analyzeImageOnDevice(dataUrl, fileName, userHint, catalog, lang, sampleId);
      }

      setScanResult(result);
      setChosenDish(result.primaryDish);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        runAnalysis(reader.result, file.type || 'image/jpeg', file.name);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const toggleLiveCam = async () => {
    setCamError('');
    if (liveCamOpen) {
      stopCameraStream();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError(ui.camError);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCamOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCamError(ui.camError);
    }
  };

  const captureFromLiveCam = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 360;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    stopCameraStream();
    runAnalysis(dataUrl, 'image/jpeg', 'camera-capture.jpg');
  };

  const pickerResults = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return catalog.slice(0, 14);
    return catalog.filter((d) =>
      `${d.name} ${d.nameEn || ''} ${d.tkpiCode} ${d.region || ''} ${d.category}`
        .toLowerCase()
        .includes(q)
    );
  }, [catalog, pickerSearch]);

  // Live ESG + Kemenkes Gizi computation for current chosenDish & portion
  const analysisOutput = useMemo(() => {
    if (!chosenDish) return null;
    const esg = calculateIndonesiaESG(chosenDish, { servings: portion }, lang);
    const plateEval = evaluateIsiPiringku(chosenDish.isiPiringku, lang);
    const scaled = {
      grams: Math.round((chosenDish.servingGrams || 300) * portion),
      kcal: Math.round((chosenDish.caloriesKcal || 400) * portion),
      proteinG: Number(((chosenDish.proteinG || 15) * portion).toFixed(1)),
      fiberG: Number(((chosenDish.fiberG || 4) * portion).toFixed(1)),
      sugarG: Number(((chosenDish.sugarG || 4) * portion).toFixed(1)),
      sodiumMg: Math.round((chosenDish.sodiumMg || 450) * portion),
      fatG: Number(((chosenDish.fatG || 10) * portion).toFixed(1)),
      calciumMg: Math.round((chosenDish.calciumMg || 80) * portion),
      ironMg: Number(((chosenDish.ironMg || 2.2) * portion).toFixed(1)),
      vitaminCMg: Math.round((chosenDish.vitaminCMg || 12) * portion),
    };
    const sugarPct = Math.round((scaled.sugarG / GGL_DAILY_LIMITS.sugarG) * 100);
    const sodiumPct = Math.round((scaled.sodiumMg / GGL_DAILY_LIMITS.sodiumMg) * 100);
    const fatPct = Math.round((scaled.fatG / GGL_DAILY_LIMITS.fatG) * 100);
    return { esg, plateEval, scaled, sugarPct, sodiumPct, fatPct };
  }, [chosenDish, portion, lang]);

  const handleSave = () => {
    if (!chosenDish || !analysisOutput || !onSaveMeal) return;
    onSaveMeal(chosenDish, analysisOutput.esg, photoUrl);
    setSavedNotice(ui.savedToast);
    setTimeout(() => setSavedNotice(''), 3500);
  };

  return (
    <div className="stack-gap">
      {/* Capture & Upload Card */}
      <section className="m-card m-lilac-soft" aria-labelledby="scanner-heading">
        <div className="m-card-head">
          <div>
            <span className="m-chip lilac">
              <Sparkles size={13} aria-hidden="true" />
              {ui.badge}
            </span>
            <h2 id="scanner-heading" className="m-title-md">{ui.title}</h2>
            <p className="m-muted">{ui.desc}</p>
          </div>
          <div className="seg-mini" style={{ flexWrap: 'wrap', maxWidth: '100%' }} role="group" aria-label="AI Engine">
            <button
              type="button"
              className={engine === 'local' ? 'active' : ''}
              onClick={() => setEngine('local')}
            >
              {ui.engineLocal}
            </button>
            <button
              type="button"
              className={engine === 'firebase-ai' ? 'active' : ''}
              onClick={() => setEngine('firebase-ai')}
            >
              {ui.engineFirebaseAI}
            </button>
            <button
              type="button"
              className={engine === 'gemini' ? 'active' : ''}
              onClick={() => setEngine('gemini')}
            >
              {ui.engineGemini}
            </button>
          </div>
        </div>

        {/* Hidden Native File Inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="visually-hidden"
          onChange={handleFileChange}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={handleFileChange}
        />

        {/* Compact Action Row */}
        <div className="compact-btn-row">
          <button
            type="button"
            className="c-btn c-btn-mint"
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera size={16} aria-hidden="true" />
            <span>{ui.btnCamera}</span>
          </button>
          <button
            type="button"
            className="c-btn c-btn-soft"
            onClick={() => galleryInputRef.current?.click()}
          >
            <ImagePlus size={16} aria-hidden="true" />
            <span>{ui.btnGallery}</span>
          </button>
          <button
            type="button"
            className={`c-btn ${liveCamOpen ? 'c-btn-rose' : 'c-btn-lilac'}`}
            onClick={toggleLiveCam}
          >
            {liveCamOpen ? <VideoOff size={16} aria-hidden="true" /> : <Video size={16} aria-hidden="true" />}
            <span>{liveCamOpen ? ui.btnStopCam : ui.btnLiveCam}</span>
          </button>
        </div>

        {camError && (
          <p className="m-toast warn" role="alert">{camError}</p>
        )}

        {/* Live WebRTC Preview if active */}
        {liveCamOpen && (
          <div className="live-cam-frame">
            <video ref={videoRef} playsInline muted className="live-cam-video" />
            <button
              type="button"
              className="c-btn c-btn-mint live-cam-shutter"
              onClick={captureFromLiveCam}
            >
              <Camera size={16} aria-hidden="true" />
              <span>{ui.btnCapture}</span>
            </button>
          </div>
        )}

        {/* Optional Hint Input */}
        <label className="m-input-wrap" htmlFor="food-hint-input" style={{ marginTop: '0.6rem' }}>
          <Utensils size={15} aria-hidden="true" />
          <input
            id="food-hint-input"
            type="text"
            value={userHint}
            onChange={(e) => setUserHint(e.target.value)}
            placeholder={ui.hintPlaceholder}
          />
        </label>

        {engine === 'firebase-ai' && (
          <div className="gemini-key-box">
            <small className="m-muted">{ui.firebaseAiNote}</small>
          </div>
        )}

        {/* Collapsible Gemini Key Drawer */}
        {engine === 'gemini' && (
          <div className="gemini-key-box">
            <label htmlFor="gemini-key-input" className="m-field-label">
              <KeyRound size={13} aria-hidden="true" /> {ui.apiKeyLabel}
            </label>
            <input
              id="gemini-key-input"
              type="password"
              className="m-input"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder={ui.apiKeyPlaceholder}
            />
            <small className="m-muted">{ui.apiKeyNote}</small>
          </div>
        )}

        {/* Sample Indonesian Food Snaps */}
        <div style={{ marginTop: '0.75rem' }}>
          <span className="m-section-mini-label">{ui.demoTitle}</span>
          <div className="sample-strip" role="list">
            {SAMPLE_MEAL_PHOTOS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className={`sample-snap-card ${photoUrl === sample.dataUrl ? 'active' : ''}`}
                onClick={() => runAnalysis(sample.dataUrl, 'image/svg+xml', `${sample.id}.svg`, sample.id)}
              >
                <img src={sample.dataUrl} alt={isEn ? sample.labelEn : sample.labelId} width={54} height={54} />
                <span>{isEn ? sample.labelEn : sample.labelId}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scanning Status */}
      {isScanning && (
        <section className="m-card" aria-live="polite">
          <div className="scan-loading-row">
            <RefreshCw size={18} className="spin-icon" aria-hidden="true" />
            <span>{ui.scanning}</span>
          </div>
        </section>
      )}

      {/* AI Result & Dual Categorization Card */}
      {!isScanning && chosenDish && analysisOutput && scanResult && (
        <section className="m-card" aria-live="polite" aria-labelledby="scan-result-title">
          {scanResult.fallbackReason && (
            <p
              className="m-toast warn"
              style={{ marginTop: 0, marginBottom: '0.65rem', overflowWrap: 'anywhere', minWidth: 0 }}
            >
              {ui.fallbackNotice}{' '}
              {String(scanResult.fallbackReason).length > 160
                ? `${String(scanResult.fallbackReason).slice(0, 160)}...`
                : scanResult.fallbackReason}
            </p>
          )}

          {/* Identified Dish Header */}
          <div className="scan-result-top">
            {photoUrl && (
              <img
                src={photoUrl}
                alt={isEn ? chosenDish.nameEn : chosenDish.name}
                className="scan-preview-thumb"
                width={76}
                height={76}
              />
            )}
            <div className="scan-result-info">
              <div className="m-row-wrap">
                <span className="m-chip lilac">
                  {scanResult.confidence}% {ui.matchBadge}
                </span>
                <span className="m-chip sky">{chosenDish.tkpiCode}</span>
                {chosenDish.region && <span className="m-chip oat">{chosenDish.region}</span>}
              </div>
              <h3 id="scan-result-title" className="m-title-sm" style={{ marginTop: '0.35rem' }}>
                {chosenDish.emoji} {isEn ? chosenDish.nameEn || chosenDish.name : chosenDish.name}
              </h3>
              <p className="m-muted" style={{ fontSize: '0.78rem' }}>
                {isEn ? chosenDish.subtitleEn || chosenDish.subtitle : chosenDish.subtitle}
              </p>
            </div>
          </div>

          {/* Visual Cues */}
          {scanResult.detectedCues?.length > 0 && (
            <div className="cues-row">
              <span className="m-muted" style={{ fontSize: '0.74rem' }}>{ui.cuesLabel}</span>
              {scanResult.detectedCues.map((cue) => (
                <span key={cue} className="m-chip oat">{cue}</span>
              ))}
            </div>
          )}

          {/* Top-3 Candidates + Compact Switch Button */}
          <div className="candidates-bar">
            <div className="m-row-wrap" style={{ flex: 1 }}>
              {scanResult.topMatches?.map(({ dish, confidence }) => (
                <button
                  key={dish.id}
                  type="button"
                  className={`mini-cand-pill ${chosenDish.id === dish.id ? 'active' : ''}`}
                  onClick={() => setChosenDish(dish)}
                >
                  <span>{dish.emoji}</span>
                  <span>{isEn ? dish.nameEn || dish.name : dish.name}</span>
                  <small>{confidence}%</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="c-btn c-btn-soft c-btn-xs"
              aria-expanded={showPicker}
              onClick={() => setShowPicker((v) => !v)}
            >
              <span>{ui.switchBtn}</span>
            </button>
          </div>

          {showPicker && (
            <div className="inline-picker-box">
              <label className="m-input-wrap" htmlFor="picker-search-input">
                <Search size={14} aria-hidden="true" />
                <input
                  id="picker-search-input"
                  type="search"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={ui.switchSearchPlaceholder}
                />
              </label>
              <div className="picker-list">
                {pickerResults.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`picker-row-btn ${chosenDish.id === d.id ? 'active' : ''}`}
                    onClick={() => {
                      setChosenDish(d);
                      setShowPicker(false);
                    }}
                  >
                    <span>{d.emoji} {isEn ? d.nameEn || d.name : d.name}</span>
                    <small>{d.tkpiCode}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Compact Portion Selector */}
          <div className="portion-bar">
            <span className="m-muted" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
              {ui.portionLabel} ({analysisOutput.scaled.grams} g)
            </span>
            <div className="seg-mini" role="group" aria-label={ui.portionLabel}>
              {PORTION_STEPS.map((step) => (
                <button
                  key={step}
                  type="button"
                  className={portion === step ? 'active' : ''}
                  onClick={() => setPortion(step)}
                >
                  {step}×
                </button>
              ))}
            </div>
          </div>

          {/* Dual Categorization Cards: 1) Kemenkes Gizi Seimbang, 2) Indonesia ESG */}
          <div className="dual-cat-grid">
            {/* Kemenkes 2026 Gizi Seimbang Box */}
            <div className="cat-panel mint">
              <div className="cat-panel-head">
                <strong>{ui.giziTitle}</strong>
                <span className={`nutri-pill ${analysisOutput.esg.nutriLevel.tone}`}>
                  <b>{analysisOutput.esg.nutriLevel.grade}</b>
                  <span>{analysisOutput.esg.nutriLevel.name}</span>
                </span>
              </div>

              <div className="macro-mini-grid">
                <div><span>{t(lang).home.kcalLabel}</span><strong className="mono">{analysisOutput.scaled.kcal}</strong></div>
                <div><span>{t(lang).home.proteinLabel}</span><strong className="mono">{analysisOutput.scaled.proteinG}g</strong></div>
                <div><span>{t(lang).home.fiberLabel}</span><strong className="mono">{analysisOutput.scaled.fiberG}g</strong></div>
                <div><span>Piringku</span><strong className="mono">{analysisOutput.plateEval.score}%</strong></div>
              </div>

              <div className="mini-bars">
                <div>
                  <div className="mini-bar-row"><span>{t(lang).home.sugar}</span><span className="mono">{analysisOutput.scaled.sugarG}g ({analysisOutput.sugarPct}%)</span></div>
                  <div className="bar-track"><div className={`bar-fill ${analysisOutput.sugarPct <= 30 ? 'mint' : analysisOutput.sugarPct <= 45 ? 'butter' : 'rose'}`} style={{ width: `${Math.min(100, analysisOutput.sugarPct)}%` }} /></div>
                </div>
                <div>
                  <div className="mini-bar-row"><span>{t(lang).home.salt}</span><span className="mono">{analysisOutput.scaled.sodiumMg}mg ({analysisOutput.sodiumPct}%)</span></div>
                  <div className="bar-track"><div className={`bar-fill ${analysisOutput.sodiumPct <= 35 ? 'mint' : analysisOutput.sodiumPct <= 48 ? 'butter' : 'rose'}`} style={{ width: `${Math.min(100, analysisOutput.sodiumPct)}%` }} /></div>
                </div>
                <div>
                  <div className="mini-bar-row"><span>{t(lang).home.fat}</span><span className="mono">{analysisOutput.scaled.fatG}g ({analysisOutput.fatPct}%)</span></div>
                  <div className="bar-track"><div className={`bar-fill ${analysisOutput.fatPct <= 30 ? 'mint' : analysisOutput.fatPct <= 45 ? 'butter' : 'rose'}`} style={{ width: `${Math.min(100, analysisOutput.fatPct)}%` }} /></div>
                </div>
              </div>

              <div className="micro-row">
                <span>{ui.calcium}: <strong>{analysisOutput.scaled.calciumMg}mg</strong> ({Math.round((analysisOutput.scaled.calciumMg / TKPI_MICRO_TARGETS.calciumMg) * 100)}%)</span>
                <span>{ui.iron}: <strong>{analysisOutput.scaled.ironMg}mg</strong></span>
                <span>{ui.vitC}: <strong>{analysisOutput.scaled.vitaminCMg}mg</strong></span>
              </div>
            </div>

            {/* Indonesia ESG Box */}
            <div className="cat-panel sky">
              <div className="cat-panel-head">
                <strong>{ui.esgTitle}</strong>
                <span className={`tkbi-pill ${analysisOutput.esg.tkbi.tone}`}>
                  <Leaf size={12} aria-hidden="true" />
                  {analysisOutput.esg.tkbi.shortLabel}
                </span>
              </div>

              <div className="macro-mini-grid">
                <div><span>{t(lang).home.esgLabel}</span><strong className="mono">{analysisOutput.esg.compositeScore}/100</strong></div>
                <div><span>CO₂e</span><strong className="mono">{analysisOutput.esg.totals.co2eKg} kg</strong></div>
                <div><span>{t(lang).home.waterLabel}</span><strong className="mono">{analysisOutput.esg.totals.waterFootprintL} L</strong></div>
                <div><span>{ui.localOrigin}</span><strong className="mono">{chosenDish.localFarmerPct}%</strong></div>
              </div>

              <div className="esg-mini-pillars">
                <div className="mini-bar-row"><span>E (50%)</span><strong className="mono">{analysisOutput.esg.pillars.E.score}/100</strong></div>
                <div className="bar-track"><div className="bar-fill mint" style={{ width: `${analysisOutput.esg.pillars.E.score}%` }} /></div>
                <div className="mini-bar-row"><span>S (30%)</span><strong className="mono">{analysisOutput.esg.pillars.S.score}/100</strong></div>
                <div className="bar-track"><div className="bar-fill apricot" style={{ width: `${analysisOutput.esg.pillars.S.score}%` }} /></div>
                <div className="mini-bar-row"><span>G (20%)</span><strong className="mono">{analysisOutput.esg.pillars.G.score}/100</strong></div>
                <div className="bar-track"><div className="bar-fill lilac" style={{ width: `${analysisOutput.esg.pillars.G.score}%` }} /></div>
              </div>

              <div className="micro-row">
                <span>{ui.flwRisk}: <strong>{chosenDish.flwRiskPct}%</strong></span>
                <span>{ui.plateFit}: <strong>{analysisOutput.plateEval.status}</strong></span>
              </div>
            </div>
          </div>

          {/* Inclusive Tip */}
          <p className="tip-callout">
            {isEn ? chosenDish.recommendationEn || chosenDish.recommendation : chosenDish.recommendation}
          </p>

          {/* Compact Action Footer */}
          <div className="compact-btn-row" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="c-btn c-btn-mint" style={{ flex: 1 }} onClick={handleSave}>
              <Check size={16} aria-hidden="true" />
              <span>{ui.saveBtn}</span>
            </button>
            <button
              type="button"
              className="c-btn c-btn-lilac"
              onClick={() => onAuditDish && onAuditDish(chosenDish)}
            >
              <span>{ui.auditBtn}</span>
            </button>
          </div>

          {savedNotice && (
            <p className="m-toast success" role="status">
              <Check size={15} aria-hidden="true" /> {savedNotice}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
