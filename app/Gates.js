"use client";
import { useEffect, useRef, useState } from "react";
import { GatesReadyContext } from "./gatesContext";
import "./gates.css";

// idle → open (doors, corridor) → arriving (invitation text starts rising) → done (gates removed)
const ARRIVE_MS = 2300;
const DONE_MS = 3650;
const DONE_REDUCED_MS = 450;

export default function Gates({ children }) {
  const [phase, setPhase] = useState("idle");
  const [playing, setPlaying] = useState(false);
  const timers = useRef([]);
  const audioRef = useRef(null);
  const fadeRaf = useRef(null);
  const userPaused = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const timeouts = timers.current;
    return () => {
      timeouts.forEach(clearTimeout);
      if (fadeRaf.current) cancelAnimationFrame(fadeRaf.current);
    };
  }, []);

  // Pause gently if the guest leaves the browser tab, and resume on return unless muted
  useEffect(() => {
    const onVis = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        audio.pause();
      } else if (phase !== "idle" && !userPaused.current) {
        Promise.resolve(audio.play()).then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [phase]);

  // No scrolling the invitation while the gates are in front of it
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = phase === "done" ? "" : "hidden";
    // Tell the invitation the gates are gone, so its own entrance can begin
    if (phase === "done") {
      window.__gatesDone = true;
      window.dispatchEvent(new Event("gates:done"));
    }
    return () => { html.style.overflow = ""; };
  }, [phase]);

  const warmAudio = () => {
    const audio = audioRef.current;
    if (audio && audio.preload === "none") audio.preload = "auto";
  };

  const start = () => {
    if (phase !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduced ? "arriving" : "open");
    if (!reduced) timers.current.push(setTimeout(() => setPhase("arriving"), ARRIVE_MS));
    timers.current.push(setTimeout(() => setPhase("done"), reduced ? DONE_REDUCED_MS : DONE_MS));

    // Prefetch below-the-fold section chunks while the doors are opening
    timers.current.push(setTimeout(() => {
      import("./invitation/ScratchDate");
      import("./invitation/Countdown");
      import("./invitation/Venue");
      import("./invitation/Timeline");
      import("./invitation/Footer");
    }, reduced ? 50 : 600));

    const audio = audioRef.current;
    if (audio && !userPaused.current) {
      audio.preload = "auto";
      audio.volume = 0;
      Promise.resolve(audio.play())
        .then(() => {
          setPlaying(true);
          let startedAt = null;
          const fade = (now) => {
            if (startedAt === null) startedAt = now;
            const t = Math.max(0, Math.min(1, (now - startedAt) / 1400));
            audio.volume = Math.max(0, Math.min(1, +(t * 0.65).toFixed(3)));
            if (t < 1 && !audio.paused) fadeRaf.current = requestAnimationFrame(fade);
          };
          fadeRaf.current = requestAnimationFrame(fade);
        })
        .catch(() => setPlaying(false));
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRaf.current) cancelAnimationFrame(fadeRaf.current);
    if (audio.paused) {
      userPaused.current = false;
      audio.volume = 0.65;
      Promise.resolve(audio.play()).then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      audio.pause();
      setPlaying(false);
    }
  };

  return (
    <GatesReadyContext.Provider value={phase === "done"}>
    <div className={`entry is-${phase}`}>
      <audio ref={audioRef} src="/music.mp3" loop preload="none" playsInline />

      <div className="entry-invite" inert={phase !== "done"}>
        {children}
      </div>

      {phase === "done" && (
        <button
          type="button"
          className={`music-toggle ${playing ? "is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={playing ? "Pause wedding music" : "Play wedding music"}
          title={playing ? "Pause music" : "Play music"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
              <path d="m16 9 5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </button>
      )}

      {phase !== "done" && (
        <main className="gates">
          {/* One portrait stage, 941 × 1672 like the source art, so all layers stay aligned */}
          <div className="gates-stage">
            <img className="gates-corridor" src="/gates/corridor.webp" alt="" fetchPriority="high" />

            <div className="gates-portal">
              <div className="gates-doorway" aria-hidden="true">
                <div className="gates-door left" />
                <div className="gates-door right" />
                <span className="gates-seam" />
              </div>
              <img className="gates-facade" src="/gates/facade.webp" alt="" fetchPriority="high" />
            </div>

            <div className="gates-plaque">
              <h1 className="gates-names">
                Rakesh &amp; Hansa
              </h1>
            </div>
          </div>

          <button
            type="button"
            className="gates-button"
            onClick={start}
            onPointerEnter={warmAudio}
            onFocus={warmAudio}
            disabled={phase !== "idle"}
          >
            Open the gates
          </button>
        </main>
      )}
    </div>
    </GatesReadyContext.Provider>
  );
}
