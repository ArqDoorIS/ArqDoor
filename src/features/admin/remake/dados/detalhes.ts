// @ts-nocheck
/**
 * Detalhe de cada item de Negócios com dados reais (07/12/2026), para os modais do protótipo
 * abrirem com o dado do servidor em vez do quadro do painel antigo. Só rotas que já existem:
 *
 *   GET  /admin/users/:id/operations                 contratos, fases, grupos, pagamentos e reclamações
 *   GET  /admin/conversations/:id/messages           mensagens de uma conversa
 *   GET  /admin/algoritmo/listas/:demandId           match do pedido (sugeridos, chamados, quem respondeu)
 *   GET  /admin/demands/:id/ofertas(+/candidatos)    ofertas da equipe no pedido
 *   GET  /admin/steps/:stepId/repasse                saldo e registros de repasse da fase
 *   GET  /admin/visitas/:id                          visita com histórico e localizações
 *
 * Ações (todas já existem no painel antigo, com auditoria no servidor; nenhuma chama a Pagar.me):
 *   POST  /admin/steps/:id/status                    mudar a situação da fase
 *   POST  /admin/steps/:id/repasse                   registro interno de repasse ou estorno
 *   PATCH /admin/listings/demands/:id/visibility      ocultar ou mostrar o pedido
 *   POST  /admin/listings/demands/:id/inativar|reativar
 *   DELETE /admin/listings/demands/:id               apagar o pedido
 *   POST/PATCH/DELETE ofertas                        ofertas da equipe
 *   POST  /admin/reclamacoes/:id/decidir|reembolso-feito|repasse-feito|encerrar-contrato
 */
import { api, esquecer, fmt, ler } from "../ponte";
import { operacoes } from "./pessoas";
import { textoDaEstimativa } from "./match";
import { ehFaseDeAssinatura } from "../../utils";

const tempo = (v) => { const t = new Date(String(v || "")).getTime(); return Number.isFinite(t) ? t : 0; };
const minusc = (s) => String(s || "").toLowerCase();

/* ------------------------------------------------------------------ conversas */

/** Mensagens de uma conversa no formato do protótipo: [autor, hora, texto]. */
export function mensagensDaConversa(quem, convId) {
  if (!convId) return { carregando: false, erro: "", msgs: [], nomes: [], esquerda: "" };
  const L = ler(quem, "/admin/conversations/" + convId + "/messages", (j) => {
    const conv = j?.data?.conversation || {};
    const parts = (conv.participants || []).filter(Boolean);
    const nomeDe = new Map(parts.map((p) => [Number(p.id), p.is_admin ? "Equipe ArqDoor" : p.name || "Sem nome"]));
    const msgs = (j?.data?.messages || []).map((m) => [nomeDe.get(Number(m.sender_id)) || "Sem nome", fmt.dataHora(m.createdAt || m.created_at), String(m.content || "")]);
    const nomes = parts.filter((p) => !p.is_admin).map((p) => p.name || "Sem nome");
    const cliente = parts.find((p) => !p.is_admin && p.type !== "prestador");
    return { msgs, nomes, esquerda: cliente ? cliente.name || "Sem nome" : nomes[0] || "", negociacao: !!conv.is_negotiation, admin: !!conv.is_admin_thread };
  });
  if (!L.ok) return { carregando: L.carregando, erro: L.erro ? String(L.erro) : "", msgs: [], nomes: [], esquerda: "" };
  return { carregando: false, erro: "", ...L.valor };
}

/* ------------------------------------------------------------------ contrato */

/**
 * De onde veio o contrato (validação do admin, lote 2, E8). A API manda `origem` por contrato:
 * "pedido" (pedido público, pelo match), "convite" (proposta por link) ou "chat". Sem `origem`
 * (API antiga ou leitura que falhou), fica "Chat", como antes.
 */
export const VIA_DA_ORIGEM = { pedido: "Pedido (match)", convite: "Convite", chat: "Chat" };
export const viaDaOrigem = (origem) => VIA_DA_ORIGEM[origem] || "Chat";

