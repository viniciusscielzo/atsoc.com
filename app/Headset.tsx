"use client";

import { useEffect, useRef } from "react";

export default function Headset() {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const node = image.current;
    const stage = node?.parentElement;
    if (!node || !stage) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function paint() {
      frame = 0;
      if (!node || !stage) return;
      const box = stage.getBoundingClientRect();
      const start = Math.min(innerHeight * .36, stage.offsetTop);
      const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, (start - box.top) / Math.max(160, Math.min(innerHeight * .64, box.height))));
      const fade = Math.min(1, Math.max(0, (progress - .18) / .82));
      node.style.opacity = String(1 - fade * fade * (3 - 2 * fade));
      node.style.transform = `perspective(950px) translate3d(${progress * 6}%, ${progress * 29}%, 0) rotateZ(${progress * 19}deg) rotateY(${progress * -23}deg) rotateX(${progress * 9}deg)`;
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);
  return <figure className="p-head-model" style={{display:"grid",placeItems:"center",overflow:"hidden",margin:0}}>
    <img ref={image} src="/headset-atsoc-premium.webp" alt="Headset azul-marinho com a marca ATSOC gravada em metal" fetchPriority="high" style={{display:"block",width:"88%",height:"90%",objectFit:"contain",minHeight:0,gridArea:"1 / 1",transformOrigin:"52% 52%"}} />
  </figure>;
}