/**
 * Página do link do pedido (arqdoor.com/pedido-convite/<código>, 10/12/2026). Textos do parecer
 * do CPO (rascunhos/cpo/2026-12-10-parecer-cliente-convida-profissional.md), com a decisão do
 * COO: antes do aceite, NENHUM nome do cliente ("o cliente" no lugar de {Ana}). Um lugar só,
 * para trocar texto sem mexer na tela. Sem React: carregável pelo vitest.
 */

/**
 * iPhone (decisão pendente do Rafael, item 4.1 do plano). Não há app de iPhone, e baixar o
 * app é obrigatório depois do aceite. Opção (b), o padrão até a decisão: no iPhone a página
 * mostra o resumo e não deixa aceitar. Para a opção (a) ou (c), trocar para true (o aceite
 * fica liberado e a tela final mostra o texto de IPHONE_DEPOIS_DO_ACEITE).
 */
export const IPHONE_PODE_ACEITAR = false;

export const ehIphone = (userAgent: string, toque = 0) =>
  /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && toque > 1);

export const ehAndroid = (userAgent: string) => /android/i.test(userAgent);

export const TEXTOS = {
  titulo: "Um cliente mandou um pedido para você",
  sub: "Veja o resumo. O endereço e a conversa com o cliente aparecem depois que você aceitar.",
  comoFuncionaTitulo: "Como funciona na ArqDoor",
  /** Visual de 19/12/2026: cada passo com ilustração (título curto e uma linha de apoio). */
  passos: [
    { t: "Você aceita e conversa com o cliente", s: "Tudo pelo app, sem passar o seu número." },
    { t: "A IA monta a proposta com você", s: "Fases, valores e prazos, prontos em minutos." },
    { t: "Você recebe a cada parte pronta", s: "O cliente paga antes, com pagamento protegido." },
  ],
  oPedido: "O pedido",
  tipoPadrao: "Serviço",
  bairro: "Bairro",
  cidade: "Cidade",
  publicadoRotulo: "Publicado",
  fotosRotulo: "Fotos",
  privado: "Endereço e contato do cliente aparecem depois que você aceitar.",
  /** Ajustes de 19/12/2026, 14h04: pedido organizado e fotos antes do aceite. */
  oQuePrecisa: "O que precisa ser feito",
  pontosTitulo: "Pontos importantes",
  fotosTitulo: "Fotos do pedido",
  verFotos: (n: number) => (n === 1 ? "Ver a foto" : `Ver as ${n} fotos`),
  fotosApoio: "Só quem tem este link vê as fotos.",
  fotoDe: (i: number, n: number) => `Foto ${i} de ${n}`,
  fecharFotos: "Fechar",
  baixarOApp: "Baixar o app",
  comoFunciona: [
    "Você aceita e conversa com o cliente pelo app.",
    "A IA monta a proposta com você.",
    "O cliente paga antes, com pagamento protegido, e você recebe a cada parte pronta.",
  ],
  botao: "Aceitar o pedido",
  abaixoDoBotao: "Aceitar não obriga você a mandar proposta.",
  urgente: "Urgente",
  fotos: (n: number) => (n === 1 ? "1 foto: você vê depois de aceitar" : `${n} fotos: você vê depois de aceitar`),
  publicado: (dias: number) => (dias <= 0 ? "Publicado hoje" : dias === 1 ? "Publicado há 1 dia" : `Publicado há ${dias} dias`),
  semDescricao: "O detalhe do pedido aparece depois que você aceitar.",
  jaTemApp: "Já tem o app ArqDoor?",
  abrirNoApp: "Abrir no app",

  contaTitulo: "Para aceitar, entre na ArqDoor",
  contaSub: "Crie a sua conta de profissional ou entre com a que você já tem.",

  baixarTitulo: (nome: string | null) => (nome ? `Pronto, você aceitou o pedido de ${nome}` : "Pronto, você aceitou o pedido"),
  // 19/12/2026 (Rafael): dizer com todas as letras que o pedido já está na conta dele
  baixarCorpoNovo: (nome: string | null) =>
    `O pedido${nome ? ` de ${nome}` : ""} já está na sua conta. Baixe o app e entre com o e-mail que você acabou de cadastrar.`,
  baixarCorpoExistente: (nome: string | null) =>
    `O pedido${nome ? ` de ${nome}` : ""} já está na sua conta. Baixe o app e entre com a sua conta.`,
  baixarPassos: [
    "Baixe o app ArqDoor",
    "Entre com a mesma conta",
    "Em Pedidos, toque em \"Aceito por link\": o chat com o cliente abre direto",
    "A IA já deixou um rascunho da proposta para você ajustar",
  ],
  baixarBotao: "Baixar o app",
  jaTemAppAbrir: "Já tem o app? Abrir no app",

  iphoneBloqueado: "No iPhone, o app chega em breve.",
  iphoneBloqueadoApoio: "Por enquanto, este pedido só pode ser aceito pelo app ArqDoor no Android.",
  iphoneDepoisDoAceite: "No iPhone, o app chega em breve. Enquanto isso, a conversa fica guardada na sua conta.",

  vencidoTitulo: "Este link venceu",
  vencido: (titulo: string) => `O pedido "${titulo}" não está mais disponível por este link. Peça um link novo a quem mandou.`,
  fechadoTitulo: "Este pedido foi fechado",
  fechado: (titulo: string) => `O cliente não está mais procurando profissional para "${titulo}".`,
  cheioTitulo: "Este pedido já tem profissionais suficientes",
  cheio: "O cliente já recebeu o número máximo de profissionais por este link. Se quiser fazer uma proposta, fale com ele.",
  naoEncontradoTitulo: "Pedido não encontrado",
  naoEncontrado: "Confira o link que você recebeu ou peça um novo a quem mandou.",
  jaAceitouTitulo: "Você já aceitou este pedido",
  jaAceitou: (nome: string | null) => `A conversa com ${nome || "o cliente"} está no app ArqDoor.`,
  donoTitulo: "Este é o seu pedido",
  dono: "É assim que o profissional vê o seu pedido. Seus dados só aparecem depois que ele aceitar.",
  clienteTitulo: "Esta conta é de cliente",
  cliente: "Para aceitar pedidos, entre com uma conta de profissional.",
  sairDaConta: "Sair desta conta",
  bloqueadoTitulo: "Não foi possível aceitar este pedido",
  bloqueado: "Se achar que é um engano, fale com o suporte pelo app.",
  erroTitulo: "Não foi possível abrir agora",
  erro: "Confira a internet e tente de novo.",
  tentarDeNovo: "Tentar de novo",
} as const;

/** Dias desde a publicação (para "Publicado há X dias"). */
export function diasDesde(iso: string | null | undefined, agora = Date.now()): number | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((agora - t) / 86_400_000));
}
