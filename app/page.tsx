import type { Metadata } from "next";
import { Footer, whatsapp } from "./components";
import NetworkBackground from "./network-background";
import ImmersiveHero from "./immersive/ImmersiveHero";
import Chapters, { sectionNavigation } from "./immersive/Chapters";
import styles from "./immersive/experience.module.css";
import chapters from "./immersive/chapters.module.css";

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
    <>
      <main id="inicio" className={styles.site}>
        <a href="#operacao" className={styles.skip}>Ir para a operação</a>
        <ImmersiveHero contact={contact.href} />
        <Chapters contact={contact.href} allowLocalPreview={process.env.VERCEL_ENV !== "production"} />
      </main>
      <div className={chapters.footerFrame}>
        <NetworkBackground contained />
        <Footer navigation={sectionNavigation} />
      </div>
    </>
  );
}
