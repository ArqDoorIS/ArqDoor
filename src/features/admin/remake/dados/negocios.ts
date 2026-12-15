// @ts-nocheck
/**
 * Negócios com dados reais (07/12/2026): pedidos, propostas (contratos), repasses, visitas e disputas
 * nas mesmas estruturas que o protótipo usava, a partir de rotas que já existem no backend:
 *
 *   GET /admin/listings?type=demand                 pedidos dos clientes
 *   GET /admin/dashboard?section=contratos           contratos (propostas)
 *   GET /admin/dashboard?section=transferencias      fases na fila de repasse (só registro; a Pagar.me fica de fora)
 *   GET /admin/visitas                               visitas (20 mais recentes)
 *   GET /admin/visitas?status=contestadas            visitas contestadas
 *   GET /admin/reclamacoes                           reclamações de fase (disputas)
 *
 * O que o backend não guarda (linha do tempo detalhada, endereço da visita, GPS, resumo da IA,
 * profissão do pedido) fica vazio: nada é inventado. Pedido, contrato, repasse e visita abrem no modal novo; a disputa abre o quadro antigo
 * (mesmas rotas e confirmações) ou o perfil da pessoa.
 */
import { fmt, ler } from "../ponte";
import { filaDeRepasse, FILA_DE_REPASSE } from "./visao";

/** Foto do app (User.perfil), com os nomes que cada rota usa. */
const fotoDe = (u) => u?.foto || u?.perfil || u?.profile_image || null;

const lista = (j) => (Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : Array.isArray(j?.itens) ? j.itens : []);
const tempo = (v) => { const t = new Date(String(v || "")).getTime(); return Number.isFinite(t) ? t : 0; };
const diasDesde = (v) => { const t = tempo(v); return t ? Math.max(0, Math.floor((Date.now() - t) / 86400000)) : 0; };
const nome = (p, padrao) => (p && (p.name || p.nome)) || padrao;

export const ROTAS = {
  pedidos: "/admin/listings?type=demand&pageSize=100",
  contratos: "/admin/dashboard?section=contratos&pageSize=50",
  repasses: FILA_DE_REPASSE,
  // até 100 por página (lote 2, E5); as contestadas inteiras, para nenhuma disputa ficar de fora
  visitas: "/admin/visitas?pagina=1&por_pagina=100",
  contestadas: "/admin/visitas?status=contestadas&pagina=1&por_pagina=100",
  reclamacoes: "/admin/reclamacoes",
};

/** Pedido do cliente (Demand) -> forma do protótipo. Status do banco: pendente, em andamento, concluída, cancelada. */
export function pedidoReal(d) {
  const st = d.inativado_em || d.status === "cancelada" ? "inativo" : d.status === "em andamento" || d.status === "concluída" ? "fechado" : "publicado";
  const end = d.endereco || {};
  return {
    id: "pd" + d.id, real: { tipo: "pedido", id: d.id, donoId: d.author?.user_id ?? null },
    titulo: d.title || "Pedido #" + d.id, cliente: nome(d.author, "Cliente sem nome"), cidade: [end.bairro, end.cidade].filter(Boolean).join(", "),
    prof: "", st, props: null, sug: 0, cham: Number(d.invites_count || 0), quando: fmt.dataHora(d.created_at), ord: tempo(d.created_at),
    pretende: d.price != null ? Number(d.price) : 0, texto: d.description || "",
    publicadoEm: fmt.dataHora(d.created_at),
    oculto: !!d.admin_hidden, ocultoEm: fmt.dataHora(d.admin_hidden_at),
    inativadoPor: d.inativado_em ? (d.inativado_motivo === "administracao" ? "equipe" : "inatividade") : "",
    // linha do tempo com o que o banco guarda: publicação, ocultação e inativação
    ev: [[fmt.dataHora(d.created_at), "Pedido publicado", d.created_at]]
      .concat(d.admin_hidden && d.admin_hidden_at ? [[fmt.dataHora(d.admin_hidden_at), "Pedido ocultado do match pela equipe" + (d.admin_hidden_reason ? ". Motivo: " + d.admin_hidden_reason : ""), d.admin_hidden_at]] : [])
      .concat(d.inativado_em ? [[fmt.dataHora(d.inativado_em), (d.inativado_motivo === "administracao" ? "Pedido encerrado pela equipe" : "Pedido inativado por falta de atividade") + (d.inativado_nota ? ". Nota: " + d.inativado_nota : ""), d.inativado_em]] : [])
      .filter((e) => e[0]).sort((a, b) => tempo(a[2]) - tempo(b[2])).map(([q, t]) => [q, t]),
  };
}

