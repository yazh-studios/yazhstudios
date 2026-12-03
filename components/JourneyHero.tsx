"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FarSvg, MidSvg, NearSvg, RoamersSvg, SkySvg } from "./Skyline";

/** Opening scene. Scrolling "walks" the visitor down the street: far layers drift slowly, near layers move with the page and
 *  lean slightly forward. Disabled entirely for visitors who prefer reduced motion. */
export default function JourneyHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const s = Math.min(window.scrollY, el.offsetHeight * 1.2);
      el.style.setProperty("--s", String(s));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="journey" ref={ref}>
      <div className="scene" aria-hidden="true">
        <div className="layer" style={{ ["--f" as string]: 0.5, ["--z" as string]: 0 }}><SkySvg /></div>
        <div className="layer" style={{ ["--f" as string]: 0.34, ["--z" as string]: 0 }}><FarSvg /></div>
        <div className="layer" style={{ ["--f" as string]: 0.18, ["--z" as string]: 0.00022 }}><MidSvg /></div>
        <div className="layer" style={{ ["--f" as string]: 0.1, ["--z" as string]: 0.0004 }}><RoamersSvg /></div>
        <div className="layer" style={{ ["--f" as string]: 0.04, ["--z" as string]: 0.00055 }}><NearSvg /></div>
      </div>
      <div className="wrap journey-copy">
        <span className="eyebrow">Tamil country · around the year twelve hundred</span>
        <h1>Step through the east gate.</h1>
        <p className="lede">
          A street of sculptors, lamps and temple towers, as it might have stood in a Chola town. Walk down it, and take a piece home.
        </p>
        <Link href="#bazaar" className="btn">Walk in</Link>
      </div>
    </section>
  );
}
