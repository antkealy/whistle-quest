// Mystical Irish Forest Backdrop & Interactive Woodland Animals
// Includes all 5 favorite animals: Bunny, Fox, Capybara, Hedgehog, and Squirrel!

const FOREST_ANIMALS = [
  {
    id: 'fox',
    name: 'Fiona the Fox',
    greeting: 'Yip-yip! ✨',
    svg: `
      <svg viewBox="0 0 110 104" class="animal-svg" aria-hidden="true">
        <!-- Fluffy curling tail -->
        <path class="animal-tail" d="M76 82 C104 82, 108 54, 92 48 C84 45, 76 58, 72 72 Z" fill="#e86f2c" stroke="#6e2e0f" stroke-width="2.4" />
        <path d="M92 48 C99 48, 102 56, 98 63 C92 61, 88 57, 86 52 Z" fill="#fff9ef" />
        <!-- Cozy sitting body -->
        <ellipse cx="52" cy="77" rx="24" ry="20" fill="#e86f2c" stroke="#6e2e0f" stroke-width="2.4" />
        <ellipse cx="52" cy="80" rx="13" ry="14" fill="#fff8ec" />
        <!-- Cute paws -->
        <ellipse cx="42" cy="94" rx="7" ry="4.5" fill="#4f2414" />
        <ellipse cx="62" cy="94" rx="7" ry="4.5" fill="#4f2414" />
        <!-- Pointy ears -->
        <path d="M30 42 L24 14 L46 30 Z" fill="#e86f2c" stroke="#6e2e0f" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M31 37 L28 21 L41 31 Z" fill="#ffd9c4" />
        <path d="M74 42 L80 14 L58 30 Z" fill="#e86f2c" stroke="#6e2e0f" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M73 37 L76 21 L63 31 Z" fill="#ffd9c4" />
        <!-- Fox head -->
        <ellipse cx="52" cy="46" rx="25" ry="20" fill="#f07b35" stroke="#6e2e0f" stroke-width="2.4" />
        <!-- White cheeks -->
        <path d="M28 48 C34 44, 44 50, 52 57 C60 50, 70 44, 76 48 C74 61, 64 66, 52 66 C40 66, 30 61, 28 48 Z" fill="#fff8ec" />
        <!-- Calm face -->
        <g class="face-calm">
          <circle cx="42" cy="45" r="3.4" fill="#2b1b14" />
          <circle cx="43.2" cy="43.8" r="1.2" fill="#fff" />
          <circle cx="62" cy="45" r="3.4" fill="#2b1b14" />
          <circle cx="63.2" cy="43.8" r="1.2" fill="#fff" />
          <path d="M47 58 Q52 61 57 58" fill="none" stroke="#4f2414" stroke-width="2.1" stroke-linecap="round" />
        </g>
        <!-- Happy smiling face -->
        <g class="face-smile">
          <path d="M37 46 Q42 40 47 46" fill="none" stroke="#2b1b14" stroke-width="2.8" stroke-linecap="round" />
          <path d="M57 46 Q62 40 67 46" fill="none" stroke="#2b1b14" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="35" cy="53" rx="5" ry="3.2" fill="#ff8fab" opacity="0.75" />
          <ellipse cx="69" cy="53" rx="5" ry="3.2" fill="#ff8fab" opacity="0.75" />
          <path d="M43 56 Q52 66 61 56 Z" fill="#ff6b81" stroke="#4f2414" stroke-width="2" stroke-linejoin="round" />
        </g>
        <!-- Button nose -->
        <ellipse cx="52" cy="53" rx="4.2" ry="3" fill="#2b1b14" />
      </svg>
    `
  },
  {
    id: 'bunny',
    name: 'Clover the Bunny',
    greeting: 'Boing! *sniff* 🥕',
    svg: `
      <svg viewBox="0 0 100 108" class="animal-svg" aria-hidden="true">
        <!-- Long fluffy ears -->
        <g class="bunny-ears">
          <ellipse cx="38" cy="24" rx="8.5" ry="21" transform="rotate(-10 38 24)" fill="#fffaf2" stroke="#7d6c5d" stroke-width="2.3" />
          <ellipse cx="38" cy="25" rx="4.2" ry="13" transform="rotate(-10 38 25)" fill="#ffc6d0" />
          <ellipse cx="62" cy="24" rx="8.5" ry="21" transform="rotate(10 62 24)" fill="#fffaf2" stroke="#7d6c5d" stroke-width="2.3" />
          <ellipse cx="62" cy="25" rx="4.2" ry="13" transform="rotate(10 62 25)" fill="#ffc6d0" />
        </g>
        <!-- Fluffy cotton tail peeking -->
        <circle cx="74" cy="83" r="9" fill="#ffffff" stroke="#7d6c5d" stroke-width="2" />
        <!-- Round body -->
        <ellipse cx="50" cy="80" rx="23" ry="19" fill="#fffaf2" stroke="#7d6c5d" stroke-width="2.3" />
        <!-- Cute feet -->
        <ellipse cx="38" cy="96" rx="9" ry="5" fill="#fff2e2" stroke="#7d6c5d" stroke-width="2" />
        <ellipse cx="62" cy="96" rx="9" ry="5" fill="#fff2e2" stroke="#7d6c5d" stroke-width="2" />
        <!-- Bunny head -->
        <ellipse cx="50" cy="53" rx="23" ry="20" fill="#fffaf2" stroke="#7d6c5d" stroke-width="2.3" />
        <!-- Calm face -->
        <g class="face-calm">
          <circle cx="41" cy="50" r="3.4" fill="#2c221e" />
          <circle cx="42.2" cy="48.8" r="1.2" fill="#fff" />
          <circle cx="59" cy="50" r="3.4" fill="#2c221e" />
          <circle cx="60.2" cy="48.8" r="1.2" fill="#fff" />
          <path d="M45 60 Q50 63 55 60" fill="none" stroke="#6e5a4d" stroke-width="2" stroke-linecap="round" />
        </g>
        <!-- Happy smiling face -->
        <g class="face-smile">
          <path d="M36 51 Q41 45 46 51" fill="none" stroke="#2c221e" stroke-width="2.8" stroke-linecap="round" />
          <path d="M54 51 Q59 45 64 51" fill="none" stroke="#2c221e" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="34" cy="58" rx="5.2" ry="3.4" fill="#ff9eb5" opacity="0.78" />
          <ellipse cx="66" cy="58" rx="5.2" ry="3.4" fill="#ff9eb5" opacity="0.78" />
          <path d="M42 59 Q50 69 58 59 Z" fill="#ff758f" stroke="#6e5a4d" stroke-width="2" stroke-linejoin="round" />
        </g>
        <!-- Pink nose -->
        <ellipse cx="50" cy="56" rx="3.8" ry="2.8" fill="#ff8fab" />
      </svg>
    `
  },
  {
    id: 'capybara',
    name: 'Barnaby the Capybara',
    greeting: 'Purr-chirp! 🍊✨',
    svg: `
      <svg viewBox="0 0 124 102" class="animal-svg" aria-hidden="true">
        <!-- Cute round potato body -->
        <ellipse cx="64" cy="72" rx="36" ry="24" fill="#a97449" stroke="#57381f" stroke-width="2.5" />
        <!-- Little feet -->
        <ellipse cx="44" cy="93" rx="8" ry="5" fill="#7c5230" stroke="#57381f" stroke-width="2" />
        <ellipse cx="82" cy="93" rx="8" ry="5" fill="#7c5230" stroke="#57381f" stroke-width="2" />
        <!-- Small round ears -->
        <circle cx="34" cy="36" r="7.5" fill="#8f5e38" stroke="#57381f" stroke-width="2.3" />
        <circle cx="64" cy="35" r="7.5" fill="#8f5e38" stroke="#57381f" stroke-width="2.3" />
        <!-- Capybara rectangular-cute head -->
        <rect x="24" y="34" width="48" height="36" rx="17" fill="#b98356" stroke="#57381f" stroke-width="2.5" />
        <!-- Darker cute snout -->
        <ellipse cx="36" cy="57" rx="14" ry="11" fill="#8f5e38" />
        <!-- Signature golden orange balanced on head! -->
        <circle cx="49" cy="24" r="9.5" fill="#ff9f1c" stroke="#9e5300" stroke-width="2" />
        <path d="M49 14 C53 9, 59 11, 56 16 C53 17, 50 16, 49 14 Z" fill="#2a9d5c" stroke="#185a34" stroke-width="1.4" />
        <!-- Calm chill face -->
        <g class="face-calm">
          <line x1="40" y1="47" x2="47" y2="47" stroke="#2c1b0e" stroke-width="2.8" stroke-linecap="round" />
          <line x1="56" y1="47" x2="63" y2="47" stroke="#2c1b0e" stroke-width="2.8" stroke-linecap="round" />
          <path d="M32 61 Q37 64 42 61" fill="none" stroke="#3c2310" stroke-width="2.2" stroke-linecap="round" />
        </g>
        <!-- Happy smiling face -->
        <g class="face-smile">
          <path d="M39 48 Q43.5 42 48 48" fill="none" stroke="#2c1b0e" stroke-width="2.8" stroke-linecap="round" />
          <path d="M55 48 Q59.5 42 64 48" fill="none" stroke="#2c1b0e" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="51" cy="54" rx="5.5" ry="3.2" fill="#ff8fab" opacity="0.72" />
          <path d="M30 60 Q38 69 47 60 Z" fill="#ff758f" stroke="#3c2310" stroke-width="2" stroke-linejoin="round" />
        </g>
        <!-- Cute nostrils -->
        <circle cx="32" cy="55" r="2" fill="#2c1b0e" />
        <circle cx="40" cy="55" r="2" fill="#2c1b0e" />
      </svg>
    `
  },
  {
    id: 'hedgehog',
    name: 'Pip the Hedgehog',
    greeting: 'Snuffle-squeak! 🍄',
    svg: `
      <svg viewBox="0 0 112 96" class="animal-svg" aria-hidden="true">
        <!-- Spiky cozy quill shell -->
        <path d="M16 74 L12 60 L22 54 L18 40 L31 38 L32 24 L46 28 L55 16 L65 27 L79 22 L81 36 L95 38 L91 52 L102 60 L94 74 Z"
              fill="#6d4c3d" stroke="#3e271d" stroke-width="2.4" stroke-linejoin="round" />
        <!-- Inner cream face & tummy -->
        <ellipse cx="56" cy="64" rx="30" ry="23" fill="#f6e3c8" stroke="#6d4c3d" stroke-width="2.3" />
        <!-- Round cute ears -->
        <circle cx="32" cy="50" r="6.5" fill="#edd0ab" stroke="#6d4c3d" stroke-width="2" />
        <circle cx="80" cy="50" r="6.5" fill="#edd0ab" stroke="#6d4c3d" stroke-width="2" />
        <!-- Tiny feet -->
        <ellipse cx="42" cy="86" rx="7" ry="4.5" fill="#d9b48c" stroke="#6d4c3d" stroke-width="1.8" />
        <ellipse cx="70" cy="86" rx="7" ry="4.5" fill="#d9b48c" stroke="#6d4c3d" stroke-width="1.8" />
        <!-- Calm face -->
        <g class="face-calm">
          <circle cx="45" cy="58" r="3.4" fill="#241610" />
          <circle cx="46.2" cy="56.8" r="1.2" fill="#fff" />
          <circle cx="67" cy="58" r="3.4" fill="#241610" />
          <circle cx="68.2" cy="56.8" r="1.2" fill="#fff" />
          <path d="M51 70 Q56 73 61 70" fill="none" stroke="#5c3d2e" stroke-width="2.1" stroke-linecap="round" />
        </g>
        <!-- Happy smiling face -->
        <g class="face-smile">
          <path d="M40 59 Q45 53 50 59" fill="none" stroke="#241610" stroke-width="2.8" stroke-linecap="round" />
          <path d="M62 59 Q67 53 72 59" fill="none" stroke="#241610" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="38" cy="66" rx="5.5" ry="3.4" fill="#ff8fab" opacity="0.78" />
          <ellipse cx="74" cy="66" rx="5.5" ry="3.4" fill="#ff8fab" opacity="0.78" />
          <path d="M47 68 Q56 78 65 68 Z" fill="#ff6b81" stroke="#5c3d2e" stroke-width="2" stroke-linejoin="round" />
        </g>
        <!-- Button nose -->
        <circle cx="56" cy="65" r="3.8" fill="#241610" />
      </svg>
    `
  },
  {
    id: 'squirrel',
    name: 'Acorn the Squirrel',
    greeting: 'Chitter-chirp! 🌰',
    svg: `
      <svg viewBox="0 0 116 106" class="animal-svg" aria-hidden="true">
        <!-- Big fluffy bushy squirrel tail -->
        <path class="animal-tail" d="M68 86 C106 86, 114 40, 92 22 C76 10, 62 28, 72 44 C78 52, 74 68, 64 76 Z"
              fill="#c86b32" stroke="#663010" stroke-width="2.5" />
        <path d="M88 30 C98 38, 96 62, 80 74" fill="none" stroke="#f0a868" stroke-width="4" stroke-linecap="round" opacity="0.7" />
        <!-- Cozy body -->
        <ellipse cx="50" cy="76" rx="21" ry="20" fill="#d97b3e" stroke="#663010" stroke-width="2.4" />
        <ellipse cx="47" cy="79" rx="12" ry="13" fill="#ffeed6" />
        <!-- Little golden acorn held in paws! -->
        <ellipse cx="45" cy="78" rx="7" ry="8" fill="#c9882c" stroke="#5c3a0a" stroke-width="1.8" />
        <path d="M37 74 Q45 66 53 74 Z" fill="#7a4b1e" stroke="#5c3a0a" stroke-width="1.6" />
        <!-- Cute ears -->
        <ellipse cx="36" cy="30" rx="6" ry="10" transform="rotate(-14 36 30)" fill="#d97b3e" stroke="#663010" stroke-width="2.2" />
        <ellipse cx="62" cy="30" rx="6" ry="10" transform="rotate(14 62 30)" fill="#d97b3e" stroke="#663010" stroke-width="2.2" />
        <!-- Squirrel head -->
        <ellipse cx="49" cy="48" rx="22" ry="19" fill="#df8448" stroke="#663010" stroke-width="2.4" />
        <!-- Calm face -->
        <g class="face-calm">
          <circle cx="40" cy="45" r="3.4" fill="#29160a" />
          <circle cx="41.2" cy="43.8" r="1.2" fill="#fff" />
          <circle cx="58" cy="45" r="3.4" fill="#29160a" />
          <circle cx="59.2" cy="43.8" r="1.2" fill="#fff" />
          <path d="M44 55 Q49 58 54 55" fill="none" stroke="#57290d" stroke-width="2" stroke-linecap="round" />
        </g>
        <!-- Happy smiling face -->
        <g class="face-smile">
          <path d="M35 46 Q40 40 45 46" fill="none" stroke="#29160a" stroke-width="2.8" stroke-linecap="round" />
          <path d="M53 46 Q58 40 63 46" fill="none" stroke="#29160a" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="33" cy="53" rx="5" ry="3.2" fill="#ff8fab" opacity="0.78" />
          <ellipse cx="65" cy="53" rx="5" ry="3.2" fill="#ff8fab" opacity="0.78" />
          <path d="M41 54 Q49 64 57 54 Z" fill="#ff6b81" stroke="#57290d" stroke-width="2" stroke-linejoin="round" />
        </g>
        <!-- Cute nose -->
        <ellipse cx="49" cy="51" rx="3.4" ry="2.5" fill="#3a1c0a" />
      </svg>
    `
  }
];

