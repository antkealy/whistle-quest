// Whistle Quest — Main Application Controller
import { WHISTLE_NOTES, NOTES_BY_ID, findNoteByHoles } from './notes.js';
import { whistleAudio } from './audio.js';
import { WhistlePitchListener } from './pitch.js';
import { WORLDS, QUESTS } from './songs.js';
import { renderWhistleSVG } from './whistle-svg.js';
import { renderSongStaffSVG, renderSingleNoteStaffSVG } from './staff.js';
import { initMysticalForest, celebrateAllAnimals } from './forest.js';
import {
  loadRewards,
  saveRewards,
  recordPracticeToday,
  evaluateStickers,
  renderStickerBookHTML
} from './rewards.js';
import { ForestGamesController } from './games.js';
import { BookBuilderController } from './book-builder.js';
import { CousinPartyController } from './party.js';

const STORAGE_KEY = 'whistle_quest_progress_v1';

// ==================== STATE ====================
const state = {
  view: 'map', // 'map' | 'stage' | 'explorer'
  currentQuestId: QUESTS[0].id,
  activeIndex: 0,
  completedCount: 0,
  playMode: 'wait', // 'wait' | 'band'
  speed: 0.82,
  trainingLevel: 1, // 1 | 2 | 3
  micLive: false,
  isDemoPlaying: false,
  isBandPlaying: false,
  bandHits: 0,
  bandNoteHitFlag: false,
  // Repeated-note tonguing guard for Wait-for-Me mode
  lastHitTime: 0,
  lastHitNoteId: null,
  needBreathBreak: false,
  silenceFrames: 0,
  // Explorer state
  explorerNoteId: 'B4',
  explorerHoles: [1, 0, 0, 0, 0, 0],
  // Saved stars by questId & rewards
  stars: loadProgress(),
  rewards: loadRewards()
};

let demoTimers = [];
let bandTimers = [];
let pitchListener = null;
let gamesController = null;
let bookBuilder = null;
let partyController = null;
let toastTimer = null;

// ==================== DOM REFS ====================
const el = {
  totalStars: document.getElementById('total-stars'),
  streakCount: document.getElementById('streak-count'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  micToggleBtn: document.getElementById('mic-toggle-btn'),
  micBtnLabel: document.getElementById('mic-btn-label'),
  micBanner: document.getElementById('mic-banner'),
  worldsContainer: document.getElementById('worlds-container'),
  gamesRoot: document.getElementById('games-root'),
  partyRoot: document.getElementById('party-root'),
  bookRoot: document.getElementById('book-root'),
  stickersRoot: document.getElementById('stickers-root'),
  stickerToast: document.getElementById('sticker-toast'),
  micSensSlider: document.getElementById('mic-sensitivity-slider'),
  // Stage
  stageBadge: document.getElementById('stage-badge'),
  stageTitle: document.getElementById('stage-title'),
  stageSubtitle: document.getElementById('stage-subtitle'),
  stageProgressText: document.getElementById('stage-progress-text'),
  stageTip: document.getElementById('stage-tip'),
  stageWhistleSvg: document.getElementById('stage-whistle-svg'),
  stageStaffSvg: document.getElementById('stage-staff-svg'),
  staffScrollContainer: document.getElementById('staff-scroll-container'),
  stageNoteButtons: document.getElementById('stage-note-buttons'),
  targetNoteHeader: document.getElementById('target-note-header'),
  targetNotePill: document.getElementById('target-note-pill'),
  targetNoteName: document.getElementById('target-note-name'),
  targetNoteBuddy: document.getElementById('target-note-buddy'),
  targetHandHint: document.getElementById('target-hand-hint'),
  liveHeardBadge: document.getElementById('live-heard-badge'),
  breathMeterFill: document.getElementById('breath-meter-fill'),
  breathTipText: document.getElementById('breath-tip-text'),
  tonguingHint: document.getElementById('tonguing-hint'),
  countInOverlay: document.getElementById('count-in-overlay'),
  btnListenDemo: document.getElementById('btn-listen-demo'),
  btnBandStart: document.getElementById('btn-band-start'),
  speedControlGroup: document.getElementById('speed-control-group'),
  // Explorer
  explorerWhistleSvg: document.getElementById('explorer-whistle-svg'),
  explorerNotePills: document.getElementById('explorer-note-pills'),
  explorerSingleStaff: document.getElementById('explorer-single-staff'),
  explorerNoteTitle: document.getElementById('explorer-note-title'),
  explorerNoteHint: document.getElementById('explorer-note-hint'),
  explorerNoteFreq: document.getElementById('explorer-note-freq'),
  tunerNoteDisplay: document.getElementById('tuner-note-display'),
  tunerFreqDisplay: document.getElementById('tuner-freq-display'),
  tunerVerdict: document.getElementById('tuner-verdict'),
  // Modal
  celebModal: document.getElementById('celebration-modal'),
  celebStars: document.getElementById('celeb-stars'),
  celebTitle: document.getElementById('celeb-title'),
  celebMessage: document.getElementById('celeb-message')
};

// ==================== STORAGE ====================
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stars));
  } catch {
    // Ignore storage quota issues
  }
}

