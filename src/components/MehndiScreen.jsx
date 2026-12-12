import { useCallback, useEffect, useRef, useState } from 'react';
import { MEHNDI_NAME, MEHNDI_WORDS as W } from '../mehndi.js';
import {
  VIEW_TOP,
  VIEW_W,
  VIEW_H,
  NAME_SPOTS,
  FRESH_HENNA,
  DARK_HENNA,
  drawHand,
  drawMehndi,
  drawName,
  mehndiStrokes,
} from '../mehndiArt.js';
import CineText from './CineText.jsx';
import { HiddenLetter } from './LetterHunt.jsx';

// ─────────────────────────────────────────────────────
// Find my name in ur mehndi 🤲 — played in four beats:
//   1. "give me ur hand" — she taps to put her hand in yours.
//   2. The bridal mehndi draws itself, stroke by stroke.
//   3. She slides a magnifying glass over it to find the name.
//      Thandu → garam, and her phone buzzes as she gets close.
//   4. Found! The name glows gold, and the stain turns dark —
//      "the darker the mehndi, the deeper the luv".
//
// Edit the name and every line in src/mehndi.js. The drawing
// itself is in src/mehndiArt.js.
// ─────────────────────────────────────────────────────

const DETAIL = 3; // canvas pixels per drawing unit (so it's crisp under the glass)
const DRAW_MS = 5600; // how long the mehndi takes to draw itself
const HELP_AFTER_MS = 16000; // still looking? offer to show her

const LENS = 128; // the glass, in screen pixels
const ZOOM = 2.5;
const FINGER_UP = 88; // the glass floats this far above her fingertip…
const FINGER_LEFT = 24; // …and a lil to the left, like holding its handle
const GLIDE = 0.28; // how quickly the glass follows her finger

// How close (in drawing units) counts as each temperature
const HEAT = [155, 88, 40];
const FOUND_WITHIN = 24;
const HOLD_STILL_MS = 750; // look right at it for this long = found

const HEAT_BUZZ = [0, 15, 30, [45, 70, 45]];
const HEAT_COLORS = ['#9ec9e8', '#f5c842', '#ff9a4d', '#ff5a5a'];
const RING = 2 * Math.PI * 47; // the glass's progress ring (svg units)

const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function buzz(pattern) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // no vibration motor here — the words still tell her
  }
}

function artContext(canvas) {
  canvas.width = VIEW_W * DETAIL;
  canvas.height = VIEW_H * DETAIL;
  const ctx = canvas.getContext('2d');
  ctx.scale(DETAIL, DETAIL);
  ctx.translate(0, -VIEW_TOP);
  return ctx;
}

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 34 + (i % 3) * 16;
  return {
    id: i,
    sx: `${Math.cos(angle) * dist}px`,
    sy: `${Math.sin(angle) * dist}px`,
    glyph: ['✨', '💛', '❤️'][i % 3],
    delay: (i % 4) * 0.06,
  };
});

