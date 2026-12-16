// @ts-nocheck
/**
 * IA e regras com dados reais (07/12/2026), de rotas que já existem:
 *
 *   GET /admin/ai-uso?dias=N              gasto, chamadas e erros de cada IA, e o gasto por dia
 *   GET /admin/ai-painel?dias=N           conversas por tipo e por dia, quem mais usa, teste sem conta e contas com teto
 *   GET /admin/ai-conversas               lista das conversas (100 mais recentes)
 *   GET /admin/ai-conversas/:id           a conversa inteira
 *   GET /admin/ai-settings/ajustes        cada IA: ligada, modelo, esforço, tamanho, teto, instruções e histórico
 *   PUT /admin/ai-settings/ajustes/:tipo  salva a ficha de uma IA (fica no registro do painel)
 *   PUT /admin/ai-tetos-por-conta         padrão de gasto por tipo de conta
 *   PUT /admin/ai-conta/:id/teto          teto próprio de uma conta
 *
 * Fora daqui por ordem do Rafael: chaves de API (nem lidas, nem mostradas). Nada aqui mexe com dinheiro.
 */
import { ler, api, esquecer } from "../ponte";

/** Quem falou, como o painel mostra: a IA, um cartão aberto na conversa ou a pessoa. Exportada para teste. */
export const autorDaFala = (de: unknown, nome: string) => (de === "ia" ? "IA" : de === "cartao" ? "Cartão" : nome);

export const MODELO_ROTULO = { "claude-haiku-5-5": "Haiku 5.5", "claude-sonnet-5-5": "Sonnet 5.5", "claude-opus-5-5": "Opus 5.5" };
export const MODELO_CHAVE = Object.fromEntries(Object.entries(MODELO_ROTULO).map(([k, v]) => [v, k]));
/** Modelo que vale quando o admin não escolheu: o mesmo padrão do servidor (ajustesDaIA.js). */
export const MODELO_PADRAO = "claude-sonnet-5-5";

/** Grupo de cada IA na ficha (cliente, profissional, automática ou painel). */
export const GRUPO_DA_IA = {
  pedido: "cliente", proposta: "profissional", contrato: "profissional", perfil: "profissional", revisao: "profissional",
  resumo_pro: "auto", fases: "auto", classificacao: "auto", escolha: "auto",
  analise_cliente: "painel", analise_profissional: "painel", analise_perguntas: "painel",
};
/** Rótulo das conversas de cada tipo (o mesmo do protótipo). */
export const ROTULO_DA_CONVERSA = { pedido: "IA de pedido", proposta: "IA de proposta", perfil: "IA de perfil", contrato: "Texto do orçamento" };

export const uso = (quem, dias) => ler(quem, "/admin/ai-uso?dias=" + dias, (j) => j?.uso ?? null);
export const painelDaIA = (quem, dias) => ler(quem, "/admin/ai-painel?dias=" + dias, (j) => j?.painel ?? null);
export const ajustes = (quem) => ler(quem, "/admin/ai-settings/ajustes", (j) => (Array.isArray(j?.ajustes) ? j.ajustes : []));
export const conversas = (quem) => ler(quem, "/admin/ai-conversas?pagina=1&por_pagina=100", (j) => ({ total: Number(j?.total ?? 0), itens: Array.isArray(j?.conversas) ? j.conversas : [] }));
export const conversa = (quem, id) => ler(quem, "/admin/ai-conversas/" + id, (j) => j?.conversa ?? null);

/** Nome curto de quem conversou: a pessoa, ou "Visitante" e 4 letras do número da conversa. */
export function participante(c) {
  if (c?.pessoa?.nome) return String(c.pessoa.nome);
  if (c?.pessoa?.id) return "Conta #" + c.pessoa.id;
  return "Visitante " + Number(c?.id || 0).toString(16).padStart(4, "0").slice(-4);
}

const doisDig = (n) => String(n).padStart(2, "0");
/** "hoje 13:32", "ontem 22:04" ou "03/12 21:31", como no protótipo. */
export function quando(v, agora = new Date()) {
  const d = new Date(String(v || ""));
  if (Number.isNaN(d.getTime())) return "";
  const hora = doisDig(d.getHours()) + ":" + doisDig(d.getMinutes());
  const dia0 = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dif = Math.round((dia0(agora) - dia0(d)) / 86400000);
  if (dif === 0) return "hoje " + hora;
  if (dif === 1) return "ontem " + hora;
  return doisDig(d.getDate()) + "/" + doisDig(d.getMonth() + 1) + " " + hora;
}
export const hora = (v) => { const d = new Date(String(v || "")); return Number.isNaN(d.getTime()) ? "" : doisDig(d.getHours()) + ":" + doisDig(d.getMinutes()); };

/** O que a IA fez por trás de uma resposta, em texto (bastidores e sinais gravados na conversa). */
export function porTras(m) {
  const partes = [];
  if (m?.bastidores) partes.push("Bastidores:\n" + JSON.stringify(m.bastidores, null, 2));
  if (m?.sinais) partes.push("Sinais:\n" + JSON.stringify(m.sinais, null, 2));
  return partes.length ? partes.join("\n\n") : "Nada gravado por trás desta resposta.";
}

