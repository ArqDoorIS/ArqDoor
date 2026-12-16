// @ts-nocheck
/**
 * Pessoas, Perfil profissional e Perfil cliente com dados reais (remake, parte 2). Só rotas que já existem:
 *   GET /admin/analise/pessoas?papel=&pagina=     lista (25 por página), etapa e última leitura da IA
 *   GET /admin/analise/pessoas/:id                ficha da pessoa (uso do app, sinais, trajetória)
 *   GET /admin/users/:id/profile                  cadastro (conta, prestador, endereço)
 *   GET /admin/users/:id/operations               conversas, contratos, fases e repasses
 *   GET /admin/users/:id/punicoes, /denuncias     moderação
 *   GET /admin/documents?status=todos             documentos de verificação (o revisor também vê)
 *   GET /admin/impulsionamento/profissionais/:id  pontos de impulsionamento
 */
import { api, esquecer, fmt, ler } from "../ponte";
import { presencaAoVivo } from "./presenca";

const MAX_PAGINAS = 8;

/**
 * Coluna do quadro. Profissional: a que o backend decide (services/analise/painel/colunas.js,
 * critérios do Rafael de 05/12/2026: documento, conta de recebimento, contratos fechados,
 * última interação e sinais de risco). A leitura pela frase da etapa fica só para backend antigo.
 */
export const COLUNAS_DO_PROFISSIONAL = ["hab", "pronto", "primeiro", "recorrente", "abandono", "alerta"];
export function colunaDe(p) {
  const e = String(p.etapa || "");
  if (p.papel === "profissional" && COLUNAS_DO_PROFISSIONAL.includes(p.coluna)) return p.coluna;
  if (p.papel === "profissional") {
    if (/^Perfil ainda não está visível/.test(e)) return "hab";
    if (/^Sem abrir o app há/.test(e)) return "abandono";
    const m = e.match(/^Concluiu (\d+)/);
    if (m) return Number(m[1]) >= 2 ? "recorrente" : "primeiro";
    if (/^Contrato em andamento/.test(e)) return "primeiro";
    return "pronto";
  }
  if (!e || /^Criou a conta, sem pedido/.test(e) || /^Sem abrir o app há/.test(e)) return "novo";
  return "ativo";
}

/** Todas as pessoas de um papel (até 8 páginas de 25). Devolve null enquanto a 1ª página carrega. */
export function pessoasDoPapel(quem, papel, busca = "") {
  // busca pelo servidor (nome ou "#id"), lote 2 da validação do admin, E7
  const q = busca ? "&busca=" + encodeURIComponent(busca) : "";
  const p1 = ler(quem, "/admin/analise/pessoas?papel=" + papel + q + "&pagina=1", (j) => j);
  if (!p1.ok) return p1.erro ? { total: 0, pessoas: [], erro: String(p1.erro?.message || p1.erro || "") } : null;
  const total = Number(p1.valor?.total ?? 0);
  const paginas = Math.min(MAX_PAGINAS, Math.ceil(total / 25));
  let pessoas = [...(p1.valor?.pessoas ?? [])];
  for (let i = 2; i <= paginas; i++) {
    const pi = ler(quem, "/admin/analise/pessoas?papel=" + papel + q + "&pagina=" + i, (j) => j);
    if (pi.ok) pessoas = pessoas.concat(pi.valor?.pessoas ?? []);
  }
  return { total, pessoas, cortado: total > MAX_PAGINAS * 25 };
}

/**
 * Linhas no formato do protótipo: [nome, ph, papel, cidade, coluna, sessões, tempo, último, online, falta, id, etapa].
 * Sessões fica null: GET /admin/analise/pessoas não traz (só a ficha de cada pessoa, PostHog ou
 * eventos do app). Por isso a tabela de Pessoas não tem mais a coluna "Sessões" (lote 3, B7).
 */
export function linhasDePessoas(quem, busca = "") {
  const pro = pessoasDoPapel(quem, "profissional", busca);
  const cli = pessoasDoPapel(quem, "cliente", busca);
  const linhas = [];
  const totais = { Profissional: pro?.total ?? 0, Cliente: cli?.total ?? 0 };
  // Sinal ao vivo (dados/presenca.ts): só o dono recebe; para o revisor fica "Desconectado".
  const PR = presencaAoVivo(quem);
  [[pro, "Profissional"], [cli, "Cliente"]].forEach(([r, papel]) => {
    (r?.pessoas ?? []).forEach((p) => {
      const cidade = p.cidade ? p.cidade + (p.uf ? ", " + p.uf : "") : "sem cidade";
      linhas.push([p.nome || "Sem nome", fmt.ph(p.id), papel, cidade, colunaDe(p), null, "", PR.estaOnline(p.id) ? "agora" : p.ultimo_acesso ? fmt.relativo(p.ultimo_acesso) : "nunca", PR.estaOnline(p.id), "", p.id, p.etapa || "", p.foto || null, "recebimento_em" in p ? p.recebimento_em : undefined, p.coluna_motivo || ""]);
    });
  });
  return { linhas, totais, carregando: !pro || !cli, cortado: !!(pro?.cortado || cli?.cortado), erro: pro?.erro || cli?.erro || "" };
}

