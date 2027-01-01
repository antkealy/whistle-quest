// Book Companion — Custom Song Builder for "Your Guide to Playing the Original Irish Whistle"
import { WHISTLE_NOTES, NOTES_BY_ID } from './notes.js';
import { renderSongStaffSVG } from './staff.js';

const BOOK_STORAGE_KEY = 'whistle_quest_book_songs_v1';
const BADGE_CHOICES = ['📖', '☘️', '🎵', '🦊', '🐰', '🍊', '🦔', '🐿️', '⭐', '🌈'];

// Flexible token lookup: supports D..G', F or F# (D major default), D2/D5, and Irish ABC lowercase d/e/f/g
const TOKEN_TO_NOTE_ID = {
  D: 'D4',
  D1: 'D4',
  D4: 'D4',
  E: 'E4',
  E1: 'E4',
  E4: 'E4',
  F: 'F#4',
  'F#': 'F#4',
  'F♯': 'F#4',
  F1: 'F#4',
  'F#1': 'F#4',
  'F#4': 'F#4',
  G: 'G4',
  G1: 'G4',
  G4: 'G4',
  A: 'A4',
  A1: 'A4',
  A4: 'A4',
  B: 'B4',
  B1: 'B4',
  B4: 'B4',
  C: 'C#5',
  'C#': 'C#5',
  'C♯': 'C#5',
  C1: 'C#5',
  'C#1': 'C#5',
  'C#5': 'C#5',
  "D'": 'D5',
  D2: 'D5',
  D5: 'D5',
  "E'": 'E5',
  E2: 'E5',
  E5: 'E5',
  "F'": 'F#5',
  "F#'": 'F#5',
  "F♯'": 'F#5',
  F2: 'F#5',
  'F#2': 'F#5',
  'F#5': 'F#5',
  "G'": 'G5',
  G2: 'G5',
  G5: 'G5'
};

const LOWERCASE_HIGH = {
  d: 'D5',
  e: 'E5',
  f: 'F#5',
  'f#': 'F#5',
  g: 'G5'
};

