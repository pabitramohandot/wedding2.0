"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./footer.css";

/*
  Closing note. Emerald-teal & antique-gold theme featuring the RH peacock
  monogram (/logo.png) inside an animated gold ring, gold-shimmering names,
  and rose petals drifting down.
*/

const PETALS = 10;

export default function Footer() {
  const root = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const q = gsap.utils.selector(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      tl.from(q(".f-hindi .p-mask > span"), { yPercent: 115, duration: 0.9 })
        .from(q(".f-hindi"), { "--rule": 0, duration: 0.9, ease: "power2.inOut" }, 0.3)
        .fromTo(q(".f-ring-draw"), { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0.3)
        .from(q(".f-logo"), { autoAlpha: 0, scale: 0.72, duration: 0.9, ease: "back.out(1.7)" }, 0.9)
        .from(q(".f-note"), { autoAlpha: 0, y: 14, duration: 0.8 }, 1.2)
        .from(q(".f-names .p-mask > span"), { yPercent: 115, duration: 1 }, 1.4)
        .fromTo(q(".f-names .p-mask > span"), { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", duration: 1.6, ease: "power1.inOut" }, 2)
        .from(q(".f-families, .f-with, .f-when"), { autoAlpha: 0, y: 10, stagger: 0.12, duration: 0.6 }, 1.8);
      ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => tl.play() });

      // petals, only while the footer is on screen
      const amb = [];
      const W = () => el.offsetWidth, H = () => el.offsetHeight;
      q(".f-petals .p-petal").forEach((p) => {
        gsap.set(p, { autoAlpha: 1, scale: gsap.utils.random(0.75, 1.25), opacity: gsap.utils.random(0.7, 1) });
        const fall = gsap.fromTo(p,
          { y: -40, x: () => gsap.utils.random(0, W()) },
          { y: () => H() + 40, x: "+=random(-70, 70)", duration: "random(10, 16)", ease: "none", repeat: -1, repeatRefresh: true });
        fall.progress(Math.random());
        amb.push(fall, gsap.fromTo(p.firstChild, { rotation: () => gsap.utils.random(-60, 60) }, {
          rotation: "random(-160, 160)", rotationX: "random(-70, 70)", rotationY: "random(-80, 80)",
          duration: "random(1.6, 3.2)", yoyo: true, repeat: -1, repeatRefresh: true, ease: "sine.inOut",
        }));
      });
      amb.forEach((a) => a.pause());
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (self) => amb.forEach((a) => (self.isActive ? a.resume() : a.pause())),
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <footer className="f" ref={root}>
      <span className="f-petals" aria-hidden="true">
        {Array.from({ length: PETALS }, (_, i) => <i key={i} className="p-petal"><b /></i>)}
      </span>

      <h2 lang="hi" className="f-hindi"><span className="p-mask"><span>आपकी प्रतीक्षा रहेगी</span></span></h2>

      <div className="f-mono">
        <svg className="f-dots" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" /></svg>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <radialGradient id="f-medallion" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="100%" stopColor="#efe0bc" />
            </radialGradient>
          </defs>
          <circle className="f-ring" cx="50" cy="50" r="46" />
          <circle className="f-ring-draw" cx="50" cy="50" r="46" pathLength="300" />
        </svg>
        <img className="f-logo" src="/logo.png" alt="Rakesh and Hansa monogram" width="120" height="80" loading="lazy" decoding="async" />
      </div>

      <p className="f-note">
        Your presence and blessings will make our celebration complete.
      </p>

      <p className="f-families">With love,</p>
      <h3 className="f-names"><span className="p-mask"><span>Rakesh &amp; Hansa</span></span></h3>
      <p className="f-with">The Choudhury &amp; Agrawal families</p>

      <p className="f-when">
        1 – 2 February 2027 <span aria-hidden="true">✦</span> Seven Hills, Puri
      </p>
    </footer>
  );
}