/** Contagem de TODOS os profissionais por coluna (a lista só traz 8 páginas). null enquanto carrega. */
export function colunasDosProfissionais(quem) {
  const L = ler(quem, "/admin/analise/pessoas/colunas", (j) => ({ por: j?.por_coluna || {}, total: Number(j?.total || 0), dias: j?.dias_abandono ?? null }));
  return L.ok ? L.valor : null;
}

export const cadastro = (quem, id) => ler(quem, "/admin/users/" + id + "/profile", (j) => j?.data ?? null);
export const operacoes = (quem, id) => ler(quem, "/admin/users/" + id + "/operations", (j) => j?.data ?? null);
export const fichaDaPessoa = (quem, id) => ler(quem, "/admin/analise/pessoas/" + id, (j) => j);
export const punicoes = (quem, id) => ler(quem, "/admin/users/" + id + "/punicoes", (j) => j?.punicoes ?? j?.data ?? j?.itens ?? []);
export const denuncias = (quem, id) => ler(quem, "/admin/users/" + id + "/denuncias", (j) => j?.denuncias ?? j?.data ?? j?.itens ?? []);
/** A rota não filtra por pessoa: lê todos (status=todos) e filtra aqui. */
export const todosOsDocumentos = (quem) => ler(quem, "/admin/documents?status=todos", (j) => (j?.data?.documents ?? []) as any[]);
export function documentos(quem, id) {
  const t = todosOsDocumentos(quem);
  return t.ok ? { ...t, valor: t.valor.filter((d) => Number(d.user?.id) === Number(id)) } : t;
}
export const impulso = (quem, id) => ler(quem, "/admin/impulsionamento/profissionais/" + id, (j) => j);

/** Fila de atenção: quem tem documento em análise (todos veem) e quem foi denunciado (só o dono). */
export function filaDeAtencao(quem, revisor) {
  const docs = ler(quem, "/admin/documents?status=em_analise", (j) => (j?.data?.documents ?? []) as any[]);
  const den = revisor ? null : ler(quem, "/admin/denuncias", (j) => (j?.denuncias ?? []) as any[]);
  const papelDe = (t) => (t === "prestador" ? "Profissional" : "Cliente");
  const fila = [];
  const porPessoa = new Map();
  (docs.ok ? docs.valor : []).forEach((d) => {
    if (!d.user) return;
    const k = d.user.id;
    if (!porPessoa.has(k)) porPessoa.set(k, { user: d.user, docs: [], quando: d.created_at });
    const x = porPessoa.get(k);
    x.docs.push(d.label || d.type);
    if (String(d.created_at) > String(x.quando)) x.quando = d.created_at;
  });
  porPessoa.forEach((x) => fila.push({ n: 2, id: x.user.id, nome: x.user.name || "Sem nome", papel: papelDe(x.user.type), ph: fmt.ph(x.user.id), motivo: "Verificação de documento",
    detalhe: x.docs.length === 1 ? "1 documento aguardando análise." : x.docs.length + " documentos aguardando análise.", docs: x.docs, acao: "Verificar", quando: fmt.relativo(x.quando) }));
  (den && den.ok ? den.valor : []).filter((d) => d.situacao === "aberta" && d.denunciado).forEach((d) => fila.push({
    n: d.total_do_denunciado > 1 ? 3 : 1, id: d.denunciado.id, nome: d.denunciado.name || "Sem nome", papel: papelDe(d.denunciado.type), ph: fmt.ph(d.denunciado.id), motivo: "Denúncia",
    detalhe: (d.motivo_rotulo || "Denúncia") + (d.texto ? ": " + String(d.texto).slice(0, 140) : "") + (d.total_do_denunciado > 1 ? " (" + d.total_do_denunciado + " denúncias no total)" : ""),
    docs: [], acao: "Analisar", quando: fmt.relativo(d.created_at) }));
  // com erro, a tela diz que não leu, em vez de mostrar a fila como se estivesse vazia (lote 2, E1)
  const ordenada: any = fila.sort((a, b) => b.n - a.n);
  ordenada.erro = [docs.erro && "documentos: " + docs.erro, den && den.erro && "denúncias: " + den.erro].filter(Boolean).join("; ");
  return ordenada;
}

/**
 * Problemas com dados reais: denúncias (GET /admin/denuncias?todas=1) e reclamações de fase
 * (GET /admin/reclamacoes). Mesmo formato dos casos do protótipo. Só a denúncia se decide por aqui
 * (POST /admin/denuncias/:id/situacao); a reclamação envolve reembolso e se decide nas ações do
 * contrato (o quadro do contrato, que o caso abre).
 */
