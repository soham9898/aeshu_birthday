// ─────────────────────────────────────────────────────
// The mehndi drawing 🤲 — her hand, the bridal design on it,
// and the name hidden inside. Everything here is drawn by code
// onto a <canvas> (no image files), in a 400 × 640 space.
//
// The scene shows it from VIEW_TOP down (above that is empty space).
//
// You never need to edit this file: the name and all the words
// are in src/mehndi.js, and MehndiScreen.jsx plays the scene.
// ─────────────────────────────────────────────────────

const ART_W = 400;
const ART_H = 640;

export const VIEW_TOP = 44;
export const VIEW_W = ART_W;
export const VIEW_H = ART_H - VIEW_TOP;

export const FRESH_HENNA = '#8d4a1c'; // just applied: light orange-brown
export const DARK_HENNA = '#4d0f0d'; // after the stain deepens

const TAU = Math.PI * 2;
const NAME_FONT = '"Dancing Script", cursive';

// The places the name can hide. One is picked at random each time.
// (x, y = its centre, rot = its tilt, size = letter size)
export const NAME_SPOTS = [
  { x: 224, y: 531, rot: -0.03, size: 13 }, // in the band across her wrist
  { x: 270, y: 452, rot: -0.86, size: 13 }, // along the base of her thumb
  { x: 137, y: 471, rot: 0.92, size: 13 }, // down the heel of her palm
];

// ── Small path helpers ────────────────────────────────

// A smooth curve through every point.
function spline(pts, closed = false) {
  const p = new Path2D();
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    p.bezierCurveTo(
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6,
      c[1] - (d[1] - b[1]) / 6,
      c[0],
      c[1]
    );
  }
  if (closed) p.closePath();
  return p;
}

// A pointed petal / leaf starting at x,y and pointing along `ang`.
function petal(x, y, ang, len, half) {
  const p = new Path2D();
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const at = (u, v) => [x + cos * u - sin * v, y + sin * u + cos * v];
  p.moveTo(x, y);
  p.bezierCurveTo(...at(len * 0.25, half * 1.35), ...at(len * 0.72, half * 0.95), ...at(len, 0));
  p.bezierCurveTo(...at(len * 0.72, -half * 0.95), ...at(len * 0.25, -half * 1.35), x, y);
  p.closePath();
  return p;
}

function circle(x, y, r) {
  const p = new Path2D();
  p.arc(x, y, r, 0, TAU);
  return p;
}

// Where a point sits along a cubic curve, and which way it's heading.
function cubicAt([a, b, c, d], t) {
  const u = 1 - t;
  const mix = (i) =>
    u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  const slope = (i) =>
    3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]);
  return { x: mix(0), y: mix(1), ang: Math.atan2(slope(1), slope(0)) };
}

// ── Her hand ──────────────────────────────────────────

const HAND = spline(
  [
    [142, 660], [142, 606], [140, 560], [131, 518], [116, 474], [105, 428], [99, 382], [95, 344],
    // pinky
    [86, 298], [75, 250], [67, 210], [68, 188], [80, 177], [93, 185], [102, 222], [113, 266], [123, 298],
    [130, 306],
    // ring finger
    [134, 290], [133, 228], [131, 162], [132, 122], [141, 103], [155, 98], [168, 106], [174, 130],
    [178, 190], [182, 248], [186, 288], [192, 297],
    // middle finger
    [198, 284], [201, 212], [203, 136], [205, 92], [214, 70], [228, 64], [242, 71], [248, 96],
    [248, 154], [245, 226], [241, 284], [245, 297],
    // index finger
    [253, 286], [264, 222], [274, 158], [282, 126], [293, 108], [307, 107], [317, 119], [317, 144],
    [310, 206], [300, 268], [294, 322], [296, 360],
    // thumb
    [306, 372], [320, 360], [335, 330], [348, 302], [361, 285], [376, 282], [386, 294], [385, 318],
    [374, 360], [354, 408], [328, 452], [300, 490], [279, 522], [268, 560], [265, 606], [265, 660],
  ],
  true
);

