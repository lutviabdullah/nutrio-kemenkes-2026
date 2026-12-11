// Zero-dependency Client-Side PDF 1.4 Generator & Challenge Importer
// Produces readable A4 worksheets in ID/EN with embedded NUTRIO_PDF_CHALLENGES metadata
// so users can download curriculum PDFs and re-import their challenge codes straight back into Nutrio.

import { CHALLENGE_PACK_CODE, CURRICULUM_MODULES } from '../data/curriculumModules.js';

const CODE_TO_MODULE_ID = CURRICULUM_MODULES.reduce((acc, mod) => {
  acc[mod.challenge.code] = mod.id;
  return acc;
}, {});

const ALL_MODULE_IDS = CURRICULUM_MODULES.map((m) => m.id);

const TONE_RGB = {
  mint: { fill: '0.890 0.961 0.922', stroke: '0.655 0.875 0.753', accent: '0.071 0.325 0.212' },
  apricot: { fill: '1.000 0.929 0.878', stroke: '0.969 0.761 0.624', accent: '0.486 0.192 0.063' },
  sky: { fill: '0.886 0.953 0.992', stroke: '0.624 0.831 0.949', accent: '0.055 0.302 0.431' },
  lilac: { fill: '0.937 0.918 1.000', stroke: '0.796 0.737 0.976', accent: '0.298 0.149 0.557' },
  butter: { fill: '1.000 0.957 0.800', stroke: '0.929 0.816 0.471', accent: '0.427 0.267 0.024' },
};

