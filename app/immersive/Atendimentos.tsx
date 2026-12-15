"use client";

import { useState } from "react";
import { cases } from "./support-cases";
import SignalField from "./SignalField";
import s from "./chapters.module.css";

function Operation({ onContinue }: { onContinue: () => void }) {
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
              <p className={s.clock}>Domingo <time dateTime="21:47">às 21h47</time></p>
              <h2 id="operation-heading" className={s.heading}>A conexão caiu <em>de novo.</em></h2>
              <p className={s.lead}>Amanhã o assinante trabalha de casa. O técnico da ATSOC revê os testes do chamado anterior e investiga a falha atual para entender se os dois episódios têm relação.</p>
              <a className={s.firstMessage} href="#atendimentos" onClick={onContinue}>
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

export default function Atendimentos() {
  const [selected, setSelected] = useState(0);
  const item = cases[selected];

  return (
    <>
    <Operation onContinue={() => setSelected(0)} />
    <section id="atendimentos" className={s.cases} aria-labelledby="chats-title">
      <SignalField surface="night" mirrored />
      <div className={s.wrap}>
        <div className={s.caseLayout}>
          <div className={s.caseIntro}>
            <p className={s.kicker}>Atendimentos por chat</p>
            <h2 id="chats-title" className={s.heading}>O que o técnico <em>investiga?</em></h2>
            <p className={s.lead}>Continue a conversa de domingo ou escolha um dos quatro casos reais. Os diálogos foram resumidos para preservar a privacidade dos assinantes.</p>
            <fieldset className={s.caseChoices}>
              <legend>Casos de plantão</legend>
              {cases.map((entry, index) => (
                <label key={entry.title} className={s.casePick}>
                  <input type="radio" name="atendimento" value={entry.title} checked={selected === index} onChange={() => setSelected(index)} aria-controls="conversa registro" />
                  <span>{entry.title}<small>{entry.subtitle}</small></span>
                  <span className={s.arrow} aria-hidden="true" />
                </label>
              ))}
            </fieldset>
          </div>
          <article id="conversa" className={s.chat} aria-labelledby="chat-heading">
            <header className={s.chatHead}>
              <span className={s.chatMark} aria-hidden="true">•••</span>
              <div><p>{item.source === "demonstration" ? "Conversa demonstrativa" : "Caso real · Resumo anônimo"}</p><h3 id="chat-heading" aria-live="polite">{item.title}</h3></div>
            </header>
            <ol key={item.title} className={s.messages}>
              {item.messages.map(([speaker, message], index) => (
                <li key={index} className={speaker === "Técnico" ? s.fromTech : s.fromCaller}>
                  <span>{speaker}</span><p>{message}</p>
                </li>
              ))}
            </ol>
            <div className={s.record}><strong>Desfecho do plantão</strong><p>{item.result}</p>
              <a href="#resultados" className={s.logLink}>Ver o resumo do caso <span aria-hidden="true">↓</span></a></div>
          </article>
        </div>
      </div>
    </section>
    <section id="resultados" className={s.morning} aria-labelledby="morning-title">
      <SignalField surface="paper" />
      <div className={s.wrap}>
        <div className={s.morningGrid}>
          <div className={s.morningIntro}>
            <p className={s.clock}>{item.source === "demonstration" ? <>Segunda-feira <time dateTime="08:00">às 08h00</time></> : "No próximo turno"}</p>
            <h2 className={s.heading} id="morning-title">Sua equipe já sabe <em>o que aconteceu.</em></h2>
            <p className={s.lead}>O histórico fica no sistema que seu provedor já usa. Quem assume o próximo turno pode retomar o caso sem pedir ao assinante que conte tudo de novo.</p>
          </div>
          <article id="registro" className={s.log} aria-labelledby="log-title">
            <p className={s.kicker}>{item.source === "demonstration" ? "Registro do plantão · Exemplo" : "Resumo do atendimento"}</p>
            <h3 id="log-title">{item.title}</h3>
            <dl key={item.title}>{item.record.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}</dl>
            <a href="#atendimentos" className={s.textLink}>Comparar outro caso <span aria-hidden="true">↑</span></a>
          </article>
        </div>
      </div>
    </section>
    </>
  );
}
