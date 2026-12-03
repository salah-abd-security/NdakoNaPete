"use client";
import { useEffect, useState } from "react";
export default function HeroSlides({ ids, start }: { ids: number[]; start: number }) {
  const [i, setI] = useState(start);
  useEffect(() => {
    if (ids.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % ids.length), 6000);
    return () => clearInterval(t);
  }, [ids.length]);
  return (
    <div className="slides" aria-hidden="true">
      {ids.map((n, k) => <div key={n} className={"slide" + (k === i ? " on" : "")} style={{ backgroundImage: `url(/hero/${n}.jpg),url(/hero/${n}.svg)` }} />)}
    </div>
  );
}
