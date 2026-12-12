// ─────────────────────────────────────────────────────
// Remembers where she is in the story 🔖
//
// If her phone reloads the page (say, while she's off looking for
// her gift), she gets a "welcome back" card and carries on from the
// same chapter, with her golden letters kept. It's saved only on
// her own phone, and forgotten after a day.
// ─────────────────────────────────────────────────────

const KEY = 'aeshu_progress';
const KEEP_MS = 24 * 60 * 60 * 1000;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object' && Date.now() - saved.at < KEEP_MS) return saved;
  } catch {
    /* private mode or nothing saved — she simply starts from the top */
  }
  return {};
}

let progress = load();

export const getProgress = () => progress;

export function saveProgress(changes) {
  progress = { ...progress, ...changes, at: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* private mode — no harm done */
  }
}

export function clearProgress() {
  progress = {};
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* private mode — no harm done */
  }
}
