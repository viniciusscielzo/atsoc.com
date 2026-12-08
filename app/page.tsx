import type { Metadata } from "next";
import Link from "next/link";
import { whatsapp } from "./components";
import ImmersiveHero from "./immersive/ImmersiveHero";
import styles from "./immersive/experience.module.css";

const title = "ATSOC | Atendimento e inteligência operacional para provedores";
const description = "Suporte terceirizado com técnicos experientes em telecom. Continuidade no atendimento e relatórios mensais para a operação do seu provedor.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, locale: "pt_BR", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function Home() {
  return (
    <main id="inicio" className={styles.site}>
      <a href="#operacao" className={styles.skip}>Ir para a operação</a>
      <ImmersiveHero contact={whatsapp} />
      <section id="operacao" className={styles.operation} aria-labelledby="operation-heading">
        <div className={styles.operationInner}>
          <div>
            <p className={styles.eyebrow}>A operação ATSOC</p>
            <h2 id="operation-heading">Seu assinante chama.<br /><em>A gente acompanha.</em></h2>
          </div>
          <div className={styles.operationText}>
            <p>Fora do horário comercial, atendemos seus assinantes em nome do provedor, com técnicos que conhecem a rotina de telecom. O técnico que recebe o chamado acompanha o atendimento até o fim.</p>
            <p>Os testes ficam registrados no seu sistema. Quando o caso exige uma visita ou atuação do NOC, sua equipe recebe o histórico da investigação.</p>
            <Link href="/como-funciona">Como funciona o atendimento</Link>
          </div>
        </div>
      </section>
      <footer className={styles.footer}>
        <a href="#inicio" aria-label="ATSOC, voltar ao início"><img src="/logo-transparent.png" width="88" height="34" alt="ATSOC" /></a>
        <nav aria-label="Rodapé">
          <Link href="/servicos">Soluções</Link><Link href="/sobre">Sobre a ATSOC</Link>
          <a href={whatsapp}>WhatsApp comercial</a>
        </nav>
      </footer>
    </main>
  );
}
