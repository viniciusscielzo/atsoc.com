type SupportCase = {
  source: "demonstration" | "authorized";
  title: string;
  subtitle: string;
  messages: ["Assinante" | "Técnico", string][];
  record: string;
};

export const cases: SupportCase[] = [
  {
    source: "demonstration",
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
    source: "demonstration",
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
    source: "demonstration",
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