/** Contrato (TicketService) -> proposta do protótipo, com as colunas do status real. */
export function propostaReal(t) {
  const st = t.status === "em andamento" ? "andamento" : t.status === "concluída" ? "concluida" : t.status === "cancelada" ? "cancelada" : "pendente";
  return {
    id: "ct" + t.id, real: { tipo: "contrato", id: t.id, donoId: t.contractor?.id ?? t.provider?.id ?? null },
    titulo: "Contrato #" + t.id, pro: nome(t.provider, "Profissional sem nome"), cli: nome(t.contractor, "Cliente sem nome"), valor: Number(t.total_price || 0),
    st, via: "", quando: fmt.dataHora(t.created_at), grupos: [], fases: [], ev: [], extras: [],
  };
}

/** Fila de repasse (dashboard, seção transferencias): uma linha por fase pronta e por serviço extra pago sem repasse registrado. */
export function repassesReais(provedores) {
  const linhas = [];
  (provedores || []).forEach((p) => (p.contracts || []).forEach((c) => (c.steps || []).forEach((s) => {
    const grupo = String(s.group_label || "");
    const n = /^Grupo (\d+)/.exec(grupo);
    linhas.push({
      id: "rp" + s.id, real: { tipo: "repasse", id: s.id, contratoId: c.ticket_id },
      pag: n ? "P" + n[1] : "PU", pagDica: grupo || "Fase avulsa",
      pro: nome(p.provider || c.provider, "Profissional sem nome"), ph: fmt.ph((p.provider || c.provider)?.id), contrato: "Contrato #" + c.ticket_id,
      fotoPerfil: fotoDe(p.provider || c.provider),
      fase: s.title || "Fase #" + s.id, valor: Number(s.price || 0), ord: tempo(s.updated_at), entregue: "", conf: "pronta", prazoDias: 0, feito: "",
      prazoTxt: (s.payout_reason || "Pronta para registrar o repasse.") + (s.updated_at ? " · atualizada " + fmt.dataHora(s.updated_at) : ""),
    });
  })));
  // serviço extra pago: mesma fila, registrado como "extra" (Rafael, 07/12/2026; POST /admin/extras/:id/repasse)
  (provedores || []).forEach((p) => (p.contracts || []).forEach((c) => (c.extras || []).forEach((x) => {
    linhas.push({
      id: "rx" + x.id, real: { tipo: "extra", id: x.id, contratoId: c.ticket_id },
      pag: "EX", pagDica: "Serviço extra (fora das fases do contrato)", extra: true,
      pro: nome(p.provider || c.provider, "Profissional sem nome"), ph: fmt.ph((p.provider || c.provider)?.id), contrato: "Contrato #" + c.ticket_id,
      fotoPerfil: fotoDe(p.provider || c.provider),
      fase: "Serviço extra · " + (x.title || "sem título"), valor: Number(x.price || 0), ord: tempo(x.updated_at), entregue: "", conf: "pronta", prazoDias: 0, feito: "",
      prazoTxt: (x.payout_reason || "Serviço extra pago. Registre o repasse.") + (x.updated_at ? " · pago " + fmt.dataHora(x.updated_at) : ""),
    });
  })));
  return linhas;
}

/** Status da visita no banco -> texto para a equipe (calendário da Visão geral). */
const TEXTO_DA_VISITA: Record<string, string> = {
  pending_client_acceptance: "Esperando o cliente aceitar", awaiting_payment: "Esperando o pagamento da visita",
  reschedule_requested: "Pediram para remarcar", cancellation_requested: "Pediram para cancelar", confirmed: "Confirmada",
  completion_pending: "Marcada como feita; esperando o cliente confirmar", completed: "Realizada", cancelled: "Cancelada",
  disputed: "Contestada",
};
export function situacaoDaVisita(status: unknown): string {
  const s = String(status || "");
  return TEXTO_DA_VISITA[s] || (s ? "Outra situação (" + s + ")" : "Sem situação");
}

