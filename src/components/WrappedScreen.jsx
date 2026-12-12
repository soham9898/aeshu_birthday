import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  TOGETHER_SINCE,
  FULL_MOONS,
  PICS,
  VIDEOS,
  SNAP_STREAK,
  SNAP_STREAK_CHECKED_ON,
  TOP_MOMENTS,
  CARDS,
} from '../wrapped.js';
import { HiddenLetter } from './LetterHunt.jsx';

// ─────────────────────────────────────────────────────
// Us, wrapped 📊 — your story in numbers, played like phone
// "stories": one full-screen card at a time, each one building up
// before it lands. They move on by themselves; she can tap to go
// on, tap the left side to go back, and hold to pause.
//
// Edit the numbers and every line in src/wrapped.js.
// ─────────────────────────────────────────────────────

const DAY_MS = 24 * 60 * 60 * 1000;
const HOLD_MS = 220; // longer than this is a hold (pause), not a tap
const TAP_GAP_MS = 350; // an accidental double tap only counts once

const prefersCalm = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.max(0, Math.round((midnight(b) - midnight(a)) / DAY_MS));
const localDay = (iso) => new Date(`${iso}T00:00:00`);
const pretty = (n) => n.toLocaleString('en-IN');

// Everything that depends on the day she opens it.
function countUs() {
  const today = new Date();
  const days = daysBetween(TOGETHER_SINCE, today);
  return {
    days,
    hours: days * 24,
    moons: FULL_MOONS.filter((d) => localDay(d) <= today).length,
    streak: SNAP_STREAK > 0 ? SNAP_STREAK + daysBetween(localDay(SNAP_STREAK_CHECKED_ON), today) : 0,
  };
}

