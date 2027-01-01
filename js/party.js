// Cousin Party Mode — Turn-based Google Meet / Video Call Games for 2–3 Kids!
import { NOTES_BY_ID } from './notes.js';
import { renderSongStaffSVG } from './staff.js';
import { renderWhistleSVG } from './whistle-svg.js';
import { GAME_POOLS } from './games.js';

const PARTY_STORAGE_KEY = 'whistle_quest_party_v1';

const ANIMAL_AVATARS = [
  { icon: '🦊', label: 'Fox' },
  { icon: '🐰', label: 'Bunny' },
  { icon: '🍊', label: 'Capybara' },
  { icon: '🦔', label: 'Hedgehog' },
  { icon: '🐿️', label: 'Squirrel' }
];

const SPINNER_CHALLENGES = [
  // B-A-G Beginner friendly
  {
    pool: 'bag',
    icon: '🦊',
    title: 'Tiptoeing Fox',
    prompt: 'Play B → A → G as softly as a tiptoeing woodland fox!',
    notes: ['B4', 'A4', 'G4']
  },
  {
    pool: 'bag',
    icon: '🐰',
    title: 'Hopping Bunny',
    prompt: 'Play G – G – G – G like a hopping bunny! Whisper "tu-tu-tu-tu"!',
    notes: ['G4', 'G4', 'G4', 'G4']
  },
  {
    pool: 'bag',
    icon: '🍊',
    title: 'Chill Capybara',
    prompt: 'Hold a super smooth, calm Note A while balancing an imaginary orange on your head!',
    notes: ['A4']
  },
  {
    pool: 'bag',
    icon: '🦔',
    title: 'Sleepy Hedgehog',
    prompt: 'Play B → A → G very slowly and smoothly like a cozy hedgehog!',
    notes: ['B4', 'A4', 'G4']
  },
  {
    pool: 'bag',
    icon: '🐿️',
    title: 'Tree Climber',
    prompt: 'Climb up the mystical oak tree: play G → A → B!',
    notes: ['G4', 'A4', 'B4']
  },
  {
    pool: 'bag',
    icon: '✨',
    title: 'Fairy Composer',
    prompt: 'Make up your own 3-note woodland fairy song using B, A, and G!',
    notes: []
  },
  {
    pool: 'bag',
    icon: '🎵',
    title: 'Echo Bounce',
    prompt: 'Play B → G → B → G like a bouncing magic ball!',
    notes: ['B4', 'G4', 'B4', 'G4']
  },
  {
    pool: 'bag',
    icon: '☘️',
    title: 'Lucky Clover',
    prompt: 'Play A → B → A → G and finish with a big woodland smile!',
    notes: ['A4', 'B4', 'A4', 'G4']
  },
  // Full First Octave Challenges
  {
    pool: 'six',
    icon: '🦉',
    title: 'Whispering Owl',
    prompt: 'Cover all 6 holes gently and hold a warm, whisper-soft Low D!',
    notes: ['D4']
  },
  {
    pool: 'six',
    icon: '🐝',
    title: 'Buzzing Bee Steps',
    prompt: 'Step smoothly down the flowers: G → F♯ → E → D!',
    notes: ['G4', 'F#4', 'E4', 'D4']
  },
  {
    pool: 'six',
    icon: '⭐',
    title: 'Twinkle Leap',
    prompt: 'Make the magic Twinkle jump: Low D → Low D → A → A!',
    notes: ['D4', 'D4', 'A4', 'A4']
  },
  {
    pool: 'six',
    icon: '🌈',
    title: 'Rainbow Stairs',
    prompt: 'Walk up the 5 rainbow stairs: D → E → F♯ → G → A!',
    notes: ['D4', 'E4', 'F#4', 'G4', 'A4']
  }
];

function loadPartyPlayers() {
  const defaults = [
    { name: 'Cousin 1', avatarIdx: 0, stars: 0 },
    { name: 'Cousin 2', avatarIdx: 1, stars: 0 },
    { name: 'Cousin 3', avatarIdx: 2, stars: 0 }
  ];
  try {
    const raw = localStorage.getItem(PARTY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 2) return defaults;
    return parsed.map((p, i) => ({
      name: String(p.name || `Cousin ${i + 1}`).slice(0, 18),
      avatarIdx: Number.isInteger(p.avatarIdx) ? p.avatarIdx % ANIMAL_AVATARS.length : i % ANIMAL_AVATARS.length,
      stars: Number(p.stars) || 0
    }));
  } catch {
    return defaults;
  }
}

