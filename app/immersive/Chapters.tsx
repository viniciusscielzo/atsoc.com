import Atendimentos from "./Atendimentos";
import { cases } from "./support-cases";
import SignalField from "./SignalField";
import s from "./chapters.module.css";

const solutions = [
  ["Escolhemos o primeiro turno", "Conte quando chegam os chamados, quais canais sua equipe atende e o que costuma ficar para o dia seguinte. Combinamos o horário, o volume e o escopo do primeiro plantão."],
  ["Preparamos os acessos e a equipe", "Seu provedor libera os acessos nos sistemas que já utiliza, sem integração via API. Alinhamos como falar em nome da sua marca, registrar os testes, abrir uma ordem de serviço e acionar o NOC."],
  ["Você avalia o plantão", "Desde o primeiro turno, sua equipe pode consultar os registros. Todo mês, você recebe um relatório. Com esses dados e as conversas em mãos, você decide se vale ampliar a cobertura."],
];
const outcomes = [
  ["Resolvidos remotamente", 986],
  ["Encaminhados para campo", 213],
  ["Encaminhados ao NOC", 85],
] as const;
const total = outcomes.reduce((sum, [, count]) => sum + count, 0);
const values = [
  ["Respeito pelo tempo do assinante", "Ler o histórico antes de pedir que a pessoa explique tudo de novo."],
  ["Responsabilidade pelo chamado", "Investigar, explicar o próximo passo e registrar o que foi feito."],
  ["Conhecimento compartilhado", "Entregar à equipe do provedor informações que ela possa usar no próximo atendimento."],
];

function Operation() {
  return (
    <>
      <section id="operacao" className={s.problem} aria-labelledby="problem-heading">
        <SignalField surface="night" mirrored />
        <div className={s.wrap}>
          <p className={s.kicker}>Depois do expediente</p>
          <h2 id="problem-heading" className={s.heading}>Seu suporte terceirizado<br /> resolve ou <em>apenas encaminha?</em></h2>
          <p className={s.lead}>O assinante já explicou a falha duas vezes. Sua equipe abre o chamado na manhã seguinte e encontra só um pedido de visita. Quais testes foram feitos? Por que ele voltou a chamar?</p>
          <a className={s.textLink} href="#plantao">Veja como a ATSOC conduz o caso <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <section className={s.operation} id="plantao" aria-labelledby="operation-heading">
        <div className={s.scene}>
          <picture>
            <source media="(max-width: 640px)" srcSet="/chapters/plantao-sm.webp" />
            <img src="/chapters/plantao.webp" width="1320" height="880" loading="lazy" alt="Cena ilustrativa de um técnico de headset durante o plantão noturno." />
          </picture>
          <div className={s.wrap}>
            <div className={s.opCopy}>
              <p className={s.clock}>Domingo <time dateTime="21:47">21h47</time></p>
              <h2 id="operation-heading" className={s.heading}>A conexão caiu <em>de novo.</em></h2>
              <p className={s.lead}>Amanhã ele trabalha de casa. Antes de pedir outro teste, o técnico da ATSOC abre o chamado de ontem e compara os horários das quedas.</p>
              <a className={s.firstMessage} href="#atendimentos">
                <span>Assinante · Conversa demonstrativa</span>
                <q>{cases[0].messages[0][1]}</q>
                <strong>Continuar a conversa <span aria-hidden="true">↓</span></strong>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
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
            <p className={s.lead}>Escolha o horário em que sua equipe mais precisa de apoio. Pode ser um turno descoberto ou um plantão que você já terceiriza e quer melhorar.</p>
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
            <h2 id="report-heading" className={s.heading}>O que voltou <em>a acontecer?</em></h2>
            <p className={s.lead}>Ao fim do mês, reunimos os motivos dos chamados, as recorrências e os encaminhamentos. Assim, você consegue identificar quais problemas merecem a atenção da sua equipe.</p>
          </div>
          <article className={s.sheet} aria-label="Exemplo de relatório com dados fictícios">
            <div className={s.sheetTop}><b>ATSOC</b><span>Exemplo com dados fictícios</span></div>
            <h3>{total.toLocaleString("pt-BR")} atendimentos</h3>
            <p className={s.sheetIntro}>Desfecho dos chamados no mês</p>
            <div className={s.distribution} aria-hidden="true">
              {outcomes.map(([label, count]) => <i key={label} style={{ flexGrow: count }} />)}
            </div>
            <dl className={s.numbers}>{outcomes.map(([title, count]) => <div key={title}><dt>{title}</dt><dd>{count}</dd></div>)}</dl>
            <p className={s.finding}><strong>Ponto de atenção</strong>As quedas entre 21h e 22h se repetiram em uma mesma região. Sugerimos ao NOC comparar os horários dos chamados com os eventos de rede daquele trecho.</p>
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
            <p className={s.lead}>Aprendemos a atender dentro da operação de provedores. Em cinco anos de experiência em telecom, vimos o que uma ordem de serviço sem histórico custa para quem vai a campo.</p>
            <p className={s.body}>Quando o plantão terminava na triagem, a investigação ficava para o dia seguinte. O assinante tinha de explicar tudo de novo. Criamos a ATSOC para que o técnico que atende tenha autonomia e conhecimento para investigar desde a primeira conversa.</p>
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

export default function Chapters() {
  return (
    <div className={s.chapters}>
      <Operation />
      <Atendimentos />
      <Reports />
      <About />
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
            <p>Conte um caso do seu plantão, sem dados pessoais do assinante. Vamos mostrar como conduziríamos o atendimento e, se fizer sentido para o seu provedor, preparar uma proposta.</p>
            <a className={s.contactLink} href={contact} target="_blank" rel="noreferrer">Conversar sobre meu plantão <span aria-hidden="true">↗︎</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