// A number that races up to its final value.
function CountUp({ to, delay = 0, ms = 1500 }) {
  const [value, setValue] = useState(() => (prefersCalm() ? to : 0));
  useEffect(() => {
    if (prefersCalm()) return;
    let raf = 0;
    let start = 0;
    const tick = (now) => {
      start ||= now;
      const t = Math.min(1, Math.max(0, (now - start - delay) / ms));
      setValue(Math.round(to * (1 - (1 - t) ** 4)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, ms]);
  return <span aria-label={pretty(to)}>{pretty(value)}</span>;
}

const Before = ({ children }) => <p className="wrap-before">{children}</p>;
const After = ({ children, at = 3.4 }) => (
  <p className="wrap-after" style={{ animationDelay: `${at}s` }}>
    {children}
  </p>
);

// ── The cards ─────────────────────────────────────────

function IntroCard() {
  return (
    <>
      <Before>{CARDS.intro.before}</Before>
      <h2 className="wrap-huge wrap-slam" style={{ animationDelay: '1.1s' }}>
        {CARDS.intro.title}
      </h2>
      <After at={2.4}>{CARDS.intro.after}</After>
    </>
  );
}

function DaysCard({ us }) {
  return (
    <>
      <Before>{CARDS.days.before}</Before>
      <div className="wrap-slam" style={{ animationDelay: '1.6s' }}>
        <p className="wrap-number">
          <CountUp to={us.days} delay={1600} />
        </p>
        <p className="wrap-unit">{CARDS.days.unit}</p>
      </div>
      <p className="wrap-chip" style={{ animationDelay: '3.5s' }}>
        = {pretty(us.hours)} hours
      </p>
      <After at={4.1}>{CARDS.days.after}</After>
    </>
  );
}

// Little stars behind the moon
const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`,
  top: `${(i * 23.3) % 78}%`,
  size: 1 + ((i * 7) % 3),
  delay: `${(i % 9) * 0.4}s`,
}));

function MoonCard({ us }) {
  return (
    <>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="wrap-star"
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>
      <Before>{CARDS.moon.before}</Before>
      <div className="wrap-moon" aria-hidden="true" />
      <h2 className="wrap-big wrap-slam" style={{ animationDelay: '3s' }}>
        {CARDS.moon.title}
      </h2>
      <After at={3.9}>{CARDS.moon.after}</After>
      {us.moons > 1 && (
        <p className="wrap-chip" style={{ animationDelay: '5s' }}>
          {us.moons} {CARDS.moon.count}
        </p>
      )}
    </>
  );
}

function PicsCard() {
  return (
    <>
      <div className="wrap-polaroids" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
          <span key={i} style={{ '--i': i }} />
        ))}
      </div>
      <Before>{CARDS.pics.before}</Before>
      <div className="wrap-slam" style={{ animationDelay: '1.8s' }}>
        <p className="wrap-number">
          <CountUp to={PICS} delay={1800} />
        </p>
        <p className="wrap-unit">{CARDS.pics.unit}</p>
      </div>
      {VIDEOS > 0 && (
        <p className="wrap-chip" style={{ animationDelay: '3.6s' }}>
          + {VIDEOS} videos 🎥
        </p>
      )}
      <After at={4.2}>{CARDS.pics.after}</After>
    </>
  );
}

const TOP_FIRST_S = 1.5; // number 5 shows up…
const TOP_STEP_S = 0.95; // …then one more, all the way up to number 1

function TopCard() {
  const last = TOP_MOMENTS.length - 1;
  return (
    <>
      <Before>{CARDS.top.before}</Before>
      <h2 className="wrap-title">{CARDS.top.title}</h2>
      <ol className="mt-5 w-full max-w-xs space-y-2.5 text-left sm:max-w-sm">
        {TOP_MOMENTS.map(([name, emoji], i) => (
          <li
            key={name}
            className={`wrap-row ${i === 0 ? 'wrap-row--first' : ''}`}
            style={{ animationDelay: `${TOP_FIRST_S + (last - i) * TOP_STEP_S + (i === 0 ? 0.5 : 0)}s` }}
          >
            <span className="wrap-row__n">{i + 1}</span>
            <span className="flex-1 leading-tight">{name}</span>
            <span className="text-2xl" aria-hidden="true">{emoji}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

function SnapCard({ us }) {
  return (
    <>
      <Before>{CARDS.snap.before}</Before>
      <p className="wrap-ghost" aria-hidden="true">
        👻
      </p>
      <h2 className="wrap-big wrap-slam" style={{ animationDelay: '2.1s' }}>
        {CARDS.snap.title}
      </h2>
      {us.streak > 0 && (
        <p className="wrap-chip" style={{ animationDelay: '3.1s' }}>
          {pretty(us.streak)} {CARDS.snap.streak}
        </p>
      )}
      <After at={us.streak > 0 ? 3.9 : 3.2}>{CARDS.snap.after}</After>
    </>
  );
}

function PersonCard() {
  return (
    <>
      <Before>{CARDS.person.before}</Before>
      <ol className="mt-2 w-full max-w-xs space-y-1 text-left sm:max-w-sm">
        {CARDS.person.names.map((name, i) => (
          <li
            key={i}
            className="wrap-name"
            style={{ animationDelay: `${1.3 + i * 0.6}s`, opacity: 0, '--fade': 1 - i * 0.14 }}
          >
            <span className="wrap-name__n">{i + 1}</span>
            {name}
          </li>
        ))}
      </ol>
      <After at={4.9}>{CARDS.person.after}</After>
    </>
  );
}

// The counter that runs away… and breaks.
const FELL_STEPS = [1, 2, 7, 28, 143, 999, 9999, 99999, 999999];
const FELL_START_MS = 1300;
const FELL_STEP_MS = 210;

function FellCard() {
  const [step, setStep] = useState(() => (prefersCalm() ? FELL_STEPS.length : -1));
  useEffect(() => {
    if (prefersCalm()) return;
    const ids = [...FELL_STEPS, null].map((_, i) =>
      setTimeout(() => setStep(i), FELL_START_MS + i * FELL_STEP_MS + (i === FELL_STEPS.length ? 900 : 0))
    );
    return () => ids.forEach(clearTimeout);
  }, []);

  const broken = step >= FELL_STEPS.length;
  const shaking = step === FELL_STEPS.length - 1;
  return (
    <>
      <Before>{CARDS.fell.before}</Before>
      <div className="flex h-44 items-center justify-center">
        {broken ? (
          <p className="wrap-infinity wrap-slam" aria-label="infinity">
            ∞
          </p>
        ) : (
          <p className={`wrap-number wrap-number--mid ${shaking ? 'wrap-glitch' : ''}`}>
            {step >= 0 ? pretty(FELL_STEPS[step]) : '0'}
          </p>
        )}
      </div>
      <After at={4.6}>{CARDS.fell.after}</After>
    </>
  );
}

function SummaryCard({ us, onNext }) {
  const stats = [
    [pretty(us.days), 'days of us'],
    [pretty(us.hours), 'hours'],
    [us.moons, 'full moons'],
    [pretty(PICS), 'pics'],
    us.streak > 0 ? [pretty(us.streak), 'snap streak 🔥'] : [VIDEOS, 'videos'],
    ['∞', 'times i fell for u'],
  ];
  const hush = (e) => e.stopPropagation();
  return (
    <>
      <div className="wrap-summary">
        <HiddenLetter spot="wrapped" className="-right-3 -top-4" delay={2.6} />
        <p className="font-sans text-[0.65rem] uppercase tracking-[0.35em] text-plum/70">aeshu × soham</p>
        <h2 className="mb-4 font-serif text-3xl font-bold italic text-plum">{CARDS.summary.title}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-left">
          {stats.map(([n, label], i) => (
            <div key={label} className="cine-rise" style={{ animationDelay: `${0.6 + i * 0.15}s` }}>
              <p className="font-serif text-3xl font-bold lining-nums leading-none text-[#8d1f3c]">{n}</p>
              <p className="mt-1 font-sans text-xs font-bold text-plum/70">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-plum/20 pt-3 text-left">
          <p className="font-sans text-xs font-bold text-plum/70">top person</p>
          <p className="font-script text-3xl font-bold leading-tight text-[#8d1f3c]">aeshuuu 💛</p>
        </div>
      </div>
      <p className="cine-rise mt-4 font-sans text-xs text-cream/70" style={{ animationDelay: '2s' }}>
        {CARDS.summary.after}
      </p>
      <div
        className="cine-rise mt-5"
        style={{ animationDelay: '3s' }}
        onPointerDown={hush}
        onPointerUp={hush}
        onKeyDown={hush}
      >
        <button
          onClick={onNext}
          className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
        >
          {CARDS.summary.button}
        </button>
      </div>
    </>
  );
}

// look : the card's colours (see .wrap--* in index.css)
// secs : how long it stays before moving on by itself
const DECK = [
  { look: 'night', secs: 6, Card: IntroCard },
  { look: 'rose', secs: 8.5, Card: DaysCard },
  { look: 'moon', secs: 10, Card: MoonCard },
  { look: 'lilac', secs: 8.5, Card: PicsCard },
  { look: 'plum', secs: 10.5, Card: TopCard },
  { look: 'snap', secs: 8, Card: SnapCard },
  { look: 'blush', secs: 8.5, Card: PersonCard },
  { look: 'ember', secs: 8.5, Card: FellCard },
  { look: 'night', secs: 0, Card: SummaryCard }, // the last one waits for her
];

export default function WrappedScreen({ onNext }) {
  const us = useMemo(countUs, []);
  const calm = useMemo(prefersCalm, []);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const boxRef = useRef(null);
  const press = useRef(null); // { at, timer } while her finger is down
  const lastTap = useRef(0);

  const last = DECK.length - 1;
  const { look, Card } = DECK[index];

  const go = useCallback(
    (step) => {
      const now = performance.now();
      if (now - lastTap.current < TAP_GAP_MS) return;
      lastTap.current = now;
      setIndex((i) => Math.min(last, Math.max(0, i + step)));
    },
    [last]
  );

  // Nothing moves on while she's away in another app.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  useEffect(() => () => clearTimeout(press.current?.timer), []);

  // On a laptop the ← → keys work straight away.
  useEffect(() => boxRef.current?.focus({ preventScroll: true }), []);

  const onDown = (e) => {
    clearTimeout(press.current?.timer);
    press.current = { at: performance.now(), timer: setTimeout(() => setPaused(true), HOLD_MS) };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const letGo = () => {
    const p = press.current;
    press.current = null;
    clearTimeout(p?.timer);
    setPaused(false);
    return p;
  };
  const onUp = (e) => {
    const p = letGo();
    if (!p || performance.now() - p.at >= HOLD_MS) return;
    const box = e.currentTarget.getBoundingClientRect();
    go((e.clientX - box.left) / box.width < 0.3 ? -1 : 1);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      go(-1);
    }
  };

  return (
    <section className="wrap-scene flex min-h-screen w-full items-stretch justify-center">
      <div
        ref={boxRef}
        role="group"
        tabIndex={0}
        aria-label={`us, wrapped. card ${index + 1} of ${DECK.length}. tap for the next one`}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={letGo}
        onKeyDown={onKeyDown}
        onContextMenu={(e) => e.preventDefault()}
        className={`wrap wrap--${look} ${paused ? 'wrap--paused' : ''}`}
      >
        {/* One bar per card. The bar filling up IS the timer. */}
        <div className="wrap-bars" aria-hidden="true">
          {DECK.map((c, i) => (
            <span key={i} className="wrap-bar">
              <span
                key={i === index ? 'now' : 'other'}
                className={i < index ? 'wrap-bar__full' : i === index ? 'wrap-bar__now' : ''}
                style={i === index && !calm && c.secs ? { animationDuration: `${c.secs}s` } : undefined}
                onAnimationEnd={
                  i === index && !calm && c.secs
                    ? () => setIndex((n) => Math.min(last, n + 1))
                    : undefined
                }
              />
            </span>
          ))}
        </div>

        {/* New key per card → everything on it plays from the start */}
        <div key={index} className="wrap-card" aria-live="polite">
          <span className="wrap-blob wrap-blob--a" aria-hidden="true" />
          <span className="wrap-blob wrap-blob--b" aria-hidden="true" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <Card us={us} onNext={onNext} />
          </div>
        </div>

        {index === 0 && (
          <p className="wrap-hint">tap for the next one · hold to pause</p>
        )}
      </div>
    </section>
  );
}