export function parseBookNotation(text) {
  const cleaned = String(text || '')
    .replace(/[|,\n\r\t]+/g, ' ')
    .trim();
  if (!cleaned) return { notes: [], unknown: [] };

  const tokens = cleaned.split(/\s+/);
  const notes = [];
  const unknown = [];

  for (const raw of tokens) {
    const [pitchPart, beatPart] = raw.split(':');
    let beats = Number(beatPart);
    if (!Number.isFinite(beats) || beats <= 0 || beats > 8) beats = 1;

    const normalizedPitch = pitchPart.replace(/[’`]/g, "'");
    let noteId = LOWERCASE_HIGH[normalizedPitch];
    if (!noteId) {
      noteId = TOKEN_TO_NOTE_ID[normalizedPitch.toUpperCase()];
    }

    if (noteId && NOTES_BY_ID[noteId]) {
      notes.push({ note: noteId, beats });
    } else {
      unknown.push(raw);
    }
  }

  return { notes, unknown };
}

export function formatBookNotation(notes) {
  return (notes || [])
    .map((item) => {
      const meta = NOTES_BY_ID[item.note];
      if (!meta) return '';
      const token = meta.label.replace('♯', '#');
      return item.beats && item.beats !== 1 ? `${token}:${item.beats}` : token;
    })
    .filter(Boolean)
    .join(' ');
}

export function loadBookSongs() {
  try {
    const raw = localStorage.getItem(BOOK_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveBookSongs(songs) {
  try {
    localStorage.setItem(BOOK_STORAGE_KEY, JSON.stringify(songs));
  } catch {
    // Ignore storage quota issues
  }
}

export class BookBuilderController {
  constructor({ rootEl, audio, onSongsChanged, onPlayCustomSong }) {
    this.rootEl = rootEl;
    this.audio = audio;
    this.onSongsChanged = onSongsChanged;
    this.onPlayCustomSong = onPlayCustomSong;

    this.songs = loadBookSongs();
    this.editingId = null;
    this.title = '';
    this.badge = '📖';
    this.bpm = 88;
    this.selectedBeats = 1;
    this.notationText = 'D E F# G A:2 B:2 D\':4';
    this.statusMsg = '';
    this.previewTimers = [];
  }

  getSongsAsQuests() {
    return this.songs.map((s) => ({
      ...s,
      worldId: 'world-book',
      type: 'song',
      difficulty: 'My Book Song',
      tip: s.tip || 'A custom tune from "Your Guide to Playing the Original Irish Whistle"! Tap any note to hear it.'
    }));
  }

  stopPreview() {
    this.previewTimers.forEach(clearTimeout);
    this.previewTimers = [];
  }

  _playPreview() {
    this.stopPreview();
    const { notes } = parseBookNotation(this.notationText);
    if (!notes.length) {
      this.statusMsg = 'Add at least one note above to preview!';
      this.render();
      return;
    }

    const secPerBeat = 60 / this.bpm;
    let ms = 40;
    notes.forEach((item) => {
      const dur = item.beats * secPerBeat;
      const t = setTimeout(() => {
        this.audio.playNote(item.note, Math.max(0.18, dur * 0.88));
      }, ms);
      this.previewTimers.push(t);
      ms += dur * 1000;
    });
  }

  _saveCurrent(andPlay = false) {
    this.stopPreview();
    const { notes, unknown } = parseBookNotation(this.notationText);
    if (!notes.length) {
      this.statusMsg = '⚠️ Please add at least one whistle note before saving!';
      this.render();
      return;
    }

    const cleanTitle = this.title.trim() || `My Book Tune #${this.songs.length + 1}`;
    const notesUsed = Array.from(new Set(notes.map((n) => n.note)));
    const id = this.editingId || `book-${Date.now()}`;

    const songObj = {
      id,
      title: cleanTitle,
      badge: this.badge,
      bpm: this.bpm,
      notesUsed,
      notes
    };

    const existingIdx = this.songs.findIndex((s) => s.id === id);
    if (existingIdx >= 0) {
      this.songs[existingIdx] = songObj;
    } else {
      this.songs.unshift(songObj);
    }

    saveBookSongs(this.songs);
    this.editingId = null;
    this.statusMsg = unknown.length
      ? `✅ Saved "${cleanTitle}"! (Skipped unrecognized tokens: ${unknown.join(', ')})`
      : `✅ Saved "${cleanTitle}" to your Book Songs!`;

    this.onSongsChanged(this.songs);
    this.render();

    if (andPlay) {
      this.onPlayCustomSong(songObj.id);
    }
  }

  _loadForEdit(songId) {
    const found = this.songs.find((s) => s.id === songId);
    if (!found) return;
    this.editingId = found.id;
    this.title = found.title;
    this.badge = found.badge || '📖';
    this.bpm = found.bpm || 88;
    this.notationText = formatBookNotation(found.notes);
    this.statusMsg = `✏️ Editing "${found.title}" — make your changes and click Save!`;
    this.render();
    this.rootEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  _deleteSong(songId) {
    this.songs = this.songs.filter((s) => s.id !== songId);
    if (this.editingId === songId) this.editingId = null;
    saveBookSongs(this.songs);
    this.statusMsg = '🗑️ Removed song from My Book Songs.';
    this.onSongsChanged(this.songs);
    this.render();
  }

  render() {
    const { notes, unknown } = parseBookNotation(this.notationText);

    const badgeBtns = BADGE_CHOICES.map(
      (b) =>
        `<button type="button" class="badge-pick-btn ${this.badge === b ? 'is-selected' : ''}" data-pick-badge="${b}">${b}</button>`
    ).join('');

    const paletteBtns = WHISTLE_NOTES.map(
      (n) => `
        <button type="button" class="note-pad-btn book-palette-btn" data-add-note="${n.id}" style="background:${n.color}">
          <span>${n.label}</span>
          <span class="pad-sub">${n.octave === 2 ? 'High' : 'Low'}</span>
        </button>
      `
    ).join('');

    const savedListHTML =
      this.songs.length > 0
        ? this.songs
            .map(
              (s) => `
            <div class="saved-book-row">
              <div class="saved-book-info">
                <span class="saved-book-badge">${s.badge || '📖'}</span>
                <div>
                  <strong>${s.title}</strong>
                  <div class="muted small">${s.notes.length} notes • ${s.bpm} BPM</div>
                </div>
              </div>
              <div class="saved-book-actions">
                <button type="button" class="btn btn-primary" data-play-book="${s.id}">▶️ Play</button>
                <button type="button" class="btn btn-soft" data-edit-book="${s.id}">✏️ Edit</button>
                <button type="button" class="btn btn-soft" data-del-book="${s.id}" title="Delete song">🗑️</button>
              </div>
            </div>
          `
            )
            .join('')
        : `<p class="muted">No book songs saved yet! Tap notes above (or type a tune from her book) and click <strong>Save &amp; Play</strong>.</p>`;

    this.rootEl.innerHTML = `
      <div class="card book-hero">
        <h2>📖 Book Companion — My Tune Builder</h2>
        <p class="muted">
          Turn any song from <em>Your Guide to Playing the Original Irish Whistle</em> into an interactive game!
          Tap colorful notes below or type letters directly (in Key of D, <code>F</code> means <code>F♯</code>, <code>C</code> means <code>C♯</code>, and <code>D' E' F#' G'</code> are the high notes!).
        </p>
      </div>

      <div class="card book-editor-card">
        <div class="book-form-row">
          <label class="book-field book-title-field">
            <span>Song Title (e.g., Page 12 — Irish Lullaby)</span>
            <input id="book-title-input" type="text" maxlength="60" placeholder="Enter tune name from your book..." value="${this.title.replace(/"/g, '&quot;')}" />
          </label>

          <div class="book-field">
            <span>Speed (BPM)</span>
            <div class="segmented">
              <button type="button" class="seg-btn ${this.bpm === 76 ? 'is-active' : ''}" data-book-bpm="76">🐢 Slow</button>
              <button type="button" class="seg-btn ${this.bpm === 88 ? 'is-active' : ''}" data-book-bpm="88">🦊 Cozy</button>
              <button type="button" class="seg-btn ${this.bpm === 108 ? 'is-active' : ''}" data-book-bpm="108">🐇 Lively</button>
            </div>
          </div>
        </div>

        <div class="book-field" style="margin-top:12px;">
          <span>Choose a Badge Icon</span>
          <div class="badge-picker-row">${badgeBtns}</div>
        </div>

        <div class="book-palette-section">
          <div class="book-palette-head">
            <span class="control-label">1. Pick Note Length, then Tap Notes to Add:</span>
            <div class="segmented">
              <button type="button" class="seg-btn ${this.selectedBeats === 1 ? 'is-active' : ''}" data-book-beats="1">Walk (1)</button>
              <button type="button" class="seg-btn ${this.selectedBeats === 2 ? 'is-active' : ''}" data-book-beats="2">Slow (2)</button>
              <button type="button" class="seg-btn ${this.selectedBeats === 3 ? 'is-active' : ''}" data-book-beats="3">Long (3)</button>
              <button type="button" class="seg-btn ${this.selectedBeats === 4 ? 'is-active' : ''}" data-book-beats="4">Hold (4)</button>
            </div>
          </div>
          <div class="note-btn-row">${paletteBtns}</div>
        </div>

        <div class="book-text-section">
          <div class="book-palette-head">
            <label for="book-notation-input" class="control-label">2. Or Type / Edit Notes Directly (add <code>:2</code> or <code>:4</code> for longer notes):</label>
            <div class="control-actions">
              <button type="button" id="btn-book-undo" class="btn btn-soft">↩️ Undo</button>
              <button type="button" id="btn-book-clear" class="btn btn-soft">🧹 Clear</button>
            </div>
          </div>
          <textarea id="book-notation-input" rows="2" placeholder="Example: D E F# G A:2 B:2 D':4">${this.notationText}</textarea>
          ${
            unknown.length
              ? `<div class="book-warn">⚠️ Unrecognized note(s): <strong>${unknown.join(', ')}</strong> — use D, E, F#, G, A, B, C#, D', E', F#', G'</div>`
              : ''
          }
        </div>

        <div class="book-preview-section">
          <div class="book-palette-head">
            <span class="control-label">3. Live Staff Preview (${notes.length} note${notes.length === 1 ? '' : 's'}):</span>
            <div class="control-actions">
              <button type="button" id="btn-book-preview" class="btn btn-gold">🔊 Preview Tune</button>
              <button type="button" id="btn-book-save" class="btn btn-soft">💾 Save</button>
              <button type="button" id="btn-book-save-play" class="btn btn-primary">☘️ Save &amp; Play!</button>
            </div>
          </div>
          <div class="staff-scroll-container">
            ${
              notes.length
                ? renderSongStaffSVG({ notes, activeIndex: -1, completedCount: 0, trainingLevel: 1 })
                : '<p class="muted" style="padding:18px; text-align:center;">Tap notes above or type notes to see your sheet music appear here!</p>'
            }
          </div>
          ${this.statusMsg ? `<p class="book-status-msg">${this.statusMsg}</p>` : ''}
        </div>
      </div>

      <div class="card book-saved-card">
        <div class="book-palette-head" style="margin-bottom:12px;">
          <h3 style="margin:0; color:var(--forest-deep);">📚 My Saved Book Songs (${this.songs.length})</h3>
          <div class="control-actions">
            <button type="button" id="btn-book-export" class="btn btn-soft">📋 Copy Backup</button>
            <button type="button" id="btn-book-import" class="btn btn-soft">📥 Import Backup</button>
          </div>
        </div>
        <div class="saved-book-list">${savedListHTML}</div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const titleInput = this.rootEl.querySelector('#book-title-input');
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        this.title = titleInput.value;
      });
    }

    const notationInput = this.rootEl.querySelector('#book-notation-input');
    if (notationInput) {
      notationInput.addEventListener('input', () => {
        this.notationText = notationInput.value;
        // Re-render only the preview staff cleanly on blur or pause? Keep typing snappy: update preview inline!
        this._refreshPreviewOnly();
      });
    }

    this.rootEl.querySelectorAll('[data-pick-badge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.badge = btn.dataset.pickBadge;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-book-bpm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.bpm = Number(btn.dataset.bookBpm);
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-book-beats]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedBeats = Number(btn.dataset.bookBeats);
        this.render();
      });
    });

    this.rootEl.querySelectorAll('[data-add-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nid = btn.dataset.addNote;
        const meta = NOTES_BY_ID[nid];
        if (!meta) return;
        this.audio.playNote(nid, 0.4);
        const token = meta.label.replace('♯', '#');
        const piece = this.selectedBeats === 1 ? token : `${token}:${this.selectedBeats}`;
        this.notationText = this.notationText.trim() ? `${this.notationText.trim()} ${piece}` : piece;
        this.statusMsg = '';
        this.render();
      });
    });

    this.rootEl.querySelector('#btn-book-undo')?.addEventListener('click', () => {
      const parts = this.notationText.trim().split(/\s+/).filter(Boolean);
      parts.pop();
      this.notationText = parts.join(' ');
      this.render();
    });

    this.rootEl.querySelector('#btn-book-clear')?.addEventListener('click', () => {
      this.notationText = '';
      this.editingId = null;
      this.statusMsg = '';
      this.render();
    });

    this.rootEl.querySelector('#btn-book-preview')?.addEventListener('click', () => this._playPreview());
    this.rootEl.querySelector('#btn-book-save')?.addEventListener('click', () => this._saveCurrent(false));
    this.rootEl.querySelector('#btn-book-save-play')?.addEventListener('click', () => this._saveCurrent(true));

    this.rootEl.querySelectorAll('[data-play-book]').forEach((btn) => {
      btn.addEventListener('click', () => this.onPlayCustomSong(btn.dataset.playBook));
    });
    this.rootEl.querySelectorAll('[data-edit-book]').forEach((btn) => {
      btn.addEventListener('click', () => this._loadForEdit(btn.dataset.editBook));
    });
    this.rootEl.querySelectorAll('[data-del-book]').forEach((btn) => {
      btn.addEventListener('click', () => this._deleteSong(btn.dataset.delBook));
    });

    this.rootEl.querySelector('#btn-book-export')?.addEventListener('click', async () => {
      const data = JSON.stringify(this.songs);
      try {
        await navigator.clipboard.writeText(data);
        this.statusMsg = '📋 Copied all saved Book Songs backup to your clipboard!';
      } catch {
        window.prompt('Copy your Book Songs backup text:', data);
      }
      this.render();
    });

    this.rootEl.querySelector('#btn-book-import')?.addEventListener('click', () => {
      const raw = window.prompt('Paste your saved Book Songs backup JSON:');
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error('Invalid format');
        const valid = parsed.filter((s) => s && s.title && Array.isArray(s.notes) && s.notes.length > 0);
        this.songs = [...valid, ...this.songs.filter((ex) => !valid.some((v) => v.id === ex.id))];
        saveBookSongs(this.songs);
        this.onSongsChanged(this.songs);
        this.statusMsg = `📥 Imported ${valid.length} book song(s)!`;
      } catch {
        this.statusMsg = '⚠️ Could not import backup—please paste valid backup text.';
      }
      this.render();
    });
  }

  _refreshPreviewOnly() {
    const { notes } = parseBookNotation(this.notationText);
    const previewWrap = this.rootEl.querySelector('.book-preview-section .staff-scroll-container');
    if (previewWrap) {
      previewWrap.innerHTML = notes.length
        ? renderSongStaffSVG({ notes, activeIndex: -1, completedCount: 0, trainingLevel: 1 })
        : '<p class="muted" style="padding:18px; text-align:center;">Tap notes above or type notes to see your sheet music appear here!</p>';
    }
  }
}