/** Texto da aba Match quando o modal não tem a lista do match. "O match não participou" só fora do pedido. */
export function textoSemMatch(via) {
  if (via === VIA_DA_ORIGEM.pedido) return "Veio de um pedido público, pelo match. A lista de quem o match sugeriu fica no pedido, em Negócios.";
  if (via === VIA_DA_ORIGEM.convite) return "Veio de um convite por link do profissional, sem pedido público: o match não participou.";
  if (via === VIA_DA_ORIGEM.chat) return "Veio do chat direto com o profissional, sem pedido público: o match não participou.";
  return "Ainda não foi enviada para ninguém.";
}

/** Situação de cada fase, nas cores do protótipo (concluida, revisao, execucao, naoiniciada, disputa, espera, nada). */
export function estadoDaFase(s, reclamacoes, contratoPago) {
  const st = minusc(s.status);
  const recl = (reclamacoes || []).some((r) => Number(r.step_id) === Number(s.id) && r.situacao !== "resolvida" && !r.decisao);
  if (recl) return "disputa";
  // validação do admin (15/12/2026): reembolsada e repasse parcial não são "liberada ao profissional"
  if (s.payout_status === "reembolsado") return "reembolsada";
  if (s.payout_status === "ajuste" || s.payout_status === "parcial") return "ajuste";
  if (s.payout_status || s.payout_paid_at || st === "concluido") return "concluida";
  if (st === "em andamento") return s.confirm_freelancer ? "revisao" : "execucao";
  if (st === "recusado") return "disputa";
  if (s.is_financially_cleared) return "naoiniciada";
  return contratoPago ? "espera" : "nada";
}

/** Contrato real (de GET /admin/users/:donoId/operations) no formato do modal da proposta do protótipo. */
export function contratoDoServidor(k, conv) {
  const status = minusc(k.status);
  const fasesRaw = (k.steps || []).filter((s) => !ehFaseDeAssinatura(s));
  const grupos = (k.groups || []).filter((g) => g.label !== "Assinatura").map((g) => [g.label || "Obra toda", Number(g.total_amount) || 0, g.steps_count > 0 && g.financially_cleared_steps_count >= g.steps_count]);
  const algumPago = grupos.some((g) => g[2]);
  const todosPagos = grupos.length > 0 && grupos.every((g) => g[2]);
  const assinado = !!k.latest_document?.signed;
  const st = status === "cancelada" ? "cancelada" : status.startsWith("conclu") ? "finalizada" : todosPagos ? "paga" : assinado || algumPago || status === "em andamento" ? "assinada" : "enviada";
  const pagos = fasesRaw.map((s) => s.latest_payment).filter((p) => p && p.paid_at).sort((a, b) => tempo(a.paid_at) - tempo(b.paid_at));
  const ev = [[fmt.dataHora(k.created_at), "Proposta criada", tempo(k.created_at)]];
  if (assinado) ev.push([fmt.dataHora(k.latest_document.date), "Contrato assinado pelo cliente", tempo(k.latest_document.date)]);
  const vistos = new Set();
  pagos.forEach((p) => { if (vistos.has(p.id)) return; vistos.add(p.id); ev.push([fmt.dataHora(p.paid_at), "Pagamento aprovado: " + fmt.reais(p.amount), tempo(p.paid_at)]); });
  fasesRaw.forEach((s) => {
    const nome = s.title || "fase";
    if (s.started_at) ev.push([fmt.dataHora(s.started_at), "Profissional começou: " + nome, tempo(s.started_at)]);
    if (s.delivered_at) ev.push([fmt.dataHora(s.delivered_at), "Profissional declarou o fim: " + nome, tempo(s.delivered_at)]);
    if (s.auto_approved_at) ev.push([fmt.dataHora(s.auto_approved_at), "Prazo venceu; fase aprovada sozinha: " + nome, tempo(s.auto_approved_at)]);
    if (s.payout_paid_at) ev.push([fmt.dataHora(s.payout_paid_at), "Repasse registrado: " + nome, tempo(s.payout_paid_at)]);
  });
  // a reclamação vem com createdAt (modelo underscored sem alias)
  (k.reclamacoes || []).forEach((r) => { const em = r.created_at ?? r.createdAt; if (em) ev.push([fmt.dataHora(em), "Reclamação aberta" + (r.texto ? ": " + String(r.texto).slice(0, 80) : ""), tempo(em)]); });
  ev.sort((a, b) => a[2] - b[2]);
  const pro = k.provider?.name || "Profissional";
  const cli = k.contractor?.name || "Cliente";
  return {
    id: "ct" + k.id, ticketId: k.id, titulo: "Contrato #" + k.id, pro, cli, proId: k.provider?.id ?? null, cliId: k.contractor?.id ?? null,
    valor: Number(k.total_price) || 0, st, via: viaDaOrigem(k.origem), quando: fmt.dataHora(k.created_at),
    grupos: grupos.length ? grupos : [["Obra toda", Number(k.total_price) || 0, false]],
    fases: fasesRaw.map((s) => [s.title || "Fase", Number(s.price) || 0]),
    // dinheiro real das fases: o que o profissional recebe (original_price) e a taxa gravada (fee_amount, null antes de fechar)
    recebeReal: fasesRaw.reduce((t, s) => t + Number(s.original_price ?? s.price ?? 0), 0),
    taxaReal: fasesRaw.some((s) => s.fee_amount != null) ? fasesRaw.reduce((t, s) => t + Number(s.fee_amount || 0), 0) : null,
    taxasFase: fasesRaw.map((s) => Number(s.fee_amount || 0)),
    faseSt: fasesRaw.map((s) => estadoDaFase(s, k.reclamacoes, algumPago)),
    stepIds: fasesRaw.map((s) => s.id),
    travaFase: fasesRaw.map((s) => (s.payout_status || s.payout_paid_at ? "Já repassada ao profissional: não muda mais." : (k.reclamacoes || []).some((r) => Number(r.step_id) === Number(s.id) && r.situacao !== "resolvida" && !r.decisao) ? "Tem reclamação aberta: decida em Disputas." : "")),
    enviadaEm: fmt.dataHora(k.created_at), assinadaEm: assinado ? fmt.dataHora(k.latest_document.date) : "", pagaEm: todosPagos && pagos.length ? fmt.dataHora(pagos[pagos.length - 1].paid_at) : "",
    ev: ev.map(([q, t]) => [q, t]),
    // serviço extra (AdditionalPayment): [nome, valor do profissional, quem criou, quando, situação real]
    extras: (k.extras || []).map((e) => [e.titulo || "Serviço extra", Number(e.valor) || 0, pro, fmt.dataHora(e.criado_em), {
      id: e.id, descricao: e.descricao || "", total: Number(e.total) || 0, taxa: Number(e.taxa) || 0, status: e.status,
      pago: !!e.pago, revertido: !!e.revertido, pagoEm: e.pago_em ? fmt.dataHora(e.pago_em) : "",
      repassado: !!e.repassado, repasseEm: e.repasse ? fmt.dataHora(e.repasse.feito_em) : "",
      repasseOp: e.repasse?.pagarme_operacao_id || "", repasseAutor: e.repasse?.autor || "",
    }]),
    documento: k.latest_document || null, convId: k.conversation_id || conv?.conversation_id || null,
    prazoDias: Number(k.prazo_conferencia_dias || 3),
  };
}

