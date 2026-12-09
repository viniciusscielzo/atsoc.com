"use client";

import { useEffect, useId, useRef } from "react";
import s from "./signal-field.module.css";

const strands = [0, 1, 2, 3, 4, 5, 6, 7];
function path(i: number, upper: boolean) {
  return upper
    ? `M -100 ${128-i*9} C 180 ${82+i*7}, 325 ${-66+i*12}, 580 ${-8+i*12} S 944 ${162+i*8}, 1100 ${90+i*7} S 1330 ${-2+i*3}, 1530 ${60+i*5}`
    : `M -140 ${606+i*7} C 112 ${680-i*11}, 204 ${435+i*12}, 417 ${486+i*7} S 791 ${770-i*8}, 990 ${627+i*8} S 1282 ${435+i*10}, 1560 ${505+i*6}`;
}

type Surface = "hero" | "paper" | "night" | "closing" | "page";

export default function SignalField({ surface = "hero", mirrored = false }: { surface?: Surface; mirrored?: boolean }) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = field.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.visible = entry.isIntersecting ? "yes" : "no";
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={field} className={s.field} data-signal={surface} data-mirrored={mirrored || undefined} aria-hidden="true">
      <svg viewBox="0 0 1440 740" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={id + "-fibre"} x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
            <stop stopColor="var(--fibre-start)" stopOpacity=".70" /><stop offset=".27" stopColor="var(--fibre-line)" stopOpacity=".38" />
            <stop offset=".52" stopColor="var(--fibre-mid)" stopOpacity=".16" /><stop offset=".78" stopColor="var(--fibre-line)" stopOpacity=".44" />
            <stop offset="1" stopColor="var(--fibre-end)" stopOpacity=".72" />
          </linearGradient>
        </defs>
        {[false, true].map(upper => (
          <g key={String(upper)} className={upper ? s.upper : s.lower} fill="none" stroke={`url(#${id}-fibre)`}>
            {strands.map(i => <path key={i} d={path(i, upper)} vectorEffect="non-scaling-stroke" strokeWidth={i % 3 === 0 ? 1.15 : .7} />)}
            <g className={s.pulse} strokeLinecap="round">
              <path className={s.halo} d={path(upper ? 4 : 2, upper)} pathLength="100" vectorEffect="non-scaling-stroke" />
              <path className={s.light} d={path(upper ? 4 : 2, upper)} pathLength="100" vectorEffect="non-scaling-stroke" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
