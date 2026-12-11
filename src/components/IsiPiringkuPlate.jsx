import { useMemo, useState } from 'react';
import { Check, Droplets, Leaf, Plus } from 'lucide-react';
import { t } from '../data/i18n';
import {
  PLATE_BUILDER_OPTIONS,
  calculateNutriLevel,
} from '../data/kemenkesCurriculum';
import { calculateIndonesiaESG } from '../data/esgIndonesia';

export default function IsiPiringkuPlate({ lang = 'id', onLogCustomPlate }) {
  const ui = t(lang).plate;
  const isEn = lang === 'en';

  const [activeSlot, setActiveSlot] = useState('sayur');
  const [selections, setSelections] = useState({
    pokok: PLATE_BUILDER_OPTIONS.pokok[0].id,
    sayur: PLATE_BUILDER_OPTIONS.sayur[0].id,
    lauk: PLATE_BUILDER_OPTIONS.lauk[0].id,
    buah: PLATE_BUILDER_OPTIONS.buah[0].id,
    minuman: PLATE_BUILDER_OPTIONS.minuman[0].id,
  });
  const [loggedToast, setLoggedToast] = useState('');

  const quadrants = [
    { key: 'pokok', label: ui.pokok, ratio: ui.pokokRatio, tone: 'butter' },
    { key: 'sayur', label: ui.sayur, ratio: ui.sayurRatio, tone: 'mint' },
    { key: 'lauk', label: ui.lauk, ratio: ui.laukRatio, tone: 'apricot' },
    { key: 'buah', label: ui.buah, ratio: ui.buahRatio, tone: 'lilac' },
    { key: 'minuman', label: ui.minuman, ratio: ui.minumRatio, tone: 'sky' },
  ];

  const picked = useMemo(() => ({
    pokok: PLATE_BUILDER_OPTIONS.pokok.find((i) => i.id === selections.pokok) || PLATE_BUILDER_OPTIONS.pokok[0],
    sayur: PLATE_BUILDER_OPTIONS.sayur.find((i) => i.id === selections.sayur) || PLATE_BUILDER_OPTIONS.sayur[0],
    lauk: PLATE_BUILDER_OPTIONS.lauk.find((i) => i.id === selections.lauk) || PLATE_BUILDER_OPTIONS.lauk[0],
    buah: PLATE_BUILDER_OPTIONS.buah.find((i) => i.id === selections.buah) || PLATE_BUILDER_OPTIONS.buah[0],
    minuman: PLATE_BUILDER_OPTIONS.minuman.find((i) => i.id === selections.minuman) || PLATE_BUILDER_OPTIONS.minuman[0],
  }), [selections]);

  const plateSummary = useMemo(() => {
    const items = [picked.pokok, picked.sayur, picked.lauk, picked.buah, picked.minuman];
    const caloriesKcal = items.reduce((sum, it) => sum + it.kcal, 0);
    const proteinG = Number(items.reduce((sum, it) => sum + it.proteinG, 0).toFixed(1));
    const fiberG = Number(items.reduce((sum, it) => sum + it.fiberG, 0).toFixed(1));
    const sugarG = Number(items.reduce((sum, it) => sum + it.sugarG, 0).toFixed(1));
    const sodiumMg = Math.round(items.reduce((sum, it) => sum + it.sodiumMg, 0));
    const fatG = Number(items.reduce((sum, it) => sum + it.fatG, 0).toFixed(1));
    const co2eKg = Number(items.reduce((sum, it) => sum + it.co2eKg, 0).toFixed(2));
    const waterFootprintL = Math.round(items.reduce((sum, it) => sum + it.waterL, 0));
    const avgLocalPct = Math.round(items.reduce((sum, it) => sum + it.localPct, 0) / items.length);
    const plantRatio = picked.lauk.plant ? 95 : 58;

    const pName = isEn ? picked.pokok.nameEn.split(' ')[0] : picked.pokok.name.split(' ')[0];
    const lName = isEn ? picked.lauk.nameEn.split(' ')[0] : picked.lauk.name.split(' ')[0];

    const syntheticMenu = {
      id: `isi-piringku-${Date.now()}`,
      tkpiCode: 'TKPI-PLATE',
      name: `Isi Piringku: ${pName} & ${lName}`,
      nameEn: `Balanced Plate: ${pName} & ${lName}`,
      subtitle: `${isEn ? picked.pokok.nameEn : picked.pokok.name}, ${isEn ? picked.lauk.nameEn : picked.lauk.name}, ${isEn ? picked.sayur.nameEn : picked.sayur.name}`,
      subtitleEn: `${picked.pokok.nameEn}, ${picked.lauk.nameEn}, ${picked.sayur.nameEn}`,
      emoji: '🍽️',
      category: 'Isi Piringku',
      basePriceMinor: 16000,
      currencyCode: 'IDR',
      caloriesKcal,
      proteinG,
      fiberG,
      sugarG,
      sodiumMg,
      fatG,
      saturatedFatG: Number((fatG * 0.28).toFixed(1)),
      calciumMg: 145,
      ironMg: 3.6,
      vitaminCMg: 28,
      co2eKg,
      waterFootprintL,
      flwRiskPct: 6,
      plantProteinRatio: plantRatio,
      localFarmerPct: avgLocalPct,
      circularPackagingScore: 90,
      traceabilityScore: 90,
    };

    const nutriLevel = calculateNutriLevel(syntheticMenu, lang);
    const esg = calculateIndonesiaESG(syntheticMenu, { reusableContainer: true, zeroFoodWaste: true }, lang);

    return { syntheticMenu, nutriLevel, esg };
  }, [picked, isEn, lang]);

  const handleLog = () => {
    if (!onLogCustomPlate) return;
    onLogCustomPlate(plateSummary.syntheticMenu, plateSummary.esg);
    setLoggedToast(ui.loggedToast);
    setTimeout(() => setLoggedToast(''), 3000);
  };

  return (
    <section className="m-card" aria-labelledby="plate-builder-heading">
      <div className="m-card-head">
        <div>
          <span className="m-chip mint">{ui.badge}</span>
          <h3 id="plate-builder-heading" className="m-title-md">{ui.title}</h3>
          <p className="m-muted">{ui.desc}</p>
        </div>
        <div className="m-row-wrap" style={{ justifyContent: 'flex-end' }}>
          <span className={`nutri-pill ${plateSummary.nutriLevel.tone}`}>
            <b>{plateSummary.nutriLevel.grade}</b>
            <span>Level {plateSummary.nutriLevel.grade}</span>
          </span>
          <span className={`tkbi-pill ${plateSummary.esg.tkbi.tone}`}>
            <Leaf size={11} aria-hidden="true" />
            {plateSummary.esg.tkbi.shortLabel}
          </span>
        </div>
      </div>

      {/* Compact SVG Plate */}
      <div className="plate-svg-box">
        <svg
          viewBox="0 0 340 245"
          className="isi-piringku-svg"
          role="img"
          aria-label={ui.title}
        >
          <circle cx="128" cy="124" r="106" fill="#FFFFFF" stroke="#E6E2D8" strokeWidth="4" />

          <g
            className="plate-wedge"
            onClick={() => setActiveSlot('pokok')}
            role="button"
            tabIndex={0}
            aria-label={ui.pokok}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSlot('pokok'); } }}
          >
            <path
              d="M 128 124 L 48.3 170 A 92 92 0 0 1 128 32 Z"
              fill={activeSlot === 'pokok' ? '#FFE68A' : '#FFF4CC'}
              stroke="#B87B00"
              strokeWidth={activeSlot === 'pokok' ? '3' : '1.5'}
            />
            <text x="80" y="94" textAnchor="middle" fontSize="22">{picked.pokok.emoji}</text>
            <text x="82" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6D4406">1/3 {ui.pokok}</text>
          </g>

          <g
            className="plate-wedge"
            onClick={() => setActiveSlot('sayur')}
            role="button"
            tabIndex={0}
            aria-label={ui.sayur}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSlot('sayur'); } }}
          >
            <path
              d="M 128 124 L 128 32 A 92 92 0 0 1 207.7 170 Z"
              fill={activeSlot === 'sayur' ? '#B2E8CA' : '#E3F5EB'}
              stroke="#1E8E5A"
              strokeWidth={activeSlot === 'sayur' ? '3' : '1.5'}
            />
            <text x="176" y="94" textAnchor="middle" fontSize="22">{picked.sayur.emoji}</text>
            <text x="174" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#125336">1/3 {ui.sayur}</text>
          </g>

          <g
            className="plate-wedge"
            onClick={() => setActiveSlot('lauk')}
            role="button"
            tabIndex={0}
            aria-label={ui.lauk}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSlot('lauk'); } }}
          >
            <path
              d="M 128 124 L 128 216 A 92 92 0 0 1 48.3 170 Z"
              fill={activeSlot === 'lauk' ? '#FFC9A8' : '#FFEDE0'}
              stroke="#D96825"
              strokeWidth={activeSlot === 'lauk' ? '3' : '1.5'}
            />
            <text x="96" y="174" textAnchor="middle" fontSize="19">{picked.lauk.emoji}</text>
            <text x="96" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7C3110">1/6 {ui.lauk}</text>
          </g>

          <g
            className="plate-wedge"
            onClick={() => setActiveSlot('buah')}
            role="button"
            tabIndex={0}
            aria-label={ui.buah}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSlot('buah'); } }}
          >
            <path
              d="M 128 124 L 207.7 170 A 92 92 0 0 1 128 216 Z"
              fill={activeSlot === 'buah' ? '#D6C8FB' : '#EFEAFF'}
              stroke="#6B42C6"
              strokeWidth={activeSlot === 'buah' ? '3' : '1.5'}
            />
            <text x="160" y="174" textAnchor="middle" fontSize="19">{picked.buah.emoji}</text>
            <text x="160" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4C268E">1/6 {ui.buah}</text>
          </g>

          <circle cx="128" cy="124" r="22" fill="#FAF9F5" stroke="#CFC9BC" strokeWidth="1.8" />
          <text x="128" y="122" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B2220">{plateSummary.esg.compositeScore}</text>
          <text x="128" y="134" textAnchor="middle" fontSize="8" fontWeight="700" fill="#125336">ESG</text>

          <g
            className="plate-wedge"
            onClick={() => setActiveSlot('minuman')}
            role="button"
            tabIndex={0}
            aria-label={ui.minuman}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSlot('minuman'); } }}
          >
            <rect
              x="256"
              y="72"
              width="66"
              height="102"
              rx="18"
              fill={activeSlot === 'minuman' ? '#B2E0FA' : '#E2F3FD'}
              stroke="#0E7AA8"
              strokeWidth={activeSlot === 'minuman' ? '3' : '1.8'}
            />
            <text x="289" y="116" textAnchor="middle" fontSize="24">{picked.minuman.emoji}</text>
            <text x="289" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0E4D6E">{ui.minuman}</text>
            <text x="289" y="154" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0E4D6E">{picked.minuman.sugarG}g</text>
          </g>
        </svg>
      </div>

      {/* Live Metrics Strip */}
      <div className="home-kpi-strip" style={{ marginTop: '0.6rem' }}>
        <div className="kpi-mini-tile apricot"><span>{ui.energy}</span><strong>{plateSummary.syntheticMenu.caloriesKcal}</strong></div>
        <div className="kpi-mini-tile mint"><span>{ui.protein}</span><strong>{plateSummary.syntheticMenu.proteinG}g</strong></div>
        <div className="kpi-mini-tile lilac"><span>{ui.fiber}</span><strong>{plateSummary.syntheticMenu.fiberG}g</strong></div>
        <div className="kpi-mini-tile sky"><span>CO₂e</span><strong>{plateSummary.esg.totals.co2eKg}kg</strong></div>
      </div>

      {/* Quadrant Tabs */}
      <div className="h-scroll-chips" style={{ marginTop: '0.65rem' }} role="tablist" aria-label={ui.title}>
        {quadrants.map((q) => (
          <button
            key={q.key}
            type="button"
            role="tab"
            aria-selected={activeSlot === q.key}
            className={`tab-chip ${activeSlot === q.key ? 'active' : ''}`}
            onClick={() => setActiveSlot(q.key)}
          >
            {q.label} ({q.ratio})
          </button>
        ))}
      </div>

      {/* Compact Options */}
      <div className="tkpi-list" style={{ marginTop: '0.5rem' }}>
        {PLATE_BUILDER_OPTIONS[activeSlot].map((opt) => {
          const isSelected = selections[activeSlot] === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className="picker-row-btn"
              style={isSelected ? { background: 'var(--mint-bg)', borderColor: 'var(--mint-accent)' } : undefined}
              onClick={() => setSelections((prev) => ({ ...prev, [activeSlot]: opt.id }))}
            >
              <span>
                {opt.emoji} {isEn ? opt.nameEn : opt.name}
              </span>
              <span className="mono m-muted" style={{ fontSize: '0.7rem' }}>
                {opt.kcal} kkal · {opt.co2eKg}kg
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Footer */}
      <div className="compact-btn-row" style={{ justifyContent: 'space-between', marginTop: '0.7rem' }}>
        <span className="m-chip sky">
          <Droplets size={12} aria-hidden="true" />
          {ui.water} {plateSummary.esg.totals.waterFootprintL} L · {ui.local} {plateSummary.syntheticMenu.localFarmerPct}%
        </span>
        <button type="button" className="c-btn c-btn-mint c-btn-xs" onClick={handleLog}>
          <Plus size={14} aria-hidden="true" />
          <span>{ui.logBtn}</span>
        </button>
      </div>

      {loggedToast && (
        <p className="m-toast success" role="status">
          <Check size={14} aria-hidden="true" /> {loggedToast}
        </p>
      )}
    </section>
  );
}
