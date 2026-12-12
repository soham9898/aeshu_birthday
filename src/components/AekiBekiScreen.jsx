import { useEffect, useRef, useState } from 'react';
import { AEKI_BEKI_WORDS as W } from '../aekibeki.js';
import { BOWL, MID, POOL, createBowl } from '../milkBowl.js';
import CineText from './CineText.jsx';
import { HiddenLetter } from './LetterHunt.jsx';

// ─────────────────────────────────────────────────────
// Aeki beki 💍 — the Gujarati wedding game, right after the pheras.
// A ring and some coins sink into a thali of milk n kumkum. She
// stirs the milk with her finger to see what's underneath, while
// your hand searches too. Whoever finds the ring wins the round;
// first to 2 rounds rules the house 👑
//
//   Round 1 : your hand only wanders around. She wins.
//   Round 2 : your hand really goes for it, n gets there unless
//             she's quick. (1 – 1… suspense!)
//   Round 3 : you only ever find a coin. She always wins the game.
//
// The bowl is drawn in src/milkBowl.js. Edit the words in
// src/aekibeki.js.
// ─────────────────────────────────────────────────────

const TO_WIN = 2;
const SPLASH_MS = 2600; // "round 1" + the ring dropping in, before it starts
const DROP_MS = 620; // …when the ring hits the milk

const HER_STIR = 35; // how wide her finger opens the milk (bowl units)
const GRAB_WITHIN = 21; // her finger this close to the ring…
const GRAB_MS = 170; // …for this long = she's got it
const COIN_WITHIN = 15;
const COIN_MS = 110;

const MY_START = { x: MID, y: MID + POOL - 22 };
const MY_SPEED = 62; // how fast your hand moves (bowl units a second)
const I_GO_FOR_IT_MS = 8500; // round 2: when your hand heads for the ring
const MY_COIN_MS = [7000, Infinity, 6000]; // rounds 1 n 3: when you go find a coin
const GLINT_AFTER_MS = 13000; // still not found? the ring starts to glint

function buzz(pattern) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // no vibration motor here — no harm done
  }
}

const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function randomSpot() {
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * 92;
  return { x: MID + Math.cos(a) * r, y: MID + Math.sin(a) * r };
}

function Ring() {
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ab-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff6c9" />
          <stop offset="45%" stopColor="#f5c842" />
          <stop offset="100%" stopColor="#a86f12" />
        </linearGradient>
        <linearGradient id="ab-stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#c9f2ff" />
          <stop offset="100%" stopColor="#7cc9e6" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="90" r="38" fill="none" stroke="url(#ab-gold)" strokeWidth="11" />
      <circle cx="60" cy="90" r="33.5" fill="none" stroke="#fff3bf" strokeWidth="1.2" opacity="0.7" />
      <path d="M47 52 L60 60 L73 52 L70 46 L50 46 Z" fill="url(#ab-gold)" />
      <path
        d="M36 26 L46 12 L74 12 L84 26 L60 54 Z"
        fill="url(#ab-stone)"
        stroke="#6bb9d6"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 26 H84 M46 12 L52 26 L60 54 L68 26 L74 12 M52 26 L60 12 L68 26"
        fill="none"
        stroke="#6bb9d6"
        strokeWidth="1"
        opacity="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 84 + (i % 3) * 26;
  return {
    id: i,
    sx: `${Math.cos(angle) * dist}px`,
    sy: `${Math.sin(angle) * dist}px`,
    glyph: ['✨', '💛', '💍', '⭐'][i % 4],
    delay: (i % 4) * 0.05,
  };
});

