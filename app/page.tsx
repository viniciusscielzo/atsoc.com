import { whatsapp } from "./components";
import "./plantao.css";
import Headset from "./Headset";

export const metadata = {
  title: "Plantão técnico para provedores",
  robots: { index: false, follow: false },
};

export default function Home() {
  return (
    <main className="plantao">
      <header className="p-bar"><a href="#inicio" aria-label="ATSOC, início"><img src="/logo-transparent.png" alt="ATSOC" /></a><nav aria-label="Navegação principal"><a href="#operacao">Operação</a><a href="#relatorio">Relatórios</a><a href="#contato">Contato</a></nav></header>
      <section className="p-hero" id="inicio">
        <div><p className="p-label">Suporte remoto para provedores</p><h1>Seu provedor,<br />depois do<br /><em>expediente.</em></h1>
        <p>Seu assinante fala com um técnico experiente em telecom. Quem inicia o atendimento acompanha o caso até o fim, sem transferências. Atendemos em nome do seu provedor, nos sistemas que sua equipe já usa.</p>
        <a className="p-button" href={whatsapp}>Conversar no WhatsApp</a></div>
        <Headset />
      </section>
      <section id="operacao" className="p-operation"><figure><img src="/plantao-equipe.webp" alt="Ilustração de uma equipe em atendimento no plantão" /><figcaption>Imagem ilustrativa</figcaption></figure>
        <div className="p-duo"><h2>Quem assume<br />seu plantão</h2><p>Nossa equipe traz cinco anos de experiência em telecom e suporte. Com os acessos liberados pelo provedor, investigamos o que pode ser tratado remotamente e registramos os testes no próprio chamado.</p></div></section>
      <section className="p-case"><div><p className="p-label">Exemplo de atendimento</p><h2>“Toda noite a internet cai.”</h2></div>
        <div><details open><summary>O que investigamos</summary><p>Confirmamos quais aparelhos perderam acesso e em quais horários. Comparamos o relato com o histórico disponível nos sistemas do provedor.</p></details>
        <details><summary>Quando acionar campo ou NOC</summary><p>Se a investigação indicar falha física ou de rede, encaminhamos ao responsável o histórico, os testes realizados e as evidências disponíveis.</p></details></div></section>
      <section id="relatorio" className="p-duo p-report"><div><p className="p-label">Acompanhamento da operação</p><h2>Seu relatório<br />mensal</h2></div><div><h3>Motivos de contato</h3><p>Veja quais demandas levaram os assinantes a acionar o suporte no período.</p><h3>Clientes que voltaram a chamar</h3><p>Identifique recorrências e pontos que merecem a atenção da sua equipe.</p></div></section>
      <footer id="contato"><p className="p-label">Converse com a ATSOC</p><h2>Como funciona o plantão<br />do seu provedor hoje?</h2><p>Traga um chamado recente e os horários que precisa cobrir. Vamos entender sua operação antes de desenhar a proposta.</p><a href={whatsapp} className="p-button">Contar meu cenário no WhatsApp</a></footer>
    </main>
  );
}