/**
 * Situação de um serviço extra para os modais (Negócios, Perfil e Cliente): o que é, valor, se foi pago
 * e se foi repassado. Aceita a tupla do protótipo [nome, valor, quem, quando] sem a situação real.
 */
const COR_DO_EXTRA = { repassado: "#7EE0B0", pago: "#F5B84B", aguardando: "#7AA7FF", fora: "#8F8B85", revertido: "#F87171" };
export function situacaoDoExtra(x) {
  const [, , quem, quando, r] = x || [];
  const selo = (c) => "align-self: flex-start; margin-top: 2px; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: " + c + "; background: " + c + "1F";
  if (!r) return { sub: "Pedida por " + quem + " em " + quando + "; não estava na proposta original", st: "Extra", stEstilo: selo("#E8611A"), conta: true };
  const criado = "Criado por " + quem + (quando ? " em " + quando : "") + (r.descricao ? ": " + String(r.descricao).slice(0, 140) : "");
  const cliente = r.total ? " · o cliente paga " + fmt.reais(r.total) + " com a taxa" : "";
  let st, cor, det;
  if (r.revertido) { st = "Pagamento estornado ou contestado"; cor = COR_DO_EXTRA.revertido; det = "não há repasse a fazer"; }
  else if (r.repassado) { st = "Pago e repassado"; cor = COR_DO_EXTRA.repassado; det = "pago " + (r.pagoEm || "") + " · repasse registrado " + r.repasseEm + (r.repasseOp ? " (" + r.repasseOp + ")" : "") + (r.repasseAutor ? " por " + r.repasseAutor : ""); }
  else if (r.pago) { st = "Pago · repasse a registrar"; cor = COR_DO_EXTRA.pago; det = "pago " + (r.pagoEm || "") + " · falta o repasse na fila de repasses"; }
  else if (r.status === "REFUSED") { st = "Recusado pelo cliente"; cor = COR_DO_EXTRA.fora; det = "não entra no valor do contrato"; }
  else if (r.status === "CANCELLED") { st = "Cancelado"; cor = COR_DO_EXTRA.fora; det = "não entra no valor do contrato"; }
  else if (r.status === "ACCEPTED") { st = "Aceito · aguardando pagamento"; cor = COR_DO_EXTRA.aguardando; det = "não pago"; }
  else { st = "Aguardando o cliente aceitar"; cor = COR_DO_EXTRA.aguardando; det = "não pago"; }
  return { sub: criado + cliente + " · " + det, st, stEstilo: selo(cor), conta: r.status !== "REFUSED" && r.status !== "CANCELLED" && !r.revertido };
}

