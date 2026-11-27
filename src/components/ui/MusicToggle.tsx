"use client";

import { useExperience } from "@/store/experience";
import { sound } from "@/lib/audio";

/**
 * The site's one audio control: an icon-only music button, fixed in the
 * bottom-left corner on every page (loader, film, home and the rest).
 * It switches all audio — the soundtrack and the film's effects — and its
 * click is the user gesture browsers require before anything can play.
 */
export function MusicToggle() {
  const on = useExperience((s) => s.soundOn);

  const toggle = async () => {
    const st = useExperience.getState();
    const next = !st.soundOn;
    st.setSoundOn(next);
    st.setMusicOn(true);
    sound.setMusic(true);
    await sound.setEnabled(next);
  };

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Turn music off" : "Turn music on"}
      title={on ? "Music off" : "Music on"}
      data-cursor="go"
      className={`fixed bottom-4 left-4 z-[120] grid h-11 w-11 place-items-center border-2 border-asphalt transition-transform hover:-rotate-6 sm:bottom-6 sm:left-6 ${
        on ? "bg-acid text-asphalt" : "bg-tar text-paper"
      }`}
      style={{ boxShadow: "var(--shadow-sticker)" }}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M9 18.5V5.2l11-2.4v13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="6.2" cy="18.6" rx="3" ry="2.6" fill="currentColor" />
        <ellipse cx="17.2" cy="16" rx="3" ry="2.6" fill="currentColor" />
        {!on && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}
      </svg>
      {on && (
        <span className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 animate-ping rounded-full bg-orchid" aria-hidden="true" />
      )}
    </button>
  );
}
