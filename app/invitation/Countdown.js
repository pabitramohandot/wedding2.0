"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EVENTS, VENUE } from "./schedule";
import "./countdown.css";

/*
  "Counting down to forever" — counts to the next ceremony on the programme
  (Bhaat first), with a card for that ceremony and a Save the date button that
  downloads all six ceremonies as calendar entries.
  Same language as the venue: masked rises, the antique-gold sweep on the names.
*/

const UNITS = [["d", "Days"], ["h", "Hours"], ["m", "Mins"], ["s", "Secs"]];
const TITLES = { Bhaat: "Bhaat Ceremony", Tilak: "Tilak Ceremony" };

const pad = (n) => String(n).padStart(2, "0");

function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// One calendar file holding every ceremony (each marked 2 hours long)
function saveTheDate() {
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const esc = (t) => t.replace(/[,;\\]/g, (c) => "\\" + c);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rakesh & Hansa//Wedding//EN", "CALSCALE:GREGORIAN"];
  EVENTS.forEach((e, i) => {
    const start = new Date(e.at);
    lines.push(
      "BEGIN:VEVENT",
      `UID:rakesh-hansa-${i}@wedding`,
      `DTSTAMP:${stamp(new Date().toISOString())}`,
      `DTSTART:${stamp(e.at)}`,
      `DTEND:${stamp(new Date(start.getTime() + 2 * 3600e3).toISOString())}`,
      `SUMMARY:${esc(`${TITLES[e.name] || e.name} · Rakesh & Hansa`)}`,
      `LOCATION:${esc(VENUE)}`,
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "rakesh-hansa-wedding.ics" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function Countdown() {
  const root = useRef(null);
  const [now, setNow] = useState(null); // null until mounted, so server and browser render the same

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      tl.from(q(".cd-label"), { autoAlpha: 0, y: 12, letterSpacing: "0.55em", duration: 0.9, ease: "power2.out" })
        .from(q(".cd-names .p-mask > span"), { yPercent: 115, duration: 1.05 }, 0.2)
        .fromTo(q(".cd-names .p-mask > span"), { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", duration: 1.6, ease: "power1.inOut" }, 0.85)
        .from(q(".cd-with"), { autoAlpha: 0, scaleX: 0.3, duration: 0.8, ease: "power2.out" }, 0.6)
        .from(q(".cd-when"), { autoAlpha: 0, y: 12, duration: 0.7 }, 0.75)
        .from(q(".cd-tile"), { autoAlpha: 0, y: 34, scale: 0.9, duration: 0.8, stagger: 0.1, ease: "back.out(1.6)" }, 0.9)
        .from(q(".cd-card"), { autoAlpha: 0, y: 30, duration: 0.9 }, 1.3)
        .from(q(".cd-card > *:not(.cd-save)"), { autoAlpha: 0, y: 10, stagger: 0.08, duration: 0.5 }, 1.5)
        .from(q(".cd-save"), { autoAlpha: 0, scale: 0.8, duration: 0.7, ease: "back.out(2)" }, 1.8);
      ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => tl.play() });
    }, el);
    return () => ctx.revert();
  }, []);

  const nextI = now === null ? 0 : EVENTS.findIndex((e) => new Date(e.at).getTime() > now);
  const over = nextI === -1;
  const next = EVENTS[over ? EVENTS.length - 1 : nextI];
  const left = now === null || over ? null : split(new Date(next.at).getTime() - now);

  return (
    <section className="cd" id="countdown" ref={root} aria-labelledby="cd-title">
      <p className="cd-label">Counting down to forever</p>
      <h2 id="cd-title" className="cd-names">
        <span className="p-mask"><span>Rakesh &amp; Hansa</span></span>
      </h2>
      <p className="cd-with" aria-hidden="true">✦</p>
      <p className="cd-when">1 – 2 February 2027 <span aria-hidden="true">•</span> Puri</p>

      {over ? (
        <p className="cd-done">The celebrations have begun. Thank you for your blessings!</p>
      ) : (
        <div className="cd-tiles" role="timer" aria-live="off"
          aria-label={left ? `${left.d} days, ${left.h} hours and ${left.m} minutes to go` : "Countdown"}>
          {UNITS.map(([k, label]) => {
            const v = left ? (k === "d" ? String(left.d) : pad(left[k])) : "--";
            return (
              <div key={k} className={`cd-tile cd-${k}`} aria-hidden="true">
                <span className="cd-num"><span key={v}>{v}</span></span>
                <span className="cd-unit">{label}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="cd-card">
        <p className="cd-card-label">{over ? "Last ceremony" : nextI === 0 ? "First auspicious moment" : "Next auspicious moment"}</p>
        <h3 className="cd-event">{TITLES[next.name] || next.name}</h3>
        <p className="cd-time">{next.short} <span aria-hidden="true">•</span> {next.time} IST</p>
        <button type="button" className="cd-save" onClick={saveTheDate}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="m9 14.5 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Save the date
        </button>
      </div>
    </section>
  );
}
