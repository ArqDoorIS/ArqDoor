// @ts-nocheck
/**
 * Perfil profissional e Perfil cliente com dados reais (remake, parte 2). Monta, a partir das rotas que já
 * existem, as mesmas estruturas que o protótipo usava (DD_BASE, UA_D, punições, denúncias, documentos).
 */
import { api, esquecer, fmt, ler } from "../ponte";
import { ehFaseDeAssinatura, formatPhoneBr } from "../../utils";
import { cadastro, denuncias, documentos, fichaDaPessoa, operacoes, punicoes } from "./pessoas";
import { viaDaOrigem } from "./detalhes";
import { formaDe } from "./financeiro";

const fmtCpf = (c) => (c && c.length === 11 ? c.slice(0, 3) + "." + c.slice(3, 6) + "." + c.slice(6, 9) + "-" + c.slice(9) : c || "Não cadastrado");
const fmtCnpj = (c) => (c && c.length === 14 ? c.slice(0, 2) + "." + c.slice(2, 5) + "." + c.slice(5, 8) + "/" + c.slice(8, 12) + "-" + c.slice(12) : c || "Não cadastrado");
const fmtCep = (c) => (c && c.length === 8 ? c.slice(0, 5) + "-" + c.slice(5) : c || "");
const simNao = (b) => (b ? "Sim" : "Não");
const PREF = { per_step: "Por fase", at_end: "No fim", custom: "Personalizado" };
const ENTRADA = { local: "E-mail e senha", google: "Google", apple: "Apple" };
const seg = (s) => {
  const n = Number(s) || 0;
  return n >= 60 ? Math.floor(n / 60) + " min " + String(Math.round(n % 60)).padStart(2, "0") + " s" : Math.round(n) + " s";
};

