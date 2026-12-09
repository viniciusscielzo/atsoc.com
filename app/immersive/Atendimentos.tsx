"use client";

import { useState } from "react";
import { cases } from "./support-cases";
import SignalField from "./SignalField";
import s from "./chapters.module.css";

export default function Atendimentos() {
  const [selected, setSelected] = useState(0);
  const item = cases[selected];

  return (
    <section id="atendimentos" className={s.cases} aria-labelledby="chats-title">
      <SignalField surface="night" mirrored />
      <div className={s.wrap}>
        <div className={s.caseLayout}>
          <div className={s.caseIntro}>
            <p className={s.kicker}>Atendimentos por chat</p>
            <h2 id="chats-title" className={s.heading}>Do outro lado<br /><em>da conversa.</em></h2>
            <p className={s.lead}>Acompanhe o que o assinante conta, as perguntas que o técnico faz e o registro que fica para a equipe do provedor.</p>
            <fieldset className={s.caseChoices}>
              <legend>Escolha um atendimento</legend>
              {cases.map((entry, index) => (
                <label key={entry.title} className={s.casePick}>
                  <input type="radio" name="atendimento" value={entry.title} checked={selected === index} onChange={() => setSelected(index)} aria-controls="conversa" />
                  <span>{entry.title}<small>{entry.subtitle}</small></span>
                  <span className={s.arrow} aria-hidden="true" />
                </label>
              ))}
            </fieldset>
          </div>
          <article id="conversa" className={s.chat} aria-labelledby="chat-heading">
            <header className={s.chatHead}>
              <span className={s.chatMark} aria-hidden="true">•••</span>
              <div><p>{item.source === "demonstration" ? "Conversa demonstrativa" : "Atendimento real autorizado"}</p><h3 id="chat-heading">{item.title}</h3></div>
            </header>
            <ol key={item.title} className={s.messages}>
              {item.messages.map(([speaker, message], index) => (
                <li key={index} className={speaker === "Técnico" ? s.fromTech : s.fromCaller}>
                  <span>{speaker}</span><p>{message}</p>
                </li>
              ))}
            </ol>
            <div className={s.record}><strong>Registro para o provedor</strong><p>{item.record}</p></div>
          </article>
        </div>
      </div>
    </section>
  );
}
