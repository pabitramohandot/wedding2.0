"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DAYS } from "./schedule";
import "./timeline.css";

/*
  The wedding programme as a road trip. The scene stays pinned on the balcony
  background while you scroll; the road slides past the decorated car, the
  wheels turn with it, and each event's card opens as the car reaches its stop.
  A peacock on the balcony rail rocks forward and back.

  Track positions are in cqw (1% of the scene's width). The car's bonnet sits at
  REACH, so a stop "arrives" when its x minus the distance travelled reaches it.
*/


const REACH = 56;   // cqw: opens each stop's card just ahead of the car's bonnet
// The car drives to each stop, waits there while its card is open, then drives on.
// Scroll is split into drive and wait segments; WAIT is a wait's share relative to a drive.
const WAIT = 0.75;
const PLAN = (() => {
  const stops = DAYS.flatMap((d) => d.events.map((e) => e.x - REACH));
  const segs = []; let from = 0;
  stops.forEach((to) => { segs.push({ from, to, w: 1 }, { from: to, to, w: WAIT }); from = to; });
  const total = segs.reduce((a, g) => a + g.w, 0);
  let acc = 0;
  segs.forEach((g) => { g.p0 = acc / total; acc += g.w; g.p1 = acc / total; });
  return segs;
})();
const sine = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
const travelAt = (p) => {
  const g = PLAN.find((s) => p <= s.p1) || PLAN[PLAN.length - 1];
  const k = Math.min(1, Math.max(0, (p - g.p0) / (g.p1 - g.p0 || 1)));
  return g.from + (g.to - g.from) * sine(k); // ease out of and into each stop
};
const PUFFS = 8;