function savePartyPlayers(players) {
  try {
    localStorage.setItem(PARTY_STORAGE_KEY, JSON.stringify(players));
  } catch {
    // Ignore storage issues
  }
}

/**
 * Splits a song's notes into bite-sized 4-to-6 note relay phrases for turn-taking!
 */
function splitSongIntoPhrases(notes) {
  const phrases = [];
  let current = [];
  let beatAcc = 0;

  for (const item of notes) {
    current.push(item);
    beatAcc += item.beats || 1;
    // Break cleanly around every 4–8 beats (or max 5 notes) so each turn feels snappy!
    if ((beatAcc >= 6 && current.length >= 3) || current.length >= 5) {
      phrases.push(current);
      current = [];
      beatAcc = 0;
    }
  }
  if (current.length > 0) {
    if (current.length <= 2 && phrases.length > 0) {
      phrases[phrases.length - 1] = [...phrases[phrases.length - 1], ...current];
    } else {
      phrases.push(current);
    }
  }
  return phrases;
}

export class CousinPartyController {
  constructor({ rootEl, audio, getAllSongs, onCheerAnimals, onConfetti }) {
    this.rootEl = rootEl;
    this.audio = audio;
    this.getAllSongs = getAllSongs;
    this.onCheerAnimals = onCheerAnimals;
    this.onConfetti = onConfetti;

    this.players = loadPartyPlayers();
    this.playerCount = this.players.length >= 3 ? 3 : 2;
    this.turnIdx = 0;
    this.activeTab = 'relay'; // 'relay' | 'echo' | 'spinner'
    this.trainingLevel = 1;

    // Relay state
    this.relaySongId = 'song-hot-cross-buns';
    this.relayPhraseIdx = 0;

    // Cousin Echo state
    this.echoPool = 'bag';
    this.echoLength = 3;
    this.echoNotes = ['B4', 'A4', 'G4'];
    this.echoHidden = false;

    // Spinner state
    this.spinnerPool = 'bag';
    this.isSpinning = false;
    this.currentChallenge = SPINNER_CHALLENGES[0];

    this.timers = [];
  }

  stopTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.isSpinning = false;
  }

  getActivePlayers() {
    return this.players.slice(0, this.playerCount);
  }

  getCurrentPlayer() {
    const active = this.getActivePlayers();
    return active[this.turnIdx % active.length];
  }

  _playNotesSequence(noteIds, bpm = 86) {
    this.stopTimers();
    const secPerBeat = 60 / bpm;
    noteIds.forEach((item, idx) => {
      const noteId = typeof item === 'string' ? item : item.note;
      const beats = typeof item === 'string' ? 1 : item.beats || 1;
      const startMs =
        idx === 0
          ? 40
          : noteIds
              .slice(0, idx)
              .reduce((acc, it) => acc + ((typeof it === 'string' ? 1 : it.beats || 1) * secPerBeat * 1000), 40);
      const t = setTimeout(() => {
        this.audio.playNote(noteId, Math.max(0.24, beats * secPerBeat * 0.88));
      }, startMs);
      this.timers.push(t);
    });
  }

  _awardTurnAndAdvance(awardAll = false) {
    const active = this.getActivePlayers();
    if (awardAll) {
      active.forEach((p) => {
        p.stars += 1;
      });
    } else {
      active[this.turnIdx % active.length].stars += 1;
    }
    savePartyPlayers(this.players);
    this.turnIdx = (this.turnIdx + 1) % active.length;
    this.audio.playSparkle();
    this.onCheerAnimals();
  }

  _rollEchoNotes() {
    const pool = GAME_POOLS[this.echoPool].noteIds;
    this.echoNotes = Array.from(
      { length: this.echoLength },
      () => pool[Math.floor(Math.random() * pool.length)]
    );
    this.echoHidden = false;
    this.render();
  }

  _spinChallenge() {
    if (this.isSpinning) return;
    this.stopTimers();
    const list =
      this.spinnerPool === 'bag'
        ? SPINNER_CHALLENGES.filter((c) => c.pool === 'bag')
        : SPINNER_CHALLENGES;

    this.isSpinning = true;
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const t = setTimeout(() => {
        this.currentChallenge = list[Math.floor(Math.random() * list.length)];
        this.audio.playTick(i === steps - 1);
        if (i === steps - 1) {
          this.isSpinning = false;
          this.audio.playSparkle();
        }
        this.render();
      }, i * 105);
      this.timers.push(t);
    }
  }

  render() {
    const activePlayers = this.getActivePlayers();
    const currentPlayer = this.getCurrentPlayer();
    const currentAvatar = ANIMAL_AVATARS[currentPlayer.avatarIdx];

    const playerCardsHTML = activePlayers
      .map((p, idx) => {
        const av = ANIMAL_AVATARS[p.avatarIdx];
        const isTurn = idx === this.turnIdx % activePlayers.length;
        return `
          <div class="party-player-card ${isTurn ? 'is-turn' : ''}">
            <button type="button" class="party-avatar-btn" data-cycle-avatar="${idx}" title="Tap to switch woodland buddy!">
              ${av.icon}
            </button>
            <div class="party-player-meta">
              <input type="text" class="party-name-input" data-player-name="${idx}" value="${p.name.replace(
          /"/g,
          '&quot;'
        )}" maxlength="18" aria-label="Player ${idx + 1} name" />
              <div class="party-player-stars">⭐ <strong>${p.stars}</strong> ${isTurn ? '• ☘️ Your Turn!' : ''}</div>
            </div>
          </div>
        `;
      })
      .join('');

    let gamePanelHTML = '';

    if (this.activeTab === 'relay') {
      const allSongs = this.getAllSongs().filter((q) => q.type === 'song' || q.id === 'lesson-d-scale');
      const song = allSongs.find((s) => s.id === this.relaySongId) || allSongs[0];
      const phrases = splitSongIntoPhrases(song.notes);
      const safeIdx = this.relayPhraseIdx % phrases.length;
      const phraseNotes = phrases[safeIdx];
      const firstMeta = NOTES_BY_ID[phraseNotes[0].note];

      const songOptions = allSongs
        .map(
          (s) =>
            `<option value="${s.id}" ${s.id === song.id ? 'selected' : ''}>${s.badge} ${s.title}</option>`
        )
        .join('');

      gamePanelHTML = `
        <div class="card party-arena">
          <div class="party-turn-banner">
            <span class="party-turn-avatar">${currentAvatar.icon}</span>
            <div>
              <h2>${currentPlayer.name}’s Turn!</h2>
              <p>Part ${safeIdx + 1} of ${phrases.length} of <strong>${song.title}</strong> — play this piece into the call, then pass the whistle!</p>
            </div>
            <div class="party-turn-actions">
              <button type="button" id="btn-relay-hear" class="btn btn-gold">🔊 Hear Part</button>
              <button type="button" id="btn-relay-next" class="btn btn-primary btn-lg">⭐ Next Cousin →</button>
            </div>
          </div>

          <div class="party-subcontrols">
            <label class="control-group">
              <span class="control-label">Pick Song:</span>
              <select id="party-song-select" class="party-select">${songOptions}</select>
            </label>
            <div class="control-group">
              <span class="control-label">Helper:</span>
              <div class="segmented">
                <button type="button" class="seg-btn ${this.trainingLevel === 1 ? 'is-active' : ''}" data-party-train="1">🌈 Full Helper</button>
                <button type="button" class="seg-btn ${this.trainingLevel === 2 ? 'is-active' : ''}" data-party-train="2">🎨 Colors</button>
                <button type="button" class="seg-btn ${this.trainingLevel === 3 ? 'is-active' : ''}" data-party-train="3">🎼 Real Music</button>
              </div>
            </div>
          </div>

          <div class="party-relay-stage">
            <div class="party-whistle-mini">
              <div class="clue-label">Starts on ${firstMeta.fullName}</div>
              <div class="whistle-svg-wrap" style="width:128px;">
                ${renderWhistleSVG({
                  holes: firstMeta.holes,
                  accentColor: firstMeta.color,
                  octave: firstMeta.octave
                })}
              </div>
            </div>
            <div class="staff-scroll-container" style="flex:1; min-width:260px;">
              ${renderSongStaffSVG({
                notes: phraseNotes,
                activeIndex: 0,
                completedCount: 0,
                trainingLevel: this.trainingLevel
              })}
            </div>
          </div>
        </div>
      `;
    } else if (this.activeTab === 'echo') {
      const poolIds = GAME_POOLS[this.echoPool].noteIds;
      const cardsHTML = this.echoNotes
        .map((nid, i) => {
          const n = NOTES_BY_ID[nid];
          if (this.echoHidden) {
            return `<div class="party-echo-card is-hidden-card"><span>?</span><small>Note ${i + 1}</small></div>`;
          }
          return `
            <button type="button" class="party-echo-card" data-play-single="${nid}" style="background:${n.color}">
              <span>${n.label}</span>
              <small>${n.fullName}</small>
            </button>
          `;
        })
        .join('');

      const addButtons = poolIds
        .map((nid) => {
          const n = NOTES_BY_ID[nid];
          return `<button type="button" class="note-pad-btn book-palette-btn" data-echo-pick="${nid}" style="background:${n.color}"><span>${n.label}</span></button>`;
        })
        .join('');

      gamePanelHTML = `
        <div class="card party-arena">
          <div class="party-turn-banner">
            <span class="party-turn-avatar">${currentAvatar.icon}</span>
            <div>
              <h2>${currentPlayer.name} is the Echo Leader!</h2>
              <p>Play these ${this.echoNotes.length} notes on your whistle into the call—can the other cousins echo them back?</p>
            </div>
            <div class="party-turn-actions">
              <button type="button" id="btn-party-echo-hear" class="btn btn-gold">🔊 Hear Pattern</button>
              <button type="button" id="btn-party-echo-next" class="btn btn-primary btn-lg">⭐ Everyone Echoed! →</button>
            </div>
          </div>

          <div class="party-subcontrols">
            <div class="control-group">
              <span class="control-label">Notes:</span>
              <div class="segmented">
                <button type="button" class="seg-btn ${this.echoPool === 'bag' ? 'is-active' : ''}" data-pecho-pool="bag">🌿 B-A-G</button>
                <button type="button" class="seg-btn ${this.echoPool === 'six' ? 'is-active' : ''}" data-pecho-pool="six">🍀 First 6</button>
                <button type="button" class="seg-btn ${this.echoPool === 'full' ? 'is-active' : ''}" data-pecho-pool="full">🌈 Full D</button>
              </div>
            </div>
            <div class="control-group">
              <span class="control-label">Length:</span>
              <div class="segmented">
                <button type="button" class="seg-btn ${this.echoLength === 2 ? 'is-active' : ''}" data-pecho-len="2">2</button>
                <button type="button" class="seg-btn ${this.echoLength === 3 ? 'is-active' : ''}" data-pecho-len="3">3</button>
                <button type="button" class="seg-btn ${this.echoLength === 4 ? 'is-active' : ''}" data-pecho-len="4">4</button>
              </div>
            </div>
            <div class="control-actions">
              <button type="button" id="btn-pecho-roll" class="btn btn-soft">🎲 New Secret Tune</button>
              <button type="button" id="btn-pecho-hide" class="btn btn-soft">${
                this.echoHidden ? '👀 Reveal Notes' : '🙈 Hide Notes'
              }</button>
            </div>
          </div>

          <div class="party-echo-cards-row">${cardsHTML}</div>

          <div class="virtual-pad-wrap" style="margin-top:12px;">
            <div class="virtual-pad-label">Or let ${currentPlayer.name} build their own pattern (tap notes to replace):</div>
            <div class="note-btn-row">${addButtons}</div>
          </div>
        </div>
      `;
    } else {
      // Woodland Challenge Spinner!
      const ch = this.currentChallenge;
      const noteBadges = ch.notes.length
        ? `<div class="spinner-notes-row">${ch.notes
            .map((nid) => {
              const n = NOTES_BY_ID[nid];
              return `<span class="mini-note-chip" style="background:${n.color}; font-size:0.95rem; padding:4px 12px;">${n.fullName}</span>`;
            })
            .join('')}</div>`
        : '';

      gamePanelHTML = `
        <div class="card party-arena">
          <div class="party-turn-banner">
            <span class="party-turn-avatar">${currentAvatar.icon}</span>
            <div>
              <h2>🎡 ${currentPlayer.name}’s Woodland Challenge!</h2>
              <p>Spin the mystical wheel for a fun musical challenge to play for your cousins!</p>
            </div>
            <div class="party-turn-actions">
              <button type="button" id="btn-spin-wheel" class="btn btn-gold btn-lg" ${
                this.isSpinning ? 'disabled' : ''
              }>🎡 Spin Wheel!</button>
              <button type="button" id="btn-spin-done" class="btn btn-primary btn-lg">⭐ Did It! Next →</button>
            </div>
          </div>

          <div class="party-subcontrols">
            <div class="control-group">
              <span class="control-label">Challenge Level:</span>
              <div class="segmented">
                <button type="button" class="seg-btn ${this.spinnerPool === 'bag' ? 'is-active' : ''}" data-spin-pool="bag">🌿 Left Hand (B-A-G)</button>
                <button type="button" class="seg-btn ${this.spinnerPool === 'six' ? 'is-active' : ''}" data-spin-pool="six">🍀 All Beginner Notes</button>
              </div>
            </div>
          </div>

          <div class="spinner-card ${this.isSpinning ? 'is-spinning' : ''}">
            <div class="spinner-big-icon">${ch.icon}</div>
            <h3>${ch.title}</h3>
            <p>${ch.prompt}</p>
            ${noteBadges}
            ${
              ch.notes.length
                ? `<button type="button" id="btn-spin-hear" class="btn btn-soft" style="margin-top:8px;">🔊 Hear Example</button>`
                : ''
            }
          </div>
        </div>
      `;
    }

    this.rootEl.innerHTML = `
      <div class="card party-setup-card">
        <div class="party-setup-head">
          <div>
            <h2>🎉 Cousin Party Mode — Video Call Band!</h2>
            <p class="muted small">
              Share this tab on Google Meet, Zoom, or FaceTime so all cousins play together!
              <strong>Meet Tip:</strong> Turn <em>Noise Cancellation OFF</em> in Meet Audio Settings so whistles sound crystal-clear.
            </p>
          </div>
          <div class="control-actions">
            <div class="segmented">
              <button type="button" class="seg-btn ${this.playerCount === 2 ? 'is-active' : ''}" data-pcount="2">2 Kids</button>
              <button type="button" class="seg-btn ${this.playerCount === 3 ? 'is-active' : ''}" data-pcount="3">3 Kids</button>
            </div>
            <button type="button" id="btn-party-reset-stars" class="btn btn-soft">🔄 Reset Stars</button>
          </div>
        </div>
        <div class="party-players-grid">${playerCardsHTML}</div>
      </div>

      <div class="party-game-nav card">
        <div class="segmented">
          <button type="button" class="seg-btn ${this.activeTab === 'relay' ? 'is-active' : ''}" data-ptab="relay">🎵 Pass the Tune (Relay)</button>
          <button type="button" class="seg-btn ${this.activeTab === 'echo' ? 'is-active' : ''}" data-ptab="echo">🐾 Cousin Echo</button>
          <button type="button" class="seg-btn ${this.activeTab === 'spinner' ? 'is-active' : ''}" data-ptab="spinner">🎡 Woodland Spinner</button>
        </div>
        <div class="cheer-bar">
          <button type="button" id="btn-cheer-applause" class="btn btn-gold">👏 Applause!</button>
          <button type="button" id="btn-cheer-animals" class="btn btn-soft">🐾 Animals Cheer!</button>
          <button type="button" id="btn-cheer-confetti" class="btn btn-soft">✨ Confetti!</button>
        </div>
      </div>

      ${gamePanelHTML}
    `;

    this._bindEvents();
  }

  _bindEvents() {
    // Player count
    this.rootEl.querySelectorAll('[data-pcount]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.playerCount = Number(btn.dataset.pcount);
        this.turnIdx = 0;
        this.render();
      });
    });

    // Reset stars
    this.rootEl.querySelector('#btn-party-reset-stars')?.addEventListener('click', () => {
      this.players.forEach((p) => (p.stars = 0));
      savePartyPlayers(this.players);
      this.render();
    });

    // Cycle avatar
    this.rootEl.querySelectorAll('[data-cycle-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cycleAvatar);
        this.players[idx].avatarIdx = (this.players[idx].avatarIdx + 1) % ANIMAL_AVATARS.length;
        savePartyPlayers(this.players);
        this.render();
      });
    });

    // Edit names
    this.rootEl.querySelectorAll('[data-player-name]').forEach((input) => {
      input.addEventListener('input', () => {
        const idx = Number(input.dataset.playerName);
        this.players[idx].name = input.value || `Cousin ${idx + 1}`;
        savePartyPlayers(this.players);
      });
      input.addEventListener('blur', () => this.render());
    });

    // Game tabs
    this.rootEl.querySelectorAll('[data-ptab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.stopTimers();
        this.activeTab = btn.dataset.ptab;
        this.render();
      });
    });

    // Big Cheer Bar
    this.rootEl.querySelector('#btn-cheer-applause')?.addEventListener('click', () => {
      this.audio.playCelebration();
      this.onCheerAnimals();
      this.onConfetti();
    });
    this.rootEl.querySelector('#btn-cheer-animals')?.addEventListener('click', () => {
      this.audio.playSparkle();
      this.onCheerAnimals();
    });
    this.rootEl.querySelector('#btn-cheer-confetti')?.addEventListener('click', () => {
      this.audio.playSparkle();
      this.onConfetti();
    });

    // Relay events
    const songSelect = this.rootEl.querySelector('#party-song-select');
    if (songSelect) {
      songSelect.addEventListener('change', () => {
        this.stopTimers();
        this.relaySongId = songSelect.value;
        this.relayPhraseIdx = 0;
        this.render();
      });
    }

    this.rootEl.querySelectorAll('[data-party-train]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.trainingLevel = Number(btn.dataset.partyTrain);
        this.render();
      });
    });

    this.rootEl.querySelector('#btn-relay-hear')?.addEventListener('click', () => {
      const allSongs = this.getAllSongs().filter((q) => q.type === 'song' || q.id === 'lesson-d-scale');
      const song = allSongs.find((s) => s.id === this.relaySongId) || allSongs[0];
      const phrases = splitSongIntoPhrases(song.notes);
      this._playNotesSequence(phrases[this.relayPhraseIdx % phrases.length], song.bpm || 86);
    });

    this.rootEl.querySelector('#btn-relay-next')?.addEventListener('click', () => {
      this.stopTimers();
      const allSongs = this.getAllSongs().filter((q) => q.type === 'song' || q.id === 'lesson-d-scale');
      const song = allSongs.find((s) => s.id === this.relaySongId) || allSongs[0];
      const phrases = splitSongIntoPhrases(song.notes);
      this.relayPhraseIdx += 1;
      if (this.relayPhraseIdx >= phrases.length) {
        this.relayPhraseIdx = 0;
        this.audio.playCelebration();
        this.onConfetti();
      }
      this._awardTurnAndAdvance(false);
      this.render();
    });

    // Clickable staff notes in Relay
    this.rootEl.querySelectorAll('.staff-note-item').forEach((node) => {
      node.addEventListener('click', () => {
        this.audio.playNote(node.dataset.noteId, 0.5);
      });
    });

    // Echo events
    this.rootEl.querySelectorAll('[data-pecho-pool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.echoPool = btn.dataset.pechoPool;
        this._rollEchoNotes();
      });
    });
    this.rootEl.querySelectorAll('[data-pecho-len]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.echoLength = Number(btn.dataset.pechoLen);
        this._rollEchoNotes();
      });
    });
    this.rootEl.querySelector('#btn-pecho-roll')?.addEventListener('click', () => this._rollEchoNotes());
    this.rootEl.querySelector('#btn-pecho-hide')?.addEventListener('click', () => {
      this.echoHidden = !this.echoHidden;
      this.render();
    });
    this.rootEl.querySelector('#btn-party-echo-hear')?.addEventListener('click', () => {
      this._playNotesSequence(this.echoNotes, 84);
    });
    this.rootEl.querySelector('#btn-party-echo-next')?.addEventListener('click', () => {
      this.stopTimers();
      this._awardTurnAndAdvance(true);
      this.onConfetti();
      this._rollEchoNotes();
    });
    this.rootEl.querySelectorAll('[data-play-single]').forEach((btn) => {
      btn.addEventListener('click', () => this.audio.playNote(btn.dataset.playSingle, 0.5));
    });
    this.rootEl.querySelectorAll('[data-echo-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nid = btn.dataset.echoPick;
        this.audio.playNote(nid, 0.42);
        this.echoNotes = [...this.echoNotes.slice(1), nid];
        this.echoHidden = false;
        this.render();
      });
    });

    // Spinner events
    this.rootEl.querySelectorAll('[data-spin-pool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.spinnerPool = btn.dataset.spinPool;
        this._spinChallenge();
      });
    });
    this.rootEl.querySelector('#btn-spin-wheel')?.addEventListener('click', () => this._spinChallenge());
    this.rootEl.querySelector('#btn-spin-hear')?.addEventListener('click', () => {
      if (this.currentChallenge.notes.length) {
        this._playNotesSequence(this.currentChallenge.notes, 82);
      }
    });
    this.rootEl.querySelector('#btn-spin-done')?.addEventListener('click', () => {
      this.stopTimers();
      this._awardTurnAndAdvance(false);
      this.onConfetti();
      this.render();
    });
  }
}