function renderForestBackdropSVG() {
  return `
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" class="forest-scene-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mysticSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9f0dd" />
          <stop offset="45%" stop-color="#dff6e6" />
          <stop offset="100%" stop-color="#b8e4c8" />
        </linearGradient>
        <linearGradient id="sunBeam" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#fff4b8" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#fff4b8" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="farHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87cfa3" />
          <stop offset="100%" stop-color="#5db482" />
        </linearGradient>
        <linearGradient id="nearHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4ba671" />
          <stop offset="100%" stop-color="#276e47" />
        </linearGradient>
      </defs>

      <!-- Enchanted Sky -->
      <rect width="1440" height="900" fill="url(#mysticSky)" />

      <!-- Golden mystical sunbeams filtering through the canopy -->
      <polygon points="180,0 380,0 640,900 320,900" fill="url(#sunBeam)" />
      <polygon points="640,0 820,0 1040,900 760,900" fill="url(#sunBeam)" opacity="0.7" />
      <polygon points="1080,0 1280,0 1440,680 1180,900" fill="url(#sunBeam)" opacity="0.6" />

      <!-- Distant Misty Pine Silhouette Forest -->
      <g fill="#7fc89e" opacity="0.55">
        <polygon points="80,760 145,470 210,760" />
        <polygon points="170,760 250,420 330,760" />
        <polygon points="310,760 375,510 440,760" />
        <polygon points="980,760 1055,480 1130,760" />
        <polygon points="1100,760 1185,410 1270,760" />
        <polygon points="1220,760 1320,460 1420,760" />
      </g>

      <!-- Far Rolling Woodland Hills -->
      <path d="M0 720 Q360 640 720 710 T1440 695 L1440 900 L0 900 Z" fill="url(#farHill)" opacity="0.75" />

      <!-- LEFT ENCHANTED OAK & PINE TREES (framing the left edge) -->
      <g class="tree-sway-left">
        <!-- Tall pine tree -->
        <rect x="44" y="540" width="26" height="270" rx="8" fill="#5e3e27" />
        <polygon points="-20,660 57,460 134,660" fill="#236b43" />
        <polygon points="-10,560 57,375 124,560" fill="#2c7f51" />
        <polygon points="5,465 57,300 109,465" fill="#379660" />
        <!-- Mystical gnarled oak trunk & canopy peeking in top-left -->
        <path d="M-20 840 C20 650, 18 420, -10 210 L48 210 C68 410, 82 640, 115 840 Z" fill="#6b4428" />
        <circle cx="38" cy="220" r="115" fill="#1e613c" />
        <circle cx="110" cy="270" r="82" fill="#2b7e50" />
        <circle cx="18" cy="315" r="78" fill="#34945e" />
        <!-- Tiny hanging golden fairy lantern on left branch -->
        <line x1="118" y1="336" x2="118" y2="378" stroke="#c99732" stroke-width="2.5" />
        <circle cx="118" cy="388" r="14" fill="#ffe57f" opacity="0.35" class="lantern-glow" />
        <circle cx="118" cy="388" r="7" fill="#fff3b0" stroke="#c98a00" stroke-width="2" />
      </g>

      <!-- RIGHT ENCHANTED OAK & PINE TREES (framing the right edge) -->
      <g class="tree-sway-right">
        <!-- Tall pine tree -->
        <rect x="1352" y="530" width="26" height="280" rx="8" fill="#5e3e27" />
        <polygon points="1290,665 1365,455 1445,665" fill="#236b43" />
        <polygon points="1302,565 1365,375 1435,565" fill="#2c7f51" />
        <polygon points="1316,470 1365,305 1418,470" fill="#379660" />
        <!-- Mystical oak canopy peeking top-right -->
        <path d="M1460 840 C1420 650, 1425 420, 1450 200 L1392 200 C1372 410, 1358 640, 1325 840 Z" fill="#6b4428" />
        <circle cx="1402" cy="215" r="118" fill="#1e613c" />
        <circle cx="1325" cy="268" r="84" fill="#2b7e50" />
        <circle cx="1420" cy="318" r="78" fill="#34945e" />
        <!-- Hanging fairy lantern on right branch -->
        <line x1="1318" y1="336" x2="1318" y2="380" stroke="#c99732" stroke-width="2.5" />
        <circle cx="1318" cy="390" r="14" fill="#ffe57f" opacity="0.35" class="lantern-glow" />
        <circle cx="1318" cy="390" r="7" fill="#fff3b0" stroke="#c98a00" stroke-width="2" />
      </g>

      <!-- Near Mossy Forest Floor -->
      <path d="M0 808 Q280 765 560 804 T1120 792 Q1300 778 1440 804 L1440 900 L0 900 Z" fill="url(#nearHill)" />

      <!-- Glowing Mystical Toadstool Mushrooms & Ferns along the forest floor -->
      <g class="forest-mushrooms">
        <!-- Left mushroom pair -->
        <rect x="222" y="838" width="11" height="22" rx="4" fill="#fff2d9" />
        <path d="M206 842 C206 822, 249 822, 249 842 Z" fill="#e63946" />
        <circle cx="220" cy="833" r="3" fill="#fff" />
        <circle cx="235" cy="831" r="2.5" fill="#fff" />

        <!-- Center glowing fairy pond shimmer for Capybara -->
        <ellipse cx="720" cy="872" rx="135" ry="22" fill="#7be0d6" opacity="0.42" />
        <ellipse cx="720" cy="872" rx="95" ry="12" fill="#c7fff7" opacity="0.35" />

        <!-- Right mushroom pair -->
        <rect x="1178" y="832" width="12" height="24" rx="4" fill="#fff2d9" />
        <path d="M1160 836 C1160 814, 1208 814, 1208 836 Z" fill="#ff595e" />
        <circle cx="1176" cy="825" r="3.2" fill="#fff" />
        <circle cx="1192" cy="827" r="2.6" fill="#fff" />
        <rect x="1208" y="846" width="8" height="15" rx="3" fill="#fff2d9" />
        <path d="M1197 848 C1197 835, 1227 835, 1227 848 Z" fill="#f5b700" />
      </g>

      <!-- Twinkling Mystical Sparkle Stars -->
      <g fill="#fff4b8" opacity="0.8">
        <circle cx="195" cy="210" r="3.5" />
        <circle cx="1245" cy="195" r="3.5" />
        <circle cx="480" cy="160" r="2.6" />
        <circle cx="960" cy="150" r="2.8" />
        <circle cx="155" cy="540" r="3" />
        <circle cx="1285" cy="520" r="3" />
      </g>
    </svg>
  `;
}

