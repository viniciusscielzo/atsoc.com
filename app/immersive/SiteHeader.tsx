"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./experience.module.css";

import { sections } from "./navigation";

export function SiteHeader({ product = false }: { product?: boolean }) {
  const mast = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const home = product ? "/" : "";
  const links = sections.map(([label, id]) => <a key={id} href={home + "#" + id}><span className={styles.linkLabel}>{label}</span></a>);

  useEffect(() => {
    const header = mast.current;
    const opening = header?.nextElementSibling?.querySelector("section");
    if (!header || !opening || !("IntersectionObserver" in window)) return;
    // Keep the glass light over the opening, then darken before pale content reaches the menu.
    const observer = new IntersectionObserver(([entry]) => {
      header.toggleAttribute("data-over-opening", entry.isIntersecting);
    }, { rootMargin: "-100px 0px 0px" });
    observer.observe(opening);
    return () => observer.disconnect();
  }, []);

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

  const productLink = <Link href="/conecta-base" aria-current={product ? "page" : undefined} className={styles.productLink}><span className={styles.linkLabel}>Conecta Base</span></Link>;
  const contact = product ? "#conversa-conecta" : "#contato";
  return (
    <header ref={mast} data-site-header className={styles.mast}>
      <div className={styles.header}>
        <a href={home + "#inicio"} aria-label="ATSOC, início" className={styles.brand}>
          <img src="/logo-transparent.png" alt="ATSOC" width="112" height="43" />
        </a>
        <nav className={styles.desktopNav} aria-label="Navegação principal">{links}{productLink}</nav>
        <a className={styles.headerContact} href={contact}><span className={styles.linkLabel}>Falar com a ATSOC</span></a>
        <details className={styles.mobileMenu} ref={menu}>
          <summary>Menu<span aria-hidden="true" className={styles.menuIcon} /></summary>
          <nav aria-label="Navegação do menu" onClick={event => {
            if ((event.target as Element).closest("a") && menu.current) menu.current.open = false;
          }}>
            {links}{productLink}<a href={contact}><span className={styles.linkLabel}>Falar com a ATSOC</span></a>
          </nav>
        </details>
      </div>
    </header>
  );
}
