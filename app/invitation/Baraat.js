"use client";
import { useEffect, useRef } from "react";
import "./baraat.css";

// The scene stays pinned while you scroll. --p goes from 0 to 1 and the CSS
// uses it to move the background, car and drummers together.
export default function Baraat() {
  const section = useRef(null);

  useEffect(() => {
    const el = section.current;
    const stage = el.firstElementChild;
    const update = () => {
      const travel = el.offsetHeight - stage.offsetHeight;
      const p = -el.getBoundingClientRect().top / travel;
      stage.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section id="baraat" className="baraat" ref={section}>
      <div className="stage">
        <img className="backdrop" src="/sundowner.webp" alt="" width="1536" height="1024" loading="lazy" decoding="async" />
        <div className="shade" />

        <div className="lamps" aria-hidden="true"><i /><i /><i /></div>
        <div className="shower" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 29) % 100}%`, animationDelay: `${-i * 0.9}s`, animationDuration: `${8 + (i % 4) * 2}s` }} />
          ))}
        </div>

        <div className="title">
          <p>JOIN THE PROCESSION</p>
          <h2>Here comes<br /><em>the baraat.</em></h2>
        </div>
        <div className="welcome">
          <h3 lang="hi">स्वागतम्</h3>
          <p>Let the celebrations begin</p>
        </div>

        <div className="drummers" aria-hidden="true">
          {[1, 2, 1, 2].map((n, i) => (
            <div key={i} className="dancer" style={{ animationDelay: `${-i * 0.45}s` }}>
              <img src={`/drummer-${n}.webp`} alt="" loading="lazy" decoding="async" />
            </div>
          ))}
        </div>

        <div className="car">
          <img src="/car.webp" alt="Decorated wedding car" width="1800" height="600" loading="lazy" decoding="async" />
          <span className="wheel rear" />
          <span className="wheel front" />
        </div>

        <p className="hint">Scroll with the baraat <span aria-hidden="true">↓</span></p>
      </div>
    </section>
  );
}
