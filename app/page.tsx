import type { Metadata } from "next";
import { whatsapp } from "./components";
import ImmersiveHero from "./immersive/ImmersiveHero";
import Chapters, { Contact } from "./immersive/Chapters";
import InstitutionalFooter from "./immersive/InstitutionalFooter";
import { SiteHeader } from "./immersive/SiteHeader";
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
  const contact = new URL(whatsapp);
  contact.searchParams.set("text", "Olá, vim pelo site da ATSOC. Quero conversar sobre uma situação real do plantão do meu provedor.");
  return (
    <div id="inicio" className={styles.site}>
      <a href="#operacao" className={styles.skip}>Ir para a operação</a>
      <SiteHeader />
      <main>
        <ImmersiveHero contact={contact.href} />
        <Chapters allowLocalPreview={process.env.VERCEL_ENV !== "production"} />
      </main>
      <InstitutionalFooter><Contact contact={contact.href} /></InstitutionalFooter>
    </div>
  );
}