/** Carrega tudo o que a tela precisa. `papel`: "profissional" ou "cliente". Sem id, devolve o estado vazio. */
export function perfilReal(quem, id, papel) {
  if (!id) return { semId: true, carregando: false };
  const C = cadastro(quem, id);
  const F = fichaDaPessoa(quem, id);
  const revisor = !!quem.__revisor;
  const P = revisor ? { ok: true, carregando: false, erro: null, valor: [] } : punicoes(quem, id);
  const D = revisor ? { ok: true, carregando: false, erro: null, valor: [] } : denuncias(quem, id);
  const DOC = documentos(quem, id);
  const c = C.ok ? C.valor : null;
  const a = c?.account || {};
  const pr = c?.provider || {};
  const lo = c?.location || {};
  const ficha = F.ok ? F.valor?.ficha : null;
  const dossie = F.ok ? F.valor?.dossie : null;
  const nome = a.name || (!!C.erro ? "Conta não encontrada" : "Carregando…");
  const cidade = lo.city ? lo.city + (lo.state ? ", " + lo.state : "") : "sem cidade";
  const ehPro = a.type === "prestador" || papel === "profissional";

  const cab = {
    nome, sigla: fmt.sigla(nome), fotoPerfil: a.foto || null, ph: fmt.ph(id), cidade,
    l1: (ehPro ? "Profissional" : "Cliente") + (pr.profession ? " · " + pr.profession : ""),
    l2: cidade, l3: a.created_at ? "Conta desde " + fmt.data(a.created_at) : "", l4: ficha?.ultimo_acesso ? "Último acesso " + fmt.relativo(ficha.ultimo_acesso) : "",
    // selo de verificado (is_verified) decide; perfil_completo não é critério (Rafael, 07/12/2026)
    selo: a.suspended ? "Suspensa" : ehPro ? (a.is_verified ? "Verificado" : "Em habilitação") : a.is_active === false ? "Inativa" : "Cliente",
    seloCor: a.suspended ? "#F87171" : a.is_verified ? "#7EE0B0" : "#F5B84B",
    erro: !!C.erro ? String(C.erro?.message || C.erro || "") : "",
  };
  cab.seloEstilo = "padding: 3px 10px; border-radius: 999px; background: rgba(255,255,255,0.06); font-size: 12px; font-weight: 700; color: " + cab.seloCor;

  // [chave, rótulo, valor, editável (1 texto, 2 lista, 0 não), cor]
  const dd = [
    ["Contato", [["whats", "WhatsApp", a.phone ? formatPhoneBr(a.phone) : "Não cadastrado", 1], ["email", "E-mail", a.email || "", 1], ["emailv", "E-mail verificado", simNao(a.is_email_verified), 2, a.is_email_verified ? "#7EE0B0" : "#F5B84B"], ["entrada", "Entrada", ENTRADA[a.auth_provider] || a.auth_provider || "", 0], ["acesso", "Último acesso", ficha?.ultimo_acesso ? fmt.relativo(ficha.ultimo_acesso) : "sem registro", 0]]],
    ["Identificação", [["nome", "Nome", a.name || "", 1], ["tipo", "Tipo de conta", ehPro ? "Profissional (prestador)" : "Cliente (contratante)", 2], ["cpf", "CPF", fmtCpf(a.cpf), 1], ["cnpj", "CNPJ", fmtCnpj(a.cnpj), 1], ["nasc", "Nascimento", a.birth ? a.birth.split("-").reverse().join("/") : "Não informado", 1], ["genero", "Gênero", a.gender || "Não informado", 1]]],
    ["Endereço", [["rua", "Rua e número", [lo.street, lo.number].filter(Boolean).join(", ") || "Não informado", 0], ["bairro", "Bairro", lo.neighborhood || "Não informado", 1], ["cidade", "Cidade", cidade, 0], ["cep", "CEP", fmtCep(lo.cep) || "Não informado", 1], ["tipoend", "Tipo do endereço", lo.typeLocation || "Residencial", 0], ["coord", "Coordenadas", lo.latitude != null ? String(lo.latitude) + ", " + String(lo.longitude) : "Não informadas", 0]]],
    ...(ehPro ? [["Trabalho", [["prof", "Profissão", pr.profession || "Não informada", 1], ["pref", "Preferência de pagamento", PREF[pr.payment_preference] || pr.payment_preference || "Não informada", 0], ["sobre", "Sobre", pr.about || "Não informado", 0]]]] : []),
    ["Conta", [["completo", "perfil_completo (campo técnico: só o onboarding do site grava; o app só lê; não conta para a habilitação)", a.perfil_completo ? "Sim" : "Não", 2], ["verif", "Verificado", simNao(a.is_verified), 0, a.is_verified ? "#7EE0B0" : "#F5B84B"], ["comun", "Comunicados por e-mail", a.comunicados_descadastrado_em ? "Descadastrado em " + fmt.data(a.comunicados_descadastrado_em) : "Recebe", 0], ["ativa", "Conta ativa", simNao(a.is_active), 2], ["oculta", "Conta oculta", simNao(a.is_hidden), 2], ["senha", "Senha", a.password_configured ? "Definida" : "Não definida", 0], ["susp", "Suspensa", simNao(a.suspended), 0, a.suspended ? "#F87171" : undefined]]],
    ["Origem", [["criada", "Conta criada", a.created_at ? fmt.dataHora(a.created_at) : "", 0], ["origem", "Origem", ficha?.origem || "sem registro", 0], ["ph", "Código no PostHog", fmt.ph(id), 0, "#7AA7FF"], ["fatos", "Fatos que a IA lê", dossie?.fatos ? String(dossie.fatos.length) : "0", 0]]],
  ];

  const uso = ficha?.uso_do_app;
  const ua = {
    ph: fmt.ph(id), sessoes: uso ? String(uso.sessoes) : "0", tempo: uso?.tempo_medio_seg ? seg(uso.tempo_medio_seg) : "sem dado", ultimo: uso?.ultimo_evento ? fmt.relativo(uso.ultimo_evento) : "sem registro",
    telas: uso?.telas?.length ? uso.telas.slice(0, 6) : [["sem dado de telas", 0]],
    botoes: uso?.botoes?.length ? uso.botoes.slice(0, 4) : [],
    horas: uso?.horas?.length === 24 ? uso.horas : new Array(24).fill(0),
    atividade: [["Pedidos", ficha?.pedidos || []], ["Propostas", ficha?.propostas || []], ["Pagamentos", ficha?.pagamentos || []]].map(([t, itens]) => [t, itens.slice(0, 4).map((x) => [x.titulo + (x.sub ? " · " + x.sub : ""), x.campos?.Situação || x.campos?.Status || ""])]),
    sinais: (ficha?.sinais || []).slice(0, 6).map((s) => [s.sinal, s.valor, s.prova]),
    nFatos: dossie?.fatos?.length || 0,
    fatos: (dossie?.fatos || []).slice(-8).map((f) => [f.tipo, f.texto]),
  };

  const NIVEIS = ["aviso", "fora_do_algoritmo", "congelada", "banida"];
  const pun = (P.ok ? P.valor : []).filter((p) => NIVEIS.includes(p.nivel)).map((p) => ({
    id: p.id, nivel: p.nivel, motivo: p.motivo || "", nota: p.nota_interna || "", val: p.valido_ate ? fmt.data(p.valido_ate) : "",
    validoAte: p.valido_ate || null, vencida: !!p.valido_ate && !p.revogada_em && new Date(String(p.valido_ate)).getTime() < Date.now(), quando: fmt.dataHora(p.created_at || p.createdAt || p.criado_em), revogada: p.revogada_em ? fmt.dataHora(p.revogada_em) : null, visto: !!p.visto_em,
  }));
  const den = (D.ok ? D.valor : []).map((d) => ({ situacao: d.situacao, motivo: d.motivo_rotulo, quando: fmt.dataHora(d.created_at ?? d.createdAt) }));
  const docs = DOC.ok ? DOC.valor : [];

  // erro de leitura não vira lista vazia (validação do admin, lote 2, E1): a tela mostra o erro e "?"
  const erroDe = (L) => (L.erro ? String(L.erro?.message || L.erro) : "");
  return {
    semId: false, carregando: C.carregando, fichaCarregando: F.carregando, fichaErro: F.erro ? String(F.erro?.message || F.erro) : null, cab, dd, ua, pun, den, docs, a, pr, lo, ficha, dossie, ehPro,
    punicoesCarregadas: P.ok,
    punErro: erroDe(P), denErro: erroDe(D), docsErro: erroDe(DOC),
  };
}

