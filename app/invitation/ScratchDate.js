"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./scratch.css";

/*
  Save-the-date scratch card. The jewelled frame is drawn on a canvas; guests rub
  the gold foil in the middle (an oval) to uncover the date panel underneath.
  Past ~45% scratched, the rest of the foil melts away and party poppers burst.
*/

const IMG_W = 1087, IMG_H = 1447;
// The gold foil, in image pixels. The two lotus tips that overlap it are protected.
// It is squarer at the bottom than the top, so it is traced as a superellipse (exponent nt above, nb below).
const FOIL = { cx: 543, cy: 664, rx: 374, ry: 344, nt: 2.1, nb: 2.35 };
const FOIL_PTS = Array.from({ length: 160 }, (_, i) => {
  const t = (i / 160) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = s > 0 ? FOIL.nb : FOIL.nt;
  return [FOIL.cx + FOIL.rx * Math.sign(c) * Math.abs(c) ** (2 / n), FOIL.cy + FOIL.ry * Math.sign(s) * Math.abs(s) ** (2 / n)];
});
const LOTUS = [
  [[490, 280], [596, 280], [585, 318], [543, 353], [501, 318]],            // top lotus point
  [[543, 941], [662, 1004], [662, 1012], [424, 1012], [424, 1004]],        // bottom lotus point
];
const REVEAL_AT = 0.45;
const COLORS = ["#991738", "#c49a48", "#e9a3aa", "#174f50", "#f3dfa8", "#d63d5c", "#fff8ef"];