function updateTotalStarsUI() {
  const total = Object.values(state.stars).reduce((acc, s) => acc + s, 0);
  el.totalStars.textContent = String(total);
  if (el.streakCount) {
    el.streakCount.textContent = String(state.rewards.streak.count || 0);
  }
}

function checkAndAnnounceStickers() {
  const newlyUnlocked = evaluateStickers(state.rewards, state.stars);
  updateTotalStarsUI();
  if (state.view === 'stickers') {
    renderStickerBook();
  }
  if (newlyUnlocked.length > 0) {
    const first = newlyUnlocked[0];
    el.stickerToast.textContent = `🎉 New Sticker Unlocked: ${first.icon} ${first.title}!`;
    el.stickerToast.classList.remove('is-hidden');
    whistleAudio.playSparkle();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.stickerToast.classList.add('is-hidden');
    }, 3600);
  }
}

function renderStickerBook() {
  if (el.stickersRoot) {
    el.stickersRoot.innerHTML = renderStickerBookHTML(state.rewards, state.stars);
  }
}

// ==================== NAVIGATION ====================
function setView(viewName) {
  stopPlayback();
  if (gamesController) gamesController.stopTimers();
  if (bookBuilder) bookBuilder.stopPreview();
  if (partyController) partyController.stopTimers();
  state.view = viewName;

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('is-active', sec.id === `view-${viewName}`);
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName);
  });

  if (viewName === 'map') {
    renderAdventureMap();
  } else if (viewName === 'stage') {
    renderStage();
  } else if (viewName === 'games') {
    if (gamesController) gamesController.render();
  } else if (viewName === 'party') {
    if (partyController) partyController.render();
  } else if (viewName === 'book') {
    if (bookBuilder) bookBuilder.render();
  } else if (viewName === 'explorer') {
    renderExplorer();
  } else if (viewName === 'stickers') {
    renderStickerBook();
  }
}

function getAllQuests() {
  const custom = bookBuilder ? bookBuilder.getSongsAsQuests() : [];
  return [...QUESTS, ...custom];
}

// ==================== ADVENTURE MAP ====================
function renderAdventureMap() {
  updateTotalStarsUI();
  const customSongs = bookBuilder ? bookBuilder.getSongsAsQuests() : [];
  const allWorlds = [
    ...WORLDS,
    {
      id: 'world-book',
      title: 'My Book Songs (Companion)',
      subtitle: 'Custom tunes you entered from "Your Guide to Playing the Original Irish Whistle"',
      mascot: '📖',
      description: 'Add any tune from her book in the Book tab and play it here with full game helpers!'
    }
  ];
  const allQuests = getAllQuests();

  el.worldsContainer.innerHTML = allWorlds
    .map((world) => {
      const worldQuests = allQuests.filter((q) => q.worldId === world.id);
      const cards = worldQuests
        .map((q) => {
          const earned = state.stars[q.id] || 0;
          const starsText = '⭐'.repeat(earned) + '☆'.repeat(3 - earned);
          const noteChips = q.notesUsed
            .map((nid) => {
              const n = NOTES_BY_ID[nid];
              return n ? `<span class="mini-note-chip" style="background:${n.color}">${n.label}</span>` : '';
            })
            .join('');

          return `
            <button class="quest-card" data-quest-id="${q.id}" type="button">
              <div class="quest-card-top">
                <span class="quest-badge">${q.badge}</span>
                <span class="quest-type-pill ${q.type === 'song' ? 'is-song' : ''}">${q.difficulty}</span>
              </div>
              <h4>${q.title}</h4>
              <div class="quest-notes-row">${noteChips}</div>
              <div class="quest-card-footer">
                <span class="quest-stars">${starsText}</span>
                <strong>Play →</strong>
              </div>
            </button>
          `;
        })
        .join('');

      const addBookCard =
        world.id === 'world-book'
          ? `
          <button class="quest-card" id="btn-map-add-book" type="button" style="border-style:dashed; background:rgba(255,253,247,0.86);">
            <div class="quest-card-top">
              <span class="quest-badge">➕</span>
              <span class="quest-type-pill is-song">Book Companion</span>
            </div>
            <h4>Add a Tune from Your Book</h4>
            <p class="muted small" style="margin:0;">Tap notes or type letters from any page in her Irish whistle book!</p>
            <div class="quest-card-footer">
              <span>${customSongs.length} saved</span>
              <strong>Open Builder →</strong>
            </div>
          </button>
        `
          : '';

      return `
        <div class="world-section">
          <div class="world-header">
            <div class="world-mascot" aria-hidden="true">${world.mascot}</div>
            <div>
              <h3>${world.title}</h3>
              <p>${world.subtitle} — ${world.description}</p>
            </div>
          </div>
          <div class="quest-grid">${cards}${addBookCard}</div>
        </div>
      `;
    })
    .join('');

  el.worldsContainer.querySelectorAll('.quest-card[data-quest-id]').forEach((card) => {
    card.addEventListener('click', () => {
      openQuest(card.dataset.questId);
    });
  });

  const addBtn = el.worldsContainer.querySelector('#btn-map-add-book');
  if (addBtn) {
    addBtn.addEventListener('click', () => setView('book'));
  }
}

