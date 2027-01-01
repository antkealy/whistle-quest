// Phase 2 Woodland Arcade Mini-Games:
// 1. Firefly Note Catcher (Staff Reading + Whistle Pitch / Tap)
// 2. Animal Whistle Echo (Simon Says Ear-Training)
import { WHISTLE_NOTES, NOTES_BY_ID } from './notes.js';
import { renderWhistleSVG } from './whistle-svg.js';
import { stepToY } from './staff.js';

export const GAME_POOLS = {
  bag: {
    label: 'Left Hand (B, A, G)',
    noteIds: ['G4', 'A4', 'B4']
  },
  six: {
    label: 'First 6 Notes (D–B)',
    noteIds: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4']
  },
  full: {
    label: 'Full D Scale',
    noteIds: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5']
  }
};

const ECHO_HOSTS = [
  { icon: '🦊', name: 'Fiona the Fox', animalId: 'fox' },
  { icon: '🐰', name: 'Clover the Bunny', animalId: 'bunny' },
  { icon: '🍊', name: 'Barnaby the Capybara', animalId: 'capybara' },
  { icon: '🦔', name: 'Pip the Hedgehog', animalId: 'hedgehog' },
  { icon: '🐿️', name: 'Acorn the Squirrel', animalId: 'squirrel' }
];