/** Acha o contrato `ticketId` nas operações da pessoa `donoId`. */
export function contratoDetalhe(quem, donoId, ticketId) {
  if (!donoId || !ticketId) return { carregando: false, erro: "Contrato sem dono conhecido.", P: null };
  const O = operacoes(quem, donoId);
  if (!O.ok) return { carregando: O.carregando, erro: O.erro ? String(O.erro) : "", P: null };
  for (const c of O.valor?.conversations || []) {
    const k = (c.contracts || []).find((x) => Number(x.id) === Number(ticketId));
    if (k) return { carregando: false, erro: "", P: contratoDoServidor(k, c) };
  }
  return { carregando: false, erro: "Contrato não encontrado nas operações da pessoa.", P: null };
}

/**
 * Contrato do quadro (id "c123", "ct123" ou item real de Negócios) completado com o detalhe do servidor:
 * fases com o id de cada uma, estado real, travas e linha do tempo. Enquanto carrega, devolve o próprio item.
 */
export function contratoParaModal(quem, donoId, KP, ticketId?) {
  if (!KP) return null;
  const n = ticketId ?? (String(KP.id).match(/^c?t?(\d+)$/) || [])[1];
  if (!donoId || !n) return KP;
  const D = contratoDetalhe(quem, donoId, n);
  if (!D.P) return { ...KP, carregandoDetalhe: D.carregando, erroDetalhe: D.erro };
  return { ...KP, ...D.P, id: KP.id, pedido: KP.pedido ?? null };
}

/** Conversas de uma pessoa (operações), com o id para abrir as mensagens. */
export function conversasDaPessoa(quem, id) {
  if (!id) return [];
  const O = operacoes(quem, id);
  if (!O.ok) return [];
  return (O.valor?.conversations || []).map((c) => {
    const nomes = (c.participants || []).filter((p) => p && !p.is_admin).map((p) => p.name || "Sem nome");
    return { id: c.conversation_id, nomes, admin: !!c.is_admin_thread, negociacao: !!c.is_negotiation, quando: fmt.relativo(c.last_message_at), n: c.message_count || 0, previa: c.last_message_preview || "", contratos: (c.contracts || []).map((k) => k.id) };
  });
}

/** Situação real da fase -> status do backend (POST /admin/steps/:id/status). */
export const STATUS_DA_FASE = { naoiniciada: "Pendente", execucao: "Em Andamento", concluida: "Concluido" };

export async function mudarFase(stepId, para, motivo, donoId) {
  const status = STATUS_DA_FASE[para];
  if (!status) throw new Error("Esta mudança não existe no servidor.");
  await api("POST", "/admin/steps/" + stepId + "/status", { status, reason: motivo });
  if (donoId) esquecer("/admin/users/" + donoId + "/operations");
  esquecer("/admin/dashboard");
}

/* ------------------------------------------------------------------ pedido */

