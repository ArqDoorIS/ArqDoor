/** Chamadas da Vitrine (backend: routers/routerVitrine.js). Valores sempre do servidor. */
import { apiRequest, API_BASE_URL } from "@/lib/queryClient";

export type ItemPublico = {
  id: number;
  nome: string;
  descricao: string | null;
  unidade: string;
  preco_vitrine: number;
  disponivel: boolean;
  foto_url: string | null;
  /** seção e aba da listagem (null = "Serviços") */
  categoria?: string | null;
  /** chave do pacote de ícones escolhida pela IA (null = pelo nome) */
  icone?: string | null;
  /** o cliente escolhe na janela do item; cada um soma ao preço por unidade */
  opcionais?: OpcionalPublico[];
};

export type OpcionalPublico = { id: number; nome: string; preco_vitrine: number };

export type VitrinePublica = {
  vitrine: { endereco: string; apresentacao: string | null; parcelas_max: number; parcela_minima?: number; taxa_servico: number; area?: string | null; horario?: string | null; itens: ItemPublico[] };
  profissional: { nome: string; nome_completo: string | null; profissao: string | null; sobre: string | null; foto: string | null; verificado: boolean };
};

export type Periodo = "manha" | "tarde" | "noite" | "qualquer";
/** `faixas`: as janelas de 2 horas que o cliente marcou no dia (ex.: "8h às 12h, 15h às 17h") */
export type Dia = { data: string; periodo: Periodo; horario?: string; faixas?: string };
export type Endereco = { cep: string; rua: string; numero: string; complemento: string; bairro: string; cidade: string; uf: string };

export type Opcoes = {
  pix: { total: number; desconto_pix: number };
  cartao: { total: number };
  // parcela = a mostrada ("Nx de R$ X"); menor = a menor possível (igual à mostrada na divisão exata)
  parcelado: { parcelas: number; total: number; parcela: number; menor?: number; ultima: number; acrescimo: number }[];
};

export type StatusDoPedido =
  | "aguardando_pagamento" | "pago_aguardando_aceite" | "aceito" | "recusado" | "cancelado_cliente" | "estorno_pendente" | "estornado"
  // depois do aceite (18/12/2026): conferência do cliente em 3 dias
  | "servico_feito" | "em_liberacao" | "confirmado" | "problema_relatado" | "repassado";

/** motivos do "relatar problema", os mesmos da contestação da visita */
export type MotivoDoProblema = "nao_apareceu" | "nao_executado" | "problemas" | "outro";

export type PedidoDoCliente = {
  codigo: string;
  status: StatusDoPedido;
  itens: { item_id: number; nome: string; detalhe?: string | null; unidade: string; quantidade: number; preco_vitrine: number; subtotal: number; opcionais?: OpcionalPublico[] }[];
  soma_itens: number;
  taxa_servico: number;
  desconto_pix: number;
  acrescimo_parcelamento: number;
  total_cobrado: number | null;
  meio: "pix" | "cartao" | null;
  parcelas: number;
  opcoes: Opcoes;
  datas_do_cliente: Dia[] | null;
  data_escolhida: Dia | null;
  endereco: Endereco | null;
  observacao: string | null;
  pago_em: string | null;
  prazo_resposta_em: string | null;
  aceito_em: string | null;
  recusado_em: string | null;
  motivo_recusa: string | null;
  servico_feito_em?: string | null;
  prazo_conferencia_em?: string | null;
  confirmado_em?: string | null;
  /** nao_manifestacao: o prazo para confirmar venceu (em_liberacao) e a equipe liberou no painel */
  confirmado_por?: "cliente" | "automatico" | "equipe" | "nao_manifestacao" | null;
  /** em liberação, ou liberado pela equipe sem a confirmação do cliente, e sem foto */
  foto_pendente?: boolean;
  /** revisão de prazos (18/12/2026 18h02): dia e horário marcados mais 24 h (total até R$ 500) ou 3 dias */
  prazo_para_confirmar?: string | null;
  janela_de_confirmacao?: "24h" | "3d";
  /** sem data marcada: "Cancelar serviço" pede o estorno direto */
  pode_cancelar?: boolean;
  /** "Liberar" e "Reclamar": do dia e horário marcados até o fim do prazo para confirmar */
  pode_liberar_ou_reclamar?: boolean;
  problema?: { motivo: MotivoDoProblema; texto: string | null; data_passou_sem_servico_feito?: boolean } | null;
  /** aceitar = marcar a data (18/12/2026): um dos dias do cliente com o horário, em até 3 dias úteis */
  data_agendada?: string | null;
  horario_agendado?: string | null;
  prazo_para_agendar?: string | null;
  /** aceito e chegou o dia e o horário marcados, sem "Serviço feito" (regra no backend) */
  data_passou?: boolean;
  problema_em?: string | null;
  criado_em: string;
  profissional: VitrinePublica["profissional"];
  historico: { tipo: string; autor: string; em: string; dados?: { quantidade_de_fotos?: number } & Record<string, unknown> }[];
  /** fotos do "Serviço feito": url relativa e assinada (vitrine/fotos/...?ate=&ass=), abre sem login */
  fotos_do_servico?: { url: string; recebida_em: string }[];
};