/**
 * Último dia da punição ("AAAA-MM-DD"): hoje em São Paulo mais `dias`. O servidor lê o dia como
 * fim do dia em Brasília (23:59:59-03:00). Antes saía do dia em UTC: das 21h à meia-noite de São
 * Paulo já era o dia seguinte e a punição valia um dia a mais (lote 3, B5).
 */
export function diaDaValidade(dias, agora = new Date()) {
  const hoje = agora.toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const d = new Date(hoje + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + Number(dias));
  return d.toISOString().slice(0, 10);
}

/** Ações da conta, todas em rotas existentes. Atualiza os dados da tela depois. */
export const acoesDaConta = (id) => ({
  async aplicarPunicao({ nivel, motivo, nota, dias }) {
    let valido_ate = null;
    if (dias) valido_ate = diaDaValidade(dias);
    await api("POST", "/admin/users/" + id + "/punicoes", { nivel, motivo, nota_interna: nota || null, valido_ate });
    esquecer("/admin/users/" + id);
  },
  async revogarPunicao(pid) {
    await api("DELETE", "/admin/users/" + id + "/punicoes/" + pid);
    esquecer("/admin/users/" + id);
  },
  async suspender(suspender, motivo) {
    await api("POST", "/admin/users/" + id + "/suspend", { suspended: suspender, reason: motivo });
    esquecer("/admin/users/" + id);
  },
  async verificar() {
    await api("POST", "/admin/users/" + id + "/verify", { verified: true });
    esquecer("/admin/users/" + id);
  },
  async foraDosDados(fora) {
    await api("PUT", "/admin/users/" + id + "/fora-dos-dados", { fora });
    esquecer("/admin/users/" + id);
    esquecer("/admin/analise/pessoas");
  },
  async salvarCadastro(corpo) {
    await api("PATCH", "/admin/users/" + id + "/profile", corpo);
    esquecer("/admin/users/" + id);
  },
  /** DELETE /admin/users/:id: o backend recusa se houver visita ativa ou histórico financeiro. */
  async excluir() {
    await api("DELETE", "/admin/users/" + id);
    esquecer("/admin/analise/pessoas");
  },
  async decidirDocumento(docId, aprovar, motivo) {
    await api("POST", "/admin/documents/" + docId + "/review", { aprovar, motivo: motivo || undefined });
    esquecer("/admin/documents");
  },
});

