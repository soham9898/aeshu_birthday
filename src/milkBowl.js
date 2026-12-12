// ─────────────────────────────────────────────────────
// The aeki beki bowl 🥛 — a brass thali of milk n kumkum with a
// ring and some coins at the bottom. Everything is drawn onto a
// <canvas>, in a 300 × 300 space with the bowl in the middle.
//
// You never need to edit this file: the words are in
// src/aekibeki.js, and AekiBekiScreen.jsx runs the game.
// ─────────────────────────────────────────────────────

export const BOWL = 300; // the drawing is this big on each side
export const MID = BOWL / 2;
export const POOL = 121; // how far the milk reaches from the middle

const TAU = Math.PI * 2;
const RIPPLE_MS = 1500;
const rand = (a, b) => a + Math.random() * (b - a);

function layer(scale, paint) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.round(BOWL * scale);
  const g = c.getContext('2d');
  g.scale(scale, scale);
  paint(g);
  return c;
}

const disc = (g, r, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(MID, MID, r, 0, TAU);
  g.fill();
};

// The brass thali: an engraved rim and a dark, shiny floor.
function paintThali(g) {
  const rim = g.createLinearGradient(20, 10, 280, 290);
  rim.addColorStop(0, '#fff0b8');
  rim.addColorStop(0.25, '#d9a233');
  rim.addColorStop(0.5, '#8d5c14');
  rim.addColorStop(0.75, '#e0ab3d');
  rim.addColorStop(1, '#7a4c10');
  disc(g, 148, rim);

  const inner = g.createLinearGradient(280, 290, 20, 10);
  inner.addColorStop(0, '#f6d67c');
  inner.addColorStop(0.5, '#8d5c14');
  inner.addColorStop(1, '#5c3709');
  disc(g, 126, inner);

  // Petals engraved all around the rim
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    g.save();
    g.translate(MID + Math.cos(a) * 137, MID + Math.sin(a) * 137);
    g.rotate(a);
    g.strokeStyle = 'rgba(80, 45, 5, 0.6)';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, 0, 6.5, 4.6, 0, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(255, 245, 200, 0.75)';
    g.beginPath();
    g.arc(0, 0, 1.4, 0, TAU);
    g.fill();
    g.restore();
  }

  const floor = g.createRadialGradient(MID - 25, MID - 30, 10, MID, MID, POOL);
  floor.addColorStop(0, '#a8702c');
  floor.addColorStop(0.6, '#6d4014');
  floor.addColorStop(1, '#3a1e08');
  disc(g, POOL, floor);
  g.strokeStyle = 'rgba(255, 220, 140, 0.16)';
  g.lineWidth = 1.2;
  [38, 70, 100].forEach((r) => {
    g.beginPath();
    g.arc(MID, MID, r, 0, TAU);
    g.stroke();
  });
}

function paintCoin(g, { x, y, turn }) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.fillStyle = 'rgba(20, 8, 0, 0.5)';
  g.beginPath();
  g.arc(2, 3, 13, 0, TAU);
  g.fill();
  const metal = g.createLinearGradient(-12, -12, 12, 12);
  metal.addColorStop(0, '#fbfbf6');
  metal.addColorStop(0.5, '#b9b8ae');
  metal.addColorStop(1, '#77756a');
  g.fillStyle = metal;
  g.beginPath();
  g.arc(0, 0, 13, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(70, 68, 58, 0.8)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, 10.4, 0, TAU);
  g.stroke();
  g.fillStyle = 'rgba(70, 68, 58, 0.9)';
  g.font = '700 14px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('₹', 0, 1);
  g.restore();
}

function paintRing(g, { x, y, turn }) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.strokeStyle = 'rgba(20, 8, 0, 0.5)';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(2, 6, 11, 0, TAU);
  g.stroke();
  const gold = g.createLinearGradient(-12, -10, 12, 16);
  gold.addColorStop(0, '#fff6c9');
  gold.addColorStop(0.4, '#f5c842');
  gold.addColorStop(1, '#b37a14');
  g.strokeStyle = gold;
  g.lineWidth = 4.4;
  g.beginPath();
  g.arc(0, 3, 11, 0, TAU);
  g.stroke();
  // The stone
  g.fillStyle = '#eafcff';
  g.strokeStyle = '#8fd3e8';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(-6.5, -12);
  g.lineTo(-3.6, -16);
  g.lineTo(3.6, -16);
  g.lineTo(6.5, -12);
  g.lineTo(0, -5);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-6.5, -12);
  g.lineTo(6.5, -12);
  g.moveTo(-2, -12);
  g.lineTo(0, -5);
  g.lineTo(2, -12);
  g.stroke();
  g.restore();
}