/** Junta a base da API (VITE_API_URL) ao endereço relativo da foto; endereço completo passa direto. */
export function enderecoDaFoto(url: string, base: string = API_BASE_URL) {
  if (/^https?:\/\//i.test(url)) return url;
  return `${base.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
}

export class ErroDaVitrine extends Error {
  constructor(public status: number, message: string, public codigo?: string) {
    super(message);
  }
}

async function chamar<T>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  const res = await apiRequest(metodo, caminho, corpo);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ErroDaVitrine(res.status, body?.message || "Não deu certo agora. Tente de novo.", body?.codigo);
  return body as T;
}

/** Conta pelo celular (checkout da Vitrine): se já existe e o primeiro nome. */
export const identificarCelular = (celular: string) =>
  chamar<{ tem_conta: boolean; nome: string | null }>("POST", "/vitrine/conta/celular", { celular });

export const lerVitrine = (endereco: string) => chamar<VitrinePublica>("GET", `/vitrine/publica/${encodeURIComponent(endereco)}`);

/**
 * Cotação do carrinho sem login (19/12/2026): os custos fixos do pedido (repasse e fixo do cartão)
 * entram uma vez, divididos entre as unidades dos itens, então o preço de cada item depende do
 * carrinho inteiro. O site mostra estes números enquanto o cliente monta o pedido.
 */
export type Cotacao = {
  itens: { id: number; quantidade: number; preco_vitrine: number; subtotal: number; opcionais: { id: number; preco_vitrine: number }[] }[];
  soma_itens: number;
  taxa_servico: number;
  total: number;
  opcoes: Opcoes;
};
export const cotarCarrinho = (endereco: string, itens: { id: number; quantidade: number; opcionais?: number[] }[]) =>
  chamar<Cotacao>("POST", `/vitrine/publica/${encodeURIComponent(endereco)}/cotacao`, { itens });

export const criarPedido = (endereco: string, corpo: { itens: { id: number; quantidade: number; opcionais?: number[] }[]; datas: Dia[]; endereco: Endereco; observacao?: string }) =>
  chamar<{ pedido: PedidoDoCliente }>("POST", `/vitrine/publica/${encodeURIComponent(endereco)}/pedidos`, corpo).then((b) => b.pedido);

export const lerPedido = (codigo: string) =>
  chamar<{ papel: "cliente" | "profissional"; pedido: PedidoDoCliente }>("GET", `/vitrine/pedidos/${encodeURIComponent(codigo)}`);

export type Cobranca = {
  /** "pagarme" no staging (Pagar.me de teste); "simulado" só fora da produção, sem a Pagar.me configurada. */
  modo: "pagarme" | "simulado";
  situacao?: "pago" | "pendente" | "recusado";
  pix?: { copia_e_cola: string | null; qr_code_url: string | null; expira_em: string | null } | null;
};

export const escolherPagamento = (codigo: string, meio: "pix" | "cartao", parcelas = 1, cardToken?: string) =>
  chamar<{ pedido: PedidoDoCliente; pagamento: Cobranca }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/pagamento`, {
    meio,
    parcelas,
    ...(cardToken ? { card_token: cardToken } : {}),
  });

/** "Já paguei": o servidor consulta a Pagar.me (no sandbox, o Pix pendente vira pago). */
export const conferirPagamento = (codigo: string) =>
  chamar<{ pedido: PedidoDoCliente; situacao: string }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/conferir-pagamento`);

/** A Vitrine no perfil do profissional, ou null (sem Vitrine, pausada ou sem item disponível). */
export const vitrineDoPerfil = (profissionalId: number | string) =>
  chamar<{ vitrine: VitrinePublica | null }>("GET", `/vitrine/publica/profissional/${encodeURIComponent(String(profissionalId))}`).then((b) => b.vitrine);

/** Só fora da produção: marca o pedido como pago sem cobrar nada. */
export const pagarSimulado = (codigo: string) =>
  chamar<{ pedido: PedidoDoCliente }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/pagamento-simulado`).then((b) => b.pedido);

export const cancelarPedido = (codigo: string) =>
  chamar<{ pedido: PedidoDoCliente }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/cancelar`).then((b) => b.pedido);

export const confirmarServico = (codigo: string) =>
  chamar<{ pedido: PedidoDoCliente }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/confirmar`).then((b) => b.pedido);

export const relatarProblema = (codigo: string, motivo: MotivoDoProblema, texto?: string) =>
  chamar<{ pedido: PedidoDoCliente }>("POST", `/vitrine/pedidos/${encodeURIComponent(codigo)}/relatar-problema`, { motivo, texto }).then((b) => b.pedido);

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const diaCurto = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(a, (m || 1) - 1, d || 1);
  return `${DIAS[dt.getDay()]}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
};
export const PERIODOS: Record<Periodo, string> = { manha: "Manhã", tarde: "Tarde", noite: "Noite", qualquer: "Qualquer horário" };
