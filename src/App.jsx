// ═══════════════════════════════════════════════════════════════
//  Aeshu Birthday Site — main app
//
//  THE FILES YOU CAN EDIT (all beginner-friendly, clearly commented):
//    • src/gate.js                        → the secret entry question 🔐
//    • src/components/CountdownScreen.jsx → set the birthday date
//    • src/music.js                       → her song 🎵 (public/audio/song.mp3)
//    • src/photos.js                      → add your photos (+ captions/dates)
//    • src/quiz.js                        → the "how well do u know us?" quiz 🤓
//    • src/wrapped.js                     → "us, wrapped": your story in numbers 📊
//    • src/components/MessageScreen.jsx   → write your love letter
//    • src/reasons.js                     → your "reasons I love you" list
//    • src/mehndi.js                      → the name hidden in her mehndi 🤲
//    • src/vows.js                        → my promises: the saat vachan / 7 pheras 🔥
//    • src/aekibeki.js                    → the ring game after the pheras 💍
//    • src/gift.js                        → where her REAL gift is hiding 🎁
//    • src/letters.js                     → the 7 hidden golden letters ✨
//    • src/finale.js                      → final photo + optional voice note
//    • CHAPTERS (below)                   → the movie-style title cards 🎬
//
//  HOW TO ADD YOUR PHOTOS:
//    1. Create the folder: aeshu_birthday/public/photos/
//    2. Copy your .jpg / .png / .webp photos into that folder
//    3. Open src/photos.js and add each photo following the format shown
//    4. Run `npm run dev` to preview, `npm run deploy` to go live
//
//  SCREEN FLOW:
//    Opening titles → Secret Gate → Countdown → Celebration
//               → Photo Gallery → Quiz (how well do u know us?)
//               → Us, Wrapped → Message → Reasons I Love You
//               → Mehndi (find my name) → My Promises (Saat Vachan)
//               → Aeki Beki (find the ring) → One Lil Secret (gift)
//               → The 7 Letters → Grand Finale
//
//  ✨ A golden letter is hidden in seven of these scenes. They
//  collect in the bottom-left corner n spell a word at the end.
//
//  🔖 If her phone reloads the page halfway, she gets a "welcome
//  back" card and carries on from the same chapter.
//
//  TO JUMP STRAIGHT TO A SCENE while you're editing (only works
//  with `npm run dev`, never on the live site), add its name to the
//  address:  http://localhost:5173/aeshu_birthday/?scene=mehndi
//
//  Between every scene: the screen blurs out, cinema bars slide
//  in, a chapter title card holds for a heartbeat, and the next
//  scene drifts back into focus. 🎬
// ═══════════════════════════════════════════════════════════════

import { useState, useCallback, useEffect, useRef } from 'react';
import { GATE_ENABLED } from './gate.js';
import quiz from './quiz.js';
import { getProgress, saveProgress, clearProgress } from './progress.js';
import FloatingHearts from './components/FloatingHearts.jsx';
import MusicToggle, { startMusic } from './components/MusicPlayer.jsx';
import ChapterCard from './components/ChapterCard.jsx';
import WelcomeBack from './components/WelcomeBack.jsx';
import { LetterContext, LetterTray, FoundLetter, letterOn } from './components/LetterHunt.jsx';
import GateScreen from './components/GateScreen.jsx';
import CountdownScreen, { birthdayHasArrived } from './components/CountdownScreen.jsx';
import CelebrationScreen from './components/CelebrationScreen.jsx';
import PhotoGalleryScreen from './components/PhotoGalleryScreen.jsx';
import QuizScreen from './components/QuizScreen.jsx';
import WrappedScreen from './components/WrappedScreen.jsx';
import MessageScreen from './components/MessageScreen.jsx';
import ReasonsScreen from './components/ReasonsScreen.jsx';
import MehndiScreen from './components/MehndiScreen.jsx';
import PromisesScreen from './components/PromisesScreen.jsx';
import AekiBekiScreen from './components/AekiBekiScreen.jsx';
import GiftRevealScreen from './components/GiftRevealScreen.jsx';
import LettersScreen from './components/LettersScreen.jsx';
import FinaleScreen from './components/FinaleScreen.jsx';

// Her name, gently sprinkled among the floating hearts.
// (Kept as a stable constant so the hearts never jump between screens.)
const HEART_NAMES = ['Aeshu'];

// 🎬 The opening titles, shown once when the site first loads.
const OPENING = {
  kicker: 'soham presents…',
  title: 'a lil love story ✨',
  note: 'starring: aeshuuu 💛',
  duration: 4200,
};