export function sanitizePdfText(input = '') {
  return String(input)
    .replace(/₂/g, '2')
    .replace(/²/g, '2')
    .replace(/·/g, ' - ')
    .replace(/•/g, '*')
    .replace(/×/g, 'x')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfLiteral(str) {
  return sanitizePdfText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text, maxChars = 84) {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ' ' + w;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function buildCurriculumPdfBytes({
  lang = 'id',
  modules = CURRICULUM_MODULES,
  mode = 'full',
  profileName = 'Sahabat Nutrio',
} = {}) {
  const isEn = lang === 'en';
  const targetModules = modules && modules.length ? modules : CURRICULUM_MODULES;
  const pageWidth = 595;
  const marginX = 40;
  const usableW = pageWidth - marginX * 2; // 515pt

  const pages = [];
  let cmds = [];
  let y = 800;

  const pushRect = (x, rectY, w, h, fillRgb, strokeRgb = null, lineWidth = 0.8) => {
    cmds.push('q');
    if (fillRgb) cmds.push(`${fillRgb} rg`);
    if (strokeRgb) {
      cmds.push(`${strokeRgb} RG`);
      cmds.push(`${lineWidth} w`);
    }
    cmds.push(`${x.toFixed(1)} ${rectY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re ${fillRgb && strokeRgb ? 'B' : fillRgb ? 'f' : 'S'}`);
    cmds.push('Q');
  };

  const pushText = (x, textY, text, { font = 'F1', size = 10, rgb = '0.106 0.133 0.125' } = {}) => {
    const safe = escapePdfLiteral(text);
    cmds.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x.toFixed(1)} ${textY.toFixed(1)} Tm (${safe}) Tj ET`);
  };

  const startNewPage = (isFirst = false) => {
    if (!isFirst && cmds.length) {
      pages.push(cmds);
    }
    cmds = [];
    if (isFirst) {
      pushRect(marginX, 742, usableW, 66, TONE_RGB.mint.fill, TONE_RGB.mint.stroke, 1);
      pushText(
        marginX + 14,
        786,
        isEn
          ? 'Nutrio - Kemenkes 2026 & Indonesia ESG Curriculum Workbook'
          : 'Nutrio - Modul Kurikulum Gizi Kemenkes 2026 & ESG Indonesia',
        { font: 'F2', size: 13.5, rgb: TONE_RGB.mint.accent }
      );
      const dateStr = new Date().toISOString().slice(0, 10);
      const packCodes = targetModules.map((m) => m.challenge.code).join(', ');
      pushText(
        marginX + 14,
        769,
        isEn
          ? `Participant: ${profileName || 'Friend of Nutrio'} | Date: ${dateStr} | Codes: ${packCodes}`
          : `Peserta: ${profileName || 'Sahabat Nutrio'} | Tanggal: ${dateStr} | Kode: ${packCodes}`,
        { font: 'F1', size: 8.8, rgb: '0.25 0.30 0.28' }
      );
      pushText(
        marginX + 14,
        754,
        isEn
          ? `Apply directly: Upload this PDF in Learn > Import PDF, or enter ${mode === 'full' ? CHALLENGE_PACK_CODE : packCodes}`
          : `Cara terapkan: Unggah PDF ini di tab Belajar > Impor PDF, atau ketik kode ${mode === 'full' ? CHALLENGE_PACK_CODE : packCodes}`,
        { font: 'F2', size: 8.6, rgb: '0.298 0.149 0.557' }
      );
      y = 724;
    } else {
      pushRect(marginX, 782, usableW, 24, '0.965 0.957 0.933', '0.85 0.83 0.78', 0.6);
      pushText(
        marginX + 10,
        790,
        isEn
          ? 'Nutrio Curriculum Workbook - Kemenkes 2026 & ESG Indonesia'
          : 'Nutrio Buku Kurikulum - Kemenkes 2026 & ESG Indonesia',
        { font: 'F2', size: 9, rgb: '0.18 0.24 0.21' }
      );
      y = 764;
    }
  };

  const ensureSpace = (neededHeight) => {
    if (y - neededHeight < 60) {
      startNewPage(false);
    }
  };

  startNewPage(true);

  if (mode === 'full') {
    ensureSpace(88);
    pushRect(marginX, y - 78, usableW, 78, '0.980 0.976 0.961', '0.812 0.788 0.737', 0.8);
    pushText(
      marginX + 12,
      y - 16,
      isEn ? 'National Standards Cheat Sheet (2026)' : 'Ringkasan Standar Nasional (2026)',
      { font: 'F2', size: 10.2, rgb: '0.106 0.133 0.125' }
    );
    const cheatLines = isEn
      ? [
          '- Kemenkes G4 G1 L5 Daily Caps: Max 50g Sugar (4 tbsp), 5g Salt (2000mg Na), 67g Fat (5 tbsp).',
          '- KMK 301/2026 Nutri Level: A (Dark Green / lowest GGL), B (Light Green), C (Yellow), D (Red).',
          '- Isi Piringku: 1/3 local staples, 1/3 vegetables, 1/6 protein dish, 1/6 fruit, 8 cups water.',
          '- OJK TKBI v3 & Bappenas FLW: E (50%) + S (30%) + G (20%) | Cut ~7.3% GHG from food waste.',
        ]
      : [
          '- Rumus Harian G4 G1 L5: Maks 50g Gula (4 sdm), 5g Garam (2000mg natrium), 67g Lemak (5 sdm).',
          '- KMK 301/2026 Nutri Level: A (Hijau Tua / paling rendah GGL), B (Hijau Muda), C (Kuning), D (Merah).',
          '- Isi Piringku: 1/3 makanan pokok lokal, 1/3 sayuran, 1/6 lauk protein, 1/6 buah, 8 gelas air.',
          '- OJK TKBI v3 & Bappenas FLW 2045: Bobot E 50% + S 30% + G 20% | Tekan ~7,3% emisi limbah pangan.',
        ];
    let cy = y - 31;
    for (const line of cheatLines) {
      pushText(marginX + 12, cy, line, { font: 'F1', size: 8.6, rgb: '0.26 0.30 0.28' });
      cy -= 12.5;
    }
    y -= 92;
  }

  for (const mod of targetModules) {
    const tone = TONE_RGB[mod.tone] || TONE_RGB.mint;
    const title = isEn ? mod.titleEn : mod.title;
    const summary = isEn ? mod.summaryEn : mod.summary;
    const myth = isEn ? mod.mythFact.mythEn : mod.mythFact.myth;
    const fact = isEn ? mod.mythFact.factEn : mod.mythFact.fact;
    const ch = mod.challenge;
    const chTitle = isEn ? ch.titleEn : ch.title;
    const chGoal = isEn ? ch.goalEn : ch.goal;

    const summaryLines = wrapLines(summary, 84);
    const pointWrapped = mod.keyPoints.map((kp) => ({
      heading: isEn ? kp.titleEn : kp.title,
      lines: wrapLines(isEn ? kp.detailEn : kp.detail, 80),
    }));
    const mythLines = wrapLines(`${myth}  ${fact}`, 80);
    const goalLines = wrapLines(chGoal, 78);
    const stepWrapped = ch.steps.map((st) => wrapLines(`[ ] ${isEn ? st.textEn : st.text}`, 76));

    const headerBlockH = 38 + summaryLines.length * 12;
    ensureSpace(headerBlockH + 80);

    // Module pastel header strip
    pushRect(marginX, y - 30, usableW, 30, tone.fill, tone.stroke, 0.9);
    pushText(marginX + 10, y - 13, `${mod.order}. ${title}`, { font: 'F2', size: 10.8, rgb: tone.accent });
    pushText(marginX + 10, y - 24, `${mod.regulation} | ${isEn ? 'Est.' : 'Estimasi'} ${mod.durationMin} min | Challenge: ${ch.code}`, {
      font: 'F1',
      size: 8,
      rgb: '0.32 0.36 0.34',
    });
    y -= 38;

    for (const sl of summaryLines) {
      pushText(marginX + 4, y, sl, { font: 'F1', size: 9.1, rgb: '0.18 0.22 0.20' });
      y -= 12.5;
    }
    y -= 4;

    // Key points
    for (const pw of pointWrapped) {
      ensureSpace(16 + pw.lines.length * 11.5);
      pushText(marginX + 8, y, `* ${pw.heading}`, { font: 'F2', size: 9.2, rgb: '0.106 0.133 0.125' });
      y -= 12.5;
      for (const pl of pw.lines) {
        pushText(marginX + 16, y, pl, { font: 'F1', size: 8.6, rgb: '0.28 0.32 0.30' });
        y -= 11.5;
      }
      y -= 3;
    }

    // Myth vs Fact box
    const mfHeight = 14 + mythLines.length * 11.5;
    ensureSpace(mfHeight + 8);
    pushRect(marginX + 6, y - mfHeight + 4, usableW - 12, mfHeight, '0.965 0.957 0.933', '0.84 0.81 0.76', 0.6);
    let mfy = y - 10;
    for (const ml of mythLines) {
      pushText(marginX + 14, mfy, ml, { font: 'F1', size: 8.3, rgb: '0.24 0.27 0.26' });
      mfy -= 11.2;
    }
    y -= mfHeight + 8;

    // Bordered Challenge Worksheet Box
    const stepsTotalLines = stepWrapped.reduce((s, arr) => s + arr.length, 0);
    const chBoxH = 44 + goalLines.length * 11.5 + stepsTotalLines * 11.5 + stepWrapped.length * 2;
    ensureSpace(chBoxH + 14);

    pushRect(marginX + 4, y - chBoxH + 6, usableW - 8, chBoxH, TONE_RGB.lilac.fill, TONE_RGB.lilac.stroke, 1);
    let chy = y - 11;
    pushText(
      marginX + 14,
      chy,
      `${isEn ? 'APPLIED CHALLENGE' : 'TANTANGAN DARI PDF'}: ${chTitle}`,
      { font: 'F2', size: 9.5, rgb: TONE_RGB.lilac.accent }
    );
    pushText(marginX + usableW - 102, chy, `CODE: ${ch.code}`, { font: 'F3', size: 9.2, rgb: TONE_RGB.lilac.accent });
    chy -= 13;

    for (const gl of goalLines) {
      pushText(marginX + 14, chy, gl, { font: 'F1', size: 8.4, rgb: '0.18 0.20 0.22' });
      chy -= 11.2;
    }
    chy -= 2;

    for (const stLines of stepWrapped) {
      for (const line of stLines) {
        pushText(marginX + 18, chy, line, { font: 'F1', size: 8.4, rgb: '0.14 0.17 0.16' });
        chy -= 11.2;
      }
      chy -= 2;
    }

    pushText(
      marginX + 14,
      chy - 1,
      isEn
        ? `How to apply: Upload this PDF in Learn > Import PDF or type code ${ch.code}.`
        : `Cara terapkan: Unggah PDF ini di Belajar > Impor PDF atau masukkan kode ${ch.code}.`,
      { font: 'F2', size: 7.9, rgb: '0.298 0.149 0.557' }
    );

    y -= chBoxH + 16;
  }

  pages.push(cmds);

  // Add footer page numbers cleanly
  const totalPages = pages.length;
  const finalStreams = pages.map((pageCmds, idx) => {
    const footerCopy = isEn
      ? `Nutrio Kemenkes 2026 & ESG Indonesia | Apply Pack Code: ${mode === 'full' ? CHALLENGE_PACK_CODE : targetModules[0]?.challenge?.code || 'CH-ALL'} | Page ${idx + 1} / ${totalPages}`
      : `Nutrio Kemenkes 2026 & ESG Indonesia | Kode Paket: ${mode === 'full' ? CHALLENGE_PACK_CODE : targetModules[0]?.challenge?.code || 'CH-ALL'} | Halaman ${idx + 1} / ${totalPages}`;
    const footerLine = `0.86 0.85 0.81 RG 0.5 w ${marginX} 38 m ${pageWidth - marginX} 38 l S\nBT /F1 7.8 Tf 0.36 0.40 0.38 rg 1 0 0 1 ${marginX} 25 Tm (${escapePdfLiteral(footerCopy)}) Tj ET`;
    return `${pageCmds.join('\n')}\n${footerLine}`;
  });

  // Assemble single-byte PDF 1.4 document with exact xref offsets
  const challengeCodesList = [
    ...(mode === 'full' && targetModules.length > 1 ? [CHALLENGE_PACK_CODE] : []),
    ...targetModules.map((m) => m.challenge.code),
  ].join(',');

  const objects = [];
  // 1: Catalog
  objects.push('<< /Type /Catalog /Pages 3 0 R >>');
  // 2: Info with embedded machine-readable challenge code tag
  objects.push(
    `<< /Title (${escapePdfLiteral(isEn ? 'Nutrio Kemenkes 2026 & ESG Curriculum' : 'Kurikulum Gizi Kemenkes 2026 & ESG Nutrio')}) /Author (Nutrio Kemenkes 2026) /Creator (Nutrio Client PDF Generator) /Keywords (NUTRIO_PDF_CHALLENGES:${challengeCodesList}) >>`
  );

  const firstPageObjNum = 7;
  const pageObjRefs = finalStreams.map((_, i) => `${firstPageObjNum + i * 2} 0 R`).join(' ');
  // 3: Pages
  objects.push(`<< /Type /Pages /Kids [ ${pageObjRefs} ] /Count ${finalStreams.length} >>`);
  // 4, 5, 6: Standard Type 1 Fonts
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');

  finalStreams.forEach((streamText, i) => {
    const pageObj = firstPageObjNum + i * 2;
    const contentObj = pageObj + 1;
    objects.push(
      `<< /Type /Page /Parent 3 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents ${contentObj} 0 R >>`
    );
    objects.push(`<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream`);
  });

  // Use single-byte header (4 high bytes represent binary marker while remaining 1 JS char == 1 byte)
  const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  let body = header;
  const offsets = [0];

  objects.forEach((objBody, idx) => {
    const objNum = idx + 1;
    offsets.push(body.length);
    body += `${objNum} 0 obj\n${objBody}\nendobj\n`;
  });

  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n`;
  body += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 2 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const out = new Uint8Array(body.length);
  for (let i = 0; i < body.length; i += 1) {
    out[i] = body.charCodeAt(i) & 0xff;
  }
  return out;
}

export function downloadCurriculumPdf({
  lang = 'id',
  modules = CURRICULUM_MODULES,
  mode = 'full',
  profileName = 'Sahabat Nutrio',
} = {}) {
  const targetModules = modules && modules.length ? modules : CURRICULUM_MODULES;
  const bytes = buildCurriculumPdfBytes({ lang, modules: targetModules, mode, profileName });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const firstCode = targetModules[0]?.challenge?.code?.toLowerCase() || 'modul';
  const filename =
    mode === 'full'
      ? `nutrio-kurikulum-kemenkes-2026-${lang}.pdf`
      : `nutrio-${firstCode}-${lang}.pdf`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { filename, byteLength: bytes.byteLength };
}

export function parseChallengeCodeInput(rawText = '') {
  const upper = String(rawText).toUpperCase();
  const matches = upper.match(/CH-(ALL|GGL|PIRING|LOKAL|TKBI|FLW)/g) || [];
  const uniqueCodes = [...new Set(matches)];
  const isAllPack = uniqueCodes.includes(CHALLENGE_PACK_CODE);
  const moduleIds = isAllPack
    ? [...ALL_MODULE_IDS]
    : [...new Set(uniqueCodes.map((c) => CODE_TO_MODULE_ID[c]).filter(Boolean))];
  return {
    codes: uniqueCodes,
    moduleIds,
    isAllPack,
  };
}

export function parseChallengesFromPdfBuffer(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const decoded = new TextDecoder('latin1').decode(bytes);
  const metaMatch = decoded.match(/NUTRIO_PDF_CHALLENGES:([A-Z0-9,\-_]+)/i);
  if (metaMatch && metaMatch[1]) {
    const parsedMeta = parseChallengeCodeInput(metaMatch[1]);
    if (parsedMeta.moduleIds.length > 0) {
      return parsedMeta;
    }
  }
  return parseChallengeCodeInput(decoded);
}
