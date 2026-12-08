"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./experience.module.css";

const sections = [
  ["Atendimentos", "atendimentos"], ["Soluções", "solucoes"], ["Relatórios", "relatorios"],
  ["Feedback em áudio", "feedback"], ["Sobre a ATSOC", "sobre"],
];

export function SiteHeader({ product = false }: { product?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const home = product ? "/" : "";
  const links = sections.map(([label, id]) => <a key={id} href={home + "#" + id}>{label}</a>);

  useEffect(() => {
    const details = menu.current;
    if (!details) return;
    const close = () => { details.open = false; };
    const outside = (event: PointerEvent) => {
      if (!details.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (details.open && event.key === "Escape") {
        close();
        details.querySelector("summary")?.focus();
      }
    };
    const desktop = matchMedia("(min-width: 1101px)");
    desktop.addEventListener("change", close);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    window.addEventListener("hashchange", close);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", close);
    };
  }, []);

  const productLink = <Link href="/conecta-base" aria-current={product ? "page" : undefined} className={styles.productLink}>Conecta Base</Link>;
  const contact = product ? "#conversa-conecta" : "#contato";
  return (
    <header data-site-header className={styles.mast}>
      <div className={styles.header}>
        <a href={home + "#inicio"} aria-label="ATSOC, início" className={styles.brand}>
          <img src="/logo-transparent.png" alt="ATSOC" width="112" height="43" />
        </a>
        <nav className={styles.desktopNav} aria-label="Navegação principal">{links}{productLink}</nav>
        <a className={styles.headerContact} href={contact}>Contato comercial</a>
        <details className={styles.mobileMenu} ref={menu}>
          <summary>Menu<span aria-hidden="true" className={styles.menuIcon} /></summary>
          <nav aria-label="Navegação do menu" onClick={event => {
            if ((event.target as Element).closest("a") && menu.current) menu.current.open = false;
          }}>
            {links}{productLink}<a href={contact}>Contato comercial</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
