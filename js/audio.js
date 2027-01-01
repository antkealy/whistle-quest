// Web Audio API warm Irish Tin Whistle synthesizer & woodland game sound effects
import { NOTES_BY_ID } from './notes.js';

class WhistleAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeVoice = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const length = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Plays a warm, sweet whistle note for a given duration (seconds).
   */
  playNote(noteId, duration = 0.55) {
    if (this.muted) return;
    const note = NOTES_BY_ID[noteId];
    if (!note) return;
    this.ensureContext();

    const now = this.ctx.currentTime;
    const voice = this._buildWhistleVoice(note.freq, now);

    const stopAt = now + Math.max(0.14, duration);
    voice.env.gain.setValueAtTime(0.0001, now);
    voice.env.gain.linearRampToValueAtTime(0.32, now + 0.035);
    voice.env.gain.setValueAtTime(0.3, Math.max(now + 0.04, stopAt - 0.07));
    voice.env.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.06);

    voice.stop(stopAt + 0.08);
  }

  /**
   * Starts a sustained whistle note (for holding down mouse/touch/key on the virtual whistle).
   */
  startSustained(noteId) {
    if (this.muted) return;
    const note = NOTES_BY_ID[noteId];
    if (!note) return;
    this.stopSustained();
    this.ensureContext();

    const now = this.ctx.currentTime;
    const voice = this._buildWhistleVoice(note.freq, now);
    voice.env.gain.setValueAtTime(0.0001, now);
    voice.env.gain.linearRampToValueAtTime(0.32, now + 0.04);
    this.activeVoice = voice;
  }

  stopSustained() {
    if (!this.activeVoice || !this.ctx) return;
    const now = this.ctx.currentTime;
    const voice = this.activeVoice;
    this.activeVoice = null;
    try {
      voice.env.gain.cancelScheduledValues(now);
      voice.env.gain.setValueAtTime(Math.max(0.001, voice.env.gain.value), now);
      voice.env.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      voice.stop(now + 0.09);
    } catch {
      // Ignore already stopped oscillators
    }
  }

  _buildWhistleVoice(freq, now) {
    const env = this.ctx.createGain();
    env.connect(this.masterGain);

    // Gentle low-pass to keep the high whistle sweet, never harsh
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(4800, freq * 3.4);
    filter.connect(env);

    // Fundamental + soft 2nd & 3rd harmonics (flute/tin whistle timbre)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.16;

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    const g3 = this.ctx.createGain();
    g3.gain.value = 0.035;

    // Tiny breathy "chiff" on note start
    const chiff = this.ctx.createBufferSource();
    chiff.buffer = this.noiseBuffer;
    const chiffFilter = this.ctx.createBiquadFilter();
    chiffFilter.type = 'bandpass';
    chiffFilter.frequency.value = Math.min(3400, freq * 2.2);
    chiffFilter.Q.value = 3.5;
    const chiffGain = this.ctx.createGain();
    chiffGain.gain.setValueAtTime(0.09, now);
    chiffGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);

    chiff.connect(chiffFilter);
    chiffFilter.connect(chiffGain);
    chiffGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    chiff.start(now);

    return {
      env,
      stop(when) {
        osc1.stop(when);
        osc2.stop(when);
        osc3.stop(when);
        try {
          chiff.stop(when);
        } catch {
          // Chiff may already have ended
        }
      }
    };
  }

  /**
   * Cheerful woodland sparkle chime when hitting a note in a lesson or game.
   */
  playSparkle() {
    if (this.muted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const chimeFreqs = [1174.66, 1479.98, 1760]; // D6, F#6, A6
    chimeFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.0001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.11, now + idx * 0.045 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.24);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.26);
    });
  }

  /**
   * Magical Irish harp arpeggio celebration when finishing a song or lesson!
   */
  playCelebration() {
    if (this.muted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
    notes.forEach((f, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  /**
   * Soft wooden tick for Band Mode beat / count-in.
   */
  playTick(accent = false) {
    if (this.muted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 760 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 420 : 320, now + 0.04);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(accent ? 0.16 : 0.09, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * Soft rustling forest leaves sound when selecting UI buttons.
   */
  playLeafRustle() {
    if (this.muted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;

    // Two gentle overlapping filtered-noise swishes like brushing leaves
    const bursts = [
      { delay: 0, dur: 0.095, freq: 2700, q: 1.5, peak: 0.14 },
      { delay: 0.042, dur: 0.11, freq: 3900, q: 1.9, peak: 0.11 }
    ];

    bursts.forEach((b) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(b.freq, now + b.delay);
      bp.frequency.exponentialRampToValueAtTime(b.freq * 0.72, now + b.delay + b.dur);
      bp.Q.value = b.q;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + b.delay);
      g.gain.linearRampToValueAtTime(b.peak, now + b.delay + b.dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + b.delay + b.dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);

      src.start(now + b.delay);
      src.stop(now + b.delay + b.dur + 0.02);
    });
  }

  /**
   * Playful synthesized woodland animal voices when clicking forest friends!
   * @param {'bunny'|'fox'|'capybara'|'hedgehog'|'squirrel'} animalId
   */
  playAnimalSound(animalId) {
    if (this.muted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;

    if (animalId === 'bunny') {
      // Soft little hop thump + cute upward bunny squeak
      const thump = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(175, now);
      thump.frequency.exponentialRampToValueAtTime(85, now + 0.09);
      tg.gain.setValueAtTime(0.001, now);
      tg.gain.linearRampToValueAtTime(0.22, now + 0.015);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      thump.connect(tg);
      tg.connect(this.masterGain);
      thump.start(now);
      thump.stop(now + 0.12);

      // Cute happy squeak-chirp
      const sq = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sq.type = 'sine';
      sq.frequency.setValueAtTime(760, now + 0.07);
      sq.frequency.exponentialRampToValueAtTime(1260, now + 0.16);
      sq.frequency.exponentialRampToValueAtTime(980, now + 0.24);
      sg.gain.setValueAtTime(0.001, now + 0.07);
      sg.gain.linearRampToValueAtTime(0.16, now + 0.11);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      sq.connect(sg);
      sg.connect(this.masterGain);
      sq.start(now + 0.07);
      sq.stop(now + 0.28);
    } else if (animalId === 'fox') {
      // Playful double baby-fox "yip-yip!"
      [0, 0.15].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const base = idx === 0 ? 580 : 660;
        osc.frequency.setValueAtTime(base, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 2.05, now + offset + 0.065);
        osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + offset + 0.12);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.2, now + offset + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.13);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.14);
      });
    } else if (animalId === 'capybara') {
      // Chill warm capybara purr + sweet happy double whistle-chirp!
      const purr = this.ctx.createOscillator();
      const purrLfo = this.ctx.createOscillator();
      const purrLfoGain = this.ctx.createGain();
      const pg = this.ctx.createGain();
      purr.type = 'triangle';
      purr.frequency.setValueAtTime(165, now);
      purrLfo.frequency.setValueAtTime(22, now);
      purrLfoGain.gain.value = 18;
      purrLfo.connect(purrLfoGain);
      purrLfoGain.connect(purr.frequency);
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(0.14, now + 0.06);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      purr.connect(pg);
      pg.connect(this.masterGain);
      purr.start(now);
      purrLfo.start(now);
      purr.stop(now + 0.36);
      purrLfo.stop(now + 0.36);

      // Two cute high capybara chirps
      [0.08, 0.22].forEach((offset) => {
        const ch = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        ch.type = 'sine';
        ch.frequency.setValueAtTime(1080, now + offset);
        ch.frequency.exponentialRampToValueAtTime(1480, now + offset + 0.08);
        cg.gain.setValueAtTime(0.001, now + offset);
        cg.gain.linearRampToValueAtTime(0.13, now + offset + 0.02);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.11);
        ch.connect(cg);
        cg.connect(this.masterGain);
        ch.start(now + offset);
        ch.stop(now + offset + 0.12);
      });
    } else if (animalId === 'hedgehog') {
      // Cute double nose-snuffle + happy tiny squeak
      [0, 0.09].forEach((offset) => {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1750;
        bp.Q.value = 3.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.18, now + offset + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.075);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(now + offset);
        src.stop(now + offset + 0.085);
      });

      const sq = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sq.type = 'sine';
      sq.frequency.setValueAtTime(920, now + 0.18);
      sq.frequency.exponentialRampToValueAtTime(1520, now + 0.28);
      sg.gain.setValueAtTime(0.001, now + 0.18);
      sg.gain.linearRampToValueAtTime(0.15, now + 0.21);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      sq.connect(sg);
      sg.connect(this.masterGain);
      sq.start(now + 0.18);
      sq.stop(now + 0.34);
    } else if (animalId === 'squirrel') {
      // Cheerful rapid squirrel chitter-chirp!
      const freqs = [1150, 1520, 1280, 1740];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.068;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.28, t + 0.045);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.065);
      });
    }
  }
}

export const whistleAudio = new WhistleAudioEngine();
