"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./palace.css";

/*
  Royal palace invitation scene.
  Every decorative piece has up to three wrappers so animations never fight:
    .p-par  scroll / mouse parallax (data-depth = px of scroll travel)
    .p-ent  entrance animation (data-enter = hidden until revealed)
    .p-amb  continuous ambient motion
*/

const PETALS = 24; // phones use the first 16

const Deco = ({ className, depth, children }) => (
  <div className={`p-par ${className}`} data-depth={depth} aria-hidden="true">
    <div className="p-ent" data-enter>{children}</div>
  </div>
);

export default function Palace() {
  const root = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Arriving through the temple gates? Then the ivory is already on screen
    const gated = !!el.closest(".entry") && !window.__gatesDone;
    const ctx = gsap.context(() => {}, el);
    const mm = gsap.matchMedia();
    let started = false;

    const ent = (sel) => q(`${sel} > .p-ent`);

    const decor = q(".p-par > .p-ent");     // every picture layer, couple included
    const text = q(".words [data-enter]");   // the invitation wording

    // Through the gates: the palace is already standing inside the far arch from the
    // first moment (no blank page); only the wording animates in on arrival.
    if (gated && !reduced) ctx.add(() => gsap.set(decor, { autoAlpha: 1 }));

    const start = () => {
      if (started) return;
      started = true;
      el.classList.add("is-live");

      ctx.add(() => {
        if (reduced) {
          gsap.set(q("[data-enter]"), { autoAlpha: 1 });
          return;
        }

        // CSS stops hiding things once .is-live is on, so hide what is still to come
        gsap.set(gated ? text : q("[data-enter]"), { autoAlpha: 0 });
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        // Through the gates the text starts sooner, as the scene is already built
        const at = (t) => (gated ? Math.max(0.1, t - 1.1) : t);

        /* ---------- Entrance: the palace comes into view (direct visits) ---------- */
        if (!gated) {
          tl.fromTo(ent(".p-bg"), { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" }, 0)
            .fromTo(ent(".p-glow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0)
            .fromTo(ent(".p-arch"), { autoAlpha: 0, y: 28, rotationX: 7, transformPerspective: 1200, transformOrigin: "50% 100%" },
              { autoAlpha: 1, y: 0, rotationX: 0, duration: 1.2 }, 0.2)
            .fromTo(ent(".p-chand"), { autoAlpha: 0, y: -32 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.15, ease: "power2.out" }, 0.6)
            .fromTo(ent(".p-bulbs"), { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power1.inOut" }, 0.7)
            .fromTo(ent(".p-green"), { autoAlpha: 0, scale: 0.94, transformOrigin: "100% 0%" }, { autoAlpha: 1, scale: 1, duration: 1 }, 1.0);
        }

        // Text: masked rises for headings, soft line-by-line fades for the rest
        const rise = (sel, t, dur = 0.95) =>
          tl.set(q(sel), { autoAlpha: 1 }, at(t)).fromTo(q(`${sel} .p-mask > span`), { yPercent: 115 }, { yPercent: 0, duration: dur }, at(t));
        const fade = (targets, t, stagger = 0) =>
          tl.fromTo(targets, { autoAlpha: 0, y: 14, filter: "blur(4px)" },
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger, clearProps: "filter" }, at(t));
        rise(".p-hindi", 1.3);
        tl.set(q(".blessing"), { autoAlpha: 1 }, at(1.5));
        fade(q(".blessing .p-line"), 1.5, 0.2);
        rise(".p-name.one", 1.8, 1);
        fade(q(".parents.one"), 2.1);
        fade(q(".with"), 2.3);
        rise(".p-name.two", 2.45, 1);
        fade(q(".parents.two"), 2.75);
        tl.fromTo(q(".p-name .p-mask > span"), { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", duration: 1.6, ease: "power1.inOut", stagger: 0.25 }, at(3.0));

        /* ---------- Ground: floor, pillars, plants, lanterns, couple (direct visits) ---------- */
        // Plays at ~2.4 s if already on screen, otherwise when scrolled into view
        if (!gated) {
          const g = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
          g.fromTo(ent(".p-floor"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
            .fromTo(ent(".p-pillar"), { autoAlpha: 0, x: (i) => (i ? 40 : -40), rotationY: (i) => (i ? -10 : 10), transformPerspective: 1000 },
              { autoAlpha: 1, x: 0, rotationY: 0, duration: 1.2 }, 0)
            .fromTo(ent(".p-plant"), { autoAlpha: 0, x: (i) => (i ? 50 : -50), y: 40 }, { autoAlpha: 1, x: 0, y: 0, duration: 1.1 }, 0.1)
            .fromTo(ent(".p-lantern"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.3)
            .fromTo(ent(".p-couple"), { autoAlpha: 0, y: 40, scale: 0.96, clipPath: "inset(100% 0% 0% 0%)", transformOrigin: "50% 100%" },
              { autoAlpha: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power2.out" }, 0.4);
          ScrollTrigger.create({
            trigger: q(".p-ground")[0], start: "top 92%", once: true,
            onEnter: () => gsap.delayedCall(Math.max(0, 2.4 - tl.time()), () => g.play()),
          });
        }

        /* ---------- Responsive ambient + parallax ---------- */
        mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, ({ conditions }) => {
          const { desktop } = conditions;
          const amb = [];
          const loop = { yoyo: true, repeat: -1, ease: "sine.inOut" };
          amb.push(gsap.fromTo(q(".p-chand.l .p-amb"), { rotation: -2 }, { rotation: 2, duration: 5.6, transformOrigin: "50% 0%", ...loop }));
          amb.push(gsap.fromTo(q(".p-chand.r .p-amb"), { rotation: 2 }, { rotation: -2, duration: 6.6, transformOrigin: "50% 0%", ...loop }));
          amb.push(gsap.fromTo(q(".p-green .p-amb"), { rotation: -1.5, x: -3 }, { rotation: 1.5, x: 3, duration: 7.5, transformOrigin: "100% 0%", ...loop }));
          amb.push(gsap.to(q(".p-bulbs .p-amb"), { opacity: 0.8, duration: 2.6, ...loop }));
          q(".p-flame").forEach((f) =>
            amb.push(gsap.to(f, { opacity: "random(0.65, 1)", duration: "random(0.6, 1.4)", repeat: -1, repeatRefresh: true, ease: "sine.inOut" })));

          // Rose petals: fall from the top of the screen, drifting sideways while each
          // one tumbles in 3D like a real petal. Fewer on phones.
          const vw = () => window.innerWidth, vh = () => window.innerHeight;
          const petals = q(".p-petal").slice(0, desktop ? PETALS : 16);
          gsap.set(petals, { autoAlpha: 1 });
          petals.forEach((p) => {
            gsap.set(p, { scale: gsap.utils.random(0.8, 1.4), opacity: gsap.utils.random(0.8, 1) });
            const fall = gsap.fromTo(p,
              { y: -50, x: () => gsap.utils.random(0, vw()) },
              {
                y: () => vh() + 50, x: "+=random(-90, 90)",
                duration: "random(7, 12)", ease: "none", repeat: -1, repeatRefresh: true,
              });
            fall.progress(Math.random()); // already spread down the screen from the first moment
            amb.push(fall);
            amb.push(gsap.fromTo(p.firstChild,
              { rotation: () => gsap.utils.random(-60, 60) },
              {
                rotation: "random(-160, 160)", rotationX: "random(-70, 70)", rotationY: "random(-80, 80)",
                duration: "random(1.6, 3.2)", yoyo: true, repeat: -1, repeatRefresh: true, ease: "sine.inOut",
              }));
          });

          // Pause the ambience (and hide the petals) when the palace is off screen
          ScrollTrigger.create({
            trigger: el, start: "top bottom", end: "bottom 30%",
            onToggle: (self) => {
              amb.forEach((t) => (self.isActive ? t.resume() : t.pause()));
              gsap.to(q(".p-petals"), { autoAlpha: self.isActive ? 1 : 0, duration: 0.4 });
            },
          });

          // Scroll parallax: foreground travels further than background
          const k = desktop ? 1 : 0.7;
          q(".p-par").forEach((layer) => {
            gsap.to(layer, {
              y: -Number(layer.dataset.depth) * k, ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 1.2 },
            });
          });
          gsap.fromTo(ent(".p-floor"), { scale: 1 }, {
            scale: 1.06, ease: "none", immediateRender: false,
            scrollTrigger: { trigger: q(".p-ground")[0], start: "top bottom", end: "bottom top", scrub: 1 },
          });

          // Desktop: gentle mouse parallax on the same layers (x only)
          if (desktop) {
            const movers = q(".p-par").map((layer) => [gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3" }), Number(layer.dataset.depth)]);
            const onMove = (e) => {
              const dx = e.clientX / window.innerWidth - 0.5;
              movers.forEach(([to, d]) => to(dx * d * 0.5));
            };
            window.addEventListener("pointermove", onMove);
            return () => window.removeEventListener("pointermove", onMove);
          }
        });
      });

      // Measure again once the art and fonts have arrived
      Promise.all([document.fonts?.ready, ...q("img").map((i) => (i.complete ? null : i.decode().catch(() => null)))])
        .then(() => ScrollTrigger.refresh());
    };

    if (gated) window.addEventListener("gates:done", start, { once: true });
    else start();

    return () => {
      window.removeEventListener("gates:done", start);
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section id="top" className="hero palace" ref={root}>
      {/* Back layers */}
      <Deco className="p-glow" depth={10}><span /></Deco>
      <Deco className="p-arch" depth={20}><img src="/palace/arch.webp" alt="" width="1008" height="1516" fetchPriority="high" decoding="async" /></Deco>
      <Deco className="p-green" depth={35}><img className="p-amb" src="/palace/greenery.webp" alt="" width="1100" height="728" decoding="async" /></Deco>
      <Deco className="p-bulbs" depth={25}><img className="p-amb" src="/palace/bulbs.webp" alt="" width="1400" height="453" decoding="async" /></Deco>
      <Deco className="p-chand l" depth={25}><img className="p-amb" src="/palace/chandelier.webp" alt="" width="720" height="785" decoding="async" /></Deco>
      <Deco className="p-chand r" depth={25}><img className="p-amb" src="/palace/chandelier.webp" alt="" width="720" height="785" decoding="async" /></Deco>

      <div className="p-petals" aria-hidden="true">
        {Array.from({ length: PETALS }, (_, i) => <i key={i} className="p-petal"><b /></i>)}
      </div>

      {/* Invitation text */}
      <div className="words">
        <h2 lang="hi" className="p-hindi" data-enter><span className="p-mask"><span>सप्रेम आमंत्रण</span></span></h2>
        <p className="blessing" data-enter>
          <span className="p-line">With the blessings of our families,</span>{" "}
          <span className="p-line">we invite you to celebrate the wedding of</span>
        </p>
        <h1 className="p-name one" data-enter><span className="p-mask"><span>Rakesh</span></span></h1>
        <p className="parents one" data-enter>S/O Shri Ramesh Kumar Choudhury<br />Late Smt Manjubala Choudhury</p>
        <p className="with" data-enter>WITH</p>
        <h1 className="p-name two" data-enter><span className="p-mask"><span>Hansa</span></span></h1>
        <p className="parents two" data-enter>D/O Shri Pawan Kumar Agrawal<br />Smt Anita Agrawal</p>
      </div>

      {/* Ground: the couple on the palace floor between pillars, plants and lanterns */}
      <div className="p-ground">
        <Deco className="p-floor" depth={0}><img src="/palace/floor.webp" alt="" width="1002" height="138" loading="lazy" decoding="async" /></Deco>
        <Deco className="p-pillar l" depth={45}><img src="/palace/pillar.webp" alt="" width="271" height="1500" loading="lazy" decoding="async" /></Deco>
        <Deco className="p-pillar r" depth={45}><img src="/palace/pillar.webp" alt="" width="271" height="1500" loading="lazy" decoding="async" /></Deco>
        <div className="p-par p-couple" data-depth="20">
          <div className="p-ent" data-enter>
            <span className="p-shadow" aria-hidden="true" />
            <img src="/palace/couple.webp" alt="Illustration of the bride and groom" width="852" height="1100" loading="lazy" decoding="async" />
          </div>
        </div>
        <Deco className="p-plant l" depth={60}><img src="/palace/plant-left.webp" alt="" width="560" height="718" loading="lazy" decoding="async" /></Deco>
        <Deco className="p-plant r" depth={60}><img src="/palace/plant-right.webp" alt="" width="560" height="688" loading="lazy" decoding="async" /></Deco>
        <Deco className="p-lantern l" depth={70}>
          <img src="/palace/lanterns.webp" alt="" width="640" height="928" loading="lazy" decoding="async" />
          <span className="p-flame a" /><span className="p-flame b" />
        </Deco>
        <Deco className="p-lantern r" depth={70}>
          <img src="/palace/lanterns.webp" alt="" width="640" height="928" loading="lazy" decoding="async" />
          <span className="p-flame a" /><span className="p-flame b" />
        </Deco>
      </div>
    </section>
  );
}
