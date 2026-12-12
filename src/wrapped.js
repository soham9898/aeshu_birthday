// ─────────────────────────────────────────────────────
// "US, WRAPPED" 📊 — your story in numbers, as tap-through cards
// (like Spotify Wrapped, but about the two of you).
//
// Every number here is REAL:
//   • days / hours / full moons are worked out by the site from
//     TOGETHER_SINCE, so they're right on whichever day she opens it.
//   • pics + videos were counted in your Aeshuuu folder (528 pics
//     n 44 videos on 12 Dec 2026).
//   • the top 5 are all moments from src/photos.js.
// The playful cards (∞ n the top person list) are obviously jokes.
// ─────────────────────────────────────────────────────

// The day you two first talked (same as the gate's answer).
export const TOGETHER_SINCE = new Date('2026-05-01T00:00:00');

// Every full moon since that night (India time). The very first one
// was the night you first talked — 1 May 2026, 10:53 pm 🌕
export const FULL_MOONS = [
  '2026-05-01', '2026-05-31', '2026-06-30', '2026-07-29', '2026-08-28', '2026-09-26',
  '2026-10-26', '2026-11-24', '2026-12-24', '2027-01-22', '2027-02-21', '2027-03-22',
];

export const PICS = 528;
export const VIDEOS = 44;

// 👻 OPTIONAL — ur Snapchat streak. Leave it at 0 to hide that line.
// Put today's 🔥 number, and the date you checked. The site adds the
// days that pass after that, so it's right on her birthday too.
// (If the streak ever breaks, set it back to 0.)
export const SNAP_STREAK = 0; // e.g. 120
export const SNAP_STREAK_CHECKED_ON = '2026-12-12';

// Counted down from 5 to 1.
export const TOP_MOMENTS = [
  ['late night rides', '🌙🛵'],
  ['that one tree, one bench', '🌳'],
  ["our café date, krishna's love story on screen", '🦚'],
  ['holding ur hand under a cloudy sky', '☁️'],
  ['our lil photo booth', '📸'],
];

// The words on each card.
//   before : builds it up…     after : …then lands it
export const CARDS = {
  intro: {
    before: 'soham presents',
    title: 'us, wrapped',
    after: "other ppl get their top songs. u get… us 💛",
  },
  days: {
    before: 'we first talked on 1 may 2026. since then it has been…',
    unit: 'days of us',
    after: 'n i would live every single one of them again 🥹',
  },
  moon: {
    before: 'u know wht was in the sky the night we first talked?',
    title: 'a full moon',
    after: 'rlly. 1 may 2026, 10:53\u00a0pm. i checked 🌕',
    count: 'full moons of us so far',
  },
  pics: {
    before: 'guess how many pics of us i have saved…',
    unit: 'pics',
    after: 'my storage is full. so is my heart 💛',
  },
  top: {
    before: 'on repeat in my head',
    title: 'our top 5 moments',
  },
  snap: {
    before: 'n where did we talk all day, all night?',
    title: 'snapchat',
    after: 'whatsapp who? 😂',
    streak: 'days of streak 🔥',
  },
  person: {
    before: 'my top person of the year',
    names: ['aeshuuu', 'aeshuuu', 'aeshuuu', 'aeshuuu', 'also aeshuuu 🙈'],
    after: 'it was never even close 😌',
  },
  fell: {
    before: 'times i fell for u',
    after: 'the counter broke. i checked twice 😭',
  },
  summary: {
    title: 'us, wrapped',
    after: 'screenshot it 📸',
    button: 'now… a letter, just for u 💌 →',
  },
};