/** Status da visita no banco -> coluna do protótipo. */
const COL_VISITA = {
  pending_client_acceptance: "pedida", awaiting_payment: "pedida", reschedule_requested: "pedida", cancellation_requested: "pedida",
  confirmed: "confirmada", completion_pending: "confirmada", completed: "realizada", cancelled: "cancelada", disputed: "reclamacao",
};
const ALERTA_VISITA = {
  awaiting_payment: "Esperando o pagamento da visita", reschedule_requested: "Pediram para remarcar", cancellation_requested: "Pediram para cancelar",
  completion_pending: "Marcada como feita; esperando o cliente confirmar", disputed: "Contestada",
};
export function visitaReal(v) {
  const st = COL_VISITA[v.status] || "pedida";
  const quando = v.scheduled_start || v.created_at;
  return {
    id: "vs" + v.id, real: { tipo: "visita", id: v.id },
    valor: Number(v.total_price || 0) || undefined, dias: diasDesde(quando), st, quando: fmt.dataHora(v.scheduled_start) || "sem data",
    pro: nome(v.profissional, "Profissional"), cli: nome(v.cliente, "Cliente"), local: "", origem: "", alerta: ALERTA_VISITA[v.status] || "", ev: [],
  };
}

/**
 * Reclamação de fase -> disputa do protótipo (com o estado real das decisões e dos registros).
 * Validação do admin (15/12/2026):
 *   - a data vem em createdAt (o modelo é underscored sem alias); created_at fica de reserva;
 *   - aoPro é o valor_ao_profissional que o servidor gravou e avisou ao profissional;
 *   - naoExec são as fases pagas e não executadas que "Encerrar contrato" marca como devolvidas
 *     (devolucao, de GET /admin/reclamacoes), para a equipe estornar na Pagar.me.
 */
export function disputaReal(r) {
  const aberta = r.created_at ?? r.createdAt;
  return {
    id: "rc" + r.id, real: { tipo: "reclamacao", id: r.id, contratoId: r.ticket_id, donoId: r.cliente?.id ?? r.cliente_id ?? r.profissional?.id ?? null },
    tipo: "contrato", contrato: "Contrato #" + r.ticket_id, fase: r.fase?.titulo || "Fase", valor: Number(r.fase?.valor || 0),
    valorPro: r.fase?.valor_do_profissional != null ? Number(r.fase.valor_do_profissional) : undefined,
    cli: r.cliente?.nome || "Cliente", pro: r.profissional?.nome || "Profissional", aberta: fmt.data(aberta) || "data não informada", dias: diasDesde(aberta),
    motivo: r.motivo_da_disputa || "", rec: r.texto || "Sem texto.", resp: r.resposta_texto || "", sug: "",
    naoExec: (r.devolucao?.fases || []).map((f) => [f.titulo || "Fase", Number(f.valor || 0)]),
    ini: r.decisao ? {
      decisao: r.decisao, val: Number(r.valor_reembolso || 0), mot: r.decisao_motivo || "", reemb: !!r.reembolso_feito_em, rep: !!r.repasse_feito_em,
      aoPro: r.valor_ao_profissional != null ? Number(r.valor_ao_profissional) : null,
      continuar: r.continuar === false ? false : undefined, encerrado: !!r.contrato_encerrado_em,
    } : {},
  };
}
/** Visita contestada -> disputa de visita, decidida no próprio card (POST /admin/visit-disputes/:id/resolve). */
const reaisTxt = (n) => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Contestação de visita com motivo fixo (07/12/2026). O card mostra o motivo escolhido, o texto de
 * "Outro motivo" (só a equipe lê), em que pé está (com o profissional, com o cliente ou com a
 * ArqDoor), a resposta do profissional e o prazo. Visita contestada antes da regra nova não tem
 * contestação gravada: cai no texto antigo.
 */
export function respostaDaContestacao(c) {
  if (!c || !c.resposta) return "";
  let t = c.resposta_rotulo || c.resposta;
  if (c.resposta === "devolver_parte" && c.resposta_valor != null) t += ": " + reaisTxt(c.resposta_valor);
  t += ".";
  if (c.resposta === "devolver_parte" && c.cliente_aceitou === true) t += " O cliente aceitou.";
  if (c.resposta === "devolver_parte" && c.cliente_aceitou === false) t += " O cliente recusou.";
  if (c.resposta_texto) t += " Versão do profissional: " + c.resposta_texto;
  return t;
}

