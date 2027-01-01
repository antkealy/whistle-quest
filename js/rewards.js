// Collectible Mystical Forest Sticker Book, Stats & Daily Practice Streak

const REWARDS_STORAGE_KEY = 'whistle_quest_rewards_v1';

export const STICKERS = [
  {
    id: 'clover-sprout',
    icon: '☘️',
    title: 'Clover Sprout',
    desc: 'Earn your very first star on the Adventure Map!',
    check: (stats, stars) => totalStars(stars) >= 1
  },
  {
    id: 'forest-bestie',
    icon: '🐾',
    title: 'Forest Bestie',
    desc: 'Make all 5 woodland animals smile (Fox, Bunny, Capybara, Hedgehog & Squirrel)!',
    check: (stats) => (stats.animalsClicked || []).length >= 5
  },
  {
    id: 'fox-songbird',
    icon: '🦊',
    title: 'Fox’s 3-Note Friend',
    desc: 'Finish Hot Cross Buns or By the Moonlight!',
    check: (stats, stars) => (stars['song-hot-cross-buns'] || 0) > 0 || (stars['song-au-clair'] || 0) > 0
  },
  {
    id: 'bunny-catcher',
    icon: '🐰',
    title: 'Bunny Firefly Catcher',
    desc: 'Catch 5 firefly notes in a row in Firefly Note Catcher!',
    check: (stats) => (stats.catcherBestStreak || 0) >= 5
  },
  {
    id: 'capybara-echo',
    icon: '🍊',
    title: 'Capybara Chill Echo',
    desc: 'Win a round of Animal Whistle Echo!',
    check: (stats) => (stats.echoWins || 0) >= 1
  },
  {
    id: 'hedgehog-reader',
    icon: '🦔',
    title: 'Hedgehog Music Reader',
    desc: 'Finish any quest in Colors or Real Music mode (or earn 12 stars)!',
    check: (stats, stars) => Boolean(stats.playedWithoutFullHelper) || totalStars(stars) >= 12
  },
  {
    id: 'squirrel-acorn',
    icon: '🐿️',
    title: 'Golden Acorn Master',
    desc: 'Catch 15 fireflies total or reach Level 3 in Whistle Echo!',
    check: (stats) => (stats.catcherTotalCaught || 0) >= 15 || (stats.echoBestLevel || 0) >= 3
  },
  {
    id: 'irish-piper',
    icon: '🎵',
    title: 'Irish Air Piper',
    desc: 'Play the traditional Irish air "Down by the Sally Gardens"!',
    check: (stats, stars) => (stars['song-sally-gardens'] || 0) > 0
  },
  {
    id: 'scale-climber',
    icon: '🌈',
    title: 'Emerald Scale Climber',
    desc: 'Complete The Full D Major Scale Ladder or The Kerry Polka in World 3!',
    check: (stats, stars) => (stars['lesson-d-scale'] || 0) > 0 || (stars['song-kerry-polka'] || 0) > 0
  },
  {
    id: 'book-songwriter',
    icon: '📖',
    title: 'Book Songwriter',
    desc: 'Save your first tune in the Book Companion custom tune builder!',
    check: (stats) => (stats.bookSongsCreated || 0) >= 1
  }
];

function totalStars(stars) {
  return Object.values(stars || {}).reduce((acc, s) => acc + s, 0);
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadRewards() {
  const fallback = {
    streak: { count: 0, lastDate: '' },
    unlockedIds: [],
    stats: {
      animalsClicked: [],
      catcherBestStreak: 0,
      catcherTotalCaught: 0,
      echoWins: 0,
      echoBestLevel: 0,
      playedWithoutFullHelper: false,
      bookSongsCreated: 0
    }
  };
  try {
    const raw = localStorage.getItem(REWARDS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      streak: parsed.streak || fallback.streak,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      stats: { ...fallback.stats, ...(parsed.stats || {}) }
    };
  } catch {
    return fallback;
  }
}

export function saveRewards(rewards) {
  try {
    localStorage.setItem(REWARDS_STORAGE_KEY, JSON.stringify(rewards));
  } catch {
    // Ignore storage issues
  }
}

/**
 * Records a practice activity today and updates the gentle daily streak.
 */
export function recordPracticeToday(rewards) {
  const today = todayKey();
  if (rewards.streak.lastDate === today) return false;

  if (rewards.streak.lastDate === yesterdayKey()) {
    rewards.streak.count += 1;
  } else {
    rewards.streak.count = 1;
  }
  rewards.streak.lastDate = today;
  saveRewards(rewards);
  return true;
}

/**
 * Checks if any new stickers are now unlocked; returns newly unlocked sticker objects.
 */
export function evaluateStickers(rewards, stars) {
  const newlyUnlocked = [];
  for (const sticker of STICKERS) {
    if (!rewards.unlockedIds.includes(sticker.id) && sticker.check(rewards.stats, stars)) {
      rewards.unlockedIds.push(sticker.id);
      newlyUnlocked.push(sticker);
    }
  }
  if (newlyUnlocked.length > 0) {
    saveRewards(rewards);
  }
  return newlyUnlocked;
}

export function renderStickerBookHTML(rewards, stars) {
  const unlockedCount = rewards.unlockedIds.length;
  const streakCount = rewards.streak.count || 0;
  const totalS = totalStars(stars);

  const summary = `
    <div class="rewards-summary-grid">
      <div class="reward-stat-card">
        <span class="reward-stat-icon">🏅</span>
        <div>
          <strong>${unlockedCount} / ${STICKERS.length}</strong>
          <span>Woodland Stickers</span>
        </div>
      </div>
      <div class="reward-stat-card">
        <span class="reward-stat-icon">🔥</span>
        <div>
          <strong>${streakCount} Day${streakCount === 1 ? '' : 's'}</strong>
          <span>Practice Streak</span>
        </div>
      </div>
      <div class="reward-stat-card">
        <span class="reward-stat-icon">✨</span>
        <div>
          <strong>${rewards.stats.catcherTotalCaught || 0}</strong>
          <span>Fireflies Caught</span>
        </div>
      </div>
      <div class="reward-stat-card">
        <span class="reward-stat-icon">⭐</span>
        <div>
          <strong>${totalS}</strong>
          <span>Total Stars</span>
        </div>
      </div>
    </div>
  `;

  const cards = STICKERS.map((s) => {
    const unlocked = rewards.unlockedIds.includes(s.id);
    return `
      <div class="sticker-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
        <div class="sticker-medallion">${unlocked ? s.icon : '🔒'}</div>
        <h4>${s.title}</h4>
        <p>${s.desc}</p>
        <span class="sticker-status">${unlocked ? '✨ Unlocked!' : 'Keep playing!'}</span>
      </div>
    `;
  }).join('');

  return `${summary}<div class="sticker-grid">${cards}</div>`;
}
