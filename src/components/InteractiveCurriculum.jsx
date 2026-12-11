import { useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Download,
  FileText,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { t } from '../data/i18n';
import {
  CHALLENGE_PACK_CODE,
  CURRICULUM_MODULES,
  evaluateChallengeProgress,
} from '../data/curriculumModules';
import {
  FOUR_PILLARS_KEMENKES,
  TEN_GIZI_SEIMBANG_MESSAGES,
  calculateNutriLevel,
} from '../data/kemenkesCurriculum';
import {
  ESG_INDONESIA_FRAMEWORKS,
  ESG_PARAMETER_DEFINITIONS,
} from '../data/esgIndonesia';
import {
  downloadCurriculumPdf,
  parseChallengeCodeInput,
  parseChallengesFromPdfBuffer,
} from '../utils/curriculumPdf';

export default function InteractiveCurriculum({
  lang = 'id',
  profileName = 'Sahabat Nutrio',
  journal = [],
  dailyTotals = {},
  habits = [],
  menuList = [],
  cloudEducation = [],
  esgAuditLoggedCount = 0,
  completedModules = [],
  activeChallenges = [],
  challengeStepChecks = {},
  onMarkModuleComplete,
  onApplyChallenges,
  onRemoveChallenge,
  onToggleChallengeStep,
  onNavigatePage,
}) {
  const ui = t(lang);
  const cu = ui.curriculum;
  const isEn = lang === 'en';
  const pdfFileInputId = useId();
  const codeInputId = useId();
  const pdfInputRef = useRef(null);

  const [selectedModId, setSelectedModId] = useState(CURRICULUM_MODULES[0].id);
  const [modSubTab, setModSubTab] = useState('lesson'); // 'lesson' | 'check' | 'challenge'
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [mythRevealedMap, setMythRevealedMap] = useState({});
  const [checkAnswers, setCheckAnswers] = useState({});
  const [statusNotice, setStatusNotice] = useState({ tone: '', text: '' });

  const activeMod = useMemo(
    () => CURRICULUM_MODULES.find((m) => m.id === selectedModId) || CURRICULUM_MODULES[0],
    [selectedModId]
  );

  const activeChallengeModules = useMemo(
    () => CURRICULUM_MODULES.filter((m) => activeChallenges.includes(m.id)),
    [activeChallenges]
  );

  const completionPct = Math.round((completedModules.length / CURRICULUM_MODULES.length) * 100);
  const isModDone = completedModules.includes(activeMod.id);
  const isModApplied = activeChallenges.includes(activeMod.id);
  const mythRevealed = Boolean(mythRevealedMap[activeMod.id]);

  const showNotice = (tone, text) => {
    setStatusNotice({ tone, text });
  };

  const handleDownloadFullPdf = () => {
    const res = downloadCurriculumPdf({
      lang,
      modules: CURRICULUM_MODULES,
      mode: 'full',
      profileName,
    });
    showNotice('success', `${cu.toastPdfDownloaded} ${res.filename}`);
  };

  const handleDownloadModulePdf = (mod) => {
    const res = downloadCurriculumPdf({
      lang,
      modules: [mod],
      mode: 'single',
      profileName,
    });
    showNotice('success', `${cu.toastPdfDownloaded} ${res.filename}`);
  };

  const applyParsedModuleIds = (moduleIds, codes, source) => {
    if (!moduleIds || moduleIds.length === 0) {
      showNotice('warn', source === 'pdf' ? cu.toastNoCodeInPdf : cu.toastInvalidCode);
      return;
    }
    onApplyChallenges?.(moduleIds, source);
    const codeStr = (codes && codes.length ? codes : moduleIds).join(', ');
    const prefix = source === 'pdf' ? cu.toastAppliedFromPdf : cu.toastAppliedCode;
    showNotice('success', `${prefix} ${codeStr}`);
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseChallengesFromPdfBuffer(buf);
      applyParsedModuleIds(parsed.moduleIds, parsed.codes, 'pdf');
    } catch {
      showNotice('warn', cu.toastNoCodeInPdf);
    } finally {
      e.target.value = '';
    }
  };

  const handleApplyCodeSubmit = (e) => {
    e.preventDefault();
    const parsed = parseChallengeCodeInput(codeInput);
    if (parsed.moduleIds.length > 0) {
      applyParsedModuleIds(parsed.moduleIds, parsed.codes, 'code');
      setCodeInput('');
    } else {
      showNotice('warn', cu.toastInvalidCode);
    }
  };

  const handleQuickCode = (code) => {
    const parsed = parseChallengeCodeInput(code);
    applyParsedModuleIds(parsed.moduleIds, parsed.codes, 'code');
  };

  const mc = activeMod.microCheck;
  const pickedAns = checkAnswers[activeMod.id];
  const answered = pickedAns !== undefined;

  const handleAnswerCheck = (idx) => {
    setCheckAnswers((prev) => ({ ...prev, [activeMod.id]: idx }));
    if (idx === mc.answerIndex) {
      onMarkModuleComplete?.(activeMod.id);
    }
  };

  return (
    <section className="stack-gap" aria-label={cu.hubTitle}>
      {/* 1. Progress & PDF Workbook Hub */}
      <div className="m-card m-mint-soft">
        <div className="m-card-head" style={{ marginBottom: '0.35rem' }}>
          <div>
            <span className="m-chip mint">
              <FileText size={12} aria-hidden="true" />
              Kemenkes 2026 &amp; ESG PDF
            </span>
            <h2 className="m-title-md">{cu.hubTitle}</h2>
            <p className="m-muted">{cu.hubDesc}</p>
          </div>
        </div>

        <div className="curr-progress-row">
          <span>
            {cu.progressModules}: <strong className="mono">{completedModules.length}/{CURRICULUM_MODULES.length}</strong>
          </span>
          <span>
            {cu.progressChallenges}: <strong className="mono">{activeChallenges.length}/{CURRICULUM_MODULES.length}</strong>
          </span>
        </div>
        <progress
          className="m-progress"
          max={100}
          value={completionPct}
          aria-label={cu.progressModules}
        />

        <div className="compact-btn-row" style={{ marginTop: '0.68rem' }}>
          <button
            type="button"
            className="c-btn c-btn-mint"
            onClick={handleDownloadFullPdf}
          >
            <Download size={15} aria-hidden="true" />
            <span>{cu.downloadAllBtn}</span>
          </button>
          <button
            type="button"
            className="c-btn c-btn-lilac"
            aria-expanded={showImportDrawer}
            onClick={() => setShowImportDrawer((v) => !v)}
          >
            <Upload size={15} aria-hidden="true" />
            <span>{cu.importPdfBtn}</span>
          </button>
        </div>

        {statusNotice.text && (
          <p className={`m-toast ${statusNotice.tone || 'success'}`} role="status">
            <Check size={14} aria-hidden="true" />
            <span>{statusNotice.text}</span>
          </p>
        )}

        {showImportDrawer && (
          <div className="pdf-import-box">
            <strong style={{ fontSize: '0.82rem' }}>{cu.importBoxTitle}</strong>
            <p className="m-muted" style={{ fontSize: '0.73rem' }}>{cu.importBoxDesc}</p>

            <input
              ref={pdfInputRef}
              id={pdfFileInputId}
              type="file"
              accept="application/pdf,.pdf"
              className="visually-hidden"
              onChange={handlePdfUpload}
            />
            <div className="compact-btn-row">
              <button
                type="button"
                className="c-btn c-btn-lilac-solid c-btn-xs"
                onClick={() => pdfInputRef.current?.click()}
              >
                <Upload size={14} aria-hidden="true" />
                <span>{cu.uploadPdfLabel}</span>
              </button>
              <button
                type="button"
                className="tab-chip"
                onClick={() => handleQuickCode(CHALLENGE_PACK_CODE)}
              >
                {CHALLENGE_PACK_CODE} ({cu.applyAllBtn})
              </button>
              <button
                type="button"
                className="tab-chip"
                onClick={() => handleQuickCode('CH-GGL')}
              >
                CH-GGL
              </button>
              <button
                type="button"
                className="tab-chip"
                onClick={() => handleQuickCode('CH-FLW')}
              >
                CH-FLW
              </button>
            </div>

            <form className="code-apply-row" onSubmit={handleApplyCodeSubmit}>
              <label htmlFor={codeInputId} className="visually-hidden">
                {cu.codePlaceholder}
              </label>
              <input
                id={codeInputId}
                type="text"
                className="m-input"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={cu.codePlaceholder}
              />
              <button type="submit" className="c-btn c-btn-mint c-btn-xs">
                {cu.applyCodeBtn}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* 2. Interactive 5-Module Learning Deck */}
      <div className="m-card">
        <div className="h-scroll-chips" role="group" aria-label={cu.hubTitle}>
          {CURRICULUM_MODULES.map((m) => {
            const done = completedModules.includes(m.id);
            const active = activeMod.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`module-chip-btn ${active ? 'active' : ''} ${done ? 'done' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedModId(m.id)}
              >
                {done && <Check size={12} aria-hidden="true" />}
                <span>{isEn ? m.shortLabelEn : m.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="m-card-head" style={{ marginTop: '0.68rem', marginBottom: '0.5rem' }}>
          <div>
            <div className="m-row-wrap">
              <span className={`m-chip ${activeMod.tone}`}>{activeMod.regulation}</span>
              <span className="m-chip oat mono">{activeMod.challenge.code}</span>
              {isModDone && (
                <span className="m-chip mint">
                  <Check size={11} aria-hidden="true" />
                  {cu.completedBadge}
                </span>
              )}
            </div>
            <h3 className="m-title-md" style={{ marginTop: '0.32rem' }}>
              {isEn ? activeMod.titleEn : activeMod.title}
            </h3>
            <p className="m-muted">{isEn ? activeMod.summaryEn : activeMod.summary}</p>
          </div>
          <button
            type="button"
            className="c-btn c-btn-soft c-btn-xs"
            onClick={() => handleDownloadModulePdf(activeMod)}
          >
            <Download size={13} aria-hidden="true" />
            <span>{cu.modulePdfBtn}</span>
          </button>
        </div>

        <div className="seg-mini" style={{ width: '100%', justifyContent: 'space-between', marginBottom: '0.65rem' }} role="tablist">
          {[
            ['lesson', cu.tabLesson],
            ['check', cu.tabCheck],
            ['challenge', cu.tabChallenge],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={modSubTab === id}
              className={modSubTab === id ? 'active' : ''}
              style={{ flex: 1 }}
              onClick={() => setModSubTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {modSubTab === 'lesson' && (
          <div className="stack-gap" style={{ gap: '0.45rem' }}>
            {activeMod.keyPoints.map((kp) => (
              <div key={kp.title} className="lesson-point-card">
                <strong>{isEn ? kp.titleEn : kp.title}</strong>
                <p>{isEn ? kp.detailEn : kp.detail}</p>
              </div>
            ))}

            <button
              type="button"
              className={`myth-fact-btn ${mythRevealed ? 'revealed' : ''}`}
              aria-expanded={mythRevealed}
              onClick={() =>
                setMythRevealedMap((prev) => ({
                  ...prev,
                  [activeMod.id]: !prev[activeMod.id],
                }))
              }
            >
              <strong style={{ fontSize: '0.79rem' }}>
                {isEn ? activeMod.mythFact.mythEn : activeMod.mythFact.myth}
              </strong>
              <span style={{ fontSize: '0.75rem' }}>
                {mythRevealed
                  ? isEn
                    ? activeMod.mythFact.factEn
                    : activeMod.mythFact.fact
                  : cu.mythPrompt}
              </span>
            </button>
          </div>
        )}

        {modSubTab === 'check' && (
          <div className="stack-gap" style={{ gap: '0.45rem' }}>
            <strong style={{ fontSize: '0.84rem' }}>
              {isEn ? mc.questionEn : mc.question}
            </strong>
            {(isEn ? mc.optionsEn : mc.options).map((opt, idx) => {
              let cls = 'quiz-opt-btn';
              if (answered && idx === mc.answerIndex) cls += ' correct';
              else if (answered && pickedAns === idx && idx !== mc.answerIndex) cls += ' wrong';
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={answered}
                  onClick={() => handleAnswerCheck(idx)}
                >
                  <span>{opt}</span>
                  {answered && idx === mc.answerIndex && <Check size={15} aria-hidden="true" />}
                  {answered && pickedAns === idx && idx !== mc.answerIndex && <X size={15} aria-hidden="true" />}
                </button>
              );
            })}
            {answered && (
              <p className="m-toast success" role="status">
                {isEn ? mc.explanationEn : mc.explanation}
              </p>
            )}
          </div>
        )}

        {modSubTab === 'challenge' && (
          <div className="cat-panel mint">
            <div className="cat-panel-head">
              <strong>{isEn ? activeMod.challenge.titleEn : activeMod.challenge.title}</strong>
              <span className="m-chip lilac mono">
                {cu.pdfCodeLabel}: {activeMod.challenge.code}
              </span>
            </div>
            <p className="m-muted" style={{ fontSize: '0.77rem', marginBottom: '0.5rem' }}>
              {isEn ? activeMod.challenge.goalEn : activeMod.challenge.goal}
            </p>
            <ul style={{ margin: '0 0 0.65rem 1.05rem', padding: 0, fontSize: '0.75rem', display: 'grid', gap: '0.25rem' }}>
              {activeMod.challenge.steps.map((st) => (
                <li key={st.id}>{isEn ? st.textEn : st.text}</li>
              ))}
            </ul>
            <div className="compact-btn-row">
              <button
                type="button"
                className={`c-btn ${isModApplied ? 'c-btn-lilac' : 'c-btn-mint'}`}
                onClick={() =>
                  applyParsedModuleIds([activeMod.id], [activeMod.challenge.code], 'module')
                }
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>{isModApplied ? cu.activeBtn : cu.applyBtn}</span>
              </button>
              <button
                type="button"
                className="c-btn c-btn-soft"
                onClick={() => handleDownloadModulePdf(activeMod)}
              >
                <Download size={14} aria-hidden="true" />
                <span>{cu.modulePdfBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Active Applied Challenges Panel */}
      <div className="m-card m-lilac-soft">
        <div className="m-card-head" style={{ marginBottom: '0.45rem' }}>
          <div>
            <span className="m-chip lilac">
              <Award size={12} aria-hidden="true" />
              {activeChallengeModules.length}/{CURRICULUM_MODULES.length}
            </span>
            <h3 className="m-title-sm" style={{ marginTop: '0.28rem' }}>{cu.activeListTitle}</h3>
          </div>
          {activeChallengeModules.length === 0 && (
            <button
              type="button"
              className="c-btn c-btn-lilac-solid c-btn-xs"
              onClick={() => handleQuickCode(CHALLENGE_PACK_CODE)}
            >
              {cu.applyAllBtn}
            </button>
          )}
        </div>

        {activeChallengeModules.length === 0 ? (
          <p className="m-muted">{cu.emptyChallenges}</p>
        ) : (
          <div className="stack-gap" style={{ gap: '0.58rem' }}>
            {activeChallengeModules.map((mod) => {
              const prog = evaluateChallengeProgress(mod, {
                journal,
                dailyTotals,
                habits,
                menuList,
                stepChecks: challengeStepChecks,
                esgAuditLoggedCount,
                lang,
              });
              const ch = mod.challenge;
              return (
                <article
                  key={mod.id}
                  className={`challenge-card-item ${prog.isCompleted ? 'completed' : ''}`}
                >
                  <div className="m-card-head" style={{ marginBottom: 0 }}>
                    <div>
                      <div className="m-row-wrap">
                        <span className="m-chip lilac mono">{ch.code}</span>
                        <span className={`m-chip ${prog.isCompleted ? 'mint' : 'oat'}`}>
                          {prog.isCompleted ? cu.doneBadge : `${prog.progressPct}%`}
                        </span>
                      </div>
                      <strong style={{ display: 'block', fontSize: '0.84rem', marginTop: '0.22rem' }}>
                        {isEn ? ch.titleEn : ch.title}
                      </strong>
                    </div>
                    <button
                      type="button"
                      className="journal-del-btn"
                      aria-label={`${cu.removeChallengeAria} ${ch.code}`}
                      onClick={() => onRemoveChallenge?.(mod.id)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>

                  <progress
                    className={`m-progress ${prog.isCompleted ? '' : 'lilac'}`}
                    max={100}
                    value={prog.progressPct}
                    aria-label={isEn ? ch.titleEn : ch.title}
                  />

                  <div className={`challenge-auto-pill ${prog.autoMet ? 'met' : ''}`}>
                    {prog.autoMet && <Check size={13} aria-hidden="true" />}
                    <span>
                      {cu.autoTrackerLabel}: {prog.autoStatusText}
                    </span>
                  </div>

                  <span className="m-muted" style={{ fontSize: '0.71rem', fontWeight: 700 }}>
                    {cu.stepsLabel}
                  </span>
                  <div className="stack-gap" style={{ gap: '0.32rem' }}>
                    {ch.steps.map((st) => {
                      const checked = Boolean(challengeStepChecks[st.id]);
                      return (
                        <label key={st.id} className={`switch-row ${checked ? 'active' : ''}`}>
                          <span style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                            {isEn ? st.textEn : st.text}
                          </span>
                          <input
                            type="checkbox"
                            switch=""
                            checked={checked}
                            onChange={() => onToggleChallengeStep?.(st.id)}
                          />
                        </label>
                      );
                    })}
                  </div>

                  <div className="compact-btn-row">
                    <button
                      type="button"
                      className="c-btn c-btn-mint c-btn-xs"
                      onClick={() => onNavigatePage?.(ch.targetPage, mod.id)}
                    >
                      <span>{isEn ? ch.ctaLabelEn : ch.ctaLabel}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="c-btn c-btn-soft c-btn-xs"
                      onClick={() => handleDownloadModulePdf(mod)}
                    >
                      <Download size={13} aria-hidden="true" />
                      <span>{cu.modulePdfBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Native Accessible <details> Reference Disclosures */}
      <div className="m-card">
        <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: '0.52rem' }}>
          {cu.refTitle}
        </strong>
        <div className="stack-gap" style={{ gap: '0.45rem' }}>
          <details className="m-details">
            <summary>
              <span>{ui.learn.secNutriLevel}</span>
            </summary>
            <div className="m-details-body">
              <div className="stack-gap" style={{ gap: '0.38rem', marginTop: '0.55rem' }}>
                {['A', 'B', 'C', 'D'].map((g) => {
                  const info = calculateNutriLevel(
                    {
                      sugarG: g === 'A' ? 2 : g === 'B' ? 8 : g === 'C' ? 18 : 28,
                      sodiumMg: g === 'A' ? 200 : g === 'B' ? 500 : g === 'C' ? 850 : 1200,
                      fatG: g === 'A' ? 5 : g === 'B' ? 13 : g === 'C' ? 22 : 34,
                    },
                    lang
                  );
                  return (
                    <div key={g} className="picker-row-btn" style={{ cursor: 'default' }}>
                      <span className={`nutri-pill ${info.tone}`}>
                        <b>{g}</b>
                        <span>{info.name}</span>
                      </span>
                      <small className="m-muted" style={{ textAlign: 'right', maxWidth: '60%' }}>
                        {info.badgeText}
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>
          </details>

          <details className="m-details">
            <summary>
              <span>{ui.learn.secPillars}</span>
            </summary>
            <div className="m-details-body">
              <div className="stack-gap" style={{ gap: '0.42rem', marginTop: '0.55rem' }}>
                {FOUR_PILLARS_KEMENKES.map((p) => (
                  <div key={p.id} className="cat-panel" style={{ background: 'var(--surface-soft)' }}>
                    <strong style={{ fontSize: '0.79rem' }}>{isEn ? p.titleEn : p.title}</strong>
                    <p className="m-muted" style={{ fontSize: '0.74rem', marginTop: '0.14rem' }}>
                      {isEn ? p.detailEn : p.detail}
                    </p>
                  </div>
                ))}
                {TEN_GIZI_SEIMBANG_MESSAGES.map((m) => (
                  <div
                    key={m.id}
                    className="picker-row-btn"
                    style={{ cursor: 'default', alignItems: 'flex-start', flexDirection: 'column', gap: '0.16rem' }}
                  >
                    <strong style={{ fontSize: '0.76rem' }}>
                      {m.id}. {isEn ? m.titleEn : m.title}
                    </strong>
                    <small className="m-muted">{isEn ? m.summaryEn : m.summary}</small>
                  </div>
                ))}
              </div>
            </div>
          </details>

          <details className="m-details">
            <summary>
              <span>{ui.learn.secEsg}</span>
            </summary>
            <div className="m-details-body">
              <div className="stack-gap" style={{ gap: '0.42rem', marginTop: '0.55rem' }}>
                {ESG_INDONESIA_FRAMEWORKS.map((fw) => (
                  <div key={fw.code} className="cat-panel" style={{ background: 'var(--surface-soft)' }}>
                    <span className="m-chip lilac">{fw.code}</span>
                    <strong style={{ display: 'block', fontSize: '0.8rem', marginTop: '0.24rem' }}>
                      {isEn ? fw.titleEn : fw.title}
                    </strong>
                    <p className="m-muted" style={{ fontSize: '0.74rem', marginTop: '0.14rem' }}>
                      {isEn ? fw.summaryEn : fw.summary}
                    </p>
                  </div>
                ))}
                {ESG_PARAMETER_DEFINITIONS.map((p) => (
                  <div key={p.key} className="picker-row-btn" style={{ cursor: 'default' }}>
                    <span>
                      <strong>[{p.pillar} · {p.weight}]</strong> {isEn ? p.nameEn : p.name}
                    </span>
                    <small className="m-muted">{isEn ? p.benchmarkEn : p.benchmark}</small>
                  </div>
                ))}
              </div>
            </div>
          </details>
          {cloudEducation.length > 0 && (
            <details className="m-details">
              <summary>{cu.cloudRefTitle}</summary>
              <div className="m-details-body stack-gap" style={{ gap: '0.45rem' }}>
                {cloudEducation.map((docItem, idx) => (
                  <div
                    key={docItem.id || `cloud-edu-${idx}`}
                    style={{
                      paddingBottom: idx < cloudEducation.length - 1 ? '0.4rem' : 0,
                      borderBottom: idx < cloudEducation.length - 1 ? '1px solid var(--line)' : 'none',
                    }}
                  >
                    <div className="m-row-between" style={{ gap: '0.4rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.84rem' }}>{docItem.title}</strong>
                      {(docItem.category || docItem.topic || docItem.pillar) && (
                        <span className="m-chip mint">
                          {docItem.category || docItem.topic || docItem.pillar}
                        </span>
                      )}
                    </div>
                    {(docItem.summary || docItem.content || docItem.body) && (
                      <p className="m-muted" style={{ marginTop: '0.2rem', fontSize: '0.8rem' }}>
                        {docItem.summary || docItem.content || docItem.body}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>

        <div className="m-row-wrap" style={{ marginTop: '0.6rem' }}>
          <span className="m-chip mint wrap">{ui.glossary.akg}</span>
          <span className="m-chip butter wrap">{ui.glossary.ggl}</span>
        </div>
      </div>
    </section>
  );
}