export default function MehndiScreen({ onNext }) {
  // 'ask' → 'drawing' → 'search' → 'found' (name glows) → 'dark' (stain deepens) → 'done'
  const [phase, setPhase] = useState('ask');
  const [heat, setHeat] = useState(-1); // -1 = she hasn't touched the glass yet
  const [help, setHelp] = useState(false);
  const [spot] = useState(() => NAME_SPOTS[Math.floor(Math.random() * NAME_SPOTS.length)]);

  const stageRef = useRef(null);
  const handRef = useRef(null);
  const freshRef = useRef(null);
  const darkRef = useRef(null);
  const goldRef = useRef(null);
  const lensRef = useRef(null);
  const glassRef = useRef(null);
  const ringRef = useRef(null);
  const endRef = useRef(null);
  const aim = useRef(null); // where the glass is heading (stage pixels)

  // Her bare hand is there from the start.
  useEffect(() => {
    drawHand(artContext(handRef.current));
  }, []);

  // ── Beat 2: the mehndi draws itself ──
  useEffect(() => {
    if (phase !== 'drawing') return;
    let raf = 0;
    let gone = false;

    const begin = () => {
      if (gone) return;
      const fresh = artContext(freshRef.current);
      const total = mehndiStrokes(spot).length;
      let drawn = 0;
      let start = 0;
      const tick = (now) => {
        start ||= now;
        const t = prefersCalm() ? 1 : Math.min(1, (now - start) / DRAW_MS);
        const upTo = Math.ceil(total * t);
        if (upTo > drawn) {
          drawMehndi(fresh, spot, MEHNDI_NAME, FRESH_HENNA, drawn, upTo);
          drawn = upTo;
        }
        if (t < 1) {
          raf = requestAnimationFrame(tick);
          return;
        }
        // Get the dark stain and the golden name ready underneath, unseen.
        drawMehndi(artContext(darkRef.current), spot, MEHNDI_NAME, DARK_HENNA);
        drawName(artContext(goldRef.current), spot, MEHNDI_NAME, '#ffe07a', '#5a1208');
        setPhase('search');
      };
      raf = requestAnimationFrame(tick);
    };

    // The name is written in the site's handwriting font, so wait for it
    // (but never for more than a moment if her internet is slow).
    const font = document.fonts?.load?.('700 20px "Dancing Script"', MEHNDI_NAME);
    Promise.race([font, new Promise((r) => setTimeout(r, 1500))]).then(begin, begin);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, [phase, spot]);

  // ── Beat 3: the magnifying glass ──
  useEffect(() => {
    if (phase !== 'search') return;
    const stage = stageRef.current;
    const lens = lensRef.current;
    const glass = glassRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    glass.width = glass.height = LENS * dpr;
    const g = glass.getContext('2d');

    const size = () => ({ w: stage.clientWidth, h: stage.clientHeight });
    // It waits by her thumb until she touches it.
    let { w, h } = size();
    const rest = { x: w * 0.84, y: h * 0.6 };
    const at = { ...rest };
    aim.current = null;

    let raf = 0;
    let last = performance.now();
    let held = 0;
    let level = -1;

    const tick = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      ({ w, h } = size());
      const unit = w / VIEW_W; // screen pixels per drawing unit
      const to = aim.current ?? rest;
      const ease = 1 - (1 - GLIDE) ** (dt / 16.7);
      at.x += (to.x - at.x) * ease;
      at.y += (to.y - at.y) * ease;
      lens.style.transform = `translate(${at.x - LENS / 2}px, ${at.y - LENS / 2}px)`;

      // What she sees through the glass: the same drawing, bigger
      const src = LENS / ZOOM / unit; // in drawing units
      const sx = (at.x / unit - src / 2) * DETAIL;
      const sy = (at.y / unit - src / 2) * DETAIL;
      g.fillStyle = '#2a1822';
      g.fillRect(0, 0, glass.width, glass.height);
      [handRef.current, freshRef.current].forEach((layer) =>
        g.drawImage(layer, sx, sy, src * DETAIL, src * DETAIL, 0, 0, glass.width, glass.height)
      );

      if (aim.current) {
        const d = Math.hypot(at.x / unit - spot.x, at.y / unit + VIEW_TOP - spot.y);
        const next = d > HEAT[0] ? 0 : d > HEAT[1] ? 1 : d > HEAT[2] ? 2 : 3;
        if (next !== level) {
          if (next > level) buzz(HEAT_BUZZ[next]);
          level = next;
          setHeat(next);
        }
        held = d < FOUND_WITHIN ? held + dt : Math.max(0, held - dt * 2);
        ringRef.current.style.strokeDashoffset = RING * (1 - Math.min(1, held / HOLD_STILL_MS));
        if (held >= HOLD_STILL_MS) {
          setPhase('found');
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const helpId = setTimeout(() => setHelp(true), HELP_AFTER_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(helpId);
    };
  }, [phase, spot]);

  const moveGlass = useCallback((e) => {
    const box = stageRef.current.getBoundingClientRect();
    const clamp = (v, max) => Math.min(max, Math.max(0, v));
    aim.current = {
      x: clamp(e.clientX - box.left - FINGER_LEFT, box.width),
      y: clamp(e.clientY - box.top - FINGER_UP, box.height),
    };
  }, []);

  // She gave up 🙈 — the glass glides over to the name by itself.
  const showMe = () => {
    const unit = stageRef.current.clientWidth / VIEW_W;
    aim.current = { x: spot.x * unit, y: (spot.y - VIEW_TOP) * unit };
    setHelp(false);
  };

  // ── Beat 4: found → the stain deepens → on to the pheras ──
  useEffect(() => {
    if (phase === 'found') {
      buzz([70, 110, 100, 300, 70, 110, 100]);
      const id = setTimeout(() => setPhase('dark'), 3000);
      return () => clearTimeout(id);
    }
    if (phase === 'dark') {
      const id = setTimeout(() => setPhase('done'), 4600);
      return () => clearTimeout(id);
    }
    if (phase === 'done') {
      const id = setTimeout(
        () => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
        700
      );
      return () => clearTimeout(id);
    }
  }, [phase]);

  const searching = phase === 'search';
  const found = phase === 'found' || phase === 'dark' || phase === 'done';
  const stained = phase === 'dark' || phase === 'done';
  const origin = `${(spot.x / VIEW_W) * 100}% ${((spot.y - VIEW_TOP) / VIEW_H) * 100}%`;

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-6 text-center sm:px-6 sm:py-10">
      {/* What's happening right now, above her hand */}
      <div
        className={`mehndi-words flex min-h-[6.5rem] w-full max-w-md flex-col items-center justify-end ${
          phase === 'found' ? 'mehndi-words--over' : ''
        }`}
      >
        <p className="cine-rise mb-2 font-sans text-xs uppercase tracking-[0.35em] text-blush/80">
          {W.kicker}
        </p>
        {phase === 'ask' || phase === 'drawing' ? (
          <>
            <CineText
              as="h2"
              text={W.title}
              delay={0.3}
              className="text-glow-gold font-serif text-3xl font-semibold text-ivory sm:text-5xl"
            />
            <p
              key={phase}
              className="cine-rise mt-2 font-script text-xl text-blush sm:text-2xl"
              style={{ animationDelay: phase === 'ask' ? '0.9s' : '0.2s' }}
            >
              {phase === 'ask' ? W.intro : W.drawing}
            </p>
          </>
        ) : searching ? (
          <p key="task" className="cine-rise max-w-sm font-serif text-lg italic leading-snug text-ivory [text-wrap:balance] sm:text-xl">
            {W.task}
          </p>
        ) : (
          <CineText
            key="found"
            as="h2"
            text={W.found}
            className="text-glow-gold font-serif text-3xl font-semibold text-ivory sm:text-5xl"
          />
        )}
      </div>

      {/* ── Her hand ── */}
      <div
        ref={stageRef}
        onPointerDown={
          searching
            ? (e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                moveGlass(e);
              }
            : undefined
        }
        onPointerMove={searching ? (e) => e.buttons > 0 && moveGlass(e) : undefined}
        onContextMenu={(e) => e.preventDefault()}
        className={`mehndi-stage cine-rise mt-3 ${searching ? 'mehndi-stage--search' : ''}`}
        style={{ animationDelay: '0.6s' }}
      >
        <div
          role="img"
          aria-label="a hand covered in bridal mehndi, with a name hidden inside the design"
          className={`mehndi-hand ${phase === 'ask' ? 'mehndi-hand--waiting' : ''} ${
            phase === 'found' ? 'mehndi-hand--close' : ''
          }`}
          style={{ transformOrigin: origin }}
        >
          <canvas ref={handRef} className="mehndi-layer" />
          <canvas ref={freshRef} className={`mehndi-layer mehndi-fresh ${stained ? 'opacity-0' : ''}`} />
          <canvas ref={darkRef} className={`mehndi-layer mehndi-dark ${stained ? '' : 'opacity-0'}`} />
          <canvas ref={goldRef} className={`mehndi-layer mehndi-gold ${found ? 'mehndi-gold--on' : ''}`} />

          {phase === 'found' && (
            <div
              className="pointer-events-none absolute"
              style={{ left: origin.split(' ')[0], top: origin.split(' ')[1] }}
              aria-hidden="true"
            >
              {SPARKS.map((s) => (
                <span
                  key={s.id}
                  className="sparkle absolute left-0 top-0 text-[0.6rem]"
                  style={{ animationDelay: `${s.delay}s`, '--sx': s.sx, '--sy': s.sy }}
                >
                  {s.glyph}
                </span>
              ))}
            </div>
          )}
        </div>

        {phase === 'done' && (
          <HiddenLetter spot="mehndi" className="left-1/2 top-[58%] -ml-6 -mt-6" delay={2.2} />
        )}

        {/* The magnifying glass */}
        <div ref={lensRef} className={`lens ${searching ? 'lens--on' : ''}`} aria-hidden="true">
          <div className={`lens__body ${heat < 0 ? 'lens__wiggle' : ''}`}>
            <span className="lens__handle" />
            <canvas ref={glassRef} className="lens__glass" />
            <span className="lens__shine" />
            <svg viewBox="0 0 100 100" className="lens__ring">
              <circle cx="50" cy="50" r="47" className="lens__rim" />
              <circle
                ref={ringRef}
                cx="50"
                cy="50"
                r="47"
                className="lens__progress"
                strokeDasharray={RING}
                strokeDashoffset={RING}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* ── Below her hand ── */}
      <div
        ref={endRef}
        className="mt-4 flex min-h-[6rem] w-full max-w-md flex-col items-center justify-start"
      >
        {phase === 'ask' && (
          <div className="cine-rise" style={{ animationDelay: '1.4s' }}>
            <button
              onClick={() => setPhase('drawing')}
              className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
            >
              {W.start}
            </button>
          </div>
        )}

        {searching && (
          <>
            <p
              key={heat}
              aria-live="polite"
              className="animate-fade-in font-script text-2xl"
              style={{ color: heat < 0 ? '#f2a0b0' : HEAT_COLORS[heat] }}
            >
              {heat < 0 ? W.how : W.heat[heat]}
            </p>
            {/* How hot it is, at a glance */}
            <div className="heat-bar mt-2" aria-hidden="true">
              <span style={{ transform: `scaleX(${Math.max(0.04, (heat + 1) / 4)})` }} />
            </div>
            {help && (
              <button
                onClick={showMe}
                className="cine-rise mt-3 font-sans text-xs text-cream/50 underline decoration-cream/30 underline-offset-4 transition-colors hover:text-cream/80"
              >
                {W.help}
              </button>
            )}
          </>
        )}

        {stained && (
          <>
            <p
              className="cine-rise max-w-xs font-serif text-base italic leading-snug text-cream [text-wrap:balance] sm:text-lg"
              style={{ animationDelay: '1.3s' }}
            >
              {W.saying}
            </p>
            <p
              className="cine-rise mt-1 font-script text-2xl leading-snug text-blush sm:text-3xl"
              style={{ animationDelay: '3.2s' }}
            >
              {W.after}
            </p>
          </>
        )}
        {phase === 'done' && (
          <div className="cine-rise mb-16 mt-5" style={{ animationDelay: '0.5s' }}>
            <button
              onClick={onNext}
              className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-6 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
            >
              {W.button}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