function getRecommendedQuestId() {
  const nextUnfinished = QUESTS.find((q) => !state.stars[q.id]);
  return nextUnfinished ? nextUnfinished.id : QUESTS[0].id;
}

// ==================== PLAY STAGE ====================
function getCurrentQuest() {
  return getAllQuests().find((q) => q.id === state.currentQuestId) || QUESTS[0];
}

function openQuest(questId) {
  stopPlayback();
  state.currentQuestId = questId;
  state.activeIndex = 0;
  state.completedCount = 0;
  state.lastHitNoteId = null;
  state.needBreathBreak = false;
  state.silenceFrames = 0;
  setView('stage');
}

function restartQuest() {
  stopPlayback();
  state.activeIndex = 0;
  state.completedCount = 0;
  state.lastHitNoteId = null;
  state.needBreathBreak = false;
  state.silenceFrames = 0;
  renderStage();
}

function renderStage() {
  const quest = getCurrentQuest();
  const currentItem = quest.notes[state.activeIndex] || quest.notes[quest.notes.length - 1];
  const targetMeta = NOTES_BY_ID[currentItem.note];

  el.stageBadge.textContent = quest.badge;
  el.stageTitle.textContent = quest.title;
  el.stageSubtitle.textContent = `${quest.difficulty} • Notes: ${quest.notesUsed
    .map((id) => NOTES_BY_ID[id].label)
    .join(', ')}`;
  el.stageProgressText.textContent = `Note ${Math.min(state.activeIndex + 1, quest.notes.length)} / ${
    quest.notes.length
  }`;
  el.stageTip.textContent = quest.tip;

  // Mode buttons visibility
  el.btnBandStart.classList.toggle('is-hidden', state.playMode !== 'band');
  el.speedControlGroup.style.opacity = state.playMode === 'band' || state.isDemoPlaying ? '1' : '0.78';
  el.btnBandStart.textContent = state.isBandPlaying ? '⏹️ Stop Band' : '▶️ Start Band';
  el.btnListenDemo.textContent = state.isDemoPlaying ? '⏹️ Stop Demo' : '🔊 Listen';

  // Target note whistle buddy panel
  el.targetNoteHeader.style.background = targetMeta.softBg;
  el.targetNotePill.style.background = targetMeta.color;
  el.targetNotePill.textContent = targetMeta.label;
  el.targetNoteName.textContent = `Play ${targetMeta.fullName}`;
  el.targetNoteBuddy.textContent = `${targetMeta.buddy} • ${currentItem.lyric ? `"${currentItem.lyric}"` : ''}`;
  el.targetHandHint.textContent = targetMeta.handHint;

  el.stageWhistleSvg.innerHTML = renderWhistleSVG({
    holes: targetMeta.holes,
    accentColor: targetMeta.color,
    octave: targetMeta.octave,
    blowing: state.isDemoPlaying || state.isBandPlaying
  });

  // Tonguing hint for repeated same note in Wait-for-Me mode
  el.tonguingHint.classList.toggle('is-hidden', !(state.playMode === 'wait' && state.needBreathBreak));

  // Staff SVG
  el.stageStaffSvg.innerHTML = renderSongStaffSVG({
    notes: quest.notes,
    activeIndex: state.activeIndex,
    completedCount: state.completedCount,
    trainingLevel: state.trainingLevel
  });

  // Make every note on the staff clickable to hear!
  el.stageStaffSvg.querySelectorAll('.staff-note-item').forEach((node) => {
    node.addEventListener('click', () => {
      const nid = node.dataset.noteId;
      whistleAudio.playNote(nid, 0.55);
    });
  });

  // Smooth auto-scroll staff so active note stays comfortably visible
  const spacing = state.trainingLevel === 1 ? 76 : 64;
  const activeX = 112 + state.activeIndex * spacing;
  const containerWidth = el.staffScrollContainer.clientWidth || 640;
  const desiredScroll = Math.max(0, activeX - containerWidth * 0.42);
  el.staffScrollContainer.scrollTo({ left: desiredScroll, behavior: 'smooth' });

  // Virtual Practice Pad buttons (unique notes used in this quest, ordered low -> high)
  const orderedNoteIds = WHISTLE_NOTES.map((n) => n.id).filter((id) => quest.notesUsed.includes(id));
  el.stageNoteButtons.innerHTML = orderedNoteIds
    .map((id) => {
      const n = NOTES_BY_ID[id];
      const isTarget = id === targetMeta.id;
      return `
        <button class="note-pad-btn ${isTarget ? 'is-target' : ''}" data-pad-note="${id}" style="background:${
        n.color
      }" type="button">
          <span>${n.label}</span>
          <span class="pad-sub">Key ${n.keyBind.toUpperCase()}</span>
        </button>
      `;
    })
    .join('');

  el.stageNoteButtons.querySelectorAll('.note-pad-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleVirtualNoteInput(btn.dataset.padNote);
    });
  });
}

