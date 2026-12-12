// ─────────────────────────────────────────────────────
// THE 7 GOLDEN LETTERS ✨ — the secret that runs through the
// whole story.
//
// A golden letter is hidden in seven of the chapters. When she
// taps one it flips over, shows its letter, and flies down to
// the lil tray in the corner. They come in a mixed-up order, so
// she can't guess the word early. Right before the finale all 7
// float up n she puts them in order.
//
// If she walks past one, it's handed to her anyway ("psst… u
// almost missed this one 🙈"), so she always reaches the end
// with all 7.
//
//   • SECRET_WORD  : the word they spell. It must have exactly
//                    as many letters as there are spots below (7).
//   • LETTER_SPOTS : where they hide, in the order she meets them.
//       - screen : the chapter it's hidden in (don't change these)
//       - nth    : which letter of the word it is (1 = the first).
//                  Use every number from 1 to 7 exactly once.
//       - line   : what she reads when she finds it
// ─────────────────────────────────────────────────────

export const SECRET_WORD = 'FOREVER';

export const LETTER_SPOTS = [
  {
    screen: 'celebration', // floats up out of the candle smoke
    nth: 5,
    line: 'it came out of the smoke…\u00a0👀 six more r hiding in here somewhere. keep ur eyes open\u00a0🤫',
  },
  {
    screen: 'gallery', // stuck to one of the photos
    nth: 3,
    line: 'stuck to one of our memories this whole time 📸 five more…',
  },
  {
    screen: 'wrapped', // on the very last card
    nth: 4,
    line: 'four more to go… any guesses yet? 😏',
  },
  {
    screen: 'message', // on the corner of the love letter
    nth: 2,
    line: 'i sealed this one in with my luv 💌 three more…',
  },
  {
    screen: 'mehndi', // in the palm of her hand
    nth: 7,
    line: 'right there in the palm of ur hand 🤲 two more…',
  },
  {
    screen: 'aekibeki', // at the bottom of the bowl
    nth: 1,
    line: 'it was lying under the milk with our ring 💍 just one more…',
  },
  {
    screen: 'gift', // on the golden scratch card
    nth: 6,
    line: 'the last one!! 🥹 now… wht do they spell?',
  },
];

// Shown instead of `line` when she almost walks past one.
export const MISSED_LINE = 'psst… u almost walked past this one\u00a0🙈';

// The scene where she puts them together.
export const LETTERS_SCENE = {
  kicker: 'u found all 7 🥹',
  title: 'now… wht do they spell?',
  hint: 'tap them in the right order 👆',
  // Lil nudges that appear if she gets stuck, one after another
  nudges: [
    'hmm not that one 🙈 try again…',
    "it's smth i've promised u all day long… 💍",
    'okayy okayy… follow the one that glows ✨',
  ],
  solved: 'not for a day. not for a year. not just for this lyf.',
  closing: '7 letters. 7 pheras. 7 janam. n only one answer 💛',
  button: 'now look up 🎆 →',
};
