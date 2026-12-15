type SupportCase = {
  source: "demonstration" | "anonymized";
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
    subtitle: "Demonstração de domingo",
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
    source: "anonymized",
    title: "Visita evitada",
    subtitle: "Conexão recuperada pelo chat",
    messages: [
      ["Assinante", "Estou sem internet. Tem algum usuário e senha para fazer a conexão funcionar?"],
      ["Técnico", "Vi que já tem uma visita agendada. Esse roteador é do provedor?"],
      ["Assinante", "Sim."],
      ["Técnico", "Pode ser que ele tenha voltado às configurações de fábrica. Vou te orientar a configurar a conexão de novo."],
      ["Assinante", "Deu certo! Nem vou precisar da visita."],
      ["Técnico", "A conexão voltou ao normal? Posso encerrar o pedido de visita?"],
      ["Assinante", "Sim, pode encerrar."],
    ],
    result: "O assinante voltou a navegar e autorizou o cancelamento da visita.",
    record: [
      ["Situação", "Sem acesso à internet, com visita técnica agendada."],
      ["Verificação", "A equipe confirmou que o roteador era do provedor e orientou o assinante a refazer a configuração da conexão."],
      ["Desfecho", "Acesso restabelecido. O assinante confirmou que a visita já não era necessária."],
    ],
  },
  {
    source: "anonymized",
    title: "Sites que não abrem",
    subtitle: "Velocidade normal, navegação lenta",
    messages: [
      ["Assinante", "A internet ficou muito lenta depois de umas quedas de energia."],
      ["Técnico", "Isso acontece em algum aplicativo, site ou aparelho específico?"],
      ["Assinante", "É no computador e no celular. O teste de velocidade dá um resultado bom, mas os sites não carregam."],
      ["Técnico", "E se você tentar abrir a mesma página pelos dados móveis?"],
      ["Assinante", "Pelos dados móveis, abre."],
      ["Técnico", "No celular, pode esquecer a rede Wi-Fi, conectar de novo e testar mais uma vez?"],
      ["Assinante", "Agora foi!"],
    ],
    result: "O assinante confirmou que voltou a navegar no celular depois de reconectar o Wi-Fi.",
    record: [
      ["Sintoma", "Páginas sem carregar no computador e no celular, mesmo com a velocidade dentro do esperado."],
      ["Verificação", "A página abriu nos dados móveis. No celular, o assinante removeu a rede Wi-Fi salva e se conectou novamente."],
      ["Desfecho", "Navegação confirmada no celular. O atendimento não registra um novo teste no computador."],
    ],
  },
  {
    source: "anonymized",
    title: "Wi-Fi após o reset",
    subtitle: "Roteador sem a configuração do provedor",
    messages: [
      ["Assinante", "Apertei o botão de reset para trocar a senha e agora aparece outra rede."],
      ["Técnico", "O aparelho voltou às configurações de fábrica. Você consegue se conectar à rede que aparece agora?"],
      ["Assinante", "Conectou, mas aparece que estou sem internet."],
      ["Técnico", "A conexão com o roteador já funciona. Agora precisamos configurar a conexão dele com o provedor. Vou te acompanhar passo a passo."],
      ["Assinante", "Deu certo!"],
      ["Técnico", "Também atualizei o nome e a senha do Wi-Fi. Pode conferir se está funcionando?"],
      ["Assinante", "Está sim!"],
    ],
    result: "A conexão voltou e o Wi-Fi funcionou com a nova senha.",
    record: [
      ["Sintoma", "O nome da rede mudou após o reset. O aparelho se conectava ao Wi-Fi, mas estava sem internet."],
      ["Verificação", "A equipe orientou a configuração da conexão com o provedor e ajustou o nome e a senha da rede."],
      ["Desfecho", "O teste confirmou que a rede voltou a funcionar."],
    ],
  },
  {
    source: "anonymized",
    title: "Sem conexão desde ontem",
    subtitle: "Verificação remota e teste no local",
    messages: [
      ["Assinante", "Estou sem conexão desde ontem."],
      ["Técnico", "Vou verificar como está a conexão por aqui."],
      ["Técnico", "A princípio, está tudo certo com a conexão. Apliquei algumas configurações e enviei um comando para reiniciar o equipamento remotamente. Após ligar, pode conectar na rede 5G e verificar se normalizou a conexão, por favor."],
      ["Técnico", "Deu tudo certo por aí?"],
      ["Assinante", "Deu certo. Acho que era o roteador mesmo."],
    ],
    result: "No retorno do técnico, o assinante confirmou que o acesso tinha voltado.",
    record: [
      ["Sintoma", "Falta de conexão desde o dia anterior."],
      ["Verificação", "A consulta remota não indicou falha aparente. O técnico ajustou as configurações, enviou o comando de reinício remoto e pediu ao assinante que testasse a conexão na rede 5G."],
      ["Desfecho", "Acesso restabelecido. A causa da interrupção não foi confirmada."],
    ],
  },
];