function handleVirtualNoteInput(noteId) {
  whistleAudio.playNote(noteId, 0.45);

  if (state.view !== 'stage' || state.isDemoPlaying) return;

  const quest = getCurrentQuest();
  const target = quest.notes[state.activeIndex];
  if (!target) return;

  if (state.playMode === 'wait') {
    if (noteId === target.note) {
      advanceWaitNote(noteId);
    }
  } else if (state.playMode === 'band' && state.isBandPlaying) {
    if (noteId === target.note && !state.bandNoteHitFlag) {
      state.bandNoteHitFlag = true;
      state.bandHits += 1;
    }
  }
}

function advanceWaitNote(noteId) {
  const quest = getCurrentQuest();
  const now = performance.now();
  state.lastHitTime = now;
  state.lastHitNoteId = noteId;
  state.completedCount = Math.max(state.completedCount, state.activeIndex + 1);
  state.activeIndex += 1;

  whistleAudio.playSparkle();

  if (state.activeIndex >= quest.notes.length) {
    finishQuest(3);
    return;
  }

  // If next note is the exact same note, ask for a brief breath/tongue break so one long blow doesn't skip 4 notes!
  const nextNote = quest.notes[state.activeIndex].note;
  state.needBreathBreak = nextNote === noteId;
  state.silenceFrames = 0;

  renderStage();
}

// ==================== LISTEN DEMO & BAND MODE ====================
function stopPlayback() {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
  bandTimers.forEach(clearTimeout);
  bandTimers = [];
  state.isDemoPlaying = false;
  state.isBandPlaying = false;
  el.countInOverlay.classList.add('is-hidden');
  whistleAudio.stopSustained();
}

function toggleListenDemo() {
  if (state.isDemoPlaying) {
    stopPlayback();
    renderStage();
    return;
  }
  stopPlayback();
  state.isDemoPlaying = true;
  const quest = getCurrentQuest();
  const secPerBeat = 60 / (quest.bpm * state.speed);

  let elapsedMs = 100;
  quest.notes.forEach((item, idx) => {
    const durSec = item.beats * secPerBeat;
    const t = setTimeout(() => {
      state.activeIndex = idx;
      renderStage();
      whistleAudio.playNote(item.note, Math.max(0.2, durSec * 0.88));
    }, elapsedMs);
    demoTimers.push(t);
    elapsedMs += durSec * 1000;
  });

  const endTimer = setTimeout(() => {
    state.isDemoPlaying = false;
    state.activeIndex = 0;
    renderStage();
  }, elapsedMs + 250);
  demoTimers.push(endTimer);
  renderStage();
}