export function drawHand(ctx) {
  ctx.save();
  ctx.lineJoin = 'round';

  // A soft shadow so the hand lifts off the dark background
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#c98a63';
  ctx.fill(HAND);
  ctx.restore();

  ctx.clip(HAND);
  const skin = ctx.createLinearGradient(90, 60, 330, 640);
  skin.addColorStop(0, '#f6d0ae');
  skin.addColorStop(0.45, '#efc09a');
  skin.addColorStop(1, '#d99c74');
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, ART_W, ART_H + 30);

  // Light pooling in the palm, and the soft mound under the thumb
  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255, 225, 200, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  glow(198, 400, 120, 'rgba(255, 232, 212, 0.65)');
  glow(296, 430, 70, 'rgba(255, 214, 190, 0.5)');

  // Rounded edges: the outline, drawn again and again, wide and faint
  ctx.strokeStyle = 'rgba(150, 78, 46, 0.075)';
  for (let w = 30; w > 2; w -= 3) {
    ctx.lineWidth = w;
    ctx.stroke(HAND);
  }

  // The soft creases where the fingers bend, and across the palm
  ctx.strokeStyle = 'rgba(150, 80, 50, 0.22)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  const crease = (pts) => ctx.stroke(spline(pts));
  crease([[112, 360], [160, 372], [215, 352], [246, 318]]);
  crease([[106, 400], [170, 398], [238, 378], [292, 356]]);
  crease([[288, 352], [244, 400], [226, 460], [222, 512]]);
  ctx.restore();

  // A fine warm line around the whole hand
  ctx.strokeStyle = 'rgba(120, 58, 34, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke(HAND);

  drawBangles(ctx);
}

// Red and gold bridal bangles around her wrist.
function drawBangles(ctx) {
  const rows = [
    ['gold', 578, 5],
    ['red', 586, 9],
    ['gold', 597, 4],
    ['red', 604, 9],
    ['gold', 615, 4],
    ['red', 622, 9],
    ['gold', 633, 6],
  ];
  const left = 131;
  const right = 277;
  ctx.save();
  ctx.lineCap = 'round';
  rows.forEach(([kind, y, h]) => {
    const band = new Path2D();
    band.moveTo(left, y);
    band.quadraticCurveTo((left + right) / 2, y + 17, right, y);
    const shine = ctx.createLinearGradient(left, 0, right, 0);
    const [dark, mid, light] =
      kind === 'gold' ? ['#8a5a12', '#e9b93b', '#fff3c4'] : ['#5f0717', '#b3122d', '#f0657c'];
    shine.addColorStop(0, dark);
    shine.addColorStop(0.22, mid);
    shine.addColorStop(0.38, light);
    shine.addColorStop(0.55, mid);
    shine.addColorStop(1, dark);
    ctx.shadowColor = 'rgba(60, 20, 10, 0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.strokeStyle = shine;
    ctx.lineWidth = h;
    ctx.stroke(band);
    ctx.shadowColor = 'transparent';

    // Tiny golden dots set into the red ones
    if (kind === 'red') {
      ctx.fillStyle = '#f5d271';
      for (let i = 1; i < 14; i++) {
        const t = i / 14;
        const u = 1 - t;
        const x = u * u * left + 2 * u * t * ((left + right) / 2) + t * t * right;
        const yy = u * u * y + 2 * u * t * (y + 17) + t * t * y;
        ctx.fill(circle(x, yy, 1.35));
      }
    }
  });
  ctx.restore();
}

// ── The mehndi itself ─────────────────────────────────
// A list of small strokes, in the order an artist would draw
// them: out from the centre of the palm, up each finger, then
// down to the wrist. Each one is either a line or a filled shape.

