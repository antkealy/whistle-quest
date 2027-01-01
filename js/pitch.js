// Real-time Microphone Pitch Detector tuned for High D Irish Tin Whistle
// Uses the YIN pitch detection algorithm (resistant to octave errors on wind instruments)
import { matchWhistlePitch } from './notes.js';

export class WhistlePitchListener {
  constructor(onReading) {
    this.onReading = onReading;
    this.ctx = null;
    this.stream = null;
    this.analyser = null;
    this.buffer = null;
    this.rafId = null;
    this.running = false;
    this.sensitivity = 0.014; // RMS gate (lower = more sensitive)
    this.recentNotes = [];
  }

  async start() {
    if (this.running) return { ok: true };

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return {
        ok: false,
        reason:
          'Microphone access needs http://localhost (run start.bat) in Chrome, Edge, or Firefox.'
      };
    }

    try {
      // Disable voice echoCancellation / noiseSuppression so pure tin whistle notes aren't filtered out!
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      const source = this.ctx.createMediaStreamSource(this.stream);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.1;
      source.connect(this.analyser);

      this.buffer = new Float32Array(this.analyser.fftSize);
      this.running = true;
      this.recentNotes = [];
      this._loop();
      return { ok: true };
    } catch (err) {
      const msg =
        err.name === 'NotAllowedError'
          ? 'Microphone permission was blocked. Click the lock/mic icon in the address bar to allow it!'
          : `Could not start microphone (${err.message || err.name}).`;
      return { ok: false, reason: msg };
    }
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.recentNotes = [];
    this.onReading({
      active: false,
      listening: false,
      frequency: 0,
      rms: 0,
      volumePct: 0,
      note: null,
      stableNote: null,
      cents: 0,
      rawName: '',
      maybeCWhistle: false,
      breathStatus: 'quiet'
    });
  }

  setSensitivity(rmsThreshold) {
    this.sensitivity = rmsThreshold;
  }

  _loop() {
    if (!this.running) return;
    this.analyser.getFloatTimeDomainData(this.buffer);

    let sumSq = 0;
    for (let i = 0; i < this.buffer.length; i++) {
      sumSq += this.buffer[i] * this.buffer[i];
    }
    const rms = Math.sqrt(sumSq / this.buffer.length);
    const volumePct = Math.min(100, Math.round((rms / 0.18) * 100));

    if (rms < this.sensitivity) {
      this.recentNotes = [];
      this.onReading({
        active: false,
        listening: true,
        frequency: 0,
        rms,
        volumePct,
        note: null,
        stableNote: null,
        cents: 0,
        rawName: '',
        maybeCWhistle: false,
        breathStatus: 'quiet'
      });
    } else {
      const freq = this._detectPitchYIN(this.buffer, this.ctx.sampleRate);
      const match = matchWhistlePitch(freq);

      // Gentle breath feedback for a 7-year-old (High G6 is ~1568 Hz, so allow up to 1780 Hz)
      let breathStatus = 'good';
      if (freq > 1780 || rms > 0.25) {
        breathStatus = 'too-hard'; // Squeak / overblowing
      } else if (rms < this.sensitivity * 1.45) {
        breathStatus = 'soft';
      }

      // Track last 5 frames for a stable note (avoids noisy flicker)
      this.recentNotes.push(match.note ? match.note.id : null);
      if (this.recentNotes.length > 5) this.recentNotes.shift();

      let stableNote = null;
      if (match.note) {
        const count = this.recentNotes.filter((id) => id === match.note.id).length;
        if (count >= 3) {
          stableNote = match.note;
        }
      }

      this.onReading({
        active: true,
        listening: true,
        frequency: freq ? Math.round(freq * 10) / 10 : 0,
        rms,
        volumePct,
        note: match.note,
        stableNote,
        cents: match.cents,
        rawName: match.rawName,
        maybeCWhistle: match.maybeCWhistle,
        breathStatus
      });
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  /**
   * YIN pitch detector tuned for 420 Hz – 2300 Hz (tin whistle range).
   */
  _detectPitchYIN(buf, sampleRate) {
    const halfSize = Math.floor(buf.length / 2);
    const minTau = Math.max(16, Math.floor(sampleRate / 2300));
    const maxTau = Math.min(halfSize - 1, Math.floor(sampleRate / 420));
    const threshold = 0.14;

    const yin = new Float32Array(maxTau + 1);
    yin[0] = 1;
    let runningSum = 0;

    // Cumulative mean normalized difference function
    for (let tau = 1; tau <= maxTau; tau++) {
      let diff = 0;
      for (let i = 0; i < halfSize; i++) {
        const d = buf[i] - buf[i + tau];
        diff += d * d;
      }
      runningSum += diff;
      yin[tau] = runningSum === 0 ? 1 : (diff * tau) / runningSum;
    }

    // Absolute threshold search starting from minTau
    let tauEstimate = -1;
    for (let tau = minTau; tau < maxTau; tau++) {
      if (yin[tau] < threshold) {
        while (tau + 1 < maxTau && yin[tau + 1] < yin[tau]) {
          tau++;
        }
        tauEstimate = tau;
        break;
      }
    }

    if (tauEstimate === -1) return 0;

    // Parabolic interpolation for smooth sub-sample accuracy
    let betterTau = tauEstimate;
    if (tauEstimate > 1 && tauEstimate < maxTau - 1) {
      const s0 = yin[tauEstimate - 1];
      const s1 = yin[tauEstimate];
      const s2 = yin[tauEstimate + 1];
      const denom = 2 * s1 - s2 - s0;
      if (Math.abs(denom) > 1e-6) {
        betterTau = tauEstimate + (s2 - s0) / (2 * denom);
      }
    }

    return sampleRate / betterTau;
  }
}