let _meadowRef = null;
const _animalTimers = new Map();
let _groupSmileStartTimer = null;
let _groupSmileEndTimer = null;

function clearGroupSmile() {
  if (_groupSmileStartTimer) {
    clearTimeout(_groupSmileStartTimer);
    _groupSmileStartTimer = null;
  }
  if (_groupSmileEndTimer) {
    clearTimeout(_groupSmileEndTimer);
    _groupSmileEndTimer = null;
  }
  if (_meadowRef) {
    _meadowRef.querySelectorAll('.forest-animal.is-group-smile').forEach((el) => {
      el.classList.remove('is-group-smile');
    });
  }
}

function triggerAnimalHappy(btn, durationMs = 1550) {
  const id = btn.dataset.animalId;
  btn.classList.remove('is-happy', 'is-group-smile');
  void btn.offsetWidth; // Trigger reflow so rapid clicks re-bounce cleanly
  btn.classList.add('is-happy');

  if (_animalTimers.has(id)) {
    clearTimeout(_animalTimers.get(id));
  }
  const t = setTimeout(() => {
    btn.classList.remove('is-happy');
    _animalTimers.delete(id);
  }, durationMs);
  _animalTimers.set(id, t);
}

/**
 * Makes all 5 woodland friends do a joyful cheering wave together!
 */