// Milk with swirls of kumkum.
function paintMilk(g) {
  g.beginPath();
  g.arc(MID, MID, POOL, 0, TAU);
  g.clip();
  const base = g.createRadialGradient(MID - 30, MID - 35, 10, MID, MID, POOL);
  base.addColorStop(0, '#fff3ec');
  base.addColorStop(0.55, '#fadcd5');
  base.addColorStop(1, '#eab2ad');
  disc(g, POOL, base);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const r = rand(14, 108);
    const a = rand(0, TAU);
    g.strokeStyle = `rgba(${i % 3 ? '214, 64, 84' : '255, 255, 255'}, ${rand(0.05, 0.16)})`;
    g.lineWidth = rand(4, 15);
    g.beginPath();
    g.arc(MID + rand(-12, 12), MID + rand(-12, 12), r, a, a + rand(0.7, 2.4));
    g.stroke();
  }
  // The shadow the rim drops onto the milk
  const edge = g.createRadialGradient(MID, MID, POOL - 22, MID, MID, POOL);
  edge.addColorStop(0, 'rgba(120, 40, 40, 0)');
  edge.addColorStop(1, 'rgba(120, 40, 40, 0.4)');
  disc(g, POOL, edge);
}

// A soft-edged hole, stamped into the milk wherever a hand stirs it.
function holeSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  const s = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  s.addColorStop(0, 'rgba(0, 0, 0, 1)');
  s.addColorStop(0.5, 'rgba(0, 0, 0, 0.85)');
  s.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = s;
  g.fillRect(0, 0, 96, 96);
  return c;
}

const PETALS = ['#e8506e', '#c9304f', '#f2a0b0', '#ff9f1c', '#f5c842'];

// Pick `count` places in the bowl so nothing lands on anything else.
// (Something in `avoid` can ask for extra room with its own `gap`.)
function scatter(count, gap, reach, avoid = []) {
  const taken = [...avoid];
  const picked = [];
  for (let tries = 0; picked.length < count && tries < 900; tries++) {
    const a = rand(0, TAU);
    const r = Math.sqrt(Math.random()) * reach;
    const p = { x: MID + Math.cos(a) * r, y: MID + Math.sin(a) * r, turn: rand(-0.6, 0.6) };
    // Getting crowded? Accept things a lil closer together.
    const ease = tries > 500 ? 0.6 : 1;
    if (taken.every((s) => Math.hypot(s.x - p.x, s.y - p.y) > (s.gap ?? gap) * ease)) {
      taken.push(p);
      picked.push(p);
    }
  }
  return picked;
}