const minutosDesde = (v) => { const t = new Date(String(v || "")).getTime(); return Number.isFinite(t) ? Math.max(0, Math.round((Date.now() - t) / 60000)) : 0; };
export function problemasReais(quem) {
  const D = ler(quem, "/admin/denuncias?todas=1", (j) => (j?.denuncias ?? []) as any[]);
  const R = ler(quem, "/admin/reclamacoes", (j) => (Array.isArray(j?.data) ? j.data : []) as any[]);
  const den = (D.valor || []).map((d) => {
    const conta = (u, id, padrao) => u?.name || (id ? "Conta #" + id : padrao);
    const alvo = conta(d.denunciado, d.denunciado_id, "Conta denunciada"), autor = conta(d.denunciante, d.denunciante_id, "Quem denunciou");
    const fechada = d.situacao === "resolvida" || d.situacao === "descartada";
    const criada = d.created_at ?? d.createdAt;
    const grav = /fora/i.test(String(d.motivo_rotulo || d.motivo)) ? "critica" : Number(d.total_do_denunciado || 1) >= 3 ? "alta" : "media";
    return { id: "d" + d.id, real: { tipo: "denuncia", id: d.id }, tipo: "denuncia", grav, titulo: (d.motivo_rotulo || "Denúncia") + " · " + alvo,
      env: [[alvo, "denunciado"], [autor, "denunciou"]], ids: { [alvo]: d.denunciado_id, [autor]: d.denunciante_id },
      origem: "Denúncia de " + autor, aberto: fmt.dataHora(criada), min: minutosDesde(criada), valor: 0,
      resumo: d.texto || "Sem texto.", eventos: [[fmt.dataHora(criada), "denuncia.criada · motivo=" + (d.motivo || d.motivo_rotulo || "") + (d.situacao === "em_analise" ? " · em análise" : "")]],
      res: fechada ? [d.situacao === "resolvida" ? "Marcar como resolvido" : "Marcar como falso alarme", d.nota_interna || "Sem nota.", fmt.dataHora(d.decidida_em)] : null };
  });
  const rec = (R.valor || []).map((r) => {
    const cli = r.cliente?.nome || "Cliente", pro = r.profissional?.nome || "Profissional", fase = r.fase?.titulo || "fase";
    const fechada = r.situacao === "resolvida", disputa = r.situacao === "com_a_arqdoor";
    // a reclamação vem com createdAt/updatedAt (modelo underscored sem alias); a nota é decisao_motivo
    const criada = r.created_at ?? r.createdAt, mudou = r.updated_at ?? r.updatedAt;
    const prazoMin = r.prazo_ate ? Math.round((new Date(r.prazo_ate).getTime() - Date.now()) / 60000) : null;
    const quemResponde = r.situacao === "com_o_profissional" ? pro + " responde" : r.situacao === "com_o_cliente" ? cli + " responde" : disputa ? "Decisão da ArqDoor" : "";
    // contrato e dono: o "Abrir contrato" do caso abre as ações do contrato, onde a reclamação se decide (lote 4)
    return { id: "r" + r.id, real: { tipo: "reclamacao", id: r.id, contratoId: r.ticket_id ?? null, donoId: r.cliente?.id ?? r.profissional?.id ?? null }, tipo: disputa ? "disputa" : "reclamacao", grav: disputa ? "critica" : "media", titulo: "Reclamação na fase " + fase,
      env: [[cli, "Cliente · reclamou"], [pro, "Profissional"]], ids: { [cli]: r.cliente?.id, [pro]: r.profissional?.id },
      origem: "Cliente recusou a entrega", aberto: fmt.dataHora(criada), min: minutosDesde(criada), valor: fechada ? 0 : Number(r.fase?.valor || 0), contrato: fase,
      prazo: !fechada && quemResponde ? quemResponde : undefined, prazoTxt: prazoMin == null ? "sem prazo" : prazoMin < 0 ? "vencido" : "até " + fmt.dataHora(r.prazo_ate), prazoMin: prazoMin == null ? 99999 : prazoMin,
      resumo: r.texto || "Sem texto.", eventos: [[fmt.dataHora(criada), "fase.recusada · fase=" + fase + " · por=" + cli]].concat(r.resposta ? [[fmt.dataHora(mudou), "reclamacao.resposta · " + r.resposta]] : []),
      res: fechada ? ["Decisão: " + String(r.decisao || "resolvida").replace(/_/g, " "), r.decisao_motivo || r.motivo || "Sem nota.", fmt.dataHora(r.decidida_em || mudou)] : null };
  });
  return { lista: den.concat(rec), carregando: D.carregando || R.carregando, erro: (D.erro || R.erro) ? String((D.erro && D.erro.message) || D.erro || (R.erro && R.erro.message) || R.erro) : "" };
}
export async function decidirDenuncia(id, situacao, nota) {
  const r = await api("POST", "/admin/denuncias/" + id + "/situacao", { situacao, nota_interna: nota || undefined });
  esquecer("/admin/denuncias");
  return r;
}
