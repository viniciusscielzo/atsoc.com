"use client";

import { useEffect, useRef } from "react";
import { bindHeadsetScroll } from "./headset-scroll";
import styles from "./experience.module.css";

export default function ImmersiveHero({ contact }: { contact: string }) {
  const track = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (track.current && screen.current && canvas.current && near.current) {
      return bindHeadsetScroll(track.current, screen.current, canvas.current, near.current);
    }
  }, []);

  return (
    <section ref={track} className={styles.track} aria-labelledby="intro-heading">
      <div ref={screen} className={styles.screen}>
        <header className={styles.header}>
          <a href="#inicio" aria-label="ATSOC, início" className={styles.brand}>
            <img src="/logo-transparent.png" alt="ATSOC" width="112" height="43" />
          </a>
          <nav aria-label="Navegação principal">
            <a href="#operacao">Operação</a>
            <a href="#solucoes">Soluções</a>
            <a href="#sobre">Sobre</a>
          </nav>
          <a className={styles.headerContact} href="#contato">Contato comercial</a>
        </header>

        <div className={styles.stage}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Suporte para provedores de internet</p>
            <h1 id="intro-heading" className={styles.title}>
              <span><span>Seu provedor</span>{" "}<strong>cresce.</strong></span>{" "}
              <span className={styles.rightPhrase}><span>Sua operação</span>{" "}<strong>evolui.</strong></span>
            </h1>
          </div>
          <div className={styles.object}>
            <picture>
              <source media="(max-width: 700px)" srcSet="/immersive/headset-mobile.webp" />
              <img className={styles.poster} src="/immersive/headset.webp" width="1200" height="1200" fetchPriority="high" alt="Headset de atendimento ATSOC em couro azul-marinho e alumínio escovado" />
            </picture>
            <canvas ref={canvas} className={styles.frames} aria-hidden="true" />
            <div className={styles.passingType} aria-hidden="true">
              <span>O mesmo técnico,</span>
              <span>até o fim.</span>
            </div>
            <canvas ref={near} className={styles.near} aria-hidden="true" />
          </div>
          <div className={styles.story} aria-hidden="true">
            <p className={styles.eyebrow}>Continuidade no atendimento</p>
            <p className={styles.storyTitle}>O mesmo técnico,<br /><em>até o fim.</em></p>
          </div>
        </div>

        <div className={styles.deck}>
          <p>Atendimento, suporte técnico e inteligência operacional para provedores que desejam crescer com qualidade, eficiência e segurança.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#solucoes">Conheça nossas soluções</a>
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
