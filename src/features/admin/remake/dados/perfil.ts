// @ts-nocheck
/**
 * Perfil profissional e Perfil cliente com dados reais (remake, parte 2). Monta, a partir das rotas que já
 * existem, as mesmas estruturas que o protótipo usava (DD_BASE, UA_D, punições, denúncias, documentos).
 */
import { api, esquecer, fmt } from "../ponte";
import { cadastro, denuncias, documentos, fichaDaPessoa, operacoes, punicoes } from "./pessoas";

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
    nome, sigla: fmt.sigla(nome), ph: fmt.ph(id), cidade,
    l1: (ehPro ? "Profissional" : "Cliente") + (pr.profession ? " · " + pr.profession : ""),
    l2: cidade, l3: a.created_at ? "Conta desde " + fmt.data(a.created_at) : "", l4: ficha?.ultimo_acesso ? "Último acesso " + fmt.relativo(ficha.ultimo_acesso) : "",
    selo: a.suspended ? "Suspensa" : ehPro ? (a.is_verified ? "Verificado" : a.perfil_completo ? "Perfil pronto" : "Em habilitação") : a.is_active === false ? "Inativa" : "Cliente",
    seloCor: a.suspended ? "#F87171" : a.is_verified || a.perfil_completo ? "#7EE0B0" : "#F5B84B",
    erro: !!C.erro ? String(C.erro?.message || C.erro || "") : "",
  };
  cab.seloEstilo = "padding: 3px 10px; border-radius: 999px; background: rgba(255,255,255,0.06); font-size: 12px; font-weight: 700; color: " + cab.seloCor;

  // [chave, rótulo, valor, editável (1 texto, 2 lista, 0 não), cor]
  const dd = [
    ["Contato", [["whats", "WhatsApp", a.phone ? fmt.whats(a.phone) : "Não cadastrado", 1], ["email", "E-mail", a.email || "", 1], ["emailv", "E-mail verificado", simNao(a.is_email_verified), 2, a.is_email_verified ? "#7EE0B0" : "#F5B84B"], ["entrada", "Entrada", ENTRADA[a.auth_provider] || a.auth_provider || "", 0], ["acesso", "Último acesso", ficha?.ultimo_acesso ? fmt.relativo(ficha.ultimo_acesso) : "sem registro", 0]]],
    ["Identificação", [["nome", "Nome", a.name || "", 1], ["tipo", "Tipo de conta", ehPro ? "Profissional (prestador)" : "Cliente (contratante)", 2], ["cpf", "CPF", fmtCpf(a.cpf), 1], ["cnpj", "CNPJ", fmtCnpj(a.cnpj), 1], ["nasc", "Nascimento", a.birth ? a.birth.split("-").reverse().join("/") : "Não informado", 1], ["genero", "Gênero", a.gender || "Não informado", 1]]],
    ["Endereço", [["rua", "Rua e número", [lo.street, lo.number].filter(Boolean).join(", ") || "Não informado", 0], ["bairro", "Bairro", lo.neighborhood || "Não informado", 1], ["cidade", "Cidade", cidade, 0], ["cep", "CEP", fmtCep(lo.cep) || "Não informado", 1], ["tipoend", "Tipo do endereço", lo.typeLocation || "Residencial", 0], ["coord", "Coordenadas", lo.latitude != null ? String(lo.latitude) + ", " + String(lo.longitude) : "sem API", 0]]],
    ...(ehPro ? [["Trabalho", [["prof", "Profissão", pr.profession || "Não informada", 1], ["pref", "Preferência de pagamento", PREF[pr.payment_preference] || pr.payment_preference || "Não informada", 0], ["sobre", "Sobre", pr.about || "Não informado", 0]]]] : []),
    ["Conta", [["completo", "Perfil completo", a.perfil_completo ? "Sim" : "Não, falta verificar", 2, a.perfil_completo ? "#7EE0B0" : "#F5B84B"], ["verif", "Verificado", simNao(a.is_verified), 0, a.is_verified ? "#7EE0B0" : "#F5B84B"], ["comun", "Comunicados por e-mail", a.comunicados_descadastrado_em ? "Descadastrado em " + fmt.data(a.comunicados_descadastrado_em) : "Recebe", 0], ["ativa", "Conta ativa", simNao(a.is_active), 2], ["oculta", "Conta oculta", simNao(a.is_hidden), 2], ["senha", "Senha", a.password_configured ? "Definida" : "Não definida", 0], ["susp", "Suspensa", simNao(a.suspended), 0, a.suspended ? "#F87171" : undefined]]],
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
    id: p.id, nivel: p.nivel, motivo: p.motivo || "", nota: p.nota_interna || "", val: p.valido_ate ? "" : "",
    validoAte: p.valido_ate || null, quando: fmt.dataHora(p.created_at || p.criado_em), revogada: p.revogada_em ? fmt.dataHora(p.revogada_em) : null, visto: !!p.visto_em,
  }));
  const den = (D.ok ? D.valor : []).map((d) => ({ situacao: d.situacao, motivo: d.motivo_rotulo, quando: fmt.dataHora(d.created_at) }));
  const docs = DOC.ok ? DOC.valor : [];

  return {
    semId: false, carregando: C.carregando, cab, dd, ua, pun, den, docs, a, pr, lo, ficha, dossie, ehPro,
    punicoesCarregadas: P.ok,
  };
}

/** Ações da conta, todas em rotas existentes. Atualiza os dados da tela depois. */
export const acoesDaConta = (id) => ({
  async aplicarPunicao({ nivel, motivo, nota, dias }) {
    let valido_ate = null;
    if (dias) { const d = new Date(); d.setDate(d.getDate() + Number(dias)); valido_ate = d.toISOString().slice(0, 10); }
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
  async decidirDocumento(docId, aprovar, motivo) {
    await api("POST", "/admin/documents/" + docId + "/review", { aprovar, motivo: motivo || undefined });
    esquecer("/admin/documents");
  },
});

/** Campos editados no "Dados e Histórico" -> corpo do PATCH /admin/users/:id/profile. */
export function corpoDoCadastro(r) {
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
  return { ...(Object.keys(account).length ? { account } : {}), ...(Object.keys(provider).length ? { provider } : {}), ...(Object.keys(location).length ? { location } : {}) };
}

/** Conversas da pessoa (GET /admin/users/:id/operations) no formato do protótipo: [tipo, participantes, quando, [situação, cor], mensagens]. Só a última mensagem vem nesta rota. */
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
    return [tipo, nomes.length ? nomes : ["Sem nome"], fmt.relativo(c.last_message_at), sit, msgs, undefined, c.message_count];
  });
  const contratos = (d?.conversations ?? []).flatMap((c) => c.contracts ?? []);
  return { conv, papel, contratos, resumo: d?.summary ?? null, carregando: O.carregando };
}