/** Salva a ficha de uma IA e relê a lista. */
export async function salvarAjuste(tipo, corpo) {
  const r = await api("PUT", "/admin/ai-settings/ajustes/" + encodeURIComponent(tipo), corpo);
  esquecer("/admin/ai-settings/ajustes");
  return r;
}
export async function salvarPadroes(corpo) {
  const r = await api("PUT", "/admin/ai-tetos-por-conta", corpo);
  esquecer("/admin/ai-painel");
  return r;
}
export async function salvarTetoDaConta(id, corpo) {
  const r = await api("PUT", "/admin/ai-conta/" + id + "/teto", corpo);
  esquecer("/admin/ai-painel");
  return r;
}

/* ------------------------------------------------------------------ montagem para a tela */

const DIAS_SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const SAIDA_DA_IA = {
  pedido: "Pedidos montados", proposta: "Propostas montadas", contrato: "Textos escritos", perfil: "Perfis montados", revisao: "Textos melhorados",
  resumo_pro: "Resumos adaptados", fases: "Explicações", classificacao: "Profissões marcadas", escolha: "Notas dadas",
  analise_cliente: "Perfis de cliente", analise_profissional: "Perfis de profissional", analise_perguntas: "Respostas",
};
const isoDia = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const nomeCurto = (n) => String(n || "").replace(/\s*\([^)]*\)\s*$/, "");

/**
 * Tudo o que a tela IA usa, no formato das listas do protótipo, a partir das rotas reais.
 * `nB` e `porHora` vêm do período escolhido; `aberta` é o id da conversa aberta (ou null).
 */
