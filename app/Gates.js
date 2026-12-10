"use client";
import { useEffect, useRef, useState } from "react";
import "./gates.css";

// idle → open (doors, corridor) → arriving (invitation text starts rising) → done (gates removed)
const ARRIVE_MS = 2300;
const DONE_MS = 3650;
const DONE_REDUCED_MS = 450;

export default function Gates({ children }) {
  const [phase, setPhase] = useState("idle");
  const timers = useRef([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const timeouts = timers.current;
    return () => timeouts.forEach(clearTimeout);
  }, []);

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

  const start = () => {
    if (phase !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduced ? "arriving" : "open");
    if (!reduced) timers.current.push(setTimeout(() => setPhase("arriving"), ARRIVE_MS));
    timers.current.push(setTimeout(() => setPhase("done"), reduced ? DONE_REDUCED_MS : DONE_MS));
  };

  return (
    <div className={`entry is-${phase}`}>
      <div className="entry-invite" inert={phase !== "done"}>
        {children}
      </div>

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

          <button type="button" className="gates-button" onClick={start} disabled={phase !== "idle"}>
            Open the gates
          </button>
        </main>
      )}
    </div>
  );
}