// `scale` = canvas pixels per drawing unit.
export function createBowl(scale) {
  const thali = layer(scale, paintThali);
  const milk = layer(scale, paintMilk);
  const hole = holeSprite();
  const surface = layer(scale, () => {}); // the milk, with holes stirred into it
  const s = surface.getContext('2d');

  const bowl = {
    ring: null,
    ringTaken: false,
    coins: [],
    holes: [], // { x, y, r, at, life }
    ripples: [], // { x, y, at, big }
    petals: Array.from({ length: 15 }, (_, i) => {
      const a = rand(0, TAU);
      const r = rand(25, 108);
      return {
        x: MID + Math.cos(a) * r,
        y: MID + Math.sin(a) * r,
        vx: 0,
        vy: 0,
        turn: rand(0, TAU),
        spin: rand(-0.2, 0.2),
        size: rand(5, 8),
        color: PETALS[i % PETALS.length],
      };
    }),
  };

  // A new round: the ring and 5 coins settle somewhere new.
  bowl.hide = (avoid = []) => {
    const [ring] = scatter(1, 40, 92, avoid);
    bowl.ring = ring ?? { x: MID + 50, y: MID - 40, turn: 0 };
    bowl.ringTaken = false;
    bowl.coins = scatter(5, 38, 98, [bowl.ring]).map((c) => ({ ...c, found: false }));
    bowl.holes = [];
  };

  bowl.stir = (x, y, r, now, life = 1250) => {
    if (Math.hypot(x - MID, y - MID) > POOL) return;
    bowl.holes.push({ x, y, r, at: now, life });
    if (bowl.holes.length > 160) bowl.holes.shift();
  };

  bowl.ripple = (x, y, now, big = false) => bowl.ripples.push({ x, y, at: now, big });

  // The petals float away from a moving hand.
  bowl.push = (x, y, dx, dy) => {
    bowl.petals.forEach((p) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d > 46) return;
      const f = (1 - d / 46) * 0.32;
      p.vx += dx * f + ((p.x - x) / (d + 1)) * f * 2;
      p.vy += dy * f + ((p.y - y) / (d + 1)) * f * 2;
      p.spin += (dx - dy) * 0.004;
    });
  };

  const drawRipples = (g, now) => {
    bowl.ripples = bowl.ripples.filter((r) => now - r.at < RIPPLE_MS);
    bowl.ripples.forEach((r) => {
      const t = (now - r.at) / RIPPLE_MS;
      (r.big ? [0, 0.16, 0.32] : [0]).forEach((lag) => {
        if (t <= lag) return;
        g.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * (r.big ? 0.75 : 0.4)})`;
        g.lineWidth = r.big ? 2.4 : 1.4;
        g.beginPath();
        g.arc(r.x, r.y, (r.big ? 110 : 46) * (t - lag), 0, TAU);
        g.stroke();
      });
    });
  };

  // A pulse of gold shining up through the milk.
  const drawGlint = (g, now) => {
    const beat = (now % 2400) / 2400;
    if (beat > 0.35) return;
    const a = Math.sin((beat / 0.35) * Math.PI);
    const { x, y } = bowl.ring;
    const shine = g.createRadialGradient(x, y, 0, x, y, 26);
    shine.addColorStop(0, `rgba(255, 244, 190, ${a})`);
    shine.addColorStop(0.35, `rgba(245, 200, 66, ${a * 0.7})`);
    shine.addColorStop(1, 'rgba(245, 200, 66, 0)');
    g.fillStyle = shine;
    g.fillRect(x - 26, y - 26, 52, 52);
  };

  const drawPetals = (g, k) => {
    bowl.petals.forEach((p) => {
      // A slow, lazy current carries them around
      p.vx = (p.vx + (p.y - MID) * 0.00012 * k) * 0.95 ** k;
      p.vy = (p.vy - (p.x - MID) * 0.00012 * k) * 0.95 ** k;
      p.spin *= 0.96 ** k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.turn += (p.spin + 0.002) * k;
      const r = Math.hypot(p.x - MID, p.y - MID);
      const edge = POOL - p.size - 2;
      // …and nudges them back off the rim
      if (r > 78) {
        p.vx -= (p.x - MID) * 0.00022 * k;
        p.vy -= (p.y - MID) * 0.00022 * k;
      }
      if (r > edge) {
        p.x = MID + ((p.x - MID) / r) * edge;
        p.y = MID + ((p.y - MID) / r) * edge;
        p.vx *= 0.3;
        p.vy *= 0.3;
      }

      const oval = (x, y, w, h, fill) => {
        g.fillStyle = fill;
        g.beginPath();
        g.ellipse(x, y, w, h, 0, 0, TAU);
        g.fill();
      };
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.turn);
      oval(1.5, 2.5, p.size, p.size * 0.68, 'rgba(110, 40, 40, 0.28)');
      oval(0, 0, p.size, p.size * 0.68, p.color);
      oval(-p.size * 0.25, -p.size * 0.2, p.size * 0.45, p.size * 0.24, 'rgba(255, 255, 255, 0.28)');
      g.restore();
    });
  };

  bowl.draw = (g, now, dt, glint = false) => {
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, BOWL, BOWL);
    g.drawImage(thali, 0, 0, BOWL, BOWL);
    bowl.coins.forEach((c) => paintCoin(g, c));
    const ringThere = bowl.ring && !bowl.ringTaken;
    if (ringThere) paintRing(g, bowl.ring);

    // The milk closes over again a moment after each stir.
    s.setTransform(scale, 0, 0, scale, 0, 0);
    s.globalCompositeOperation = 'source-over';
    s.globalAlpha = 1;
    s.clearRect(0, 0, BOWL, BOWL);
    s.drawImage(milk, 0, 0, BOWL, BOWL);
    s.globalCompositeOperation = 'destination-out';
    bowl.holes = bowl.holes.filter((h) => now - h.at < h.life);
    bowl.holes.forEach((h) => {
      const t = Math.max(0, (now - h.at) / h.life);
      s.globalAlpha = (1 - t) ** 1.4;
      const r = h.r * (1 + t * 0.15);
      s.drawImage(hole, h.x - r, h.y - r, r * 2, r * 2);
    });
    g.drawImage(surface, 0, 0, BOWL, BOWL);

    g.save();
    g.beginPath();
    g.arc(MID, MID, POOL, 0, TAU);
    g.clip();
    drawRipples(g, now);
    if (glint && ringThere) drawGlint(g, now);
    drawPetals(g, dt / 16.7);
    g.restore();
  };

  return bowl;
}