export default function ScratchDate() {
  const card = useRef(null);
  const canvas = useRef(null);
  const burst = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);
  const state = useRef({ img: null, scale: 1, drawing: false, last: null, moves: 0, done: false });

  // Foil shape (with the lotus tips cut out) as clip paths on the canvas
  const clipFoil = (ctx) => {
    const s = state.current.scale;
    ctx.beginPath();
    FOIL_PTS.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
    ctx.closePath();
    ctx.clip();
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height);
    LOTUS.forEach((pts) => {
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
      ctx.closePath();
    });
    ctx.clip("evenodd");
  };

  const draw = () => {
    const c = canvas.current, st = state.current;
    if (!c || !st.img) return;
    const w = c.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr);
    c.height = Math.round(w * dpr * IMG_H / IMG_W);
    st.scale = c.width / IMG_W;
    const ctx = c.getContext("2d");
    ctx.drawImage(st.img, 0, 0, c.width, c.height);
    // "Scratch me" pressed into the middle of the foil (it rubs off with the gold)
    if (!st.done) {
      const s = st.scale, title = c.closest(".sd").querySelector(".sd-title");
      const family = title ? getComputedStyle(title).fontFamily : "cursive";
      ctx.save();
      ctx.font = `${Math.round(118 * s)}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const x = FOIL.cx * s, y = FOIL.cy * s;
      ctx.fillStyle = "rgba(255, 246, 214, 0.85)"; // light edge, like an engraving catching the light
      ctx.fillText("Scratch me", x + 2.5 * s, y + 3 * s);
      ctx.fillStyle = "#8a5a12";
      ctx.fillText("Scratch me", x, y);
      ctx.restore();
    }
    if (st.done) { // keep it open if the screen is resized after the reveal
      ctx.save(); clipFoil(ctx); ctx.clearRect(0, 0, c.width, c.height); ctx.restore();
    }
  };

  useEffect(() => {
    const img = new Image();
    img.src = "/palace/scratch-frame.webp";
    img.onload = () => { state.current.img = img; draw(); };
    // Redraw once the script font is ready so the words aren't drawn in a fallback font
    document.fonts?.ready.then(() => { if (!state.current.touched) draw(); });
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas.current);
    return () => ro.disconnect();
  }, []);

  // Share of the foil already scratched away (sampled on a coarse grid)
  const progress = () => {
    const c = canvas.current, s = state.current.scale;
    const x0 = Math.round((FOIL.cx - FOIL.rx) * s), y0 = Math.round((FOIL.cy - FOIL.ry) * s);
    const w = Math.round(FOIL.rx * 2 * s), h = Math.round(FOIL.ry * 2 * s);
    const data = c.getContext("2d").getImageData(x0, y0, w, h).data;
    let total = 0, clear = 0;
    for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) {
      const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2);
      if (dx * dx + dy * dy > 0.85) continue; // ignore the very rim
      total++;
      if (data[(y * w + x) * 4 + 3] < 40) clear++;
    }
    return total ? clear / total : 0;
  };

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect(), k = canvas.current.width / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };

  const scratch = (from, to) => {
    const c = canvas.current, ctx = c.getContext("2d");
    ctx.save();
    clipFoil(ctx);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = c.width * 0.085;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const onDown = (e) => {
    const st = state.current;
    if (st.done) return;
    st.drawing = true;
    st.touched = true;
    st.last = point(e);
    canvas.current.setPointerCapture?.(e.pointerId);
    scratch(st.last, st.last);
    if (!started) setStarted(true);
  };
  const onMove = (e) => {
    const st = state.current;
    if (!st.drawing || st.done) return;
    const p = point(e);
    scratch(st.last, p);
    st.last = p;
    if (++st.moves % 8 === 0 && progress() >= REVEAL_AT) reveal();
  };
  const onUp = () => {
    const st = state.current;
    st.drawing = false;
    if (!st.done && progress() >= REVEAL_AT) reveal();
  };

  // Melt away the remaining foil, then fire the party poppers
  const reveal = () => {
    const st = state.current;
    if (st.done) return;
    st.done = true;
    st.drawing = false;
    setStarted(true);
    setRevealed(true);
    const c = canvas.current, ctx = c.getContext("2d");
    const fade = { a: 0 };
    gsap.to(fade, {
      a: 1, duration: 0.6, ease: "power1.in",
      onUpdate: () => {
        ctx.save(); clipFoil(ctx);
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = `rgba(0,0,0,${fade.a * 0.35})`;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.restore();
      },
      onComplete: () => { ctx.save(); clipFoil(ctx); ctx.clearRect(0, 0, c.width, c.height); ctx.restore(); },
    });
    navigator.vibrate?.(40);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) popConfetti();
  };

  const popConfetti = () => {
    const layer = burst.current, box = card.current.getBoundingClientRect();
    const phone = window.innerWidth < 768;
    // Two poppers at the card's lower corners firing inwards and up, plus a burst from the date
    const sources = [
      { x: box.left + box.width * 0.08, y: box.top + box.height * 0.78, angle: -60, spread: 38, n: phone ? 34 : 50 },
      { x: box.left + box.width * 0.92, y: box.top + box.height * 0.78, angle: -120, spread: 38, n: phone ? 34 : 50 },
      { x: box.left + box.width * 0.5, y: box.top + box.height * 0.46, angle: -90, spread: 170, n: phone ? 26 : 40 },
    ];
    sources.forEach((src, si) => {
      for (let i = 0; i < src.n; i++) {
        const bit = document.createElement("i");
        const kind = i % 3;
        bit.className = `sd-bit ${kind === 0 ? "round" : kind === 1 ? "strip" : ""}`;
        bit.style.background = COLORS[(i + si) % COLORS.length];
        bit.style.left = `${src.x}px`;
        bit.style.top = `${src.y}px`;
        layer.appendChild(bit);
        const a = (src.angle + gsap.utils.random(-src.spread / 2, src.spread / 2)) * Math.PI / 180;
        const power = gsap.utils.random(140, phone ? 340 : 460);
        gsap.timeline({ delay: si === 2 ? 0.12 : gsap.utils.random(0, 0.08), onComplete: () => bit.remove() })
          .fromTo(bit, { x: 0, y: 0, scale: gsap.utils.random(0.6, 1.2), rotation: gsap.utils.random(0, 360), opacity: 1 },
            { x: Math.cos(a) * power, y: Math.sin(a) * power, rotation: `+=${gsap.utils.random(-360, 360)}`, duration: gsap.utils.random(0.55, 0.85), ease: "power3.out" })
          .to(bit, {
            y: `+=${gsap.utils.random(220, 420)}`, x: `+=${gsap.utils.random(-60, 60)}`,
            rotation: `+=${gsap.utils.random(-540, 540)}`, rotationX: gsap.utils.random(-360, 360),
            opacity: 0, duration: gsap.utils.random(1.4, 2.2), ease: "power1.in",
          });
      }
    });
    // The date settles in with a soft bounce
    gsap.fromTo(card.current.querySelector(".sd-date"), { scale: 0.86 }, { scale: 1, duration: 0.9, ease: "back.out(2.2)" });
  };

  return (
    <section className="sd" id="save-the-date" aria-labelledby="sd-title">
      <h2 id="sd-title" className="sd-title">Save the Date</h2>
      <p className="sd-hint" aria-live="polite">
        {revealed ? "Mark your calendar!" : "Scratch Me to reveal"}
      </p>

      <div className={`sd-card ${started ? "is-started" : ""} ${revealed ? "is-revealed" : ""}`} ref={card}>
        {/* Under the foil */}
        <div className="sd-panel">
          <div className="sd-date">
            <span className="sd-hi" lang="hi">शुभ विवाह</span>
            <span className="sd-day">2<sup>nd</sup></span>
            <span className="sd-month">February</span>
          </div>
        </div>
        <canvas
          ref={canvas}
          className="sd-foil"
          role="img"
          aria-label={revealed ? "The wedding date: 2nd February" : "Scratch card hiding the wedding date. Press Enter to reveal."}
          tabIndex={revealed ? -1 : 0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        <span className="sd-shine" aria-hidden="true" />
      </div>

      <div className="sd-burst" ref={burst} aria-hidden="true" />
    </section>
  );
}