export default function AekiBekiScreen({ onNext }) {
  // 'intro' → 'splash' → 'play' → 'result' → (next round…) → 'done'
  const [phase, setPhase] = useState('intro');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState({ her: 0, me: 0 });
  const [winner, setWinner] = useState(null); // who won this round: 'her' | 'me'
  const [toast, setToast] = useState(null); // { id, text, mine }

  const canvasRef = useRef(null);
  const myHandRef = useRef(null);
  const endRef = useRef(null);
  const bowlRef = useRef(null);
  const finger = useRef({ down: false, x: MID, y: MID, px: MID, py: MID, travel: 0 });
  const play = useRef(null); // everything about the round being played

  // A lil message only stays for a moment.
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1700);
    return () => clearTimeout(id);
  }, [toast]);

  // ── The bowl, alive the whole time she's here ──
  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = (canvas.clientWidth / BOWL) * dpr;
    canvas.width = canvas.height = Math.round(BOWL * scale);
    const g = canvas.getContext('2d');
    const bowl = createBowl(scale);
    bowlRef.current = bowl;

    const say = (text, mine = false) => setToast({ id: performance.now(), text, mine });

    const win = (p, who) => {
      p.over = true;
      bowl.ringTaken = true;
      bowl.ripple(bowl.ring.x, bowl.ring.y, performance.now(), true);
      buzz(who === 'her' ? [40, 50, 90] : 60);
      setWinner(who);
      setToast(null);
      setScore((s) => ({ ...s, [who]: s[who] + 1 }));
      setPhase('result');
    };

    // Her finger stirs the milk and pushes the petals around.
    const stir = (f, now) => {
      const dx = f.x - f.px;
      const dy = f.y - f.py;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9));
      for (let i = 1; i <= steps; i++) {
        bowl.stir(f.px + (dx * i) / steps, f.py + (dy * i) / steps, HER_STIR, now);
      }
      bowl.push(f.x, f.y, dx, dy);
      f.travel += Math.hypot(dx, dy);
      if (f.travel > 42) {
        f.travel = 0;
        bowl.ripple(f.x, f.y, now);
      }
      f.px = f.x;
      f.py = f.y;
    };

    // What's under her fingertip? Staying on the ring for a moment wins.
    const feel = (p, f, dt) => {
      p.onRing = near(f, bowl.ring) < GRAB_WITHIN ? p.onRing + dt : 0;
      if (p.onRing >= GRAB_MS) {
        win(p, 'her');
        return;
      }
      const coin = bowl.coins.find((c) => !c.found && near(f, c) < COIN_WITHIN);
      p.onCoin = coin && coin === p.coin ? p.onCoin + dt : 0;
      p.coin = coin;
      if (p.onCoin >= COIN_MS) {
        coin.found = true;
        buzz(18);
        say(W.coin[p.coinsFound % W.coin.length]);
        p.coinsFound += 1;
      }
    };

    // Where should your hand go next?
    const pickGoal = (p) => {
      const me = p.me;
      if (p.round === 1 && p.t > I_GO_FOR_IT_MS && !me.goal?.ring) {
        me.goal = { x: bowl.ring.x, y: bowl.ring.y, ring: true };
        say(W.mySight, true); // uh-oh, he's seen it
      } else if (!p.myCoinDone && p.t > MY_COIN_MS[p.round] && !me.goal?.coin) {
        const coin = bowl.coins.filter((c) => !c.found).sort((a, b) => near(a, me) - near(b, me))[0];
        if (coin) me.goal = { x: coin.x, y: coin.y, coin };
        else p.myCoinDone = true;
      }
      // Otherwise just wander, never right on top of the ring
      for (let i = 0; !me.goal && i < 20; i++) {
        const to = randomSpot();
        if (near(to, bowl.ring) > 48 || i === 19) me.goal = to;
      }
    };

    const moveMyHand = (p, dt, now) => {
      pickGoal(p);
      const { me } = p;
      const { goal } = me;
      const d = near(me, goal);
      if (d < 4) {
        me.goal = null;
        if (goal.ring) {
          win(p, 'me');
        } else if (goal.coin) {
          goal.coin.found = true;
          p.myCoinDone = true;
          say(W.myCoin, true);
        }
        return;
      }
      const step = Math.min(d, (Math.min(1, d / 26 + 0.25) * MY_SPEED * dt) / 1000);
      const dx = ((goal.x - me.x) / d) * step;
      const dy = ((goal.y - me.y) / d) * step;
      me.x += dx;
      me.y += dy;
      bowl.push(me.x, me.y, dx, dy);
      if (now - me.stirred > 55) {
        me.stirred = now;
        bowl.stir(me.x, me.y, 22, now, 900);
      }
      const el = myHandRef.current;
      if (el) {
        const px = canvas.clientWidth / BOWL;
        const wave = Math.sin(now / 240) * 6;
        el.style.transform = `translate(${me.x * px}px, ${me.y * px}px) rotate(${wave}deg)`;
      }
    };

    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(50, Math.max(0, now - last));
      last = now;
      const f = finger.current;
      const p = play.current;
      if (f.down) stir(f, now);
      if (p && !p.over) {
        p.t += dt;
        if (f.down) feel(p, f, dt);
        if (!p.over) moveMyHand(p, dt, now);
      }
      bowl.draw(g, now, dt, Boolean(p && !p.over && p.t > GLINT_AFTER_MS));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ── The splash before each round, then it's on ──
  useEffect(() => {
    if (phase !== 'splash') return;
    const dropId = setTimeout(() => {
      const bowl = bowlRef.current;
      const { x, y } = finger.current;
      bowl.hide([{ x, y, gap: 70 }, { ...MY_START, gap: 50 }]);
      bowl.ripple(MID, MID, performance.now(), true);
      buzz(35);
    }, DROP_MS);
    const goId = setTimeout(() => {
      play.current = {
        round,
        t: 0,
        over: false,
        onRing: 0,
        onCoin: 0,
        coin: null,
        coinsFound: 0,
        myCoinDone: false,
        me: { ...MY_START, goal: null, stirred: 0 },
      };
      setPhase('play');
    }, SPLASH_MS);
    return () => {
      clearTimeout(dropId);
      clearTimeout(goId);
    };
  }, [phase, round]);

  // The ending glides into view on shorter screens.
  useEffect(() => {
    if (phase !== 'done') return;
    buzz([70, 110, 100]);
    const id = setTimeout(
      () => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      900
    );
    return () => clearTimeout(id);
  }, [phase]);

  const start = (nextRound) => {
    play.current = null;
    setWinner(null);
    setRound(nextRound);
    setPhase('splash');
  };

  const won = score.her >= TO_WIN;
  const afterResult = () => (won ? setPhase('done') : start(round + 1));

  // ── Her finger ──
  const point = (e) => {
    const box = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) / box.width) * BOWL,
      y: ((e.clientY - box.top) / box.height) * BOWL,
    };
  };
  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const { x, y } = point(e);
    finger.current = { down: true, x, y, px: x, py: y, travel: 0 };
    bowlRef.current?.ripple(x, y, performance.now());
  };
  const onMove = (e) => {
    if (finger.current.down) Object.assign(finger.current, point(e));
  };
  const onUp = () => {
    finger.current.down = false;
    if (play.current) play.current.onRing = 0;
  };

  const heading = phase === 'done' ? W.champion : W.title;

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-8 text-center sm:px-6 sm:py-12">
      <div className="flex w-full max-w-md flex-col items-center">
        <p className="cine-rise mb-2 font-sans text-xs uppercase tracking-[0.35em] text-blush/80 sm:text-sm">
          {W.kicker}
        </p>
        <CineText
          key={heading}
          as="h2"
          text={heading}
          delay={phase === 'done' ? 0 : 0.3}
          className="text-glow-gold font-serif text-4xl font-semibold text-ivory sm:text-5xl"
        />

        {/* The rules, then the score */}
        <div className="mt-3 flex min-h-[5rem] items-center justify-center">
          {phase === 'intro' ? (
            <p
              className="cine-rise max-w-sm font-sans text-sm leading-relaxed text-cream/80 sm:text-base"
              style={{ animationDelay: '0.9s' }}
            >
              {W.intro}
            </p>
          ) : (
            <div
              className="animate-fade-in flex items-center gap-6"
              role="status"
              aria-label={`${W.you} ${score.her}, ${W.me} ${score.me}`}
            >
              <span className="font-script text-2xl text-cream">{W.you}</span>
              <span key={`her-${score.her}`} className="digit-roll font-serif text-4xl font-bold lining-nums text-gold">
                {score.her}
              </span>
              <span className="text-cream/40">–</span>
              <span key={`me-${score.me}`} className="digit-roll font-serif text-4xl font-bold lining-nums text-blush">
                {score.me}
              </span>
              <span className="font-script text-2xl text-cream">{W.me}</span>
            </div>
          )}
        </div>

        {/* ── The thali ── */}
        <div className="cine-rise bowl" style={{ animationDelay: '0.6s' }}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="a brass thali of milk with rose petals. a ring is hiding inside"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onLostPointerCapture={onUp}
            onContextMenu={(e) => e.preventDefault()}
            className="bowl__canvas"
          />

          {/* Your hand, searching too */}
          {phase === 'play' && (
            <div ref={myHandRef} className="bowl__hand" aria-hidden="true">
              <span className="bowl__hand-icon">🤚</span>
              <span className="bowl__hand-name">{W.me}</span>
            </div>
          )}

          {/* The round is announced, and the ring drops in */}
          {phase === 'splash' && (
            <div key={round} className="pointer-events-none absolute inset-0 z-20">
              <div className="bowl__drop">
                <Ring />
              </div>
              <div className="bowl__round" aria-live="polite">
                <p className="text-glow-gold font-serif text-4xl font-bold lining-nums text-ivory">
                  {W.rounds[round].title}
                </p>
                <p className="mt-1 font-script text-2xl leading-tight text-gold">
                  {W.rounds[round].note}
                </p>
              </div>
            </div>
          )}

          {/* Somebody got it! */}
          {phase === 'result' && (
            <div
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              aria-hidden="true"
            >
              {winner === 'her' && (
                <>
                  <div className="flare-burst" />
                  <div className="absolute left-1/2 top-1/2">
                    {SPARKS.map((s) => (
                      <span
                        key={s.id}
                        className="sparkle absolute left-0 top-0 text-lg"
                        style={{ animationDelay: `${s.delay}s`, '--sx': s.sx, '--sy': s.sy }}
                      >
                        {s.glyph}
                      </span>
                    ))}
                  </div>
                </>
              )}
              <div className="bowl__prize">
                <Ring />
              </div>
            </div>
          )}

          {phase === 'done' && (
            <>
              <span className="bowl__crown" aria-hidden="true">
                👑
              </span>
              <HiddenLetter spot="aekibeki" className="left-1/2 top-1/2 -ml-6 -mt-6" delay={2} />
            </>
          )}

          {toast && (
            <p key={toast.id} className={`bowl__toast ${toast.mine ? 'bowl__toast--mine' : ''}`}>
              {toast.text}
            </p>
          )}
        </div>

        {/* ── Below the thali ── */}
        <div ref={endRef} className="mt-5 flex min-h-[11rem] w-full flex-col items-center">
          {phase === 'intro' && (
            <div className="cine-rise" style={{ animationDelay: '1.6s' }}>
              <button
                onClick={() => start(0)}
                className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
              >
                {W.start}
              </button>
            </div>
          )}

          {phase === 'play' && (
            <p className="cine-rise font-script text-2xl text-blush">{W.how}</p>
          )}

          {phase === 'result' && (
            <div className="flex flex-col items-center" aria-live="polite">
              <p
                className={`cine-rise font-serif text-2xl font-semibold ${
                  winner === 'her' ? 'text-glow-gold text-gold' : 'text-blush'
                }`}
              >
                {winner === 'her' ? W.sheWon : W.iWon}
              </p>
              <p
                className="cine-rise mt-1 max-w-xs font-script text-2xl leading-snug text-cream [text-wrap:balance]"
                style={{ animationDelay: '0.5s' }}
              >
                {won ? W.gameOver : winner === 'her' ? W.sheWonNote : W.iWonNote}
              </p>
              <div className="cine-rise mt-4" style={{ animationDelay: '1.2s' }}>
                <button
                  onClick={afterResult}
                  className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
                >
                  {won ? W.reveal : W.next}
                </button>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <>
              <p
                className="cine-rise max-w-xs font-script text-2xl leading-snug text-cream [text-wrap:balance] sm:max-w-sm sm:text-3xl"
                style={{ animationDelay: '0.8s' }}
              >
                {W.championNote}
              </p>
              <div className="cine-rise mb-16 mt-6" style={{ animationDelay: '3s' }}>
                <button
                  onClick={onNext}
                  className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
                >
                  {W.button}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
