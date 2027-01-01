// Interactive SVG Irish Tin Whistle diagram + compact staff fingering charts

/**
 * Renders the main vertical Irish Tin Whistle SVG with Left/Right hand labels.
 * @param {Object} opts
 * @param {number[]} opts.holes - 6-element array of 1 (covered) or 0 (open)
 * @param {string} [opts.accentColor] - Highlight color for covered holes
 * @param {boolean} [opts.interactive] - Whether individual holes can be clicked
 * @param {boolean} [opts.blowing] - Shows animated breath sparkles near mouthpiece
 * @param {number} [opts.octave] - 1 or 2 (shows "Blow a bit faster!" star badge for octave 2)
 */
export function renderWhistleSVG({
  holes = [1, 0, 0, 0, 0, 0],
  accentColor = '#2a9d5c',
  interactive = false,
  blowing = false,
  octave = 1
} = {}) {
  const holeY = [132, 168, 204, 256, 292, 328];
  const fingerLabels = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'];

  const holesMarkup = holeY
    .map((cy, idx) => {
      const covered = holes[idx] === 1;
      const fill = covered ? accentColor : '#fffdf6';
      const stroke = covered ? '#1a3b28' : '#7b5e2b';
      const cursor = interactive ? 'cursor:pointer;' : '';
      const pulseRing = covered
        ? `<circle cx="96" cy="${cy}" r="14" fill="none" stroke="${accentColor}" stroke-width="2" opacity="0.35" />`
        : '';
      const shine = covered
        ? `<circle cx="92" cy="${cy - 4}" r="3.5" fill="#ffffff" opacity="0.55" />`
        : '';
      return `
        <g class="whistle-hole-group ${covered ? 'is-covered' : 'is-open'}" data-hole-index="${idx}" style="${cursor}">
          ${pulseRing}
          <circle cx="96" cy="${cy}" r="11.5" fill="${fill}" stroke="${stroke}" stroke-width="2.6" />
          ${shine}
          <text x="122" y="${cy + 4}" font-size="11" font-weight="700" fill="${
        covered ? '#1a472e' : '#8a998f'
      }">${fingerLabels[idx]}</text>
        </g>
      `;
    })
    .join('');

  const breathPuff = blowing
    ? `
      <g class="breath-sparkles">
        <circle cx="72" cy="24" r="4" fill="#ffd166" opacity="0.9" />
        <circle cx="122" cy="20" r="3" fill="#70e000" opacity="0.85" />
        <path d="M96 6 L98 12 L104 14 L98 16 L96 22 L94 16 L88 14 L94 12 Z" fill="#ffd166" />
      </g>
    `
    : '';

  const octaveBadge =
    octave === 2
      ? `
      <g transform="translate(120, 40)">
        <rect x="0" y="0" width="68" height="24" rx="12" fill="#ff4d6d" />
        <text x="34" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">High +💨</text>
      </g>
    `
      : '';

  return `
    <svg viewBox="0 0 200 390" class="whistle-svg" role="img" aria-label="Irish Tin Whistle fingering diagram">
      <defs>
        <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#c99732" />
          <stop offset="32%" stop-color="#f7dc88" />
          <stop offset="68%" stop-color="#e5b84b" />
          <stop offset="100%" stop-color="#a8791e" />
        </linearGradient>
        <linearGradient id="fippleGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#175c38" />
          <stop offset="45%" stop-color="#2ca866" />
          <stop offset="100%" stop-color="#13482c" />
        </linearGradient>
      </defs>

      ${breathPuff}

      <!-- Left Hand Bracket -->
      <path d="M62 122 C52 122, 52 128, 52 136 L52 198 C52 206, 52 212, 62 212" fill="none" stroke="#2a9d5c" stroke-width="3" stroke-linecap="round" />
      <text x="44" y="162" text-anchor="end" font-size="11.5" font-weight="800" fill="#1e6b40">LEFT</text>
      <text x="44" y="176" text-anchor="end" font-size="10" font-weight="700" fill="#527962">Top</text>

      <!-- Right Hand Bracket -->
      <path d="M62 246 C52 246, 52 252, 52 260 L52 322 C52 330, 52 336, 62 336" fill="none" stroke="#e07a1d" stroke-width="3" stroke-linecap="round" />
      <text x="44" y="286" text-anchor="end" font-size="11.5" font-weight="800" fill="#b85d0b">RIGHT</text>
      <text x="44" y="300" text-anchor="end" font-size="10" font-weight="700" fill="#7c6c5a">Bottom</text>

      <!-- Brass Whistle Tube -->
      <rect x="78" y="88" width="36" height="284" rx="8" fill="url(#brassGrad)" stroke="#8c6216" stroke-width="2" />
      <!-- Subtle brass highlight -->
      <rect x="85" y="92" width="5" height="276" rx="2.5" fill="#fff8dc" opacity="0.45" />

      <!-- Green Fipple Mouthpiece -->
      <path d="M82 28 L110 28 L114 96 L78 96 Z" fill="url(#fippleGrad)" stroke="#113c24" stroke-width="2" stroke-linejoin="round" />
      <!-- Windway Labium Window -->
      <rect x="89" y="64" width="14" height="12" rx="2.5" fill="#0d2b1b" />
      <!-- Little golden band -->
      <rect x="77" y="92" width="38" height="7" rx="2" fill="#f5c443" stroke="#8c6216" stroke-width="1.2" />

      <!-- Bottom flare ring -->
      <rect x="76" y="366" width="40" height="8" rx="3" fill="#c99732" stroke="#8c6216" stroke-width="1.4" />

      <!-- 6 Tone Holes -->
      ${holesMarkup}
      ${octaveBadge}
    </svg>
  `;
}

/**
 * Renders a crisp mini 6-hole fingering icon for under each note on the staff (Training Wheels Level 1).
 */
export function renderMiniFingeringSVG(holes, color = '#2a9d5c', x = 0, y = 0, octave = 1) {
  const ys = [0, 8, 16, 27, 35, 43];
  const dots = ys
    .map((dy, i) => {
      const filled = holes[i] === 1;
      return `<circle cx="${x}" cy="${y + dy}" r="3.2" fill="${filled ? color : '#ffffff'}" stroke="${
        filled ? '#1e3528' : '#7b8a80'
      }" stroke-width="1.15" />`;
    })
    .join('');

  const highMark =
    octave === 2
      ? `<text x="${x + 7}" y="${y + 4}" font-size="10" font-weight="800" fill="#ff4d6d">+</text>`
      : '';

  // Tiny divider between Left Hand (top 3) and Right Hand (bottom 3)
  return `
    <g class="mini-whistle">
      <line x1="${x - 4.5}" y1="${y + 21.5}" x2="${x + 4.5}" y2="${y + 21.5}" stroke="#b8c4bc" stroke-width="1" />
      ${dots}
      ${highMark}
    </g>
  `;
}
