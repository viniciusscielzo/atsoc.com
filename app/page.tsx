import { pageMetadata } from "./site";
import ServiceSchema from "./ServiceSchema";
import { whatsapp } from "./components";
import ImmersiveHero from "./immersive/ImmersiveHero";
import Chapters, { Contact } from "./immersive/Chapters";
import InstitutionalFooter from "./immersive/InstitutionalFooter";
import { SiteHeader } from "./immersive/SiteHeader";
import styles from "./immersive/experience.module.css";

const title = "ATSOC";
const description = "Suporte técnico terceirizado para provedores de internet fora do horário comercial. O mesmo técnico de telecom atende o assinante do início ao fim.";

export const metadata = pageMetadata("/", title, description);

export default function Home() {
  const contact = new URL(whatsapp);
  contact.searchParams.set("text", "Olá! Vim pelo site da ATSOC. Tenho um caso do plantão do meu provedor e gostaria de saber como vocês conduziriam o atendimento.");
  return (
    <div id="inicio" className={styles.site}>
      <a href="#operacao" className={styles.skip}>Ir para a operação</a>
      <ServiceSchema name="Plantão de suporte técnico para provedores de internet" path="/" description={description} />
      <SiteHeader />
      <main>
        <ImmersiveHero contact={contact.href} />
        <Chapters />
      </main>
      <InstitutionalFooter contact={contact.href}><Contact contact={contact.href} /></InstitutionalFooter>
    </div>
  );
}