function toggleBandModeRun() {
  if (state.isBandPlaying) {
    stopPlayback();
    renderStage();
    return;
  }
  stopPlayback();
  const quest = getCurrentQuest();
  const secPerBeat = 60 / (quest.bpm * state.speed);

  state.isBandPlaying = true;
  state.activeIndex = 0;
  state.completedCount = 0;
  state.bandHits = 0;
  state.bandNoteHitFlag = false;
  renderStage();

  // 4-beat count-in
  const countLabels = ['3', '2', '1', 'Go! ☘️'];
  countLabels.forEach((label, i) => {
    const t = setTimeout(() => {
      el.countInOverlay.classList.remove('is-hidden');
      el.countInOverlay.textContent = label;
      whistleAudio.playTick(i === 3);
    }, i * secPerBeat * 1000);
    bandTimers.push(t);
  });

  let elapsedMs = countLabels.length * secPerBeat * 1000;

  quest.notes.forEach((item, idx) => {
    const durMs = item.beats * secPerBeat * 1000;
    const t = setTimeout(() => {
      el.countInOverlay.classList.add('is-hidden');
      state.activeIndex = idx;
      state.completedCount = idx;
      state.bandNoteHitFlag = false;
      whistleAudio.playTick(idx % 4 === 0);
      // Soft guide whistle if mic is off so she can play along or listen
      if (!state.micLive) {
        whistleAudio.playNote(item.note, Math.max(0.2, (durMs / 1000) * 0.85));
      }
      renderStage();
    }, elapsedMs);
    bandTimers.push(t);
    elapsedMs += durMs;
  });

  const endTimer = setTimeout(() => {
    state.isBandPlaying = false;
    state.completedCount = quest.notes.length;
    const ratio = state.micLive ? state.bandHits / quest.notes.length : 1;
    const earned = ratio >= 0.72 ? 3 : ratio >= 0.4 ? 2 : 1;
    finishQuest(earned);
  }, elapsedMs + 220);
  bandTimers.push(endTimer);
}

// ==================== CELEBRATION & CONFETTI ====================
function finishQuest(earnedStars) {
  stopPlayback();
  const quest = getCurrentQuest();
  const prev = state.stars[quest.id] || 0;
  state.stars[quest.id] = Math.max(prev, earnedStars);
  saveProgress();

  if (state.trainingLevel >= 2) {
    state.rewards.stats.playedWithoutFullHelper = true;
  }
  recordPracticeToday(state.rewards);
  saveRewards(state.rewards);
  checkAndAnnounceStickers();

  whistleAudio.playCelebration();
  celebrateAllAnimals();
  launchConfetti();

  el.celebStars.textContent = '⭐'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
  el.celebTitle.textContent =
    earnedStars === 3 ? 'Magical Playing!' : earnedStars === 2 ? 'Awesome Job!' : 'Great Practice!';
  el.celebMessage.textContent = `You played "${quest.title}" and earned ${earnedStars} woodland star${
    earnedStars > 1 ? 's' : ''
  }!`;

  const allQ = getAllQuests();
  const idx = allQ.findIndex((q) => q.id === quest.id);
  const nextBtn = document.getElementById('btn-celeb-next');
  nextBtn.textContent = idx < allQ.length - 1 ? 'Next Quest →' : '🗺️ Back to Map';

  el.celebModal.classList.remove('is-hidden');
}

function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#2a9d5c', '#ffd166', '#ff4d6d', '#1e88e5', '#8e44ad', '#f77f00'];
  const pieces = Array.from({ length: 85 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    vx: (Math.random() - 0.5) * 4.5,
    vy: 2.8 + Math.random() * 4.2,
    size: 6 + Math.random() * 8,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  let frames = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    });
    frames++;
    if (frames < 130) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  tick();
}

// ==================== MICROPHONE PITCH HANDLER ====================
async function toggleMic() {
  if (!pitchListener) {
    pitchListener = new WhistlePitchListener(handleMicReading);
    if (el.micSensSlider) {
      const sensMap = { 1: 0.032, 2: 0.022, 3: 0.014, 4: 0.009, 5: 0.005 };
      pitchListener.setSensitivity(sensMap[Number(el.micSensSlider.value)] || 0.014);
    }
  }

  if (state.micLive) {
    pitchListener.stop();
    state.micLive = false;
    el.micToggleBtn.classList.remove('is-live');
    el.micBtnLabel.textContent = 'Turn On Mic';
    showMicBanner('Microphone paused. Tap "Turn On Mic" anytime to play with your real whistle!', '');
    setTimeout(() => {
      if (!state.micLive) el.micBanner.classList.add('is-hidden');
    }, 3000);
    return;
  }

  const res = await pitchListener.start();
  if (!res.ok) {
    showMicBanner(`🎤 ${res.reason}`, 'is-error');
    return;
  }

  state.micLive = true;
  el.micToggleBtn.classList.add('is-live');
  el.micBtnLabel.textContent = 'Mic Listening';
  showMicBanner('🎤 Mic is listening! Blow gently into your tin whistle (like cooling hot soup).', 'is-live-ok');
}

function showMicBanner(text, cls) {
  el.micBanner.textContent = text;
  el.micBanner.className = `mic-banner ${cls}`;
}

