import { useEffect, useMemo, useState } from 'react';
import { SECRET_WORD, LETTER_SPOTS, LETTERS_SCENE } from '../letters.js';
import { letterOf } from './LetterHunt.jsx';
import CineText from './CineText.jsx';

// ─────────────────────────────────────────────────────
// What do they spell? ✨ — the last scene before the finale.
// All 7 golden letters float in the dark, mixed up. She taps them
// in the right order and each one flies into its slot. Wrong taps
// only shake, with a sweet nudge (and if she's really stuck, the
// right one starts to glow). Then the whole word lights up.
//
// Edit the word and every line in src/letters.js.
// ─────────────────────────────────────────────────────

// Where each letter floats before she taps it (% of the stage + a tilt).
const FLOATING = [
  { x: 18, y: 14, r: -14 },
  { x: 50, y: 6, r: 8 },
  { x: 82, y: 16, r: 16 },
  { x: 33, y: 33, r: 10 },
  { x: 68, y: 36, r: -9 },
  { x: 14, y: 52, r: 12 },
  { x: 86, y: 55, r: -15 },
];

const IDLE_MS = 11000; // no tap for this long? she gets a nudge
const GLOW_AT = 5; // how stuck she has to be before the right one glows

const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const dist = 120 + (i % 4) * 26;
  return {
    id: i,
    sx: `${Math.cos(angle) * dist}px`,
    sy: `${Math.sin(angle) * dist * 0.75}px`,
    glyph: ['✨', '💛', '💗', '⭐'][i % 4],
    delay: (i % 5) * 0.05,
  };
});

export default function LettersScreen({ onNext }) {
  const tiles = useMemo(() => LETTER_SPOTS.map(letterOf), []);
  const [placed, setPlaced] = useState([]); // which tile is in each slot
  const [wrong, setWrong] = useState({ tile: -1, n: 0 });
  const [stuck, setStuck] = useState(0);
  const [lit, setLit] = useState(false); // the whole word is glowing

  const solved = placed.length === SECRET_WORD.length;
  const wanted = SECRET_WORD[placed.length];
  const hintTile =
    stuck >= GLOW_AT ? tiles.findIndex((l, i) => l === wanted && !placed.includes(i)) : -1;

  const tap = (i) => {
    if (solved || placed.includes(i)) return;
    if (tiles[i] === wanted) {
      setPlaced((p) => [...p, i]);
      setStuck((s) => (s >= GLOW_AT ? s : 0));
    } else {
      setWrong((w) => ({ tile: i, n: w.n + 1 }));
      setStuck((s) => s + 1);
    }
  };

  // Thinking for a while? A lil help arrives on its own.
  useEffect(() => {
    if (solved) return;
    const id = setTimeout(() => setStuck((s) => s + 2), IDLE_MS);
    return () => clearTimeout(id);
  }, [placed, stuck, solved]);

  // The last letter lands… a breath… then the whole word lights up.
  useEffect(() => {
    if (!solved) return;
    const id = setTimeout(() => {
      setLit(true);
      try {
        navigator.vibrate?.([70, 110, 100, 400, 70, 110, 100]);
      } catch {
        // no vibration motor here — no harm done
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [solved]);

  const { nudges } = LETTERS_SCENE;
  const nudge = stuck >= GLOW_AT ? nudges[2] : stuck >= 3 ? nudges[1] : stuck >= 1 ? nudges[0] : '';

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-14 text-center sm:px-6 sm:py-16">
      {lit && <div className="flash-burst pointer-events-none absolute inset-0 z-20" aria-hidden="true" />}

      <div className="flex w-full max-w-md flex-col items-center">
        <div className={`transition-opacity duration-700 ${solved ? 'opacity-0' : ''}`}>
          <p className="cine-rise mb-3 font-sans text-xs uppercase tracking-[0.35em] text-blush/80 sm:text-sm">
            {LETTERS_SCENE.kicker}
          </p>
          <CineText
            as="h2"
            text={LETTERS_SCENE.title}
            delay={0.3}
            className="text-glow-gold font-serif text-3xl font-semibold text-ivory sm:text-5xl"
          />
        </div>

        {/* The stage: 7 floating letters above, 7 empty slots below */}
        <div className={`letters-stage ${lit ? 'letters-stage--lit' : ''}`}>
          {tiles.map((_, i) => (
            <span
              key={`slot-${i}`}
              className="letters-slot"
              style={{ '--col': i - (tiles.length - 1) / 2 }}
              aria-hidden="true"
            />
          ))}

          {lit && (
            <div className="absolute left-1/2 top-[42%] z-20" aria-hidden="true">
              <div className="flare-burst" />
              {SPARKS.map((s) => (
                <span
                  key={s.id}
                  className="sparkle absolute left-0 top-0 text-xl"
                  style={{ animationDelay: `${s.delay}s`, '--sx': s.sx, '--sy': s.sy }}
                >
                  {s.glyph}
                </span>
              ))}
            </div>
          )}

          {tiles.map((letter, i) => {
            const slot = placed.indexOf(i);
            const inSlot = slot >= 0;
            const f = FLOATING[i % FLOATING.length];
            return (
              <button
                key={i}
                type="button"
                onClick={() => tap(i)}
                disabled={inSlot}
                aria-label={inSlot ? `${letter}, placed` : `letter ${letter}`}
                className={`letters-tile ${inSlot ? 'letters-tile--placed' : ''}`}
                style={
                  inSlot
                    ? { '--col': slot - (tiles.length - 1) / 2, '--order': slot }
                    : { left: `${f.x}%`, top: `${f.y}%`, '--tilt': `${f.r}deg`, '--order': i }
                }
              >
                {/* New key per wrong tap → the shake plays again */}
                <span
                  key={wrong.tile === i ? wrong.n : 'calm'}
                  className={`block ${wrong.tile === i && !inSlot ? 'animate-gate-shake' : ''}`}
                >
                  <span className={`letters-tile__float ${hintTile === i ? 'letters-tile__float--hint' : ''}`}>
                    <span className="gold-tile letters-tile__face">{letter}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {!solved ? (
          <p
            key={nudge || 'hint'}
            aria-live="polite"
            className="cine-rise min-h-[4rem] max-w-xs font-script text-2xl leading-snug text-blush"
            style={{ animationDelay: nudge ? '0s' : '1.4s' }}
          >
            {nudge || LETTERS_SCENE.hint}
          </p>
        ) : (
          <div className="flex min-h-[4rem] flex-col items-center">
            {lit && (
              <>
                <CineText
                  as="p"
                  text={LETTERS_SCENE.solved}
                  delay={1.2}
                  step={0.16}
                  className="max-w-xs font-serif text-xl italic leading-relaxed text-ivory [text-wrap:balance] sm:max-w-sm sm:text-2xl"
                />
                <p
                  className="cine-rise mt-5 max-w-xs font-script text-2xl leading-snug text-gold [text-wrap:balance] sm:max-w-sm sm:text-3xl"
                  style={{ animationDelay: '3.8s' }}
                >
                  {LETTERS_SCENE.closing}
                </p>
                <div className="cine-rise mt-9" style={{ animationDelay: '5.4s' }}>
                  <button
                    onClick={onNext}
                    className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
                  >
                    {LETTERS_SCENE.button}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