/**
 * Campos editados no "Dados e Histórico" -> corpo do PATCH /admin/users/:id/profile. `motivo` é o
 * "Motivo da alteração" que a tela exige: vai junto e fica na auditoria (lote 2, E8).
 */
export function corpoDoCadastro(r, motivo?) {
  const account = {}, provider = {}, location = {};
  const dig = (v) => String(v || "").replace(/\D/g, "");
  if ("nome" in r) account.name = r.nome;
  if ("email" in r) account.email = r.email;
  if ("whats" in r) account.phone = dig(r.whats) || null;
  if ("cpf" in r) account.cpf = dig(r.cpf) || null;
  if ("cnpj" in r) account.cnpj = dig(r.cnpj) || null;
  if ("nasc" in r) { const m = String(r.nasc).match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (m) account.birth = m[3] + "-" + m[2] + "-" + m[1]; }
  if ("genero" in r) account.gender = r.genero;
  if ("emailv" in r) account.is_email_verified = r.emailv === "Sim";
  if ("tipo" in r) account.type = /Profissional/.test(r.tipo) ? "prestador" : "contratante";
  if ("completo" in r) account.perfil_completo = r.completo === "Sim";
  if ("ativa" in r) account.is_active = r.ativa === "Sim";
  if ("oculta" in r) account.is_hidden = r.oculta === "Sim";
  if ("prof" in r) provider.profession = r.prof;
  if ("bairro" in r) location.neighborhood = r.bairro;
  if ("cep" in r) location.cep = dig(r.cep) || null;
  const m = String(motivo || "").trim();
  return { ...(Object.keys(account).length ? { account } : {}), ...(Object.keys(provider).length ? { provider } : {}), ...(Object.keys(location).length ? { location } : {}), ...(m ? { motivo: m } : {}) };
}

/** Conversas da pessoa (GET /admin/users/:id/operations) no formato do protótipo: [tipo, participantes, quando, [situação, cor], mensagens, rótulo, nº de mensagens, id da conversa]. Aqui só vem a última mensagem; a conversa inteira é lida ao abrir (GET /admin/conversations/:id/messages). */
export function conversasReais(quem, id) {
  if (!id) return { conv: [], papel: {}, contratos: [] };
  const O = operacoes(quem, id);
  const d = O.ok ? O.valor : null;
  const papel = {};
  const conv = (d?.conversations ?? []).map((c) => {
    const parts = (c.participants ?? []).filter(Boolean);
    parts.forEach((p) => { if (p.name) papel[p.name] = p.is_admin ? "equipe" : p.type === "prestador" ? "profissional" : "cliente"; });
    const nomes = parts.filter((p) => !p.is_admin).map((p) => p.name || "Sem nome");
    const tipo = c.is_admin_thread ? "admin" : "normal";
    const sit = c.active_contracts_count ? ["Contrato em andamento", "#7EE0B0"] : c.is_negotiation ? ["Em negociação", "#7AA7FF"] : ["Conversa", "#A9A59F"];
    const msgs = c.last_message_preview ? [["Última mensagem", fmt.dataHora(c.last_message_at), c.last_message_preview]] : [["Sem mensagens", "", ""]];
    return [tipo, nomes.length ? nomes : ["Sem nome"], fmt.relativo(c.last_message_at), sit, msgs, undefined, c.message_count, c.conversation_id ?? null];
  });
  const contratos = (d?.conversations ?? []).flatMap((c) => c.contracts ?? []);
  return { conv, papel, contratos, resumo: d?.summary ?? null, carregando: O.carregando, erro: O.erro ? String(O.erro?.message || O.erro) : "" };
}

