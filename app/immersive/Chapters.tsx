import Atendimentos from "./Atendimentos";
import Feedback from "./Feedback";
import s from "./chapters.module.css";

export const sectionNavigation = [
  ["Home", "#inicio"], ["Serviços", "#solucoes"], ["Como funciona", "#operacao"],
  ["Diferenciais", "#atendimentos"], ["Sobre", "#sobre"], ["Contato", "#contato"],
];

const solutions = [
  ["Plantão fora do horário comercial", "O provedor define quando encerra o atendimento interno. A ATSOC assume a partir desse horário, atende em nome da sua marca e deixa o histórico no sistema que sua equipe já utiliza."],
  ["Ampliação da cobertura", "A parceria pode começar à noite ou aos fins de semana. Com os primeiros relatórios em mãos, avaliamos juntos quais outros períodos precisam de cobertura e desenhamos a escala."],
  ["Conecta Base · contato ativo", "Também podemos procurar o assinante depois de uma visita ou de vários contatos pelo mesmo motivo. O retorno ajuda o provedor a identificar pendências e decidir o próximo passo."],
];
const topics = [
  ["Motivos de contato", "Quais problemas levaram os assinantes a procurar o suporte?"],
  ["Recorrência", "Quais assinantes voltaram a chamar e pelo mesmo motivo?"],
  ["Encaminhamentos", "O que foi resolvido remotamente e o que precisou de campo ou de NOC?"],
];
const values = [
  ["Respeito pelo tempo do assinante", "Ler o histórico antes de pedir que a pessoa explique tudo de novo."],
  ["Responsabilidade pelo chamado", "Investigar, explicar o próximo passo e registrar o que foi feito."],
  ["Conhecimento compartilhado", "Entregar à equipe do provedor informações que ela possa usar no próximo atendimento."],
];

