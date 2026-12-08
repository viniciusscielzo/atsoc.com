"use client";

import { useState } from "react";
import s from "./chapters.module.css";

const cases = [
  {
    title: "Wi-Fi em um cômodo", subtitle: "Diagnóstico remoto",
    messages: [
      ["Assinante", "Na sala a internet funciona. Quando vou para o quarto, a chamada começa a travar."],
      ["Técnico", "Vou acompanhar com você. É no mesmo celular? Vamos comparar a conexão perto do roteador e depois no quarto."],
      ["Assinante", "Perto do roteador ficou normal. No quarto, o sinal quase some."],
      ["Técnico", "Isso aponta para a cobertura do Wi-Fi nesse cômodo. Vamos ajustar a posição do roteador e repetir o teste no mesmo lugar."],
      ["Assinante", "Agora consegui fazer a chamada no quarto também."],
    ],
    record: "O técnico registra onde o sinal falhava, o ajuste feito e o novo teste com o assinante.",
  },
  {
    title: "Sem sinal na fibra", subtitle: "Encaminhamento para campo",
    messages: [
      ["Assinante", "Fiquei sem internet e apareceu uma luz vermelha escrita LOS."],
      ["Técnico", "Vou verificar o equipamento pelo sistema e se há alguma ocorrência na sua região. Quando você percebeu a queda?"],
      ["Assinante", "Agora à noite. A luz continua piscando."],
      ["Técnico", "O equipamento está sem sinal óptico. Vou registrar o que verificamos e encaminhar a visita à equipe do seu provedor."],
    ],
    record: "A equipe de campo recebe o sintoma, as verificações remotas e o motivo da visita na ordem de serviço.",
  },
  {
    title: "Quedas recorrentes", subtitle: "Histórico e investigação",
    messages: [
      ["Assinante", "A conexão caiu de novo. Eu já tinha avisado ontem."],
      ["Técnico", "Já localizei seu atendimento anterior. Vou comparar os horários das quedas com os registros do equipamento. Ocorreu no cabo e no Wi-Fi?"],
      ["Assinante", "Nos dois. O computador do escritório também caiu."],
      ["Técnico", "Encontrei quedas nos horários que você indicou. Vou reunir os registros e pedir à equipe de redes do provedor que investigue esse trecho."],
    ],
    record: "O NOC recebe os horários, o histórico e os testes realizados para dar continuidade à investigação.",
  },
];

export default function Atendimentos() {
  const [selected, setSelected] = useState(0);
  const item = cases[selected];

  return (
    <section id="atendimentos" className={s.cases} aria-labelledby="chats-title">
      <div className={s.wrap}>
        <div className={s.caseLayout}>
          <div className={s.caseIntro}>
            <p className={s.kicker}>Atendimentos por chat</p>
            <h2 id="chats-title" className={s.heading}>Do outro lado<br /><em>da conversa.</em></h2>
            <p className={s.lead}>A diferença aparece nas perguntas que o técnico faz e no que deixa registrado para o provedor.</p>
            <fieldset className={s.caseChoices}>
              <legend>Escolha um atendimento</legend>
              {cases.map((entry, index) => (
                <label key={entry.title} className={s.casePick}>
                  <input type="radio" name="atendimento" value={entry.title} checked={selected === index} onChange={() => setSelected(index)} aria-controls="conversa" />
                  <span>{entry.title}<small>{entry.subtitle}</small></span>
                  <span className={s.arrow} aria-hidden="true">↗</span>
                </label>
              ))}
            </fieldset>
          </div>
          <article id="conversa" className={s.chat} aria-labelledby="chat-heading">
            <header className={s.chatHead}>
              <span className={s.chatMark} aria-hidden="true">•••</span>
              <div><p>Conversa demonstrativa</p><h3 id="chat-heading">{item.title}</h3></div>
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