/**
 * Contratos e repasses da pessoa, lidos de GET /admin/users/:id/operations (só o que está gravado no
 * nosso banco; nada aqui fala com a Pagar.me). Formato do quadro de propostas do protótipo:
 * { id, titulo, pro, cli, valor, st, via, quando, grupos [[nome, valor, pago]], fases [[nome, valor]], ev [[quando, texto]] }.
 */
export function contratosReais(quem, id) {
  if (!id) return { props: [], reps: [], cancelados: 0, carregando: false };
  const O = operacoes(quem, id);
  const d = O.ok ? O.valor : null;
  const props = [];
  const reps = [];
  let cancelados = 0;
  (d?.conversations ?? []).forEach((c) => {
    (c.contracts ?? []).forEach((k) => {
      const status = String(k.status || "").toLowerCase();
      if (status === "cancelada") { cancelados += 1; return; }
      const fasesRaw = (k.steps ?? []).filter((s) => !ehFaseDeAssinatura(s));
      // o grupo da fase de assinatura (valor zero) não é pagamento: contado, deixava "2 de 3 pagos" e
      // punha contrato todo pago em "Assinada · falta pagar" (validação do admin, passada no staging, 15/12/2026)
      const assinaturas = new Set((k.steps ?? []).filter((s) => ehFaseDeAssinatura(s)).map((s) => "step-" + s.id));
      const grupos = (k.groups ?? []).filter((g) => g.label !== "Assinatura" && !assinaturas.has(g.key)).map((g) => [g.label || "Obra toda", Number(g.total_amount) || 0, g.steps_count > 0 && g.financially_cleared_steps_count >= g.steps_count]);
      const todosPagos = grupos.length > 0 && grupos.every((g) => g[2]);
      const st = status.startsWith("conclu") ? "finalizada" : status === "em andamento" ? (todosPagos ? "paga" : "assinada") : "enviada";
      const ev = [[fmt.dataHora(k.created_at), "Contrato criado"]];
      if (k.latest_document?.signed) ev.push([fmt.dataHora(k.latest_document.date), "Contrato assinado"]);
      fasesRaw.forEach((s) => { if (s.payout_paid_at) ev.push([fmt.dataHora(s.payout_paid_at), "Repasse registrado: " + (s.title || "fase")]); });
      props.push({
        id: "c" + k.id, titulo: "Contrato #" + k.id, pro: k.provider?.name || "Profissional", cli: k.contractor?.name || "Cliente",
        valor: Number(k.total_price) || 0, st, via: viaDaOrigem(k.origem), quando: fmt.relativo(k.updated_at || k.created_at),
        grupos: grupos.length ? grupos : [["Obra toda", Number(k.total_price) || 0, false]],
        fases: fasesRaw.map((s) => [s.title || "Fase", Number(s.price) || 0]), ev,
      });
      fasesRaw.forEach((s) => {
        const feito = s.payout_status === "pago" || s.payout_status === "manual";
        if (!feito && !s.payout_ready && !s.payout_status) return;
        reps.push({
          // o que foi registrado ao profissional (feita) ou o que falta liberar a ele, pela conta do registro
          valor: Number(feito ? (s.payout_recorded_amount || s.original_price || s.price) : (s.ready_payout_amount ?? s.payout_left_amount ?? s.original_price ?? s.price)) || 0, contrato: "Contrato #" + k.id, fase: s.title || "Fase",
          st: s.payout_status === "processando" ? "Processando" : s.payout_reason || "A repassar",
          feito: feito ? fmt.data(s.payout_paid_at) || "registrado" : null,
        });
      });
    });
  });
  return { props, reps, cancelados, carregando: O.carregando, erro: O.erro ? String(O.erro?.message || O.erro) : "" };
}