export function iaReal(quem, { nB, porHora, aberta, agora = new Date() }) {
  const dias = porHora ? 1 : nB;
  const U = uso(quem, dias);
  const U30 = uso(quem, 30);
  const P = painelDaIA(quem, dias);
  const P30 = painelDaIA(quem, 30);
  const A = ajustes(quem);
  const C = conversas(quem);
  const carregando = [U, U30, P, P30, A, C].some((x) => x.carregando);
  const erro = [U, U30, P, P30, A, C].map((x) => x.erro).filter(Boolean)[0] || "";
  const u = U.valor, u30 = U30.valor, p = P.valor, p30 = P30.valor, lista = A.valor || [], cs = C.valor?.itens || [];

  // série: gasto por dia (ai-uso) e conversas por dia (ai-painel); "Hoje" é por hora, só das conversas
  const custoDia = Object.fromEntries((u?.por_dia || []).map((x) => [x.dia, Number(x.custo_usd || 0)]));
  const convDia = p?.conversas?.por_dia || {};
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const serie = porHora
    ? (p?.conversas?.por_hora_hoje || Array.from({ length: 24 }, (_, h) => ({ hora: h, conversas: 0, custo_usd: 0 }))).map((x) => ({
      v: Number(x.custo_usd || 0), conv: Number(x.conversas || 0), rotulo: String(x.hora).padStart(2, "0") + "h", longo: String(x.hora).padStart(2, "0") + "h" }))
    : Array.from({ length: nB }, (_, i) => {
      const d = new Date(hoje); d.setDate(hoje.getDate() - (nB - 1 - i));
      const k = isoDia(d), dd = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
      return { v: custoDia[k] || 0, conv: Number(convDia[k] || 0), rotulo: nB <= 7 ? DIAS_SEM[d.getDay()] : dd, longo: DIAS_SEM[d.getDay()] + " " + dd };
    });

  // por IA (gasto no período) e saúde (falhas sobre chamadas)
  const tipos = (u?.tipos || []).filter((t) => Number(t.custo_usd) > 0 || Number(t.chamadas) > 0);
  const nomeDe = Object.fromEntries(lista.map((a) => [a.tipo, nomeCurto(a.nome)]));
  const chamadas = tipos.reduce((t, x) => t + Number(x.chamadas || 0), 0);
  const falhas = tipos.reduce((t, x) => t + Number(x.erros || 0), 0);

  // conversas: tuplas do protótipo [tipo, rótulo, [quem], minutos atrás, quando, concluiu, extra, mensagens]
  const det = aberta ? conversa(quem, aberta) : null;
  const CONVERSAS = cs.map((c) => {
    const nome = participante(c);
    const ultima = new Date(String(c.ultima_em || c.criada_em || "")).getTime();
    let msgs = [];
    if (det?.valor && String(det.valor.id) === String(c.id)) {
      // linha de cartão aberto na conversa: "Cartão", não o nome da pessoa (E1, 08/12/2026)
      msgs = (det.valor.mensagens || []).map((m) => [autorDaFala(m.de, nome), hora(m.em), String(m.texto || ""), m]);
    }
    const ult = c.ultima_mensagem;
    msgs.id = c.id;
    msgs.n = msgs.length || Number(c.mensagens_total || 0);
    msgs.custo = Number(c.custo_usd || 0);
    msgs.previa = ult ? autorDaFala(ult.de, nome) + ": " + ult.texto : c.primeira_mensagem ? nome + ": " + c.primeira_mensagem : "";
    msgs.carregando = Boolean(aberta && String(aberta) === String(c.id) && det?.carregando);
    const extra = c.publica && c.conta ? ["a conta criada", 0] : "";
    return ["ia", ROTULO_DA_CONVERSA[c.tipo] || nomeDe[c.tipo] || c.tipo, [nome], Number.isFinite(ultima) ? Math.max(0, Math.round((agora.getTime() - ultima) / 60000)) : 0,
      quando(c.ultima_em || c.criada_em, agora), c.com_resultado ? "sim" : "nao", extra, msgs];
  });

  // fichas: [id, nome, grupo, onde, modelo, esforço, máx tokens, teto/dia, usos 30d, gasto 30d, rótulo das conversas, saída, instruções, extra, usuários, saídas]
  const uso30 = Object.fromEntries((u30?.tipos || []).map((t) => [t.tipo, t]));
  const pessoas30 = p30?.pessoas_por_tipo || {};
  const porTipo30 = p30?.conversas?.por_tipo || {};
  const serieTipo = u30?.por_dia_tipo || {};
  const DIR = lista.map((a) => {
    const aj = a.ajuste || {}, pd = a.padroes || {};
    const conversa = ["pedido", "proposta", "perfil"].includes(a.tipo) ? ROTULO_DA_CONVERSA[a.tipo] : "";
    const USU = (pessoas30[a.tipo] || []).map((x) => [x.nome || "Conta #" + x.id, x.tipo, Number(x.conversas || 0), Number(x.custo_usd || 0)]);
    const SAI = conversa ? CONVERSAS.filter((c) => c[1] === conversa).slice(0, 6).map((c) => [c[4], c[2][0], c[7].previa || "Conversa", c[5] === "sim" ? "Montou o resultado." : "Ainda sem resultado montado.", c[5]]) : [];
    const pt = porTipo30[a.tipo];
    SAI.pct = pt && pt.total ? Math.round((pt.com_resultado / pt.total) * 100) + "%" : null;
    const DIARIO = Array.from({ length: 14 }, (_, i) => { const d = new Date(hoje); d.setDate(hoje.getDate() - (13 - i)); return { k: isoDia(d), d }; })
      .map(({ k, d }) => ({ v: Number(serieTipo[k]?.[a.tipo] || 0), dia: String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") }));
    const linha = [a.tipo, nomeCurto(a.nome), GRUPO_DA_IA[a.tipo] || "auto", a.onde || "", aj.modelo ? MODELO_ROTULO[aj.modelo] || aj.modelo : "padrao",
      aj.esforco || pd.esforco || "medium", Number(aj.max_tokens || pd.max_tokens || 8000), Number(aj.teto_diario_usd ?? pd.teto_diario_usd ?? 0),
      Number(uso30[a.tipo]?.chamadas || 0), Number(uso30[a.tipo]?.custo_usd || 0), conversa, SAIDA_DA_IA[a.tipo] || "Saídas",
      aj.instrucoes || a.padrao || "", aj.extra || "", USU, SAI];
    linha.diario = DIARIO;
    linha.ajuste = aj;
    linha.padroes = pd;
    // piso de Sonnet no servidor: Haiku nesta IA vira Sonnet (B10)
    linha.pisoSonnet = !!a.piso_sonnet;
    linha.historico = a.historico || [];
    return linha;
  });
  const ligadas = Object.fromEntries(lista.map((a) => [a.tipo, a.ajuste?.ligada !== false]));

  // limites por conta (em centavos de dólar, como o protótipo)
  const cent = (v) => Math.round(Number(v || 0) * 100);
  const pad = p30?.padroes || null;
  const lim = pad ? { cliente: { dia: cent(pad.cliente?.dia), mes: cent(pad.cliente?.mes) }, profissional: { dia: cent(pad.profissional?.dia), mes: cent(pad.profissional?.mes) } } : null;
  const BASE = (p30?.contas || []).map((c) => {
    const ind = c.individual;
    const padT = pad?.[c.tipo] || { dia: 0, mes: 0 };
    const linha = [c.nome || "Conta #" + c.id, c.tipo === "profissional" ? "profissional" : "cliente", !ind,
      ind ? cent(ind.dia ?? padT.dia) : 0, ind ? cent(ind.mes ?? padT.mes) : 0, ind?.motivo || "", cent(c.gasto_dia), cent(c.gasto_mes)];
    linha.id = c.id;
    return linha;
  });

  return {
    carregando, erro, serie, tipos, nomeDe, chamadas, falhas, total: Number(p?.conversas?.total || 0), comResultado: Number(p?.conversas?.com_resultado || 0),
    teste: p?.teste || null, CONVERSAS, DIR, ligadas, lim, BASE, detalheErro: det?.erro || "",
  };
}
