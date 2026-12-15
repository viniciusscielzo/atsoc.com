import type { Metadata } from "next";
import { whatsapp } from "./components";
import ImmersiveHero from "./immersive/ImmersiveHero";
import Chapters, { Contact } from "./immersive/Chapters";
import InstitutionalFooter from "./immersive/InstitutionalFooter";
import { SiteHeader } from "./immersive/SiteHeader";
import styles from "./immersive/experience.module.css";

const title = "ATSOC | Plantão de suporte técnico para provedores de internet";
const description = "Suporte terceirizado com técnicos experientes em telecom. Continuidade no atendimento e relatórios mensais para a operação do seu provedor.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, locale: "pt_BR", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function Home() {
  const contact = new URL(whatsapp);
  contact.searchParams.set("text", "Olá! Vim pelo site da ATSOC. Tenho um caso do plantão do meu provedor e gostaria de saber como vocês conduziriam o atendimento.");
  return (
    <div id="inicio" className={styles.site}>
      <a href="#operacao" className={styles.skip}>Ir para a operação</a>
      <SiteHeader />
      <main>
        <ImmersiveHero contact={contact.href} />
        <Chapters />
      </main>
      <InstitutionalFooter contact={contact.href}><Contact contact={contact.href} /></InstitutionalFooter>
    </div>
  );
}
