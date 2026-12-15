import type { Metadata } from "next";
import Link from "next/link";
import { whatsapp } from "../components";
import InstitutionalFooter from "../immersive/InstitutionalFooter";
import SignalField from "../immersive/SignalField";
import { SiteHeader } from "../immersive/SiteHeader";
import layout from "../immersive/experience.module.css";
import s from "./conecta.module.css";

const title = "Conecta Base";
const description = "A ATSOC procura o assinante após visitas e chamados recorrentes para ouvir sua experiência e registrar o que o provedor precisa acompanhar.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, locale: "pt_BR", type: "website" },
  twitter: { card: "summary", title, description },
  robots: { index: false, follow: false },
};

const occasions = [
  ["Depois da visita", "A ordem de serviço foi encerrada. Perguntamos se o assinante conseguiu voltar a usar a conexão no cômodo ou no aparelho em que sentia o problema."],
  ["Quando o problema volta", "O mesmo motivo apareceu em mais de um chamado. Retomamos o histórico com o assinante e registramos o que continua acontecendo."],
  ["Quando há insatisfação", "Um comentário ou uma reclamação pede uma conversa. Ouvimos a experiência do assinante para que o provedor decida como dar retorno."],
];

export default function ConectaBase() {
  const contact = new URL(whatsapp);
  contact.searchParams.set("text", "Olá! Quero conversar sobre o Conecta Base. Tenho uma situação de contato ativo com os assinantes do meu provedor.");
  return (
    <div className={layout.site}>
      <a href="#conecta-conteudo" className={layout.skip}>Ir para o Conecta Base</a>
      <SiteHeader product />
      <main id="conecta-conteudo" className={s.page}>
        <section className={s.hero} aria-labelledby="conecta-title">
          <SignalField />
          <div className={s.frame}>
            <div className={s.intro}>
              <p className={s.overline}>Conecta Base · Contato ativo</p>
              <h1 id="conecta-title">A visita terminou.<br /><em>E a conexão?</em></h1>
              <p className={s.dek}>Seu provedor pode descobrir como ficou o serviço antes de o assinante precisar chamar de novo. No Conecta Base, a ATSOC toma a iniciativa dessa conversa.</p>
              <a className={s.heroLink} href="#quando">Quando procurar o assinante <span aria-hidden="true">↓</span></a>
            </div>
            <aside className={s.note}>
              <p className={s.noteTitle}>Uma pergunta depois da visita</p>
              <p className={s.question}>“Desde que o técnico esteve aí, como ficou o sinal no quarto?”</p>
              <p className={s.caption}>Exemplo de abordagem do Conecta Base</p>
            </aside>
          </div>
        </section>
        <section id="quando" className={s.when} aria-labelledby="motivos-title">
          <SignalField surface="paper" />
          <div className={s.frame}>
            <div><p className={s.overline}>Quando faz sentido</p>
              <h2 id="motivos-title">Quem precisa <em>de um retorno?</em></h2>
            </div>
            <dl className={s.occasions}>{occasions.map(([title, description]) => (
              <div key={title}><dt>{title}</dt><dd>{description}</dd></div>
            ))}</dl>
          </div>
          <div className={s.followUp}>
            <div className={s.frame}>
              <div>
                <p className={s.overline}>Depois do contato · Exemplo</p>
                <h2>O que volta <em>para sua equipe?</em></h2>
              </div>
              <div className={s.reply}>
                <blockquote>“Na sala melhorou. No quarto, a chamada ainda trava.”</blockquote>
                <p>Registramos o retorno junto ao histórico da visita. Neste caso, a cobertura no quarto continua pendente. Sinalizamos o ponto à equipe responsável para revisão, conforme o fluxo combinado com o provedor.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <InstitutionalFooter product contact={contact.href}>
        <section id="conversa-conecta" className={s.inquiry} aria-labelledby="conecta-contact-title">
          <div className={s.frame}>
            <h2 id="conecta-contact-title">Com quem você gostaria <em>de conversar primeiro?</em></h2>
            <div className={s.next}>
              <p>O Conecta Base tem contratação própria. Conte qual grupo da sua base merece um retorno e o que o seu provedor precisa descobrir nessa conversa.</p>
              <a className={s.button} href={contact.href} target="_blank" rel="noreferrer">Falar sobre o Conecta Base <span aria-hidden="true">↗︎</span></a>
              <Link className={s.back} href="/#operacao">Conhecer o plantão de suporte</Link>
            </div>
          </div>
        </section>
      </InstitutionalFooter>
    </div>
  );
}
