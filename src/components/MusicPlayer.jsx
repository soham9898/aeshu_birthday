import { useState, useEffect } from 'react';
import { MUSIC_SRC, MUSIC_VOLUME } from '../music.js';

// ─────────────────────────────────────────────────────
// Background music, shared across every screen.
//
//   • startMusic()  — called from CelebrationScreen the moment
//     the candles go out. Safe to call many times; only the
//     first call starts playback. The song fades in gently
//     and loops forever.
//   • primeMusic()  — call it inside a tap when the song should
//     start a lil LATER (e.g. once the mic hears her blow).
//     Browsers only allow sound that a tap started, so this
//     quietly warms the song up without making a sound.
//   • duckMusic(true / false) — lowers the song while your voice
//     note plays, then brings it back up.
//   • <MusicToggle /> — a small 🔊/🔇 button fixed in the
//     corner (rendered once in App). It stays hidden until
//     the music actually starts, and disappears entirely if
//     public/audio/song.mp3 is missing.
//
// The audio element lives at module level (not React state)
// so the song never restarts when screens change.
// ─────────────────────────────────────────────────────

let audio = null;
let fadeTimer = null;

const FADE_STEPS = 20;
const DUCKED = 0.15; // how much of the song is left under your voice

let canFade = true; // iPhones don't let websites change the volume
let ducked = false;
let resumeAfter = false; // (iPhones) paused for the voice note, play it again after

const state = { started: false, playing: false, failed: false };
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn({ ...state }));

function fail() {
  clearInterval(fadeTimer);
  state.failed = true;
  state.playing = false;
  emit();
}

function createAudio() {
  if (audio || !MUSIC_SRC) return audio;
  audio = new Audio(MUSIC_SRC);
  audio.loop = true;
  audio.volume = 0;
  canFade = audio.volume === 0;
  // Missing / unplayable file → give up quietly (toggle stays hidden).
  audio.addEventListener('error', fail);
  return audio;
}

// Glide to the right volume instead of jumping there.
function fade(ms) {
  clearInterval(fadeTimer);
  const from = audio.volume;
  const to = MUSIC_VOLUME * (ducked ? DUCKED : 1);
  let step = 0;
  fadeTimer = setInterval(() => {
    step += 1;
    audio.volume = Math.min(1, Math.max(0, from + ((to - from) * step) / FADE_STEPS));
    if (step >= FADE_STEPS) clearInterval(fadeTimer);
  }, ms / FADE_STEPS);
}

export function duckMusic(on) {
  if (on === ducked) return;
  ducked = on;
  if (!audio || !state.started || state.failed) return;
  if (canFade) {
    fade(on ? 400 : 1500);
  } else if (on) {
    resumeAfter = !audio.paused;
    audio.pause();
  } else if (resumeAfter) {
    resumeAfter = false;
    audio.play().catch(() => {});
  }
}

export function primeMusic() {
  if (state.started || !createAudio()) return;
  audio.muted = true; // iPhones ignore volume, so mute for the warm-up
  audio
    .play()
    .then(() => {
      if (!state.started) audio.pause();
    })
    .catch(() => {});
}

export function startMusic() {
  if (state.started || !createAudio()) return;
  state.started = true;

  audio.muted = false;
  audio.volume = 0;
  audio
    .play()
    .then(() => {
      state.playing = true;
      emit();
      // Fade in softly over ~2 seconds instead of blasting at once.
      fade(2000);
    })
    .catch(fail);

  emit();
}

export default function MusicToggle() {
  const [snap, setSnap] = useState({ ...state });

  useEffect(() => {
    listeners.add(setSnap);
    setSnap({ ...state }); // catch up in case music started before mount
    return () => listeners.delete(setSnap);
  }, []);

  if (!snap.started || snap.failed) return null;

  const toggle = () => {
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
      state.playing = true;
    } else {
      audio.pause();
      state.playing = false;
    }
    emit();
  };

  return (
    <button
      onClick={toggle}
      aria-label={snap.playing ? 'Pause the music' : 'Play the music'}
      title={snap.playing ? 'Pause the music' : 'Play the music'}
      className="fixed bottom-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-plum/70 text-lg backdrop-blur-md transition-transform duration-300 hover:scale-110 active:scale-95"
    >
      {snap.playing ? '🔊' : '🔇'}
    </button>
  );
}