export function disputaDeVisita(v) {
  const c = v.contestacao || null;
  const etapa = c ? c.situacao : "com_a_arqdoor";
  const motivo = !c ? "visita" : etapa === "com_o_profissional" ? "visita_profissional" : etapa === "com_o_cliente" ? "visita_cliente" : c.motivo_da_disputa ? "visita_" + c.motivo_da_disputa : "visita";
  const rec = !c ? v.completion_dispute_reason || "Contestação sem motivo escrito."
    : c.motivo_rotulo + (c.texto ? ". Texto do cliente (só a equipe lê): " + c.texto : ".");
  return {
    id: "dv" + v.id, real: { tipo: "visita", id: v.id }, tipo: "visita", contrato: "Visita #" + v.id, fase: "Visita de " + (fmt.dataHora(v.scheduled_start) || "data não marcada"),
    valor: Number(v.total_price || 0), teto: Number(v.original_price || v.total_price || 0), pago: v.payment_status === "paid",
    cli: nome(v.cliente, "Cliente"), pro: nome(v.profissional, "Profissional"),
    aberta: fmt.data(v.completion_disputed_at || v.created_at), dias: diasDesde(v.completion_disputed_at || v.created_at), motivo,
    etapa, prazo: c && c.prazo_ate ? fmt.dataHora(c.prazo_ate) : "", motivoRotulo: c ? c.motivo_rotulo : "",
    rec, resp: respostaDaContestacao(c), sug: "", naoExec: [], ini: {},
  };
}
/** Só vira disputa a reclamação que foi para a ArqDoor ou já tem decisão (as outras ainda estão entre as partes). */
export const ehDisputa = (r) => !!(r && (r.disputa || r.situacao === "com_a_arqdoor" || r.decisao));

/** Tudo o que a tela Negócios usa, lido das rotas reais. */
export function negociosReais(quem) {
  const P = ler(quem, ROTAS.pedidos, (j) => ({ itens: lista(j).map(pedidoReal), total: Number(j?.pagination?.total ?? lista(j).length) }));
  const C = ler(quem, ROTAS.contratos, (j) => ({ itens: (j?.data?.tickets ?? []).map(propostaReal), total: Number(j?.data?.meta?.pagination?.tickets?.total ?? (j?.data?.tickets ?? []).length) }));
  const F = filaDeRepasse(quem);
  const T = { carregando: F.carregando, erro: F.erro, valor: F.ok ? repassesReais(F.valor) : undefined };
  const V = ler(quem, ROTAS.visitas, (j) => ({ itens: (j?.itens ?? []).map(visitaReal), total: Number(j?.total ?? 0), contestadas: Number(j?.contestacoes_abertas ?? 0) }));
  const VC = ler(quem, ROTAS.contestadas, (j) => (j?.itens ?? []).map(disputaDeVisita));
  const R = ler(quem, ROTAS.reclamacoes, (j) => lista(j).filter(ehDisputa).map(disputaReal));
  const todas = [P, C, T, V, VC, R];
  const erro = todas.map((x) => x.erro).filter(Boolean)[0] || "";
  return {
    pedidos: P.valor?.itens ?? [], totalPedidos: P.valor?.total ?? 0,
    propostas: C.valor?.itens ?? [], totalPropostas: C.valor?.total ?? 0,
    repasses: T.valor ?? [], repassesCortados: F.cortado,
    visitas: V.valor?.itens ?? [], totalVisitas: V.valor?.total ?? 0, totalContestadas: V.valor?.contestadas ?? 0,
    disputas: (R.valor ?? []).concat(VC.valor ?? []),
    carregando: todas.some((x) => x.carregando), erro: erro ? String(erro) : "",
    // erro de cada lista: com erro, a lista diz que não leu, em vez de "nada aqui" (lote 2, E1)
    erros: { pedidos: P.erro || "", propostas: C.erro || "", repasses: T.erro || "", visitas: V.erro || "", disputas: R.erro || VC.erro || "" },
  };
}
