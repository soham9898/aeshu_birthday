import CineText from './CineText.jsx';

// ─────────────────────────────────────────────────────
// "welcome backkk" 🔖 — shown instead of the opening titles when
// the page reloads halfway through her story. She can carry on
// from the same chapter, or start from the very beginning.
// (Her tap here is also what lets the browser play her song again.)
// ─────────────────────────────────────────────────────

export default function WelcomeBack({ chapter, onContinue, onRestart }) {
  return (
    <div className="chapter-card fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#050204] px-6 text-center">
      <p className="chapter-kicker font-sans text-[0.7rem] uppercase tracking-[0.45em] text-blush/80 sm:text-xs">
        welcome backkk 💛
      </p>
      <span className="chapter-line my-5 h-px w-40 bg-gradient-to-r from-transparent via-gold/80 to-transparent" />
      <CineText
        as="h2"
        text="i kept ur place, my luv"
        delay={0.5}
        className="text-glow-gold max-w-md font-serif text-[1.9rem] italic leading-tight text-ivory sm:text-5xl"
      />
      <p
        className="cine-rise mt-4 font-script text-xl text-gold/90 sm:text-2xl"
        style={{ animationDelay: '1.1s' }}
      >
        we were at… {chapter}
      </p>
      <div
        className="cine-rise mt-10 flex flex-col items-center gap-6"
        style={{ animationDelay: '1.5s' }}
      >
        <button
          onClick={onContinue}
          className="animate-soft-glow rounded-full border border-gold/40 bg-gold/10 px-7 py-3 font-sans text-base font-semibold tracking-wide text-gold transition-transform duration-300 hover:scale-105 hover:bg-gold/20 active:scale-95"
        >
          keep going →
        </button>
        <button
          onClick={onRestart}
          className="font-sans text-xs text-cream/50 underline decoration-cream/30 underline-offset-4 transition-colors hover:text-cream/80"
        >
          or start from the very beginning 🔁
        </button>
      </div>
    </div>
  );
}