function Operation() {
  return (
    <section id="operacao" className={s.operation} aria-labelledby="operation-heading">
      <div className={s.wrap}>
        <nav className={s.contents} aria-label="Seções desta página">
          <a href="#atendimentos">Atendimentos</a><a href="#solucoes">Soluções</a><a href="#relatorios">Relatórios</a><a href="#feedback">Feedback em áudio</a><a href="#sobre">Sobre a ATSOC</a>
        </nav>
        <div className={s.opGrid}>
          <div className={s.opCopy}>
            <p className={s.kicker}>Operação fora do horário comercial</p>
            <h2 id="operation-heading" className={s.heading}>Fim do expediente.<br /><em>Início do plantão.</em></h2>
            <p className={s.lead}>Sua equipe encerra o dia. Seu assinante ainda precisa de internet para trabalhar, estudar ou falar com a família. É nessa hora que a ATSOC assume.</p>
            <p className={s.body}>Um técnico com experiência em telecom atende em nome do provedor, acompanha o caso até o fim e registra os testes no sistema que sua equipe já usa. Se for preciso acionar campo ou NOC, o histórico segue junto.</p>
            <a className={s.textLink} href="#atendimentos">Acompanhar um atendimento <span aria-hidden="true">↓</span></a>
          </div>
          <figure className={s.opPhoto}>
            <picture><source media="(max-width: 640px)" srcSet="/chapters/plantao-sm.webp" />
              <img src="/chapters/plantao.webp" width="1320" height="880" loading="lazy" alt="Cena ilustrativa de um técnico de headset durante um plantão noturno." /></picture>
            <figcaption>Plantão de suporte <span>Imagem ilustrativa</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function Solutions() {
  return (
    <section id="solucoes" className={s.solutions} aria-labelledby="solutions-title">
      <div className={s.wrap}>
        <div className={s.servicesGrid}>
          <div>
            <p className={s.kicker}>Soluções para provedores</p>
            <h2 id="solutions-title" className={s.heading}>Por onde faz sentido <em>começar?</em></h2>
            <p className={s.lead}>O ponto de partida costuma ser o horário mais descoberto. A ampliação vem quando o provedor conhece a qualidade do atendimento.</p>
          </div>
          <div className={s.servicesList}>
            {solutions.map(([title, copy], i) => (
              <details name="solucoes-atsoc" key={title} open={i === 0}>
                <summary>{title}<span className={s.plus} aria-hidden="true" /></summary>
                <p>{copy}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Reports() {
  return (
    <section id="relatorios" className={s.reports} aria-labelledby="report-heading">
      <div className={s.wrap}>
        <div className={s.reportGrid}>
          <div className={s.reportCopy}>
            <p className={s.kicker}>Inteligência operacional</p>
            <h2 id="report-heading" className={s.heading}>Por que o assinante <em>ligou de novo?</em></h2>
            <p className={s.lead}>Todo mês, reunimos os registros do atendimento para o provedor enxergar o que se repete, onde a equipe precisou intervir e quais casos merecem atenção.</p>
          </div>
          <article className={s.sheet} aria-label="Estrutura ilustrativa do relatório mensal">
            <div className={s.sheetTop}><b>ATSOC</b><span>Operações / Mensal</span></div>
            <h3>Leitura do plantão</h3>
            <p className={s.sheetIntro}>O que o relatório ajuda a responder</p>
            <dl>{topics.map(([title, copy]) => <div key={title}><dt>{title}</dt><dd>{copy}</dd></div>)}</dl>
            <p className={s.sheetFoot}>Exemplo de estrutura do relatório</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="sobre" className={s.about} aria-labelledby="about-title">
      <div className={s.wrap}>
        <div className={s.aboutGrid}>
          <figure className={s.aboutPhoto}>
            <picture><source media="(max-width: 640px)" srcSet="/chapters/origem-sm.webp" />
              <img src="/chapters/origem.webp" width="900" height="1125" loading="lazy" alt="Um caderno de anotações de rede, um cabo Ethernet e um equipamento de fibra sobre a bancada." /></picture>
          </figure>
          <div className={s.aboutCopy}>
            <p className={s.kicker}>Sobre a ATSOC</p>
            <h2 id="about-title" className={s.heading}>A gente veio<br /><em>da telecom.</em></h2>
            <p className={s.lead}>Em cinco anos trabalhando com suporte em telecom, vimos de perto o que acontece quando a terceirização para na triagem de primeiro nível, o N1.</p>
            <p className={s.body}>O assinante contava o problema, esperava a transferência e começava tudo de novo. Criamos a ATSOC para que quem atende tenha conhecimento de provedor e autonomia para investigar desde a primeira mensagem.</p>
            <h3>Nossos valores na prática</h3>
            <dl className={s.values}>{values.map(([title, copy]) => <div key={title}><dt>{title}</dt><dd>{copy}</dd></div>)}</dl>
          </div>
        </div>
        <div className={s.future}>
          <p className={s.kicker}>O futuro que queremos</p>
          <p>Que o assinante receba o mesmo cuidado <em>num domingo à noite</em> que receberia <em>numa terça de manhã.</em></p>
        </div>
      </div>
    </section>
  );
}

export default function Chapters({ contact, allowLocalPreview }: { contact: string; allowLocalPreview: boolean }) {
  return (
    <div className={s.chapters}>
      <Operation />
      <Atendimentos />
      <Solutions />
      <Reports />
      <Feedback allowLocalPreview={allowLocalPreview} />
      <About />
      <section id="contato" className={s.contact} aria-labelledby="contact-title">
        <div className={s.wrap}>
          <div className={s.contactGrid}>
            <div><p className={s.kicker}>Conversa com a ATSOC</p>
              <h2 id="contact-title" className={s.heading}>Qual chamado você gostaria <em>que a gente assumisse?</em></h2>
            </div>
            <div className={s.contactCopy}>
              <p>Traga uma situação real do seu plantão. Vamos conversar sobre o que aconteceu, entender se a ATSOC se encaixa na sua operação e, a partir daí, desenhar uma proposta.</p>
              <a className={s.contactLink} href={contact} target="_blank" rel="noreferrer">Conversar no WhatsApp <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