// 🎬 The chapter card shown right before each scene.
// (Leave a screen out to jump into it without a card.)
const CHAPTERS = {
  countdown: { kicker: 'chapter 1', title: 'the wait ⏳' },
  celebration: { kicker: 'chapter 2', title: 'make a wish, bby 🎂' },
  gallery: { kicker: 'chapter 3', title: 'our lil memories 📸' },
  quiz: { kicker: 'chapter 4', title: 'how well do u know us? 🤓' },
  wrapped: { kicker: 'chapter 5', title: 'us, in numbers 📊' },
  message: { kicker: 'chapter 6', title: 'a letter, just for u 💌' },
  reasons: { kicker: 'chapter 7', title: 'why u? bcoz… 💛' },
  mehndi: { kicker: 'chapter 8', title: 'give me ur hand 🤲' },
  promises: { kicker: 'chapter 9', title: 'my promises to u 💍' },
  aekibeki: { kicker: 'chapter 10', title: 'one lil game 😏' },
  gift: { kicker: 'chapter 11', title: 'one lil secret 🤫' },
  letters: { kicker: 'the last chapter', title: 'seven golden letters ✨' },
  finale: { kicker: 'the finale', title: 'forever starts now ✨' },
};

const CARD_MS = 2600; // how long a chapter card holds
const EXIT_MS = 900; // the old scene blurring away
const ENTER_MS = 1400; // the new scene drifting into focus

// Where the experience begins: the secret gate — unless it's disabled,
// or she already answered it this visit (so a refresh doesn't re-ask).
function firstScreen() {
  if (!GATE_ENABLED) return 'countdown';
  try {
    return sessionStorage.getItem('aeshu_unlocked') === '1' ? 'countdown' : 'gate';
  } catch {
    return 'gate';
  }
}

// Once her birthday has arrived the countdown has nothing left to
// count, so we glide straight on to the celebration instead.
// (And with no questions in src/quiz.js, the quiz is skipped.)
function resolve(next) {
  if (next === 'countdown' && birthdayHasArrived()) return 'celebration';
  if (next === 'quiz' && quiz.length === 0) return 'wrapped';
  return next;
}

// Scenes that come before the story really starts. A reload during
// these simply begins again from the opening titles.
const TOO_EARLY = ['gate', 'countdown', 'celebration'];

// 🔖 The chapter she was in when the page last closed (if any).
// Never before her birthday, so the countdown can't be skipped.
function savedChapter() {
  const { screen } = getProgress();
  const known = screen in CHAPTERS && !TOO_EARLY.includes(screen);
  return known && birthdayHasArrived() ? screen : null;
}

// 🛠️ ?scene=mehndi jumps straight to a scene, only while editing.
const JUMP_TO = import.meta.env.DEV
  ? new URLSearchParams(window.location.search).get('scene')
  : null;

const MYSTERY_TITLE = document.title;
const BIRTHDAY_TITLE = 'happyyy birthday aeshuuu 💛';