function handleMicReading(reading) {
  // Update Breath Meter on Play Stage
  el.breathMeterFill.style.width = `${reading.volumePct}%`;
  el.breathMeterFill.classList.toggle('is-too-hard', reading.breathStatus === 'too-hard');

  if (!reading.listening) {
    el.liveHeardBadge.textContent = 'Mic Off';
    el.liveHeardBadge.classList.remove('is-match');
    el.tunerNoteDisplay.textContent = '—';
    el.tunerFreqDisplay.textContent = 'Mic is off';
    return;
  }

  // Update Explorer Key Checker
  if (reading.active && reading.frequency > 0) {
    if (reading.note) {
      el.tunerNoteDisplay.textContent = `${reading.note.fullName} (${reading.rawName})`;
      el.tunerFreqDisplay.textContent = `${reading.frequency} Hz`;
      if (reading.note.id === 'D4') {
        el.tunerVerdict.textContent = '✅ Spot on! All 6 holes sounding Low D (587 Hz) means you have a standard High D Irish whistle!';
      } else {
        el.tunerVerdict.textContent = `🎵 Clear High D whistle note! Hearing ${reading.note.fullName}.`;
      }
    } else if (reading.maybeCWhistle) {
      el.tunerNoteDisplay.textContent = `${reading.rawName}`;
      el.tunerFreqDisplay.textContent = `${reading.frequency} Hz`;
      el.tunerVerdict.textContent =
        '🔎 That sounds like C5 (~523 Hz)! If all 6 holes are covered, you might have a Key of C whistle instead of a High D whistle.';
    } else {
      el.tunerNoteDisplay.textContent = reading.rawName || 'Listening…';
      el.tunerFreqDisplay.textContent = `${reading.frequency} Hz`;
      el.tunerVerdict.textContent = 'Blow steadily with flat finger pads covering the holes cleanly!';
    }
  } else {
    el.tunerNoteDisplay.textContent = '…';
    el.tunerFreqDisplay.textContent = 'Blow a steady note';
  }

  // Breath tip & live heard badge on Stage
  const quest = getCurrentQuest();
  const targetItem = quest.notes[state.activeIndex];
  const targetId = targetItem ? targetItem.note : null;

  if (!reading.active) {
    state.silenceFrames += 1;
    if (state.needBreathBreak && state.silenceFrames >= 4) {
      state.needBreathBreak = false;
      el.tonguingHint.classList.add('is-hidden');
    }
    el.liveHeardBadge.textContent = 'Listening…';
    el.liveHeardBadge.classList.remove('is-match');
    el.breathTipText.textContent = 'Blow gently into your whistle to play the glowing note!';
    return;
  }

  state.silenceFrames = 0;

  if (reading.breathStatus === 'too-hard') {
    el.breathTipText.textContent = '🥣 Whoa, a bit too strong! Blow gently like cooling hot soup to avoid squeaks.';
  } else if (reading.note && reading.note.id === targetId) {
    el.breathTipText.textContent = '✨ Beautiful clear tone! Right in the sweet spot!';
  } else if (reading.note && targetId) {
    const targetMeta = NOTES_BY_ID[targetId];
    if (reading.frequency > targetMeta.freq * 1.75) {
      el.breathTipText.textContent = '🥣 Sounds an octave too high! Blow a tiny bit softer like cooling hot soup.';
    } else if (reading.note.staffStep < targetMeta.staffStep) {
      el.breathTipText.textContent = `Hearing ${reading.note.fullName} — lift a finger to go higher to ${targetMeta.fullName}!`;
    } else {
      el.breathTipText.textContent = `Hearing ${reading.note.fullName} — add a finger (cover flat!) for ${targetMeta.fullName}!`;
    }
  } else if (reading.active) {
    el.breathTipText.textContent = '🔎 Almost! Press your finger pads flat over the holes so no air sneaks out.';
  }

  el.liveHeardBadge.textContent = reading.note ? reading.note.fullName : reading.rawName || 'Blowing…';
  el.liveHeardBadge.classList.toggle('is-match', Boolean(reading.note && reading.note.id === targetId));

  // Forward live mic readings to Phase 2 Forest Games if Games view is active!
  if (state.view === 'games' && gamesController) {
    gamesController.handleMicReading(reading);
    return;
  }

  // Game note detection on Play Stage
  if (state.view !== 'stage' || state.isDemoPlaying || !reading.stableNote || !targetId) return;

  const heardId = reading.stableNote.id;

  if (state.playMode === 'wait') {
    const now = performance.now();
    if (heardId === targetId) {
      // Allow re-trigger if breath broke OR enough sustained hold time passed
      const cooldownOk = now - state.lastHitTime > 360;
      const repeatedHoldOk = !state.needBreathBreak || now - state.lastHitTime > 950;
      if (cooldownOk && repeatedHoldOk) {
        advanceWaitNote(heardId);
      }
    }
  } else if (state.playMode === 'band' && state.isBandPlaying) {
    if (heardId === targetId && !state.bandNoteHitFlag) {
      state.bandNoteHitFlag = true;
      state.bandHits += 1;
      whistleAudio.playSparkle();
    }
  }
}