function renderFireflyStaffSVG(noteMeta, showLetterHelper) {
  const staffLines = [0, 2, 4, 6, 8]
    .map((step) => {
      const y = stepToY(step) - 18;
      return `<line x1="20" y1="${y}" x2="320" y2="${y}" stroke="#6c7d72" stroke-width="1.8" />`;
    })
    .join('');

  const y = stepToY(noteMeta.staffStep) - 18;
  const x = 195;
  const color = showLetterHelper ? noteMeta.color : '#1f3629';
  const stemDown = noteMeta.staffStep >= 4;
  const stem = stemDown
    ? `<line x1="${x - 13}" y1="${y + 2}" x2="${x - 13}" y2="${y + 42}" stroke="${color}" stroke-width="3.2" stroke-linecap="round" />`
    : `<line x1="${x + 13}" y1="${y - 2}" x2="${x + 13}" y2="${y - 42}" stroke="${color}" stroke-width="3.2" stroke-linecap="round" />`;

  return `
    <svg viewBox="0 0 340 156" class="catcher-staff-svg" role="img" aria-label="Glowing firefly note on the musical staff">
      ${staffLines}
      <text x="26" y="${stepToY(1) - 5}" font-size="66" fill="#1e4d32" font-family="Georgia, serif">𝄞</text>
      <text x="72" y="${stepToY(8) - 12}" font-size="18" font-weight="800" fill="#2c5e3f">♯</text>
      <text x="85" y="${stepToY(5) - 12}" font-size="18" font-weight="800" fill="#2c5e3f">♯</text>

      <!-- Glowing Firefly Aura & Little Wings -->
      <g class="firefly-note-group">
        <circle cx="${x}" cy="${y}" r="28" fill="#ffe57f" opacity="0.34" class="active-note-pulse" />
        <ellipse cx="${x - 17}" cy="${y - 12}" rx="10" ry="5" transform="rotate(-24 ${x - 17} ${y - 12})" fill="#fff9db" stroke="#e2b842" stroke-width="1.4" opacity="0.9" />
        <ellipse cx="${x + 17}" cy="${y - 12}" rx="10" ry="5" transform="rotate(24 ${x + 17} ${y - 12})" fill="#fff9db" stroke="#e2b842" stroke-width="1.4" opacity="0.9" />
        ${stem}
        <ellipse cx="${x}" cy="${y}" rx="15" ry="11.5" fill="${color}" stroke="#1c3024" stroke-width="2.2" />
        ${
          showLetterHelper
            ? `<text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">${noteMeta.label}</text>`
            : `<text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#ffe57f">✨</text>`
        }
      </g>
    </svg>
  `;
}

export class ForestGamesController {
  constructor({ rootEl, audio, onStatsUpdate, onCheerAnimals }) {
    this.rootEl = rootEl;
    this.audio = audio;
    this.onStatsUpdate = onStatsUpdate;
    this.onCheerAnimals = onCheerAnimals;

    this.activeGame = 'catcher'; // 'catcher' | 'echo'
    this.poolKey = 'bag'; // 'bag' | 'six' | 'full'

    // Catcher state
    this.catcherHelperOn = true;
    this.catcherShowFingers = false;
    this.catcherTargetId = 'B4';
    this.catcherStreak = 0;
    this.catcherScore = 0;
    this.catcherFeedback = 'Play the glowing firefly note on your whistle, or tap the matching button below!';
    this.lastMicAcceptTime = 0;

    // Echo (Simon Says) state
    this.echoLevel = 1; // Level 1 = 2 notes, Level 2 = 3 notes, Level 3 = 4 notes, etc.
    this.echoHostIdx = 2; // Start with Barnaby the Capybara!
    this.echoSequence = [];
    this.echoPhase = 'idle'; // 'idle' | 'playing' | 'listening' | 'won'
    this.echoPlayIdx = -1;
    this.echoUserIdx = 0;
    this.echoFeedback = 'Press "Start Echo Round" and listen to your forest friend play!';
    this.echoTimers = [];
    this.echoNeedBreak = false;
    this.echoLastNoteId = null;
    this.echoSilenceFrames = 0;
  }

  init() {
    this._pickNextCatcherNote(false);
    this.render();
  }

  stopTimers() {
    this.echoTimers.forEach(clearTimeout);
    this.echoTimers = [];
    if (this.echoPhase === 'playing') {
      this.echoPhase = 'idle';
      this.echoPlayIdx = -1;
    }
  }

  getPoolNoteIds() {
    return GAME_POOLS[this.poolKey].noteIds;
  }

  _pickNextCatcherNote(avoidSame = true) {
    const pool = this.getPoolNoteIds();
    const candidates = avoidSame && pool.length > 1 ? pool.filter((id) => id !== this.catcherTargetId) : pool;
    this.catcherTargetId = candidates[Math.floor(Math.random() * candidates.length)];
    this.catcherShowFingers = false;
  }

  handleMicReading(reading) {
    if (!reading.listening) return;

    if (!reading.active) {
      this.echoSilenceFrames += 1;
      if (this.echoNeedBreak && this.echoSilenceFrames >= 4) {
        this.echoNeedBreak = false;
      }
      return;
    }

    this.echoSilenceFrames = 0;
    if (!reading.stableNote) return;

    const now = performance.now();
    const heardId = reading.stableNote.id;

    if (this.activeGame === 'catcher') {
      if (heardId === this.catcherTargetId && now - this.lastMicAcceptTime > 520) {
        this.lastMicAcceptTime = now;
        this._submitCatcherAnswer(heardId, true);
      }
    } else if (this.activeGame === 'echo' && this.echoPhase === 'listening') {
      const targetId = this.echoSequence[this.echoUserIdx];
      const cooldownOk = now - this.lastMicAcceptTime > 420;
      const breakOk = !this.echoNeedBreak || now - this.lastMicAcceptTime > 950;
      if (heardId === targetId && cooldownOk && breakOk) {
        this.lastMicAcceptTime = now;
        this._submitEchoNote(heardId, true);
      }
    }
  }

  handleKeyboardNote(noteId) {
    if (!this.getPoolNoteIds().includes(noteId)) return;
    if (this.activeGame === 'catcher') {
      this._submitCatcherAnswer(noteId, false);
    } else if (this.activeGame === 'echo' && this.echoPhase === 'listening') {
      this._submitEchoNote(noteId, false);
    }
  }

  _submitCatcherAnswer(noteId, fromMic) {
    if (!fromMic) {
      this.audio.playNote(noteId, 0.4);
    }

    if (noteId === this.catcherTargetId) {
      this.catcherScore += 1;
      this.catcherStreak += 1;
      this.audio.playSparkle();

      const caughtMeta = NOTES_BY_ID[noteId];
      this.catcherFeedback = `✨ Caught ${caughtMeta.fullName}! Streak: ${this.catcherStreak} in a row!`;

      if (this.catcherStreak > 0 && this.catcherStreak % 3 === 0) {
        this.onCheerAnimals();
        this.catcherFeedback = `🎉 ${this.catcherStreak} in a row! All 5 forest friends are cheering for you!`;
      }

      this.onStatsUpdate({
        type: 'catcher_hit',
        streak: this.catcherStreak
      });

      this._pickNextCatcherNote(true);
      this.render();
    } else {
      const chosen = NOTES_BY_ID[noteId];
      const target = NOTES_BY_ID[this.catcherTargetId];
      this.catcherStreak = 0;
      const direction = chosen.staffStep < target.staffStep ? 'higher' : 'lower';
      this.catcherFeedback = `That was ${chosen.fullName} — look a little ${direction} on the staff! (Tap "Peek Fingers" if you want a clue.)`;
      this.render();
    }
  }

  // ==================== ECHO GAME LOGIC ====================
  startEchoRound() {
    this.stopTimers();
    const pool = this.getPoolNoteIds();
    const length = Math.min(5, this.echoLevel + 1); // L1=2, L2=3, L3=4, L4=5
    this.echoSequence = Array.from({ length }, () => pool[Math.floor(Math.random() * pool.length)]);
    this.echoUserIdx = 0;
    this.echoNeedBreak = false;
    this.echoLastNoteId = null;
    this._playEchoSequence();
  }

  _playEchoSequence() {
    this.stopTimers();
    if (!this.echoSequence.length) {
      this.startEchoRound();
      return;
    }

    const host = ECHO_HOSTS[this.echoHostIdx];
    this.echoPhase = 'playing';
    this.echoPlayIdx = -1;
    this.echoUserIdx = 0;
    this.echoFeedback = `👂 Listen closely! ${host.name} is playing ${this.echoSequence.length} notes...`;
    this.render();

    this.echoSequence.forEach((noteId, idx) => {
      const t = setTimeout(() => {
        this.echoPlayIdx = idx;
        this.audio.playNote(noteId, 0.56);
        this.render();
      }, 450 + idx * 720);
      this.echoTimers.push(t);
    });

    const endT = setTimeout(() => {
      this.echoPhase = 'listening';
      this.echoPlayIdx = -1;
      this.echoFeedback = `🎶 Your turn! Echo back all ${this.echoSequence.length} notes on your whistle or the pads below!`;
      this.render();
    }, 450 + this.echoSequence.length * 720 + 180);
    this.echoTimers.push(endT);
  }

  _submitEchoNote(noteId, fromMic) {
    if (this.echoPhase !== 'listening') return;
    if (!fromMic) {
      this.audio.playNote(noteId, 0.42);
    }

    const expectedId = this.echoSequence[this.echoUserIdx];
    if (noteId === expectedId) {
      this.echoUserIdx += 1;
      this.audio.playSparkle();

      if (this.echoUserIdx >= this.echoSequence.length) {
        this.echoPhase = 'won';
        const completedLevel = this.echoLevel;
        this.audio.playCelebration();
        this.onCheerAnimals();
        this.onStatsUpdate({
          type: 'echo_win',
          level: completedLevel
        });
        this.echoFeedback = `🌟 Amazing ears! You echoed Level ${completedLevel} (${this.echoSequence.length} notes)! Ready for the next friend?`;
        this.echoLevel = Math.min(4, this.echoLevel + 1);
        this.echoHostIdx = (this.echoHostIdx + 1) % ECHO_HOSTS.length;
        this.render();
        return;
      }

      const nextExpected = this.echoSequence[this.echoUserIdx];
      this.echoNeedBreak = nextExpected === noteId;
      this.echoLastNoteId = noteId;
      this.echoSilenceFrames = 0;
      this.echoFeedback = `✨ Great! ${this.echoUserIdx} / ${this.echoSequence.length} matched—keep going!`;
      this.render();
    } else {
      const expected = NOTES_BY_ID[expectedId];
      this.echoFeedback = `Almost! That note was ${NOTES_BY_ID[noteId].fullName}. Tap "Replay Tune" to hear ${
        ECHO_HOSTS[this.echoHostIdx].name
      } again! (Clue: try ${expected.fullName})`;
      this.render();
    }
  }

  // ==================== RENDER ====================
  render() {
    const poolIds = this.getPoolNoteIds();
    const poolButtons = poolIds
      .map((id) => {
        const n = NOTES_BY_ID[id];
        return `
          <button class="note-pad-btn game-note-btn" data-game-note="${id}" style="background:${n.color}" type="button">
            <span>${n.label}</span>
            <span class="pad-sub">${n.fullName}</span>
          </button>
        `;
      })
      .join('');

    const headerControls = `
      <div class="games-topbar card">
        <div class="control-group">
          <span class="control-label">Choose Game:</span>
          <div class="segmented">
            <button class="seg-btn ${this.activeGame === 'catcher' ? 'is-active' : ''}" data-select-game="catcher" type="button">
              ✨ Firefly Note Catcher
            </button>
            <button class="seg-btn ${this.activeGame === 'echo' ? 'is-active' : ''}" data-select-game="echo" type="button">
              🐾 Animal Whistle Echo
            </button>
          </div>
        </div>

        <div class="control-group">
          <span class="control-label">Notes Pool:</span>
          <div class="segmented">
            <button class="seg-btn ${this.poolKey === 'bag' ? 'is-active' : ''}" data-select-pool="bag" type="button">
              🌿 B-A-G
            </button>
            <button class="seg-btn ${this.poolKey === 'six' ? 'is-active' : ''}" data-select-pool="six" type="button">
              🍀 First 6 (D–B)
            </button>
            <button class="seg-btn ${this.poolKey === 'full' ? 'is-active' : ''}" data-select-pool="full" type="button">
              🌈 Full D Scale
            </button>
          </div>
        </div>
      </div>
    `;

    let gameBody = '';

    if (this.activeGame === 'catcher') {
      const targetMeta = NOTES_BY_ID[this.catcherTargetId];
      gameBody = `
        <div class="game-arena card">
          <div class="game-arena-header">
            <div>
              <h2>✨ Firefly Note Catcher</h2>
              <p class="muted">Spot the glowing firefly on the musical staff—play it on your whistle or tap its note!</p>
            </div>
            <div class="game-score-pills">
              <span class="score-pill">✨ Caught: <strong>${this.catcherScore}</strong></span>
              <span class="score-pill is-gold">🔥 Streak: <strong>${this.catcherStreak}</strong></span>
            </div>
          </div>

          <div class="catcher-stage">
            <div class="catcher-staff-box">
              ${renderFireflyStaffSVG(targetMeta, this.catcherHelperOn)}
              <div class="catcher-mini-controls">
                <button id="btn-catcher-helper" class="btn btn-soft" type="button">
                  ${this.catcherHelperOn ? '🎼 Hide Letters (Challenge!)' : '🌈 Show Letters Helper'}
                </button>
                <button id="btn-catcher-hear" class="btn btn-gold" type="button">🔊 Hear Firefly</button>
                <button id="btn-catcher-clue" class="btn btn-soft" type="button">
                  ${this.catcherShowFingers ? '🙈 Hide Fingers' : '💡 Peek Fingers'}
                </button>
              </div>
            </div>

            ${
              this.catcherShowFingers
                ? `
              <div class="catcher-clue-whistle">
                <div class="clue-label">${targetMeta.fullName} — ${targetMeta.buddy}</div>
                <div class="whistle-svg-wrap" style="width:128px;">
                  ${renderWhistleSVG({ holes: targetMeta.holes, accentColor: targetMeta.color, octave: targetMeta.octave })}
                </div>
              </div>
            `
                : ''
            }
          </div>

          <div class="guide-tip-bar" style="margin-top:14px;">
            <span class="guide-avatar">🐰</span>
            <p>${this.catcherFeedback}</p>
          </div>

          <div class="virtual-pad-wrap">
            <div class="virtual-pad-label">Catch the firefly with your real whistle (Mic) or tap a note button:</div>
            <div class="note-btn-row">${poolButtons}</div>
          </div>
        </div>
      `;
    } else {
      const host = ECHO_HOSTS[this.echoHostIdx];
      const activePreviewId =
        this.echoPhase === 'playing' && this.echoPlayIdx >= 0
          ? this.echoSequence[this.echoPlayIdx]
          : this.echoPhase === 'listening' && this.echoUserIdx > 0
          ? this.echoSequence[this.echoUserIdx - 1]
          : null;

      const slotsMarkup =
        this.echoSequence.length > 0
          ? this.echoSequence
              .map((nid, idx) => {
                const n = NOTES_BY_ID[nid];
                const isShowing = this.echoPhase === 'playing' && idx === this.echoPlayIdx;
                const isMatched = this.echoPhase === 'won' || (this.echoPhase === 'listening' && idx < this.echoUserIdx);
                const isCurrent = this.echoPhase === 'listening' && idx === this.echoUserIdx;
                return `
                  <div class="echo-slot ${isShowing ? 'is-glowing' : ''} ${isMatched ? 'is-matched' : ''} ${
                  isCurrent ? 'is-current' : ''
                }" style="${isShowing || isMatched ? `background:${n.color}; color:#fff; border-color:${n.color};` : ''}">
                    ${isShowing || isMatched ? n.label : isCurrent ? '?' : '🎵'}
                  </div>
                `;
              })
              .join('')
          : `<div class="muted">Press <strong>Start Echo Round</strong> to hear ${host.name}’s secret melody!</div>`;

      gameBody = `
        <div class="game-arena card">
          <div class="game-arena-header">
            <div>
              <h2>${host.icon} Animal Whistle Echo</h2>
              <p class="muted">${host.name} plays a short melody—can you echo it back on your whistle?</p>
            </div>
            <div class="game-score-pills">
              <span class="score-pill is-gold">🌰 Level: <strong>${this.echoLevel}</strong> (${Math.min(
        5,
        this.echoLevel + 1
      )} notes)</span>
            </div>
          </div>

          <div class="echo-stage">
            <div class="echo-left">
              <div class="echo-slots-row">${slotsMarkup}</div>
              <div class="echo-actions">
                <button id="btn-echo-start" class="btn btn-primary btn-lg" type="button">
                  ${this.echoPhase === 'won' ? '✨ Next Animal Round!' : '▶️ Start Echo Round'}
                </button>
                <button id="btn-echo-replay" class="btn btn-gold" type="button" ${
                  this.echoSequence.length === 0 ? 'disabled' : ''
                }>
                  🔊 Replay Tune
                </button>
                <button id="btn-echo-reset-lvl" class="btn btn-soft" type="button">🔄 Reset to 2 Notes</button>
              </div>
            </div>

            <div class="echo-whistle-peek">
              <div class="whistle-svg-wrap" style="width:128px;">
                ${renderWhistleSVG({
                  holes: activePreviewId ? NOTES_BY_ID[activePreviewId].holes : [0, 0, 0, 0, 0, 0],
                  accentColor: activePreviewId ? NOTES_BY_ID[activePreviewId].color : '#2a9d5c',
                  blowing: this.echoPhase === 'playing'
                })}
              </div>
            </div>
          </div>

          <div class="guide-tip-bar" style="margin-top:14px;">
            <span class="guide-avatar">${host.icon}</span>
            <p>${this.echoFeedback}</p>
          </div>

          <div class="virtual-pad-wrap">
            <div class="virtual-pad-label">Echo back using your real whistle (Mic) or tap the notes below:</div>
            <div class="note-btn-row">${poolButtons}</div>
          </div>
        </div>
      `;
    }

    this.rootEl.innerHTML = `${headerControls}${gameBody}`;
    this._bindEvents();
  }

  _bindEvents() {
    this.rootEl.querySelectorAll('[data-select-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.stopTimers();
        this.activeGame = btn.dataset.selectGame;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-select-pool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.stopTimers();
        this.poolKey = btn.dataset.selectPool;
        this.catcherStreak = 0;
        this._pickNextCatcherNote(false);
        this.echoSequence = [];
        this.echoPhase = 'idle';
        this.render();
      });
    });

    this.rootEl.querySelectorAll('.game-note-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nid = btn.dataset.gameNote;
        if (this.activeGame === 'catcher') {
          this._submitCatcherAnswer(nid, false);
        } else {
          this._submitEchoNote(nid, false);
        }
      });
    });

    const helperBtn = this.rootEl.querySelector('#btn-catcher-helper');
    if (helperBtn) {
      helperBtn.addEventListener('click', () => {
        this.catcherHelperOn = !this.catcherHelperOn;
        this.render();
      });
    }

    const hearBtn = this.rootEl.querySelector('#btn-catcher-hear');
    if (hearBtn) {
      hearBtn.addEventListener('click', () => {
        this.audio.playNote(this.catcherTargetId, 0.65);
      });
    }

    const clueBtn = this.rootEl.querySelector('#btn-catcher-clue');
    if (clueBtn) {
      clueBtn.addEventListener('click', () => {
        this.catcherShowFingers = !this.catcherShowFingers;
        this.render();
      });
    }

    const startEchoBtn = this.rootEl.querySelector('#btn-echo-start');
    if (startEchoBtn) {
      startEchoBtn.addEventListener('click', () => this.startEchoRound());
    }

    const replayEchoBtn = this.rootEl.querySelector('#btn-echo-replay');
    if (replayEchoBtn) {
      replayEchoBtn.addEventListener('click', () => this._playEchoSequence());
    }

    const resetEchoBtn = this.rootEl.querySelector('#btn-echo-reset-lvl');
    if (resetEchoBtn) {
      resetEchoBtn.addEventListener('click', () => {
        this.echoLevel = 1;
        this.startEchoRound();
      });
    }
  }
}
