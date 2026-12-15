type SupportCase = {
  source: "demonstration" | "authorized";
  title: string;
  subtitle: string;
  messages: ["Assinante" | "Técnico", string][];
  result: string;
  record: [string, string][];
};

export const cases: SupportCase[] = [
  {
    source: "demonstration",
    title: "Quedas recorrentes",
    subtitle: "Histórico e investigação",
    messages: [
      ["Assinante", "A conexão caiu de novo. Eu já tinha avisado ontem."],
      ["Técnico", "Li o chamado de ontem. Naquele teste, o celular ficou sem internet, mas o computador ligado por cabo continuou funcionando. Como foi hoje?"],
      ["Assinante", "Dessa vez caiu nos dois. Já voltou, mas amanhã trabalho de casa e estou preocupado."],
      ["Técnico", "Entendo. Hoje a falha também afetou o cabo. Vou verificar o sinal da fibra e o histórico da conexão. A internet voltou sozinha ou você precisou reiniciar o aparelho?"],
      ["Assinante", "Voltou sozinha. Não mexi em nada."],
      ["Técnico", "O sinal da fibra está normal agora. Encontrei uma interrupção no registro da conexão de hoje. Ainda não dá para dizer se foi a mesma falha de ontem. Vou enviar os testes dos dois chamados à equipe de redes para investigar."],
    ],
    result: "A conexão voltou. A equipe de redes recebeu os dois registros para investigar a causa da interrupção.",
    record: [
      ["Histórico", "No chamado anterior, o celular perdeu o acesso pelo Wi-Fi. O computador conectado por cabo continuou navegando."],
      ["Verificação", "Hoje, cabo e Wi-Fi perderam o acesso juntos. O histórico confirma a interrupção. A conexão voltou sem reinício e o sinal óptico estava normal na consulta."],
      ["Próximo passo", "O NOC recebeu os testes dos dois chamados para investigar a queda atual. A relação entre as falhas ainda não foi confirmada."],
    ],
  },
  {
    source: "demonstration",
    title: "Velocidade limitada",
    subtitle: "Solução remota",
    messages: [
      ["Assinante", "Troquei de plano, mas meu computador não passa de 95 mega."],
      ["Técnico", "Seu plano já aparece atualizado. Vi que a porta do roteador está conectada a 100 mega. O computador está ligado direto nela?"],
      ["Assinante", "Sim, com um cabo antigo. Tenho outro aqui."],
      ["Técnico", "Vamos trocar só esse cabo. Vou acompanhar daqui se a velocidade da porta muda."],
      ["Assinante", "Troquei. Posso testar?"],
      ["Técnico", "Pode. Agora a porta conectou a 1 giga. Repita o teste no mesmo computador, por favor."],
      ["Assinante", "Agora deu 489 mega. Ficou certinho!"],
    ],
    result: "Velocidade confirmada pelo assinante durante a conversa. Atendimento concluído remotamente.",
    record: [
      ["Sintoma", "Teste por cabo limitado a 95 Mb/s após mudança para o plano de 500 Mb/s."],
      ["Verificação", "Porta LAN conectada a 100 Mb/s. Após a troca do cabo pelo assinante, passou a 1 Gb/s."],
      ["Desfecho", "Novo teste no mesmo computador atingiu 489 Mb/s. Assinante confirmou a normalização."],
    ],
  },
  {
    source: "demonstration",
    title: "Sem sinal na fibra",
    subtitle: "Acionamento da equipe de campo",
    messages: [
      ["Assinante", "Fiquei sem internet e apareceu uma luz vermelha escrita LOS."],
      ["Técnico", "Estou verificando o equipamento e se há uma ocorrência na região. Quando percebeu a queda?"],
      ["Assinante", "Pouco depois das nove. A luz continua piscando."],
      ["Técnico", "O aparelho está sem comunicação e não há falha geral registrada. Vou abrir uma ordem de serviço com esses dados para a equipe verificar a fibra no local."],
    ],
    result: "Ordem de serviço aberta com os sintomas e as verificações do plantão.",
    record: [
      ["Sintoma", "Sem conexão desde pouco depois das 21h. Luz LOS vermelha piscando."],
      ["Verificação", "Equipamento sem comunicação no sistema. Nenhuma ocorrência geral identificada na consulta."],
      ["Próximo passo", "Ordem de serviço direcionada à equipe de campo para verificar o sinal óptico no local."],
    ],
  },
  {
    source: "demonstration",
    title: "Wi-Fi em um cômodo",
    subtitle: "Orientação e novo teste",
    messages: [
      ["Assinante", "Na sala a internet funciona. Quando vou para o quarto, a chamada começa a travar."],
      ["Técnico", "Vamos comparar a conexão no mesmo celular, primeiro perto do roteador e depois no quarto."],
      ["Assinante", "Perto dele ficou normal. No quarto, o sinal quase some."],
      ["Técnico", "Parece uma questão de cobertura. Dá para colocar o roteador em um ponto mais aberto e repetir a chamada no quarto?"],
      ["Assinante", "Tirei de trás da TV. Agora consegui fazer a chamada no quarto também."],
    ],
    result: "O assinante repetiu a chamada no quarto e confirmou a melhora.",
    record: [
      ["Sintoma", "Videochamada travando no quarto, com sinal fraco no celular."],
      ["Verificação", "Chamada normal perto do roteador. Assinante reposicionou o equipamento que estava atrás da TV."],
      ["Desfecho", "Chamada repetida no mesmo cômodo e no mesmo celular, sem travamentos. Atendimento concluído remotamente."],
    ],
  },
];