// ==================== WHISTLE EXPLORER ====================
function renderExplorer() {
  const noteMeta = NOTES_BY_ID[state.explorerNoteId] || WHISTLE_NOTES[5];

  el.explorerWhistleSvg.innerHTML = renderWhistleSVG({
    holes: state.explorerHoles,
    accentColor: noteMeta.color,
    interactive: true,
    octave: noteMeta.octave
  });

  // Make holes clickable to toggle & discover fingerings!
  el.explorerWhistleSvg.querySelectorAll('.whistle-hole-group').forEach((g) => {
    g.addEventListener('click', () => {
      const idx = Number(g.dataset.holeIndex);
      state.explorerHoles[idx] = state.explorerHoles[idx] ? 0 : 1;
      const matched = findNoteByHoles(state.explorerHoles);
      if (matched) {
        state.explorerNoteId = matched.id;
        whistleAudio.playNote(matched.id, 0.55);
      }
      renderExplorer();
    });
  });

  // Note selector pills
  el.explorerNotePills.innerHTML = WHISTLE_NOTES.map((n) => {
    const selected = n.id === state.explorerNoteId;
    return `
      <button class="explorer-pill ${selected ? 'is-selected' : ''}" data-exp-note="${n.id}" style="background:${
      n.color
    }" type="button">
        ${n.fullName}
      </button>
    `;
  }).join('');

  el.explorerNotePills.querySelectorAll('.explorer-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = NOTES_BY_ID[btn.dataset.expNote];
      state.explorerNoteId = n.id;
      state.explorerHoles = [...n.holes];
      whistleAudio.playNote(n.id, 0.6);
      renderExplorer();
    });
  });

  el.explorerSingleStaff.innerHTML = renderSingleNoteStaffSVG(noteMeta);
  el.explorerNoteTitle.textContent = `${noteMeta.fullName} — ${noteMeta.buddy}`;
  el.explorerNoteHint.textContent = noteMeta.handHint;
  el.explorerNoteFreq.textContent = `Sounding pitch: ${noteMeta.freq.toFixed(1)} Hz • Keyboard shortcut: ${noteMeta.keyBind.toUpperCase()}`;
}