function buildDesign(spot) {
  const ops = [];
  const line = (path, w = 1.1) => ops.push({ path, w });
  const fill = (path) => ops.push({ path, w: 0 });
  const dot = (x, y, r = 1.2) => fill(circle(x, y, r));

  // Keep the lines away from where the name is written.
  const cos = Math.cos(-spot.rot);
  const sin = Math.sin(-spot.rot);
  const onName = (x, y, pad = 0) => {
    const dx = x - spot.x;
    const dy = y - spot.y;
    const u = dx * cos - dy * sin;
    const v = dx * sin + dy * cos;
    return Math.abs(u) < 18 + pad && Math.abs(v) < 6 + pad;
  };

  // A lil curl, like the end of a vine
  const curl = (x, y, ang, r, dir = 1, w = 1.1) => {
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const a = ang + dir * t * TAU * 1.3;
      const rr = r * (1 - t * 0.86);
      pts.push([
        x + Math.cos(ang + (dir * Math.PI) / 2) * r + Math.cos(a - (dir * Math.PI) / 2) * rr,
        y + Math.sin(ang + (dir * Math.PI) / 2) * r + Math.sin(a - (dir * Math.PI) / 2) * rr,
      ]);
    }
    line(spline(pts), w);
  };

  // A leafy vine along a curve
  const vine = (curve, { leaves = 8, size = 9, w = 1.2, end = 0 } = {}) => {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const p = cubicAt(curve, i / 18);
      pts.push([p.x, p.y]);
    }
    line(spline(pts), w);
    for (let i = 0; i < leaves; i++) {
      const t = (i + 0.6) / leaves;
      const p = cubicAt(curve, t);
      [1, -1].forEach((side) => {
        const a = p.ang + side * 0.85;
        const s = size * (1 - t * 0.35);
        if (onName(p.x + Math.cos(a) * s, p.y + Math.sin(a) * s, 1)) return;
        const leaf = petal(p.x, p.y, a, s, s * 0.27);
        if ((i + (side > 0 ? 1 : 0)) % 2) fill(leaf);
        else line(leaf, 0.9);
      });
    }
    if (end) {
      const p = cubicAt(curve, 1);
      curl(p.x, p.y, p.ang, Math.abs(end), Math.sign(end));
    }
  };

  // Looping scribbles that look like handwriting — the perfect
  // place to lose a name in.
  const loops = (x, y, rot, length, h = 5) => {
    const pts = [];
    const turns = Math.max(1, Math.round(length / 6.4));
    const tall = [0.62, 1.15, 0.66, 0.6, 1.05, 0.7, 0.58]; // like e · l · e · e · h …
    for (let i = 0; i <= turns * 12; i++) {
      const t = i / 12;
      const a = t * TAU;
      const u = (t / turns) * length + Math.sin(a) * h * 0.72;
      // every loop sits on the same line; some reach up like an "l"
      const lift = tall[(Math.floor(t + 0.5) + Math.round(x)) % tall.length];
      const v = h * 0.62 - (1 + Math.cos(a)) * h * lift;
      pts.push([x + Math.cos(rot) * u - Math.sin(rot) * v, y + Math.sin(rot) * u + Math.cos(rot) * v]);
    }
    line(spline(pts), 1.25);
  };

  // A paisley (keri), the heart of every mehndi
  const paisley = (cx, cy, size, rot, bend) => {
    const shape = (s) => {
      const pts = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        const v = (1 + Math.cos(a)) / 2; // 1 at the tip, 0 at the round end
        const w = 0.66 * Math.sin(a) * Math.sin(a / 2) ** 1.1 * s;
        const h = (v * 1.75 - 0.55) * s;
        const b = bend * v * v;
        const px = w * Math.cos(b) + h * Math.sin(b);
        const py = w * Math.sin(b) - h * Math.cos(b);
        pts.push([
          cx + px * Math.cos(rot) - py * Math.sin(rot),
          cy + px * Math.sin(rot) + py * Math.cos(rot),
        ]);
      }
      return pts;
    };
    line(spline(shape(size), true), size > 12 ? 1.8 : 1.3);
    if (size < 12) {
      fill(spline(shape(size * 0.5), true));
      return;
    }
    line(spline(shape(size * 0.78), true), 0.9);
    for (let i = 0; i < 8; i++) {
      fill(petal(cx, cy, rot + (i / 8) * TAU, size * 0.42, size * 0.08));
    }
    const rim = shape(size * 1.2);
    rim.forEach(([x, y], i) => {
      if (i % 4 === 0 && !onName(x, y, 1)) dot(x, y, 1.1);
    });
  };

  // ── 1. The mandala in the centre of her palm ──
  const [cx, cy] = [198, 396];
  const ring = (r, w = 1) => line(circle(cx, cy, r), w);
  const around = (n, fn, shift = 0) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + shift) / n) * TAU - Math.PI / 2;
      fn(a, i);
    }
  };
  const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

  dot(cx, cy, 3.4);
  ring(6.5, 1.2);
  around(8, (a) => fill(petal(...at(a, 8), a, 11, 3)));
  ring(20.5, 1.2);
  ring(23, 0.8);
  around(22, (a) => dot(...at(a, 26.4), 1.15));
  around(12, (a) => {
    line(petal(...at(a, 29), a, 19, 6.2), 1.4);
    fill(petal(...at(a, 31), a, 11, 2.4));
  });
  around(12, (a) => dot(...at(a, 44), 1.3), 0.5);
  ring(49.5, 1.5);
  around(30, (a) => {
    const arc = new Path2D();
    arc.arc(...at(a, 50), 4.9, a - Math.PI / 2, a + Math.PI / 2);
    line(arc, 1.1);
    dot(...at(a, 52), 0.8);
  });
  ring(57, 0.9);
  around(16, (a) => {
    const [x, y] = at(a, 58);
    if (onName(...at(a, 72))) return;
    line(petal(x, y, a, 17, 6.4), 1.5);
    line(petal(x, y, a, 12.5, 4), 0.8);
    fill(petal(x, y, a, 7.5, 1.7));
  });
  around(16, (a) => {
    if (!onName(...at(a, 70), 2)) dot(...at(a, 68), 1.5);
    if (!onName(...at(a, 74), 2)) dot(...at(a, 73), 1);
  }, 0.5);

  // ── 2. The fingers ──
  // Each finger has its own pattern between the same bands.
  const finger = (curve, half, style) => {
    const P = (t, s) => {
      const p = cubicAt(curve, t);
      return [p.x - Math.sin(p.ang) * s * half(t), p.y + Math.cos(p.ang) * s * half(t)];
    };
    const dir = (t) => cubicAt(curve, t).ang;
    const band = (t, w = 1.1) => {
      const pts = [-1.1, -0.5, 0, 0.5, 1.1].map((s) => P(t + 0.012 * (1 - s * s), s));
      line(spline(pts), w);
    };
    // A row of filled triangles between two bands
    const teeth = (t, n = 6) => {
      band(t, 1.3);
      for (let i = 0; i < n; i++) {
        const s = -1 + ((i + 0.5) * 2) / n;
        fill(petal(...P(t, s), dir(t), 6.5, 2.5));
      }
      band(t + 0.052, 0.9);
    };
    // Crossed lines with dots, like a window screen
    const jaali = (t0, t1, n = 4) => {
      band(t0, 1.2);
      for (let i = -n; i <= n * 2; i++) {
        const s = (v) => -1.1 + (2.2 * v) / n;
        const a = new Path2D();
        a.moveTo(...P(t0, s(i)));
        a.lineTo(...P(t1, s(i + 1.6)));
        const b = new Path2D();
        b.moveTo(...P(t0, s(i + 1.6)));
        b.lineTo(...P(t1, s(i)));
        if (s(i + 1.6) > -1.1 && s(i) < 1.1) {
          line(a, 0.7);
          line(b, 0.7);
        }
      }
      band(t1, 1.2);
    };

    // The fully painted fingertip
    const tip = new Path2D();
    tip.moveTo(...P(0.865, -1.3));
    for (let i = 0; i < 5; i++) {
      const s0 = -1.3 + i * 0.52;
      tip.quadraticCurveTo(...P(0.825, s0 + 0.26), ...P(0.865, s0 + 0.52));
    }
    tip.lineTo(...P(1.12, 1.6));
    tip.lineTo(...P(1.12, -1.6));
    tip.closePath();

    band(0.035, 1.5);
    teeth(0.07);
    if (style === 'leaf') {
      vine([P(0.14, 0), P(0.22, 0.5), P(0.34, -0.5), P(0.44, 0)], { leaves: 5, size: 12 });
    } else if (style === 'flower') {
      const [fx, fy] = P(0.285, 0);
      const r = half(0.285) * 0.62;
      for (let i = 0; i < 8; i++) fill(petal(fx, fy, (i / 8) * TAU, r * 1.25, r * 0.3));
      line(circle(fx, fy, r * 1.42), 1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        dot(fx + Math.cos(a) * r * 1.72, fy + Math.sin(a) * r * 1.72, 0.95);
      }
      [0.15, 0.42].forEach((t) => [-0.6, 0, 0.6].forEach((s) => dot(...P(t, s), 1.2)));
    } else if (style === 'diamond') {
      [0.19, 0.29, 0.39].forEach((t) => {
        const d = new Path2D();
        d.moveTo(...P(t - 0.05, 0));
        d.lineTo(...P(t, 0.62));
        d.lineTo(...P(t + 0.05, 0));
        d.lineTo(...P(t, -0.62));
        d.closePath();
        line(d, 1.2);
        dot(...P(t, 0), 2);
        dot(...P(t, 0.86), 0.9);
        dot(...P(t, -0.86), 0.9);
      });
    } else {
      jaali(0.15, 0.43);
    }
    teeth(0.46);
    if (style === 'leaf' || style === 'diamond') {
      jaali(0.54, 0.72);
    } else {
      vine([P(0.53, 0), P(0.6, 0.4), P(0.66, -0.4), P(0.73, 0)], { leaves: 4, size: 10 });
    }
    band(0.76, 1.5);
    for (let i = 0; i < 6; i++) dot(...P(0.79, -0.85 + i * 0.34), 1.1);
    fill(tip);
  };

  finger([[110, 330], [101, 286], [88, 236], [80, 178]], (t) => 19 - t * 5, 'leaf');
  finger([[160, 312], [159, 244], [155, 176], [154, 100]], (t) => 25 - t * 4.5, 'diamond');
  finger([[220, 308], [222, 232], [226, 152], [228, 66]], (t) => 24 - t * 3.5, 'flower');
  finger([[273, 314], [281, 250], [294, 182], [305, 108]], (t) => 22.5 - t * 4.5, 'net');
  finger([[329, 398], [345, 362], [361, 324], [375, 284]], (t) => 24 - t * 7, 'leaf');

  // Small leaves tucked in where the fingers meet the palm
  [[131, 311, 1.25], [191, 302, 1.5], [245, 302, 1.75]].forEach(([x, y, a]) => {
    [-0.75, 0, 0.75].forEach((s) => line(petal(x, y, a + s, s ? 13 : 18, 3.2), 1.1));
    [-0.38, 0.38].forEach((s) => dot(x + Math.cos(a + s) * 18, y + Math.sin(a + s) * 18, 1.2));
  });

  // ── 3. Vines and paisleys around the mandala ──
  paisley(293, 395, 14, 0.35, -0.9);
  paisley(118, 418, 10.5, -0.2, 0.9);
  paisley(121, 350, 9, 2.6, 0.9);
  paisley(272, 346, 9.5, -2.5, -0.9);
  vine([[108, 366], [113, 378], [113, 388], [110, 400]], { leaves: 3, size: 8 });
  vine([[284, 330], [287, 345], [286, 356], [283, 372]], { leaves: 3, size: 8 });
  [[126, 372], [106, 360], [142, 338], [154, 330], [166, 326], [256, 350], [258, 334], [230, 326],
    [214, 322], [178, 322], [274, 376], [124, 396]].forEach(([x, y]) => dot(x, y, 1.3));

  // ── 4. The base of her thumb and the heel of her palm ──
  // Two bands of looping scribbles. The name may be in one of them.
  const writeName = () => ops.push({ name: true });
  const script = (i, length) => {
    const s = NAME_SPOTS[i];
    const c = Math.cos(s.rot);
    const n = Math.sin(s.rot);
    const pos = (u, v) => [s.x + c * u - n * v, s.y + n * u + c * v];
    const here = s === spot;
    if (here) {
      loops(...pos(-length / 2, 0), s.rot, length / 2 - 19);
      writeName();
      loops(...pos(19, 0), s.rot, length / 2 - 19);
    } else {
      loops(...pos(-length / 2, 0), s.rot, length);
    }
    [-9.5, 9.5].forEach((v) => {
      const b = new Path2D();
      b.moveTo(...pos(-length / 2 - 8, v));
      b.lineTo(...pos(length / 2 + 8, v));
      line(b, 1.1);
    });
    for (let u = -length / 2; u <= length / 2; u += 7) {
      [-10.5, 10.5].forEach((v) => fill(petal(...pos(u, v), s.rot + (v > 0 ? 1.57 : -1.57), 7, 2)));
      // tiny leaves inside the band, so the writing never sits on bare skin
      [-8.6, 8.6].forEach((v) => dot(...pos(u + 3.5, v * 0.86), 0.9));
    }
  };
  script(1, 92);
  script(2, 80);

  // The quiet space between the two bands
  vine([[200, 480], [196, 492], [206, 500], [200, 512]], { leaves: 3, size: 9 });
  [[184, 486], [216, 486], [178, 498], [222, 498], [190, 504], [211, 504]].forEach(([x, y]) =>
    dot(x, y, 1.4)
  );
  paisley(312, 440, 10, 0.7, 0.9);
  paisley(236, 488, 8, 0.6, -0.9);
  paisley(168, 488, 8, -0.6, 0.9);

  // ── 5. The wrist, like a bracelet ──
  const wy = (x, y) => y + 8 * (1 - ((x - 203) / 66) ** 2);
  const cuff = (y, w = 1.2) => {
    const pts = [];
    for (let x = 120; x <= 290; x += 17) pts.push([x, wy(x, y)]);
    line(spline(pts), w);
  };
  for (let x = 130; x < 280; x += 9) fill(petal(x, wy(x, 509), -Math.PI / 2, 7, 2.4));
  cuff(510, 1.6);
  cuff(513.5, 0.8);
  // The wrist band, where the name may also be hiding
  if (spot === NAME_SPOTS[0]) {
    loops(130, 528, 0.06, 75, 5);
    writeName();
    loops(243, 530.5, -0.1, 36, 5);
  } else {
    loops(130, 528, 0.06, 75, 5);
    loops(205, 532, -0.06, 74, 5);
  }
  for (let x = 134; x < 280; x += 7.5) {
    dot(x, wy(x, 516.6), 0.9);
    dot(x + 3.5, wy(x + 3.5, 530.8), 0.9);
  }
  cuff(534, 0.8);
  cuff(537.5, 1.6);
  for (let x = 126; x < 290; x += 8) {
    const a = new Path2D();
    a.moveTo(x, wy(x, 538));
    a.lineTo(x + 8, wy(x + 8, 552));
    const b = new Path2D();
    b.moveTo(x + 8, wy(x + 8, 538));
    b.lineTo(x, wy(x, 552));
    line(a, 0.75);
    line(b, 0.75);
    dot(x + 8, wy(x + 8, 545), 1);
  }
  cuff(552, 1.4);
  for (let x = 134; x < 280; x += 12) {
    const y = wy(x, 553);
    line(petal(x, y, Math.PI / 2, 15, 5), 1.2);
    fill(petal(x, y, Math.PI / 2, 9, 1.8));
    dot(x + 6, y + 8, 1.2);
  }

  return ops;
}

