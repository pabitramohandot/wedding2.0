"use client";
import { useEffect, useRef } from "react";

// Car position follows the scroll: left at the top of the page, and at the
// right edge once the second section reaches the middle of the screen.
export default function Car() {
  const road = useRef(null);

  useEffect(() => {
    const el = road.current;
    const car = el.firstElementChild;
    const update = () => {
      const bottom = el.parentElement.getBoundingClientRect().bottom + window.scrollY;
      const end = Math.max(1, bottom - window.innerHeight * 0.45);
      const p = Math.min(1, Math.max(0, window.scrollY / end));
      const start = el.clientWidth * 0.09;
      const stop = el.clientWidth - car.offsetWidth * 0.2; // only the rear stays visible
      const x = start + (stop - start) * p;
      car.style.transform = `translateX(${x}px)`;
      const turn = ((x - start) / (Math.PI * car.offsetWidth * 0.137)) * 360;
      car.style.setProperty("--turn", `${turn}deg`);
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
    <div className="road" ref={road}>
      <div className="car">
        <img src="/car.webp" alt="Decorated wedding car" width="1800" height="600" />
        <span className="wheel rear" />
        <span className="wheel front" />
      </div>
    </div>
  );
}
