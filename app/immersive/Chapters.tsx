import Atendimentos from "./Atendimentos";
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
            <p className={s.finding}><strong>Ponto de atenção</strong>Em parte dos chamados recorrentes, a falha também afetou aparelhos ligados por cabo. Sugerimos revisar os testes de cada ocorrência antes de atribuir as quedas ao Wi-Fi.</p>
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