const designs = new Map();
export function mehndiStrokes(spot) {
  if (!designs.has(spot)) designs.set(spot, buildDesign(spot));
  return designs.get(spot);
}

// Draw strokes `from`…`to` in one colour, only ever on her skin.
export function drawMehndi(ctx, spot, name, color, from = 0, to = Infinity) {
  const ops = mehndiStrokes(spot);
  ctx.save();
  ctx.clip(HAND);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = from; i < Math.min(to, ops.length); i++) {
    const { path, w } = ops[i];
    if (!path) {
      drawName(ctx, spot, name, color);
    } else if (w) {
      ctx.lineWidth = w;
      ctx.stroke(path);
    } else {
      ctx.fill(path);
    }
  }
  ctx.restore();
}

// The hidden name, in the same ink as everything around it.
// (`outline` is for the moment she finds it, so the gold stands out.)
export function drawName(ctx, spot, name, color, outline) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.rot);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${spot.size}px ${NAME_FONT}`;
  // Longer names shrink to stay inside their hiding place
  const fit = Math.min(1, 50 / ctx.measureText(name).width);
  ctx.scale(fit, fit);
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeText(name, 0, spot.size * 0.3);
  }
  ctx.fillText(name, 0, spot.size * 0.3);
  ctx.restore();
}