// ==================== WIRE EVENTS & INIT ====================
function init() {
  // Top nav
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  el.micToggleBtn.addEventListener('click', toggleMic);

  // Header Sound Effects Mute Toggle
  if (el.soundToggleBtn) {
    el.soundToggleBtn.addEventListener('click', () => {
      whistleAudio.muted = !whistleAudio.muted;
      if (whistleAudio.muted) whistleAudio.stopSustained();
      el.soundToggleBtn.textContent = whistleAudio.muted ? '🔇' : '🔊';
      el.soundToggleBtn.classList.toggle('is-muted', whistleAudio.muted);
    });
  }

  // Hero buttons
  document.getElementById('btn-start-recommended').addEventListener('click', () => {
    openQuest(getRecommendedQuestId());
  });
  document.getElementById('btn-open-explorer').addEventListener('click', () => {
    setView('explorer');
  });

  // Stage controls
  document.getElementById('btn-back-map').addEventListener('click', () => setView('map'));
  document.getElementById('btn-restart-stage').addEventListener('click', restartQuest);
  el.btnListenDemo.addEventListener('click', toggleListenDemo);
  el.btnBandStart.addEventListener('click', toggleBandModeRun);

  document.getElementById('btn-hear-target').addEventListener('click', () => {
    const quest = getCurrentQuest();
    const item = quest.notes[state.activeIndex];
    if (item) whistleAudio.playNote(item.note, 0.65);
  });

  document.querySelectorAll('[data-play-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopPlayback();
      state.playMode = btn.dataset.playMode;
      document.querySelectorAll('[data-play-mode]').forEach((b) =>
        b.classList.toggle('is-active', b === btn)
      );
      restartQuest();
    });
  });

  document.querySelectorAll('[data-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.speed);
      document.querySelectorAll('[data-speed]').forEach((b) =>
        b.classList.toggle('is-active', b === btn)
      );
    });
  });

  document.querySelectorAll('[data-training]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.trainingLevel = Number(btn.dataset.training);
      document.querySelectorAll('[data-training]').forEach((b) =>
        b.classList.toggle('is-active', b === btn)
      );
      renderStage();
    });
  });

  // Explorer Play Button
  document.getElementById('btn-explorer-play').addEventListener('click', () => {
    whistleAudio.playNote(state.explorerNoteId, 0.65);
  });

  // Modal Buttons
  document.getElementById('btn-celeb-replay').addEventListener('click', () => {
    el.celebModal.classList.add('is-hidden');
    restartQuest();
  });
  document.getElementById('btn-celeb-next').addEventListener('click', () => {
    el.celebModal.classList.add('is-hidden');
    const allQ = getAllQuests();
    const idx = allQ.findIndex((q) => q.id === state.currentQuestId);
    if (idx >= 0 && idx < allQ.length - 1) {
      openQuest(allQ[idx + 1].id);
    } else {
      setView('map');
    }
  });

  // Keyboard shortcuts (A S D F G H J K L ; ') to play whistle notes! (Skip when typing in inputs)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const key = e.key.toLowerCase();
    const matched = WHISTLE_NOTES.find((n) => n.keyBind === key);
    if (!matched) return;

    if (state.view === 'explorer') {
      state.explorerNoteId = matched.id;
      state.explorerHoles = [...matched.holes];
      whistleAudio.playNote(matched.id, 0.55);
      renderExplorer();
    } else if (state.view === 'stage') {
      handleVirtualNoteInput(matched.id);
    } else if (state.view === 'games' && gamesController) {
      gamesController.handleKeyboardNote(matched.id);
    }
  });

  // Mic Sensitivity Slider (1 = Lively Room / less sensitive, 5 = Quiet Room / very sensitive)
  if (el.micSensSlider) {
    const sensMap = { 1: 0.032, 2: 0.022, 3: 0.014, 4: 0.009, 5: 0.005 };
    el.micSensSlider.addEventListener('input', () => {
      const val = Number(el.micSensSlider.value);
      if (pitchListener) {
        pitchListener.setSensitivity(sensMap[val] || 0.014);
      }
    });
  }

  // Initialize Phase 2 Forest Games Controller
  gamesController = new ForestGamesController({
    rootEl: el.gamesRoot,
    audio: whistleAudio,
    onCheerAnimals: () => {
      celebrateAllAnimals();
      launchConfetti();
    },
    onStatsUpdate: (evt) => {
      recordPracticeToday(state.rewards);
      if (evt.type === 'catcher_hit') {
        state.rewards.stats.catcherTotalCaught = (state.rewards.stats.catcherTotalCaught || 0) + 1;
        state.rewards.stats.catcherBestStreak = Math.max(
          state.rewards.stats.catcherBestStreak || 0,
          evt.streak
        );
      } else if (evt.type === 'echo_win') {
        state.rewards.stats.echoWins = (state.rewards.stats.echoWins || 0) + 1;
        state.rewards.stats.echoBestLevel = Math.max(
          state.rewards.stats.echoBestLevel || 0,
          evt.level
        );
      }
      saveRewards(state.rewards);
      checkAndAnnounceStickers();
    }
  });
  gamesController.init();

  // Initialize Phase 3 Book Companion Builder
  bookBuilder = new BookBuilderController({
    rootEl: el.bookRoot,
    audio: whistleAudio,
    onSongsChanged: (songs) => {
      state.rewards.stats.bookSongsCreated = Math.max(
        state.rewards.stats.bookSongsCreated || 0,
        songs.length
      );
      saveRewards(state.rewards);
      checkAndAnnounceStickers();
    },
    onPlayCustomSong: (songId) => {
      openQuest(songId);
    }
  });
  bookBuilder.render();

  // Initialize Cousin Party Mode (Google Meet / Video Call Games)
  partyController = new CousinPartyController({
    rootEl: el.partyRoot,
    audio: whistleAudio,
    getAllSongs: () => getAllQuests(),
    onCheerAnimals: () => celebrateAllAnimals(),
    onConfetti: () => launchConfetti()
  });
  partyController.render();

  // Initialize Mystical Forest background & all 5 clickable animals!
  initMysticalForest(
    document.getElementById('forest-scene'),
    document.getElementById('forest-meadow'),
    whistleAudio,
    (animalId) => {
      const list = state.rewards.stats.animalsClicked || [];
      if (!list.includes(animalId)) {
        list.push(animalId);
        state.rewards.stats.animalsClicked = list;
        saveRewards(state.rewards);
        checkAndAnnounceStickers();
      }
    }
  );

  // Soft forest rustling-leaves sound when selecting UI buttons (keeps musical note pads & animal voices pure)
  document.addEventListener('click', (e) => {
    const uiBtn = e.target.closest('button.nav-btn, button.btn, button.seg-btn, button.quest-card, button.mic-btn');
    if (uiBtn && !uiBtn.closest('#btn-hear-target') && !uiBtn.closest('#btn-explorer-play')) {
      whistleAudio.playLeafRustle();
    }
  });

  renderAdventureMap();

  // Register offline Service Worker for GitHub Pages / iPad Home Screen offline play
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