export function celebrateAllAnimals() {
  if (!_meadowRef) return;
  clearGroupSmile();
  const buttons = _meadowRef.querySelectorAll('.forest-animal');
  buttons.forEach((btn, idx) => {
    setTimeout(() => {
      triggerAnimalHappy(btn, 2100);
    }, idx * 120);
  });
}

/**
 * Renders the mystical forest background and wires up all 5 clickable woodland animals!
 * @param {HTMLElement} sceneContainer - Fixed background layer for trees/sunbeams/hills
 * @param {HTMLElement} meadowContainer - Interactive meadow strip holding the 5 clickable animals
 * @param {Object} audioEngine - WhistleAudioEngine instance with playAnimalSound()
 * @param {Function} [onAnimalClicked] - Optional callback invoked with animalId on click
 */
export function initMysticalForest(sceneContainer, meadowContainer, audioEngine, onAnimalClicked) {
  if (sceneContainer) {
    sceneContainer.innerHTML = renderForestBackdropSVG();
  }

  if (!meadowContainer) return;
  _meadowRef = meadowContainer;

  meadowContainer.innerHTML = FOREST_ANIMALS.map(
    (animal) => `
      <button
        type="button"
        class="forest-animal animal-${animal.id}"
        data-animal-id="${animal.id}"
        title="Click ${animal.name}!"
        aria-label="Click ${animal.name} to hear a woodland sound and see a smile"
      >
        <span class="animal-bubble" aria-hidden="true">${animal.greeting}</span>
        <span class="animal-sparkles" aria-hidden="true">✨💖✨</span>
        ${animal.svg}
        <span class="animal-name-tag">${animal.name.split(' ')[2] || animal.name}</span>
      </button>
    `
  ).join('');

  meadowContainer.querySelectorAll('.forest-animal').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.animalId;
      clearGroupSmile();

      audioEngine.playAnimalSound(id);
      const actionDurationMs = 1550;
      triggerAnimalHappy(btn, actionDurationMs);

      // Once the clicked animal finishes its action, all the other animals smile together!
      _groupSmileStartTimer = setTimeout(() => {
        if (!_meadowRef) return;
        _meadowRef.querySelectorAll('.forest-animal').forEach((otherBtn) => {
          if (otherBtn.dataset.animalId !== id) {
            otherBtn.classList.remove('is-group-smile');
            void otherBtn.offsetWidth;
            otherBtn.classList.add('is-group-smile');
          }
        });

        _groupSmileEndTimer = setTimeout(() => {
          if (!_meadowRef) return;
          _meadowRef.querySelectorAll('.forest-animal.is-group-smile').forEach((el) => {
            el.classList.remove('is-group-smile');
          });
          _groupSmileEndTimer = null;
        }, 1700);
        _groupSmileStartTimer = null;
      }, actionDurationMs);

      if (typeof onAnimalClicked === 'function') {
        onAnimalClicked(id);
      }
    });
  });
}
