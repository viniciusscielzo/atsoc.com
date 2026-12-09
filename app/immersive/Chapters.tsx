import Atendimentos from "./Atendimentos";
import Feedback from "./Feedback";
import SignalField from "./SignalField";
import s from "./chapters.module.css";

const solutions = [
  ["Escolher o primeiro turno", "Conte qual horário fica descoberto, quantos chamados costumam chegar e o que sua equipe precisa encontrar registrado na manhã seguinte. Com isso, combinamos a cobertura inicial."],
  ["Preparar a entrada do plantão", "Seu provedor libera os acessos nos sistemas que já usa. Antes do primeiro turno, alinhamos como atender em nome da sua marca e quem acionar quando o caso precisa de campo ou de NOC."],
  ["Decidir se vale ampliar", "Depois dos primeiros plantões, você pode ler as conversas e acompanhar os relatórios mensais. Se a qualidade fizer sentido para o seu provedor, definimos juntos os próximos horários."],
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
      <SignalField surface="paper" />
      <div className={s.wrap}>
        <div className={s.opGrid}>
          <div className={s.opCopy}>
            <p className={s.kicker}>Operação fora do horário comercial</p>
            <h2 id="operation-heading" className={s.heading}>Fim do expediente.<br /><em>Início do plantão.</em></h2>
            <p className={s.lead}>É domingo à noite. Um assinante chama porque a conexão voltou a cair. Sua equipe já encerrou o turno. Quem vai ler o histórico e investigar com ele?</p>
            <p className={s.body}>No plantão da ATSOC, um técnico com experiência em telecom atende em nome do seu provedor. Ele consulta os chamados anteriores, faz os testes com o assinante e acompanha o atendimento até o fim. Se o caso exige campo ou NOC, sua equipe recebe o que já foi apurado.</p>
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
      <SignalField surface="paper" mirrored />
      <div className={s.wrap}>
        <div className={s.servicesGrid}>
          <div>
            <p className={s.kicker}>Como contratar o suporte</p>
            <h2 id="solutions-title" className={s.heading}>Comece por <em>um plantão.</em></h2>
            <p className={s.lead}>Qual turno você gostaria de tirar das costas da sua equipe? Podemos começar por ele. Você acompanha o trabalho antes de decidir se quer ampliar a cobertura.</p>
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
      <SignalField surface="paper" />
      <div className={s.wrap}>
        <div className={s.reportGrid}>
          <div className={s.reportCopy}>
            <p className={s.kicker}>Relatório mensal</p>
            <h2 id="report-heading" className={s.heading}>Por que o assinante <em>ligou de novo?</em></h2>
            <p className={s.lead}>Cada conversa deixa um registro no seu sistema. No fim do mês, reunimos esses registros para que você veja quais problemas voltaram, o que o plantão resolveu e o que sua equipe precisa acompanhar.</p>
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
      <SignalField surface="paper" mirrored />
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

export default function Chapters({ allowLocalPreview }: { allowLocalPreview: boolean }) {
  return (
    <div className={s.chapters}>
      <Operation />
      <Atendimentos />
      <Reports />
      <About />
      <Feedback allowLocalPreview={allowLocalPreview} />
      <Solutions />
    </div>
  );
}

export function Contact({ contact }: { contact: string }) {
  return (
    <section id="contato" className={s.contact} aria-labelledby="contact-title">
      <div className={s.wrap}>
        <div className={s.contactGrid}>
          <div><p className={s.kicker}>Conversa com a ATSOC</p>
            <h2 id="contact-title" className={s.heading}>Qual chamado você gostaria <em>que a gente assumisse?</em></h2>
          </div>
          <div className={s.contactCopy}>
            <p>Conte no WhatsApp o que aconteceu, em qual horário e quantos chamados costumam chegar nesse turno. A gente conversa sobre como atenderia o seu caso e, se fizer sentido para os dois lados, prepara uma proposta.</p>
            <a className={s.contactLink} href={contact} target="_blank" rel="noreferrer">Conversar no WhatsApp <span aria-hidden="true">↗︎</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