/** Pedidos da cliente a partir da ficha (GET /admin/analise/pessoas/:id): título, situação e ofertas. */
export function pedidosDaFicha(ficha) {
  return ((ficha && ficha.pedidos) || []).map((x, i) => {
    const sit = String((x.campos && x.campos["Situação"]) || "").toLowerCase();
    const ofertas = Number((x.campos && x.campos["Ofertas"]) || 0);
    const st = sit.startsWith("cancel") ? "inativo" : sit.startsWith("conclu") || sit === "em andamento" ? "fechado" : ofertas > 0 ? "propostas" : "publicado";
    const quando = String(x.sub || "").replace(/^publicado\s*/, "").split(" · ")[0];
    return { id: "p" + i, demandId: x.id ?? null, titulo: x.titulo || "Pedido", cliente: "", cidade: "", prof: (x.campos && x.campos["Feito com"]) === "IA" ? "Montado com a IA" : "Montado à mão",
      st, props: ofertas, sug: 0, cham: Number((x.campos && x.campos["Convites"]) || 0), quando, pretende: 0,
      montadoEm: quando, publicadoEm: quando, propostaEm: "", texto: x.sub || "", ev: [[quando, "Pedido publicado"]] };
  });
}

/**
 * Meio do pagamento como a tela mostra. O banco grava "PIX" num lugar e "pix" em outro (e
 * "credit_card" ou "CREDIT_CARD"): a leitura normaliza pela mesma regra do Financeiro (lote 3, B3).
 */
export const meioDoPagamento = (m) => ({ pix: "Pix", cartao: "Cartão de crédito" })[formaDe(m)] || (m ? String(m) : "");

/** Pagamentos e dinheiro protegido da pessoa, fase a fase, a partir dos contratos (nosso banco). */
export function pagamentosReais(quem, id) {
  if (!id) return { pagou: [], escrow: [], erro: "" };
  const O = operacoes(quem, id);
  const d = O.ok ? O.valor : null;
  const vistos = new Set();
  const pagou = [];
  const escrow = [];
  (d?.conversations ?? []).forEach((c) => (c.contracts ?? []).forEach((k) => {
    const nome = "Contrato #" + k.id;
    const abertaReclamacao = (k.reclamacoes ?? []).some((r) => !/encerr|resolvid|decidid/i.test(String(r.situacao || r.status || "")));
    // número da fase sem contar a fase de assinatura ("Fase 1" é a primeira fase da obra)
    let numero = 0;
    (k.steps ?? []).forEach((s) => {
      if (!ehFaseDeAssinatura(s)) numero += 1;
      const p = s.latest_payment;
      if (p && p.paid_at && !vistos.has(p.id)) {
        vistos.add(p.id);
        pagou.push([fmt.dataHora(p.paid_at), nome, s.group_label ? "Grupo · " + s.group_label : s.title || "Fase", Number(p.amount) || 0, meioDoPagamento(p.method), "c" + k.id, p.paid_at]);
      }
      if (ehFaseDeAssinatura(s) || !s.is_financially_cleared) return;
      const feito = s.payout_status === "pago" || s.payout_status === "manual" || String(s.status || "").toLowerCase() === "concluido";
      // payout_status manda: reembolsada e repasse parcial não são "liberada ao profissional" (D5)
      const est = s.payout_status === "reembolsado" ? "reembolsada" : s.payout_status === "ajuste" || s.payout_status === "parcial" ? "ajuste" : feito ? "concluida" : abertaReclamacao ? "disputa" : "naoiniciada";
      escrow.push([nome, "Fase " + numero + " · " + (s.title || "fase"), Number(s.price) || 0, est]);
    });
  }));
  pagou.sort((a, b) => String(a[6]).localeCompare(String(b[6])));
  return { pagou: pagou.map((x) => x.slice(0, 6)), escrow, carregando: O.carregando, erro: O.erro ? String(O.erro?.message || O.erro) : "" };
}

/** Impulsionamento do profissional (GET /admin/impulsionamento/profissionais/:id) e as regras ativas. */
export function impulsoReal(quem, id) {
  if (!id) return { ok: false, carregando: false };
  const P = ler(quem, "/admin/impulsionamento/profissionais/" + id, (j) => j || null);
  const C = ler(quem, "/admin/impulsionamento/config", (j) => {
    const a = j?.ativa;
    return (a && (a.params || (a.faixas ? a : null))) || j?.padrao || null;
  });
  return { ok: P.ok, carregando: P.carregando || C.carregando, erro: P.erro, p: P.ok ? P.valor : null, cfg: C.ok ? C.valor : null };
}

