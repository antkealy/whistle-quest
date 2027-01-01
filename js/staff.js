// Musical Staff SVG Renderer with 3-Level Training Wheels for Young Beginners
import { NOTES_BY_ID, rhythmWord } from './notes.js';
import { renderMiniFingeringSVG } from './whistle-svg.js';

const STAFF_BOTTOM_Y = 128; // Y coordinate of bottom line (E4, staffStep = 0)
const STEP_GAP = 9.5; // Half-space between adjacent note steps (line-to-line = 19px)

export function stepToY(staffStep) {
  return STAFF_BOTTOM_Y - staffStep * STEP_GAP;
}

/**
 * Renders an interactive scrolling SVG musical staff for a quest/song.
 * @param {Object} opts
 * @param {Array} opts.notes - Array of { note: 'G4', beats: 1, lyric?: '...' }
 * @param {number} opts.activeIndex - Current active note index
 * @param {number} opts.completedCount - Number of notes already hit
 * @param {number} opts.trainingLevel - 1 (Full Helper), 2 (Colors + Staff), 3 (Classic Sheet Music)
 */
export function renderSongStaffSVG({
  notes,
  activeIndex = 0,
  completedCount = 0,
  trainingLevel = 1
}) {
  const leftPadding = 112;
  const noteSpacing = trainingLevel === 1 ? 76 : 64;
  const totalWidth = Math.max(660, leftPadding + notes.length * noteSpacing + 60);
  const svgHeight = trainingLevel === 1 ? 268 : 206;

  // 5 horizontal treble staff lines (E4=0, G4=2, B4=4, D5=6, F5=8)
  const staffLines = [0, 2, 4, 6, 8]
    .map((step) => {
      const y = stepToY(step);
      return `<line x1="16" y1="${y}" x2="${totalWidth - 16}" y2="${y}" stroke="#6c7d72" stroke-width="1.6" />`;
    })
    .join('');

  // Subtle barlines every 4 beats
  let beatAcc = 0;
  let barlines = '';
  notes.forEach((item, idx) => {
    beatAcc += item.beats;
    if (beatAcc >= 4 && idx < notes.length - 1) {
      const barX = leftPadding + idx * noteSpacing + noteSpacing * 0.52;
      barlines += `<line x1="${barX}" y1="${stepToY(8)}" x2="${barX}" y2="${stepToY(0)}" stroke="#b8c4bc" stroke-width="1.4" stroke-dasharray="3 2" />`;
      beatAcc = beatAcc % 4;
    }
  });

  // Key of D Major sharps (F#5 on top line step 8, C#5 on 3rd space step 5)
  const keySig = `
    <text x="66" y="${stepToY(8) + 6}" font-size="18" font-weight="800" fill="#2c5e3f">♯</text>
    <text x="78" y="${stepToY(5) + 6}" font-size="18" font-weight="800" fill="#2c5e3f">♯</text>
  `;

  // Treble Clef glyph (crisp Unicode G-clef with fallback styling)
  const clef = `
    <text x="24" y="${stepToY(1) + 12}" font-size="68" fill="#1e4d32" font-family="Georgia, serif">𝄞</text>
  `;

  // Build each note
  const notesMarkup = notes
    .map((item, idx) => {
      const meta = NOTES_BY_ID[item.note];
      if (!meta) return '';

      const x = leftPadding + idx * noteSpacing;
      const y = stepToY(meta.staffStep);
      const isActive = idx === activeIndex;
      const isDone = idx < completedCount;

      const isWhole = item.beats >= 4;
      const isHalf = item.beats >= 2 && item.beats < 4;

      // Color based on Training Wheels level
      const baseColor = trainingLevel === 3 ? '#1e2c24' : meta.color;
      const headFill = isWhole || isHalf ? '#fffdf7' : baseColor;
      const headStroke = baseColor;

      // Stem direction: stem up below middle line (B4=4), stem down on/above B4
      const stemDown = meta.staffStep >= 4;
      const stem = isWhole
        ? ''
        : stemDown
        ? `<line x1="${x - 10.5}" y1="${y + 2}" x2="${x - 10.5}" y2="${y + 38}" stroke="${headStroke}" stroke-width="2.6" stroke-linecap="round" />`
        : `<line x1="${x + 10.5}" y1="${y - 2}" x2="${x + 10.5}" y2="${y - 38}" stroke="${headStroke}" stroke-width="2.6" stroke-linecap="round" />`;

      // Active glow halo & bouncing woodland clover/firefly above
      const activeHalo = isActive
        ? `
          <circle cx="${x}" cy="${y}" r="22" fill="${meta.color}" opacity="0.22" class="active-note-pulse" />
          <g transform="translate(${x}, 22)" class="bouncing-cursor">
            <circle cx="0" cy="0" r="11" fill="#ffd166" stroke="#c98a00" stroke-width="2" />
            <text x="0" y="4" text-anchor="middle" font-size="13">☘️</text>
          </g>
        `
        : '';

      // Done sparkle check above staff
      const doneBadge = isDone
        ? `<text x="${x}" y="30" text-anchor="middle" font-size="14" opacity="0.9">⭐</text>`
        : '';

      // Letter inside notehead on Training Level 1 (or subtle badge on Level 2)
      const noteLetter =
        trainingLevel === 1
          ? `<text x="${x}" y="${y + 4.2}" text-anchor="middle" font-size="11" font-weight="800" fill="${
              isWhole || isHalf ? baseColor : '#ffffff'
            }">${meta.label}</text>`
          : '';

      // Lyric underneath staff
      const lyricText = item.lyric
        ? `<text x="${x}" y="166" text-anchor="middle" font-size="13" font-weight="${
            isActive ? '800' : '600'
          }" fill="${isActive ? '#174d2e' : '#4a5c51'}">${item.lyric}</text>`
        : '';

      // Rhythm cue on Level 1 & 2
      const beatHint =
        trainingLevel <= 2
          ? `<text x="${x}" y="184" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7d8f83">${rhythmWord(
              item.beats
            )}</text>`
          : '';

      // Mini 6-hole whistle diagram on Level 1!
      const miniChart =
        trainingLevel === 1 ? renderMiniFingeringSVG(meta.holes, meta.color, x, 200, meta.octave) : '';

      return `
        <g class="staff-note-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-note-idx="${idx}" data-note-id="${
        meta.id
      }" style="cursor:pointer;">
          ${activeHalo}
          ${doneBadge}
          ${stem}
          <ellipse cx="${x}" cy="${y}" rx="12.5" ry="9.5" fill="${headFill}" stroke="${headStroke}" stroke-width="${
        isWhole || isHalf ? 3.2 : 2.2
      }" />
          ${noteLetter}
          ${lyricText}
          ${beatHint}
          ${miniChart}
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${totalWidth} ${svgHeight}" width="${totalWidth}" height="${svgHeight}" class="song-staff-svg" role="img" aria-label="Musical staff">
      <!-- Warm parchment highlight behind active note -->
      ${
        notes[activeIndex]
          ? `<rect x="${leftPadding + activeIndex * noteSpacing - 26}" y="38" width="52" height="${
              svgHeight - 46
            }" rx="14" fill="#fff3c4" opacity="0.6" />`
          : ''
      }
      ${staffLines}
      ${barlines}
      ${clef}
      ${keySig}
      ${notesMarkup}
    </svg>
  `;
}

/**
 * Renders a compact single-note staff card (used in the Whistle Explorer so kids see where each note lives on the staff!).
 */
export function renderSingleNoteStaffSVG(noteMeta) {
  const staffLines = [0, 2, 4, 6, 8]
    .map((step) => {
      const y = stepToY(step) - 18;
      return `<line x1="16" y1="${y}" x2="216" y2="${y}" stroke="#6c7d72" stroke-width="1.6" />`;
    })
    .join('');

  const y = stepToY(noteMeta.staffStep) - 18;
  const x = 148;
  const stemDown = noteMeta.staffStep >= 4;
  const stem = stemDown
    ? `<line x1="${x - 11}" y1="${y + 2}" x2="${x - 11}" y2="${y + 38}" stroke="${noteMeta.color}" stroke-width="3" stroke-linecap="round" />`
    : `<line x1="${x + 11}" y1="${y - 2}" x2="${x + 11}" y2="${y - 38}" stroke="${noteMeta.color}" stroke-width="3" stroke-linecap="round" />`;

  return `
    <svg viewBox="0 0 232 142" class="mini-staff-svg" role="img" aria-label="Note ${noteMeta.fullName} on the musical staff">
      ${staffLines}
      <text x="22" y="${stepToY(1) - 6}" font-size="60" fill="#1e4d32" font-family="Georgia, serif">𝄞</text>
      <text x="64" y="${stepToY(8) - 12}" font-size="16" font-weight="800" fill="#2c5e3f">♯</text>
      <text x="76" y="${stepToY(5) - 12}" font-size="16" font-weight="800" fill="#2c5e3f">♯</text>
      <circle cx="${x}" cy="${y}" r="20" fill="${noteMeta.color}" opacity="0.18" />
      ${stem}
      <ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="${noteMeta.color}" stroke="#1c3024" stroke-width="2" />
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${noteMeta.label}</text>
    </svg>
  `;
}
