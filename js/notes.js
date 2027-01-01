// High D Irish Tin Whistle note definitions & music helpers
// Written notation follows standard Irish tin whistle books (Treble clef in D Major: D4–G5).
// Sounding frequencies are one octave higher (High D whistle: D5 = 587.33 Hz up to G6 = 1567.98 Hz).

export const WHISTLE_NOTES = [
  {
    id: 'D4',
    label: 'D',
    fullName: 'Low D',
    octave: 1,
    freq: 587.33,
    holes: [1, 1, 1, 1, 1, 1],
    staffStep: -1, // Space directly below bottom line (E4 = 0)
    color: '#e63946',
    softBg: '#fdecee',
    buddy: 'Robin Red',
    handHint: 'Both hands: cover all 6 holes softly!',
    keyBind: 'a'
  },
  {
    id: 'E4',
    label: 'E',
    fullName: 'E',
    octave: 1,
    freq: 659.25,
    holes: [1, 1, 1, 1, 1, 0],
    staffStep: 0, // Bottom line (line 1)
    color: '#f77f00',
    softBg: '#fff3e5',
    buddy: 'Fiona Fox',
    handHint: 'Left hand (3) + Right hand top 2 holes',
    keyBind: 's'
  },
  {
    id: 'F#4',
    label: 'F♯',
    fullName: 'F Sharp',
    octave: 1,
    freq: 739.99,
    holes: [1, 1, 1, 1, 0, 0],
    staffStep: 1, // First space
    color: '#d4a000',
    softBg: '#fef9e3',
    buddy: 'Sunny Bee',
    handHint: 'Left hand (3) + Right hand top 1 hole',
    keyBind: 'd'
  },
  {
    id: 'G4',
    label: 'G',
    fullName: 'G',
    octave: 1,
    freq: 783.99,
    holes: [1, 1, 1, 0, 0, 0],
    staffStep: 2, // Second line
    color: '#2a9d5c',
    softBg: '#e8f7ee',
    buddy: 'Clover Frog',
    handHint: 'Left hand only: cover the top 3 holes!',
    keyBind: 'f'
  },
  {
    id: 'A4',
    label: 'A',
    fullName: 'A',
    octave: 1,
    freq: 880.0,
    holes: [1, 1, 0, 0, 0, 0],
    staffStep: 3, // Second space
    color: '#1e88e5',
    softBg: '#e8f4fd',
    buddy: 'Blue Jay',
    handHint: 'Left hand only: cover the top 2 holes!',
    keyBind: 'g'
  },
  {
    id: 'B4',
    label: 'B',
    fullName: 'B',
    octave: 1,
    freq: 987.77,
    holes: [1, 0, 0, 0, 0, 0],
    staffStep: 4, // Third (middle) line
    color: '#8e44ad',
    softBg: '#f5ebfa',
    buddy: 'Berry Butterfly',
    handHint: 'Left hand only: just cover the very top hole!',
    keyBind: 'h'
  },
  {
    id: 'C#5',
    label: 'C♯',
    fullName: 'C Sharp',
    octave: 1,
    freq: 1108.73,
    holes: [0, 0, 0, 0, 0, 0],
    staffStep: 5, // Third space
    color: '#e84393',
    softBg: '#fdebf4',
    buddy: 'Blossom Fairy',
    handHint: 'All holes open! Support gently with thumbs & pinky.',
    keyBind: 'j'
  },
  {
    id: 'D5',
    label: "D'",
    fullName: 'High D',
    octave: 2,
    freq: 1174.66,
    holes: [0, 1, 1, 1, 1, 1],
    staffStep: 6, // Fourth line
    color: '#ff4d6d',
    softBg: '#ffedf1',
    buddy: 'Starlight Squirrel',
    handHint: 'Top hole open, bottom 5 covered — blow a tiny bit faster!',
    keyBind: 'k'
  },
  {
    id: 'E5',
    label: "E'",
    fullName: 'High E',
    octave: 2,
    freq: 1318.51,
    holes: [1, 1, 1, 1, 1, 0],
    staffStep: 7, // Fourth space
    color: '#fb8500',
    softBg: '#fff3e0',
    buddy: 'Golden Eagle',
    handHint: 'Same 5 holes as Low E — blow quicker like a dandelion breeze!',
    keyBind: 'l'
  },
  {
    id: 'F#5',
    label: "F♯'",
    fullName: 'High F♯',
    octave: 2,
    freq: 1479.98,
    holes: [1, 1, 1, 1, 0, 0],
    staffStep: 8, // Fifth (top) line
    color: '#c99700',
    softBg: '#fef8de',
    buddy: 'Sunbeam Moth',
    handHint: 'Same 4 holes as F♯ — steady fast breath for the high sparkle!',
    keyBind: ';'
  },
  {
    id: 'G5',
    label: "G'",
    fullName: 'High G',
    octave: 2,
    freq: 1567.98,
    holes: [1, 1, 1, 0, 0, 0],
    staffStep: 9, // Space above top line
    color: '#1b9aaa',
    softBg: '#e5f7f9',
    buddy: 'Emerald Dragonfly',
    handHint: 'Left hand only (top 3 holes) — clear quick breath for High G!',
    keyBind: "'"
  }
];

export const NOTES_BY_ID = Object.fromEntries(
  WHISTLE_NOTES.map((n) => [n.id, n])
);

const CHROMATIC_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

export function freqToChromaticName(freq) {
  if (!freq || freq < 100) return '';
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  const name = CHROMATIC_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export function centsBetween(freq, targetFreq) {
  return 1200 * Math.log2(freq / targetFreq);
}

/**
 * Matches a detected microphone frequency (Hz) to the closest High D whistle note.
 * Also flags if the pitch sounds like C5 (~523 Hz), which helps parents check if they have a Key of C whistle.
 */
export function matchWhistlePitch(freq) {
  if (!freq || freq < 440 || freq > 2200) {
    return { note: null, cents: 0, rawName: freqToChromaticName(freq), maybeCWhistle: false };
  }

  let best = WHISTLE_NOTES[0];
  let bestAbsCents = Infinity;
  let bestCents = 0;

  for (const n of WHISTLE_NOTES) {
    const c = centsBetween(freq, n.freq);
    if (Math.abs(c) < bestAbsCents) {
      bestAbsCents = Math.abs(c);
      bestCents = c;
      best = n;
    }
  }

  const rawName = freqToChromaticName(freq);
  const maybeCWhistle = Math.abs(centsBetween(freq, 523.25)) < 45; // Sounding C5

  // Only claim a whistle note if within 65 cents (~two-thirds of a semitone)
  if (bestAbsCents <= 65) {
    return { note: best, cents: Math.round(bestCents), rawName, maybeCWhistle };
  }

  return { note: null, cents: Math.round(bestCents), rawName, maybeCWhistle };
}

export function findNoteByHoles(holes) {
  const key = holes.join('');
  return WHISTLE_NOTES.find((n) => n.holes.join('') === key) || null;
}

export function rhythmWord(beats) {
  if (beats >= 4) return 'Hold (4)';
  if (beats >= 3) return 'Long (3)';
  if (beats >= 2) return 'Slow (2)';
  if (beats >= 1.5) return 'Step+';
  if (beats <= 0.5) return 'Quick';
  return 'Walk (1)';
}