export const acoesDoImpulso = (id) => ({
  lancar: (tipo, pontos, motivo, validoAte) => api("POST", "/admin/impulsionamento/profissionais/" + id + "/ajustes", { tipo, pontos, motivo, valido_ate: validoAte || null }).then(() => esquecer("/admin/impulsionamento/profissionais/" + id)),
  revogar: (ajusteId) => api("DELETE", "/admin/impulsionamento/profissionais/" + id + "/ajustes/" + ajusteId).then(() => esquecer("/admin/impulsionamento/profissionais/" + id)),
});

/** Notas da equipe sobre a pessoa (GET/POST /admin/users/:id/notas). Formato do protótipo: [autor, quando, texto]. */
export function notasDaEquipe(quem, id) {
  if (!id) return { notas: [], ok: false, erro: null };
  const L = ler(quem, "/admin/users/" + id + "/notas", (j) => j?.notas ?? []);
  return { ok: L.ok, erro: L.erro, notas: (L.ok ? L.valor : []).map((n) => [n.autor || "Equipe", fmt.relativo(n.criada_em), n.texto, n.id]) };
}
export const salvarNota = (id, texto) => api("POST", "/admin/users/" + id + "/notas", { texto }).then(() => esquecer("/admin/users/" + id + "/notas"));

/** Matchs do profissional: GET /admin/algoritmo/pessoa/:id (listas em que apareceu, do algoritmo). */
export function matchsDaPessoa(quem, id) {
  if (!id) return { carregando: false, erro: null, linhas: [] };
  const L = ler(quem, "/admin/algoritmo/pessoa/" + id, (j) => (Array.isArray(j?.como_profissional) ? j.como_profissional : []));
  const linhas = (L.ok ? L.valor : []).map((x) => ({
    titulo: x.titulo || "(pedido sem título)", quando: x.quando || null, posicao: x.posicao ?? null,
    chamado: !!x.chamado_em, fechou: !!x.fechou, respondeu: !!x.respondeu, mostrado: x.mostrado ?? null,
  }));
  return { carregando: L.carregando, erro: L.erro ? String(L.erro?.message || L.erro) : null, linhas };
}

/**
 * Contas de recebimento do profissional: GET /admin/users/:id/contas-de-recebimento (só leitura,
 * números mascarados pelo servidor; nada aqui chama a Pagar.me).
 */
export function recebimentoReal(quem, id) {
  if (!id) return { carregando: false, erro: null, contas: [], ativa: null };
  const L = ler(quem, "/admin/users/" + id + "/contas-de-recebimento", (j) => (Array.isArray(j?.contas) ? j.contas : []));
  const contas = L.ok ? L.valor : [];
  const ativa = contas.find((c) => c.ativa) || null;
  const SIT = { active: "ativa na Pagar.me", registration: "em cadastro na Pagar.me", affiliation: "em afiliação na Pagar.me", refused: "recusada pela Pagar.me", suspended: "suspensa na Pagar.me", blocked: "bloqueada na Pagar.me", inactive: "inativa na Pagar.me" };
  const resumo = (c) => [c.banco || (c.codigo_do_banco ? "Banco " + c.codigo_do_banco : null), c.agencia ? "ag. " + c.agencia : null, c.conta ? "conta " + c.conta : null, c.tem_pix ? "Pix (" + (c.tipo_do_pix || "chave") + ")" : null].filter(Boolean).join(" · ");
  return {
    carregando: L.carregando, erro: L.erro ? String(L.erro?.message || L.erro) : null, contas, ativa,
    texto: ativa ? resumo(ativa) : "",
    situacao: ativa ? (SIT[ativa.situacao_do_recebedor] || ativa.situacao_do_recebedor || "situação não informada") + (ativa.com_erro ? " · com erro na última sincronização" : "") : "",
    desde: ativa && ativa.criada_em ? fmt.data(ativa.criada_em) : "",
  };
}