export default function Timeline() {
  const root = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = q(".tl-stage")[0];
    const track = q(".tl-track")[0];
    const wheels = q(".tl-wheel");
    const hint = q(".tl-intro")[0];
    const stops = q(".tl-stop").map((s) => ({ el: s, x: +s.dataset.x, on: false }));
    const flags = q(".tl-flag").map((f) => ({ el: f, x: +f.dataset.x, on: false }));
    const puffs = q(".tl-puff");

    let onRefresh = () => {};
    const ctx = gsap.context(() => {
      // ---- Each stop: the stem rises, the card unfolds, the icon pops ----
      stops.forEach((s) => {
        const sq = gsap.utils.selector(s.el);
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        // transform + opacity only, so the phone can hand it all to the GPU
        tl.from(sq(".tl-stem"), { scaleY: 0, duration: 0.3, ease: "power2.out" }, 0)
          .from(sq(".tl-card"), {
            autoAlpha: 0, y: 26, scale: 0.92, transformOrigin: "50% 100%", duration: 0.6,
          }, 0.12)
          .from(sq(".tl-icon"), { autoAlpha: 0, scale: 0.7, duration: 0.6, ease: "back.out(1.7)" }, 0.3)
          .fromTo(sq(".tl-ring"), { scale: 0.4, autoAlpha: 0.8 }, { scale: 1.5, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, 0.35)
          .from(sq(".tl-time, .tl-name, .tl-day"), { autoAlpha: 0, y: 8, stagger: 0.07, duration: 0.45 }, 0.4)
          .fromTo(sq(".tl-name > span"), { backgroundPosition: "100% 0" },
            { backgroundPosition: "0% 0", duration: 1.3, ease: "power1.inOut" }, 0.75);
        s.tl = tl;
      });

      // ---- Exhaust puffs while the car moves ----
      let puffAt = 0, puffI = 0;
      const puff = (strength = 1) => {
        const p = puffs[puffI++ % puffs.length];
        gsap.fromTo(p,
          { x: 0, y: 0, scale: 0.35, autoAlpha: 0.75 * strength },
          { x: gsap.utils.random(-46, -26), y: gsap.utils.random(-18, -6), scale: gsap.utils.random(1.4, 2),
            autoAlpha: 0, duration: gsap.utils.random(0.8, 1.2), ease: "power1.out", overwrite: true });
      };

      // ---- Scroll drives the journey ----
      // Sizes are read once per resize, never inside the scroll frame
      let u = 1, d = 1;
      const measure = () => { u = stage.clientWidth / 100; d = wheels[0].offsetWidth || 1; };
      measure();
      const setTrack = gsap.quickSetter(track, "x", "px");
      const setWheels = wheels.map((w) => gsap.quickSetter(w, "rotation", "deg"));
      const setHint = gsap.quickSetter(hint, "opacity");

      let lastT = 0, hintOn = true;
      const apply = (p) => {
        const t = travelAt(p);
        setTrack(-t * u);
        const turn = ((t * u) / (Math.PI * d)) * 360;
        setWheels.forEach((set) => set(turn));
        const show = t < 52;
        if (show || hintOn) setHint(t <= 26 ? 1 : Math.max(0, 1 - (t - 26) / 26));
        if (show !== hintOn) { hintOn = show; hint.style.visibility = show ? "" : "hidden"; }

        stops.forEach((s) => {
          const on = s.x - t <= REACH;
          if (on === s.on) return;
          s.on = on;
          s.el.classList.toggle("is-on", on);
          if (on) s.tl.timeScale(reduce ? 20 : 1).play();
          else s.tl.timeScale(reduce ? 20 : 2.2).reverse();
        });
        flags.forEach((f) => {
          const on = f.x - t <= REACH;
          if (on !== f.on) { f.on = on; f.el.classList.toggle("is-on", on); }
        });

        const now = performance.now();
        if (!reduce && Math.abs(t - lastT) > 0.25 && now - puffAt > 130) { puffAt = now; puff(); }
        lastT = t;
      };

      const journey = { p: 0 };
      gsap.to(journey, {
        p: 1, ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: reduce ? true : 0.9 },
        onUpdate: () => apply(journey.p),
      });
      gsap.set(track, { force3D: true });
      apply(0);
      onRefresh = () => { measure(); apply(journey.p); };
      ScrollTrigger.addEventListener("refresh", onRefresh);

      if (reduce) { el.classList.add("is-live"); return; }

      // ---- Heading entrance, then the car starts up ----
      const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      intro.from(q(".tl-hindi .p-mask > span"), { yPercent: 115, duration: 0.7 })
        .from(q(".tl-hindi"), { "--rule": 0, duration: 0.7, ease: "power2.inOut" }, 0.15)
        .from(q(".tl-label"), { autoAlpha: 0, y: 10, duration: 0.65, ease: "power2.out" }, 0.2)
        .from(q(".tl-intro-title .p-mask > span"), { yPercent: 115, duration: 0.8 }, 0.25)
        .fromTo(q(".tl-intro-title .p-mask > span"), { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", duration: 1.4, ease: "power1.inOut" }, 0.65)
        .from(q(".tl-with"), { autoAlpha: 0, scaleX: 0.3, duration: 0.6, ease: "power2.out" }, 0.45)
        .from(q(".tl-intro-text"), { autoAlpha: 0, y: 12, duration: 0.65 }, 0.55)
        .from(q(".tl-hint"), { autoAlpha: 0, y: 8, duration: 0.5 }, 0.75)
        // engine start: a shudder, the headlamp flashes, a few puffs
        .fromTo(q(".tl-car"), { x: -1.6 }, { x: 1.6, duration: 0.05, repeat: 9, yoyo: true, ease: "none" }, 0.9)
        .set(q(".tl-car"), { x: 0 })
        .call(() => { puff(1.2); }, null, 0.95)
        .call(() => { puff(1); }, null, 1.15)
        .call(() => { puff(0.8); }, null, 1.35)
        .fromTo(q(".tl-lamp"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.18, repeat: 3, yoyo: true, ease: "power1.inOut" }, 1.0);
      let introDone = false;
      const playIntro = () => {
        if (introDone) return;
        introDone = true;
        el.classList.add("is-live");
        intro.play();
      };
      ScrollTrigger.create({ trigger: el, start: "top 95%", end: "bottom top", once: true, onEnter: playIntro, onEnterBack: playIntro });
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) playIntro();

      // ---- Ambience, only while the section is on screen ----
      const amb = [
        // the peacock rocks forward and back on its feet
        gsap.fromTo(q(".tl-peacock"), { rotation: -4 }, { rotation: 6, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 }),
        gsap.to(q(".tl-icon"), { y: -4, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.3, from: "random" } }),
      ];
      amb.forEach((a) => a.pause());
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (self) => amb.forEach((a) => (self.isActive ? a.resume() : a.pause())),
      });
    }, el);

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { ScrollTrigger.removeEventListener("refresh", onRefresh); ctx.revert(); };
  }, []);

  return (
    <section id="celebrations" className="tl" ref={root} aria-labelledby="tl-title">
      <div className="tl-stage">
        <header className="tl-head">
          <h2 lang="hi" className="tl-hindi"><span className="p-mask"><span>शुभ कार्यक्रम</span></span></h2>
          <p id="tl-title" className="tl-label">The wedding celebrations</p>
        </header>

        {/* Fills the open sky before the journey; fades as the car drives off */}
        <div className="tl-intro">
          <h3 className="tl-intro-title"><span className="p-mask"><span>Come, celebrate</span></span><br /><span className="p-mask"><span>with us</span></span></h3>
          <p className="tl-with" aria-hidden="true">✦</p>
          <p className="tl-intro-text">
            Two days of rituals, music and blessings. Hop into our baraat car and ride along through every celebration.
          </p>
          <p className="tl-hint" aria-hidden="true">Scroll to start the journey <span>↓</span></p>
        </div>

        <div className="tl-track" aria-hidden="true">
          <span className="tl-road" />
          {DAYS.map((d) => (
            <div key={d.day} className="tl-day-group">
              <div className="tl-flag" data-x={d.flag} style={{ "--x": d.flag }}>
                <span className="tl-pole" />
                <span className="tl-pennant">{d.short}</span>
              </div>
              {d.events.map((e) => (
                <div key={e.name} className="tl-stop" data-x={e.x} style={{ "--x": e.x }}>
                  <span className="tl-stem" />
                  <span className="tl-dot" />
                  <div className="tl-card">
                    <span className="tl-ring" />
                    <img className="tl-icon" src={`/timeline/${e.icon}.webp`} alt="" width="340" height="340" loading="lazy" decoding="async" />
                    <p className="tl-time">{e.time}</p>
                    <h3 className={e.name.length > 10 ? "tl-name long" : "tl-name"}><span>{e.name}</span></h3>
                    <p className="tl-day">{d.day}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="tl-car" aria-hidden="true">
          <span className="tl-puffs">{Array.from({ length: PUFFS }, (_, i) => <i key={i} className="tl-puff" />)}</span>
          <img className="tl-body" src="/timeline/car.webp" alt="" width="1200" height="400" loading="lazy" decoding="async" />
          <img className="tl-wheel rear" src="/timeline/wheel.webp" alt="" width="169" height="169" loading="lazy" decoding="async" />
          <img className="tl-wheel front" src="/timeline/wheel.webp" alt="" width="169" height="169" loading="lazy" decoding="async" />
          <img className="tl-garland" src="/timeline/garland.webp" alt="" width="55" height="72" loading="lazy" decoding="async" />
          <span className="tl-lamp" />
        </div>

        <img className="tl-peacock" src="/timeline/peacock.webp" alt="" width="560" height="786" loading="lazy" decoding="async" aria-hidden="true" />
      </div>

      {/* The full programme for screen readers (the cards above are decorative motion) */}
      <ol className="tl-sr">
        {DAYS.flatMap((d) => d.events.map((e) => (
          <li key={e.name}>{d.day}, {e.time}: {e.name}</li>
        )))}
      </ol>
    </section>
  );
}
