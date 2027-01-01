"use client";

import { useEffect, useRef } from "react";
import { bindHeadsetScroll } from "./headset-scroll";
import SignalField from "./SignalField";
import styles from "./experience.module.css";

export default function ImmersiveHero({ contact }: { contact: string }) {
  const track = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (track.current && screen.current && canvas.current && fallback.current) {
      return bindHeadsetScroll(track.current, screen.current, canvas.current, fallback.current);
    }
  }, []);

  return (
    <section ref={track} className={styles.track} aria-labelledby="intro-heading">
      <div ref={screen} className={styles.screen}>
        <SignalField />
        <div data-stage className={styles.stage}>
          <div data-intro className={styles.intro}>
            <p className={styles.eyebrow}>Plantão técnico para provedores de internet</p>
            <h1 id="intro-heading" className={styles.title}>
              <span><span>Quem atende</span>{" "}<strong>seu assinante</strong></span>{" "}
              <span className={styles.rightPhrase}><span>também</span>{" "}<strong>investiga.</strong></span>
            </h1>
          </div>
          <p data-through className={styles.through}>
            <span>O mesmo técnico,</span>{" "}<em>até o fim.</em>
          </p>
          <div data-mount className={styles.mount}>
            <div data-product className={styles.object}>
              <picture>
                <source media="(max-width: 700px)" srcSet="/immersive/headset-mobile.webp" />
                <img className={styles.poster} src="/immersive/headset.webp" width="1200" height="1200" fetchPriority="high" alt="Headset de atendimento ATSOC em couro azul-marinho e alumínio escovado" />
              </picture>
              <canvas ref={canvas} className={styles.frames} aria-hidden="true" />
              <canvas ref={fallback} className={styles.frames} aria-hidden="true" />
            </div>
          </div>
        </div>
        <div data-deck className={styles.deck}>
          <p>Fora do horário comercial, um técnico de telecom atende em nome do seu provedor e conduz o atendimento remoto sem transferir o assinante.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#atendimentos">Ver um atendimento</a>
            <a className={styles.secondary} href={contact} target="_blank" rel="noreferrer">Conversar no WhatsApp</a>
          </div>
        </div>
        <a href="#operacao" className={styles.scrollHint}>
          <span className={styles.scrollMark} aria-hidden="true"><i /></span>
          O que muda na prática?
        </a>
      </div>
    </section>
  );
}
