"use client";

import { useEffect, useRef } from "react";
import { bindHeadsetScroll } from "./headset-scroll";
import SignalField from "./SignalField";
import styles from "./experience.module.css";

export default function ImmersiveHero({ contact }: { contact: string }) {
  const track = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (track.current && screen.current && canvas.current) {
      return bindHeadsetScroll(track.current, screen.current, canvas.current);
    }
  }, []);

  return (
    <section ref={track} className={styles.track} aria-labelledby="intro-heading">
      <div ref={screen} className={styles.screen}>
        <SignalField />
        <div data-stage className={styles.stage}>
          <div data-intro className={styles.intro}>
            <p className={styles.eyebrow}>Suporte para provedores de internet</p>
            <h1 id="intro-heading" className={styles.title}>
              <span><span>Seu provedor</span>{" "}<strong>cresce.</strong></span>{" "}
              <span className={styles.rightPhrase}><span>Sua operação</span>{" "}<strong>evolui.</strong></span>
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
            </div>
          </div>
        </div>
        <div data-deck className={styles.deck}>
          <p>Depois do expediente, um técnico de telecom atende seu assinante em nome do provedor e acompanha o chamado até o fim.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#operacao">Conheça o plantão</a>
            <a className={styles.secondary} href={contact}>Fale com um especialista</a>
          </div>
        </div>
        <a href="#operacao" className={styles.scrollHint}>
          <span className={styles.scrollMark} aria-hidden="true"><i /></span>
          Explore a operação
        </a>
      </div>
    </section>
  );
}
