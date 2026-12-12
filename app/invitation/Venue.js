"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./venue.css";

/*
  "Our wedding venue" — set inside the jewelled arch artwork (838 × 1877).
  Same language as the palace scene: Hindi heading with a gold rule, the name in
  Lobster with the antique-gold sweep, masked rises, and rose petals tumbling down.
  The two lanterns are cut out of the art so they can swing on their chains,
  with flickering candles and a breathing glow.
*/

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Seven Hills Hotel, Sipasarubali, Baliapanda Road, Puri, Odisha 752001");

const PETALS = 14;

export default function Venue() {
  const root = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.classList.add("is-live"); return; }

    const ctx = gsap.context(() => {
      // ---- Entrance, as the section scrolls in ----
      const tl = gsap.timeline({
        paused: true,
        onStart: () => el.classList.add("is-live"),
        defaults: { ease: "power3.out" },
      });
      tl.from(q(".v-hindi .p-mask > span"), { yPercent: 115, duration: 0.9 })
        .from(q(".v-hindi"), { "--rule": 0, duration: 0.9, ease: "power2.inOut" }, 0.3)
        .from(q(".v-label"), { autoAlpha: 0, y: 12, letterSpacing: "0.55em", duration: 0.9, ease: "power2.out" }, 0.35)
        .from(q(".v-name .p-mask > span"), { yPercent: 115, duration: 1.1 }, 0.55)
        .fromTo(q(".v-name .p-mask > span"), { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", duration: 1.6, ease: "power1.inOut" }, 1.2)
        .from(q(".v-sub"), { autoAlpha: 0, y: 14, filter: "blur(6px)", duration: 0.8 }, 0.95)
        .from(q(".v-with"), { autoAlpha: 0, scaleX: 0.3, duration: 0.8, ease: "power2.out" }, 1.15)
        .from(q(".v-card"), { autoAlpha: 0, y: 34, scale: 0.96, filter: "blur(6px)", duration: 1 }, 1.3)
        .from(q(".v-pin"), { y: -26, autoAlpha: 0, duration: 0.8, ease: "bounce.out" }, 1.7)
        .from(q(".v-card address > span"), { autoAlpha: 0, y: 10, stagger: 0.12, duration: 0.6 }, 1.75)
        .from(q(".v-map"), { autoAlpha: 0, scale: 0.8, duration: 0.8, ease: "back.out(2)" }, 2.05);
      ScrollTrigger.create({ trigger: q(".v-content")[0], start: "top 82%", once: true, onEnter: () => tl.play() });

      // ---- Ambience: swinging lanterns, flames, petals. Runs only while on screen ----
      const amb = [];
      q(".v-lantern").forEach((l, i) => {
        amb.push(gsap.fromTo(l, { rotation: i ? 2.6 : -2.6 }, {
          rotation: i ? -2.6 : 2.6, duration: i ? 2.5 : 2.2, ease: "sine.inOut", yoyo: true, repeat: -1,
        }));
      });
      q(".v-flame").forEach((f) => amb.push(gsap.to(f, {
        opacity: "random(0.6, 1)", scaleY: "random(0.85, 1.15)", duration: "random(0.12, 0.35)",
        repeat: -1, repeatRefresh: true, ease: "sine.inOut",
      })));
      q(".v-glow").forEach((g) => amb.push(gsap.to(g, {
        opacity: "random(0.55, 1)", scale: "random(0.92, 1.08)", duration: "random(0.8, 1.6)",
        repeat: -1, repeatRefresh: true, ease: "sine.inOut",
      })));

      const W = () => el.offsetWidth, H = () => el.offsetHeight;
      q(".v-petals .p-petal").forEach((p) => {
        gsap.set(p, { autoAlpha: 1, scale: gsap.utils.random(0.75, 1.3), opacity: gsap.utils.random(0.75, 1) });
        const fall = gsap.fromTo(p,
          { y: -40, x: () => gsap.utils.random(0, W()) },
          { y: () => H() + 40, x: "+=random(-80, 80)", duration: "random(9, 15)", ease: "none", repeat: -1, repeatRefresh: true });
        fall.progress(Math.random());
        amb.push(fall);
        amb.push(gsap.fromTo(p.firstChild, { rotation: () => gsap.utils.random(-60, 60) }, {
          rotation: "random(-160, 160)", rotationX: "random(-70, 70)", rotationY: "random(-80, 80)",
          duration: "random(1.6, 3.2)", yoyo: true, repeat: -1, repeatRefresh: true, ease: "sine.inOut",
        }));
      });

      amb.forEach((t) => t.pause());
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (self) => amb.forEach((t) => (self.isActive ? t.resume() : t.pause())),
      });

      // Gentle depth: the art drifts a touch against the text while scrolling
      gsap.fromTo(q(".v-content"), { y: 24 }, {
        y: -24, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 },
      });
    }, el);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => ctx.revert();
  }, []);

  return (
    <section className="venue" id="venue" ref={root} aria-labelledby="v-title">
      <div className="v-frame">
        <div className="v-art" aria-hidden="true">
          <img className="v-bg" src="/venue-bg.webp" alt="" width="838" height="1877" loading="lazy" decoding="async" />
          {/* Lanterns hang from their chains and swing; each carries its own candle */}
          <span className="v-lantern left">
            <span className="v-glow" />
            <img src="/venue-lantern-l.webp" alt="" width="89" height="335" loading="lazy" decoding="async" />
            <span className="v-flame" />
          </span>
          <span className="v-lantern right">
            <span className="v-glow" />
            <img src="/venue-lantern-r.webp" alt="" width="89" height="335" loading="lazy" decoding="async" />
            <span className="v-flame" />
          </span>
          <span className="v-petals">
            {Array.from({ length: PETALS }, (_, i) => <i key={i} className="p-petal"><b /></i>)}
          </span>
        </div>

        <div className="v-content">
          <h2 lang="hi" className="v-hindi"><span className="p-mask"><span>विवाह स्थल</span></span></h2>
          <p className="v-label">Our wedding venue</p>
          <h3 id="v-title" className="v-name"><span className="p-mask"><span>Seven Hills</span></span></h3>
          <p className="v-sub">Puri, Odisha</p>
          <p className="v-with" aria-hidden="true">✦</p>

          <div className="v-card">
            <svg className="v-pin" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="currentColor" />
              <circle cx="12" cy="10" r="2.6" fill="#fff8ef" />
            </svg>
            <address>
              <span>Plot No. 351, Sipasarubali Mouza,</span>
              <span>Baliapanda Road, Jagannath Colony,</span>
              <span>Puri, Odisha – 752001</span>
            </address>
          </div>

          <a className="v-map" href={MAP_URL} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="currentColor" />
              <circle cx="12" cy="10" r="2.6" fill="#7a1830" />
            </svg>
            View on map
          </a>
        </div>
      </div>
    </section>
  );
}