export default function App() {
  // She reloaded halfway? Welcome her back instead of starting over.
  const [resume, setResume] = useState(() => (JUMP_TO ? null : savedChapter()));
  const [screen, setScreen] = useState(null);
  const [card, setCard] = useState(resume ? null : OPENING);
  // 'card' → title card showing · 'enter' → scene focusing in
  // 'idle' → scene playing        · 'exit'  → scene blurring out
  const [phase, setPhase] = useState('card');

  // ✨ The golden letters she has found so far (by scene), and the one
  // she's looking at right now: { screen, missed }
  const [found, setFound] = useState(() => (resume ? getProgress().letters ?? [] : []));
  const [finding, setFinding] = useState(null);

  const pending = useRef(JUMP_TO || resume || resolve(firstScreen()));
  const busy = useRef(true);
  const timers = useRef([]);
  const afterFinding = useRef(null); // where she was heading when she "found" one

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Drop the title card and bring the waiting scene into focus.
  const reveal = useCallback(() => {
    clearTimers();
    setCard(null);
    setScreen(pending.current);
    if (!TOO_EARLY.includes(pending.current) && !JUMP_TO) saveProgress({ screen: pending.current });
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPhase('enter');
    busy.current = false;
    later(() => setPhase('idle'), ENTER_MS);
  }, []);

  // Opening titles hold for a moment, then the first scene begins.
  // (The "welcome back" card waits for her tap instead.)
  useEffect(() => {
    if (resume) return;
    clearProgress();
    later(reveal, JUMP_TO ? 0 : OPENING.duration);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal]);

  // The tab keeps the secret until the candles come out.
  useEffect(() => {
    const secret = !screen || screen === 'gate' || screen === 'countdown';
    document.title = secret ? MYSTERY_TITLE : BIRTHDAY_TITLE;
  }, [screen]);

  // Blur the current scene out → chapter card → reveal the next one.
  const goTo = useCallback(
    (next) => {
      if (busy.current) return;
      busy.current = true;
      clearTimers();
      pending.current = resolve(next);
      setPhase('exit');
      later(() => {
        const chapter = CHAPTERS[pending.current];
        setScreen(null);
        setCard(chapter ? { ...chapter, duration: CARD_MS } : null);
        setPhase('card');
        later(reveal, chapter ? CARD_MS : 250);
      }, EXIT_MS);
    },
    [reveal]
  );

  // ── ✨ The golden letters ──
  const find = useCallback((where, missed = false) => {
    setFinding((now) => now ?? { screen: where, missed });
  }, []);

  // She tapped to keep it → it's hers. Then on to wherever she was going.
  const keepLetter = () => {
    const letters = [...found, finding.screen];
    setFound(letters);
    setFinding(null);
    saveProgress({ letters });
    const next = afterFinding.current;
    afterFinding.current = null;
    if (next) goTo(next);
  };

  // Leaving a scene whose letter she never noticed? Hand it to her first.
  const leave = (next) => {
    if (busy.current || finding) return;
    if (letterOn(screen) && !found.includes(screen)) {
      afterFinding.current = next;
      find(screen, true);
    } else {
      goTo(next);
    }
  };

  // ── 🔖 Welcome back ──
  const continueStory = () => {
    startMusic(); // her tap lets the browser play the song again
    setResume(null);
    reveal();
  };
  const startOver = () => {
    clearProgress();
    setFound([]);
    setResume(null);
    pending.current = resolve(firstScreen());
    setCard(OPENING);
    later(reveal, OPENING.duration);
  };

  // Once more from the cake, with all the letters hidden again.
  const replay = () => {
    clearProgress();
    setFound([]);
    goTo('celebration');
  };

  const trayOn = (found.length > 0 || finding) && screen !== 'letters' && screen !== 'finale';

  const barsOn = phase === 'card' || phase === 'exit';
  const sceneClass =
    phase === 'enter' ? 'scene-enter' : phase === 'exit' ? 'scene-exit' : '';

  return (
    <LetterContext.Provider value={{ found, find }}>
      {/* (clip: scenes drift in a lil bigger than the screen, n without
          this a phone would zoom the whole page out to fit them) */}
      <main className="relative min-h-screen w-full overflow-x-clip">
        {/* Floating hearts live behind every screen so they never stop */}
        <FloatingHearts count={18} names={HEART_NAMES} />

        {/* 🎬 Film look: edge vignette, grain, and cinema bars */}
        {/* (no dark edges over the bright "us, wrapped" cards) */}
        <div
          className={`cine-vignette transition-opacity duration-500 ${
            screen === 'wrapped' ? 'opacity-0' : ''
          }`}
          aria-hidden="true"
        />
        <div className="film-grain" aria-hidden="true" />
        <div
          className={`letterbox letterbox--top ${barsOn ? 'letterbox--on' : ''}`}
          aria-hidden="true"
        />
        <div
          className={`letterbox letterbox--bottom ${barsOn ? 'letterbox--on' : ''}`}
          aria-hidden="true"
        />

        {/* Chapter title card between scenes (tap to skip) */}
        {card && <ChapterCard {...card} onSkip={reveal} />}
        {resume && (
          <WelcomeBack
            chapter={CHAPTERS[resume].title}
            onContinue={continueStory}
            onRestart={startOver}
          />
        )}

        {/* 🔊/🔇 corner button — appears once her song starts playing */}
        <MusicToggle />

        {/* ✨ The golden letters: the tray in the corner + the big moment */}
        <LetterTray found={found} visible={Boolean(trayOn)} />
        {finding && (
          <FoundLetter
            key={finding.screen}
            spot={letterOn(finding.screen)}
            count={found.length + 1}
            missed={finding.missed}
            onKeep={keepLetter}
          />
        )}

        {/* The current scene (with room at the bottom while the tray is out,
            so the tray never sits on top of a button) */}
        <div className={`relative z-10 ${sceneClass} ${trayOn ? 'tray-room' : ''}`}>
          {screen === 'gate' && (
            <GateScreen onUnlock={() => goTo('countdown')} />
          )}
          {screen === 'countdown' && (
            <CountdownScreen onComplete={() => goTo('celebration')} />
          )}
          {screen === 'celebration' && (
            <CelebrationScreen onNext={() => leave('gallery')} />
          )}
          {screen === 'gallery' && (
            <PhotoGalleryScreen onNext={() => leave('quiz')} />
          )}
          {screen === 'quiz' && (
            <QuizScreen onNext={() => leave('wrapped')} />
          )}
          {screen === 'wrapped' && (
            <WrappedScreen onNext={() => leave('message')} />
          )}
          {screen === 'message' && (
            <MessageScreen onNext={() => leave('reasons')} />
          )}
          {screen === 'reasons' && (
            <ReasonsScreen onNext={() => leave('mehndi')} />
          )}
          {screen === 'mehndi' && (
            <MehndiScreen onNext={() => leave('promises')} />
          )}
          {screen === 'promises' && (
            <PromisesScreen onNext={() => leave('aekibeki')} />
          )}
          {screen === 'aekibeki' && (
            <AekiBekiScreen onNext={() => leave('gift')} />
          )}
          {screen === 'gift' && (
            <GiftRevealScreen onNext={() => leave('letters')} />
          )}
          {screen === 'letters' && (
            <LettersScreen onNext={() => leave('finale')} />
          )}
          {screen === 'finale' && (
            <FinaleScreen onReplay={replay} />
          )}
        </div>
      </main>
    </LetterContext.Provider>
  );
}