/** Match, ofertas e resumo de um pedido. */
export function pedidoDetalhe(quem, demandId) {
  if (!demandId) return { carregando: false, match: [], pedido: null, ofertas: [] };
  const L = ler(quem, "/admin/algoritmo/listas/" + demandId, (j) => j);
  const O = ler(quem, "/admin/demands/" + demandId + "/ofertas", (j) => j?.ofertas ?? []);
  const d = L.ok ? L.valor : null;
  const ofertas = O.ok ? O.valor : [];
  const ofDe = new Map(ofertas.map((o) => [Number(o.profissional?.user_id), o]));
  const sug = (d?.sugeridos || []).filter((s) => !s.substituida);
  const match = sug.map((s) => {
    const uid = Number(s.profissional?.id);
    const of = ofDe.get(uid);
    return {
      nome: s.profissional?.nome || "Profissional", uid, escolhido: !!s.chamado_em,
      sub: [s.profissional?.profissao, s.mostrado != null ? "cliente vê " + Math.round(Number(s.mostrado)) + "%" : "", s.chamado_em ? "chamado " + fmt.dataHora(s.chamado_em) : "não chamado"].filter(Boolean).join(" · "),
      oferta: of && of.mensagem ? [of.mensagem, fmt.dataHora(of.enviada_em)] : undefined,
      propId: s.fechou ? "fechou" : null, enviada: true, valor: s.fechou ? "Fechou" : s.respondeu ? "Respondeu" : "-", st: s.fechou ? "Fechou contrato" : "", cor: "#7EE0B0",
    };
  });
  const profs = Array.isArray(d?.pedido?.profissoes) ? d.pedido.profissoes.map((p) => (typeof p === "string" ? p : p?.rotulo || p?.nome || p?.id)).filter(Boolean) : [];
  const est = d?.estimativa;
  return {
    carregando: L.carregando || O.carregando,
    match, ofertas, profs, sugeridos: sug.length, chamados: sug.filter((s) => s.chamado_em).length,
    // a API manda um valor só, com SINAPI, orçamento e confiança (lote 2, E8); minimo/maximo não existem
    resumo: d?.pedido?.resumo ? [["Pedido", d.pedido.resumo]].concat(textoDaEstimativa(est) ? [["Estimativa da IA", textoDaEstimativa(est)]] : []) : [],
    listaCriada: d?.criada_em ? fmt.dataHora(d.criada_em) : "",
  };
}

export const acoesDoPedido = (demandId, donoId) => {
  const depois = () => { esquecer("/admin/listings"); esquecer("/admin/algoritmo/listas"); if (donoId) esquecer("/admin/users/" + donoId); };
  return {
    ocultar: async (ocultar, motivo) => { await api("PATCH", "/admin/listings/demands/" + demandId + "/visibility", { hidden: ocultar, reason: motivo }); depois(); },
    inativar: async (motivo) => { await api("POST", "/admin/listings/demands/" + demandId + "/inativar", { motivo: "administracao", nota: motivo }); depois(); },
    reativar: async () => { await api("POST", "/admin/listings/demands/" + demandId + "/reativar", {}); depois(); },
    apagar: async (motivo) => { await api("DELETE", "/admin/listings/demands/" + demandId, { reason: motivo }); depois(); },
    criarOferta: async (uid, pct, msg) => { await api("POST", "/admin/demands/" + demandId + "/ofertas", { provider_user_id: uid, compatibilidade: pct, mensagem: msg }); esquecer("/admin/demands/" + demandId); },
    mudarOferta: async (ofertaId, pct, msg) => { await api("PATCH", "/admin/ofertas/" + ofertaId, { compatibilidade: pct, mensagem: msg }); esquecer("/admin/demands/" + demandId); },
    removerOferta: async (ofertaId) => { await api("DELETE", "/admin/ofertas/" + ofertaId); esquecer("/admin/demands/" + demandId); },
  };
};

export function candidatosDaOferta(quem, demandId) {
  if (!demandId) return [];
  const C = ler(quem, "/admin/demands/" + demandId + "/ofertas/candidatos", (j) => j?.profissionais ?? []);
  return C.ok ? C.valor : [];
}

/* ------------------------------------------------------------------ repasse */

export function saldoDaFase(quem, stepId) {
  if (!stepId) return { carregando: false, d: null };
  const S = ler(quem, "/admin/steps/" + stepId + "/repasse", (j) => j?.data ?? null);
  return { carregando: S.carregando, erro: S.erro ? String(S.erro) : "", d: S.ok ? S.valor : null };
}

