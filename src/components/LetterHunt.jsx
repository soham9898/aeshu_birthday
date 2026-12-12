import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { SECRET_WORD, LETTER_SPOTS, MISSED_LINE } from '../letters.js';

// ─────────────────────────────────────────────────────
// The 7 golden letters ✨ — everything about the hunt:
//   • <HiddenLetter spot="gallery" /> — the shiny lil tile a scene
//     hides somewhere. It disappears once she has found it.
//   • <FoundLetter />  — the big moment: the tile flips over, shows
//     its letter, then flies down into the tray.
//   • <LetterTray />   — the 7 lil slots in the bottom-left corner.
//
// App.jsx keeps the list of what she's found. The word, the hiding
// places and all the lines are in src/letters.js.
// ─────────────────────────────────────────────────────

export const LetterContext = createContext({ found: [], find: () => {} });

export const letterOn = (screen) => LETTER_SPOTS.find((s) => s.screen === screen);
export const letterOf = (spot) => SECRET_WORD[spot.nth - 1] ?? '♥';

const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 92 + (i % 3) * 34;
  return {
    id: i,
    sx: `${Math.cos(angle) * dist}px`,
    sy: `${Math.sin(angle) * dist}px`,
    glyph: ['✨', '💛', '⭐'][i % 3],
    delay: 0.75 + (i % 4) * 0.05,
  };
});

// The shiny tile, waiting to be noticed. `className` places it.
export function HiddenLetter({ spot, className = '', delay = 0 }) {
  const { found, find } = useContext(LetterContext);
  if (found.includes(spot)) return null;

  const take = (e) => {
    e.stopPropagation(); // never also taps the photo / card behind it
    find(spot);
  };
  const hush = (e) => e.stopPropagation();

  return (
    <button
      type="button"
      onClick={take}
      onPointerDown={hush}
      onPointerUp={hush}
      onKeyDown={hush}
      aria-label="something shiny… tap it"
      className={`hidden-letter ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <span className="gold-tile hidden-letter__tile">
        <span aria-hidden="true">?</span>
      </span>
    </button>
  );
}

// The 7 slots. Each one fills with gold as she finds its letter.
export function LetterTray({ found, visible }) {
  const [asked, setAsked] = useState(false);
  const total = LETTER_SPOTS.length;
  const left = total - found.length;

  // A tap on the tray tells her how many are still hiding.
  useEffect(() => {
    if (!asked) return;
    const id = setTimeout(() => setAsked(false), 2600);
    return () => clearTimeout(id);
  }, [asked]);

  return (
    <div className={`letter-tray ${visible ? 'letter-tray--on' : ''}`}>
      {asked && (
        <p className="animate-fade-in absolute bottom-full left-0 mb-2 whitespace-nowrap rounded-full border border-gold/30 bg-plum/90 px-4 py-2 font-sans text-xs text-cream">
          {left > 0 ? `${left} more hiding somewhere… 🤫` : 'all 7!! 🥹 keep going…'}
        </p>
      )}
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => setAsked(true)}
        aria-label={`golden letters: ${found.length} of ${total} found`}
        className="flex h-11 items-center gap-1 rounded-full border border-gold/40 bg-plum/80 px-3 backdrop-blur-md"
      >
        {LETTER_SPOTS.map((_, i) => {
          const spot = LETTER_SPOTS.find((s) => s.screen === found[i]);
          return (
            <span
              key={i}
              id={`letter-slot-${i}`}
              className={`letter-slot ${spot ? 'gold-tile letter-slot--in' : ''}`}
            >
              {spot ? letterOf(spot) : ''}
            </span>
          );
        })}
      </button>
    </div>
  );
}

const FLY_MS = 850;

// The moment she finds one. She taps to keep it, and it flies to the tray.
export function FoundLetter({ spot, count, missed, onKeep }) {
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const rootRef = useRef(null);
  const tileRef = useRef(null);
  const timers = useRef([]);

  // Let the flip finish before a tap can send it away.
  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
    const id = setTimeout(() => setReady(true), 1500);
    try {
      navigator.vibrate?.([30, 60, 50]);
    } catch {
      // no vibration motor here — no harm done
    }
    return () => {
      clearTimeout(id);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const keep = () => {
    if (!ready || leaving) return;
    setLeaving(true);

    // Fly from the middle of the screen into its slot in the tray.
    const tile = tileRef.current;
    const slot = document.getElementById(`letter-slot-${count - 1}`);
    if (tile?.animate && slot) {
      const from = tile.getBoundingClientRect();
      const to = slot.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = to.width / from.width;
      tile.animate(
        [
          { transform: 'none' },
          { transform: `translate(${dx * 0.25}px, ${dy * 0.1 - 46}px) scale(0.9)`, offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        ],
        { duration: FLY_MS, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' }
      );
    }
    timers.current.push(setTimeout(onKeep, FLY_MS));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      ref={rootRef}
      onClick={keep}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          keep();
        }
      }}
      aria-label={`u found the letter ${letterOf(spot)}. tap to keep it`}
      className="fixed inset-0 z-[65] flex cursor-pointer flex-col items-center justify-center px-6 text-center outline-none"
    >
      <div
        className={`found-backdrop absolute inset-0 ${leaving ? 'found-backdrop--gone' : ''}`}
        aria-hidden="true"
      />
      <div
        className={`relative flex flex-col items-center transition-opacity duration-300 ${
          leaving ? 'opacity-0' : ''
        }`}
      >
        <p className="cine-rise mb-12 max-w-sm font-sans text-xs uppercase leading-relaxed tracking-[0.35em] text-blush/90 [text-wrap:balance]">
          {missed ? MISSED_LINE : 'wait… u found smth ✨'}
        </p>
      </div>

      <div className="relative">
        <div
          className={`found-rays transition-opacity duration-300 ${leaving ? 'opacity-0' : ''}`}
          aria-hidden="true"
        />
        {!leaving && (
          <div className="absolute left-1/2 top-1/2" aria-hidden="true">
            {SPARKS.map((s) => (
              <span
                key={s.id}
                className="sparkle absolute left-0 top-0 text-lg"
                style={{ animationDelay: `${s.delay}s`, '--sx': s.sx, '--sy': s.sy, opacity: 0 }}
              >
                {s.glyph}
              </span>
            ))}
          </div>
        )}
        <div ref={tileRef} className="found-tile">
          <div className="found-tile__flip">
            <span className="gold-tile found-tile__face" aria-hidden="true">
              ?
            </span>
            <span className="gold-tile found-tile__face found-tile__face--front">
              {letterOf(spot)}
            </span>
          </div>
        </div>
      </div>

      <div
        className={`relative mt-12 flex flex-col items-center transition-opacity duration-300 ${
          leaving ? 'opacity-0' : ''
        }`}
      >
        <p
          className="cine-rise max-w-xs font-script text-2xl leading-snug text-cream [text-wrap:balance] sm:max-w-sm sm:text-3xl"
          style={{ animationDelay: '1.1s' }}
        >
          {spot.line}
        </p>
        <p
          className="cine-rise mt-6 font-sans text-xs tracking-[0.2em] text-gold/80"
          style={{ animationDelay: '1.6s' }}
        >
          {count} / {LETTER_SPOTS.length} · tap to keep it 💛
        </p>
      </div>
    </div>
  );
}