/** Saldo e registro do repasse de um serviço extra, no mesmo formato da fase (GET /admin/extras/:id/repasse). */
export function saldoDoExtra(quem, extraId) {
  if (!extraId) return { carregando: false, d: null };
  const S = ler(quem, "/admin/extras/" + extraId + "/repasse", (j) => j?.data ?? null);
  return { carregando: S.carregando, erro: S.erro ? String(S.erro) : "", d: S.ok ? S.valor : null };
}

/** Registra o repasse de um serviço extra já feito na Pagar.me (só registro; POST /admin/extras/:id/repasse). */
export async function registrarRepasseDoExtra(extraId, { motivo, operacao, feitoEm }) {
  const r = await api("POST", "/admin/extras/" + extraId + "/repasse", { pagarme_operacao_id: operacao, feito_em: feitoEm, motivo: motivo || undefined });
  esquecer("/admin/extras/" + extraId);
  esquecer("/admin/dashboard");
  esquecer("/admin/pendencias-de-dinheiro");
  esquecer("/admin/sino");
  esquecer("/admin/users/");
  return r;
}

/** Tipos do protótipo -> tipos do servidor (services/repasse/regras.js). */
export const TIPO_DO_REGISTRO = { total: "repasse_total", parcial: "repasse_parcial", estorno: "estorno_total", estornoParcial: "estorno_parcial", parteResto: "repasse_e_estorno" };

export async function registrarRepasse(stepId, tipo, { valor, estornoDoResto, motivo, operacao, feitoEm, chave }) {
  const t = TIPO_DO_REGISTRO[tipo];
  const corpo = { tipo: t, motivo, pagarme_operacao_id: operacao || null, feito_em: feitoEm, chave };
  if (t === "repasse_parcial" || t === "repasse_e_estorno") corpo.valor_repasse = valor;
  if (t === "estorno_parcial") corpo.valor_estorno = valor;
  if (t === "repasse_e_estorno") corpo.valor_estorno = estornoDoResto;
  const r = await api("POST", "/admin/steps/" + stepId + "/repasse", corpo);
  esquecer("/admin/steps/" + stepId);
  esquecer("/admin/dashboard");
  return r;
}

/* ------------------------------------------------------------------ visita */

export function visitaDetalhe(quem, id) {
  if (!id) return { carregando: false, v: null };
  const V = ler(quem, "/admin/visitas/" + id, (j) => j);
  return { carregando: V.carregando, erro: V.erro ? String(V.erro) : "", v: V.ok ? V.valor : null };
}

/* ------------------------------------------------------------------ reclamação */

/**
 * Contestação de visita decidida no card de Disputas (07/12/2026). "complete" confirma a visita;
 * "cancel_and_refund" cancela e deixa o estorno integral PENDENTE; "partial_refund" confirma a
 * visita com estorno parcial pendente do valor informado. O servidor não chama a Pagar.me: a
 * equipe estorna à mão e registra no modal da visita.
 */
export const acoesDaContestacao = (id) => ({
  decidir: async (decision, reason, valor) => {
    await api("POST", "/admin/visit-disputes/" + id + "/resolve", decision === "partial_refund" ? { decision, reason, valor } : { decision, reason });
    esquecer("/admin/visitas"); esquecer("/admin/visit-disputes"); esquecer("/admin/sino"); esquecer("/admin/pendencias-de-dinheiro");
  },
});

export const acoesDaReclamacao = (id) => {
  const depois = () => { esquecer("/admin/reclamacoes"); esquecer("/admin/dashboard"); esquecer("/admin/users/"); };
  return {
    decidir: async (decisao, valor, motivo) => { await api("POST", "/admin/reclamacoes/" + id + "/decidir", { decisao, valor_reembolso: decisao === "reembolso_parcial" || decisao === "reembolso_total" ? valor : undefined, motivo }); depois(); },
    reembolsoFeito: async () => { await api("POST", "/admin/reclamacoes/" + id + "/reembolso-feito", {}); depois(); },
    repasseFeito: async () => { await api("POST", "/admin/reclamacoes/" + id + "/repasse-feito", {}); depois(); },
    encerrar: async () => { await api("POST", "/admin/reclamacoes/" + id + "/encerrar-contrato", {}); depois(); },
  };
};
