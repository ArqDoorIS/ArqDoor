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
import { fmt, ler } from "../ponte";

const MAX_PAGINAS = 8;

/** Coluna do quadro a partir da etapa que o backend calcula (services/analise/painel/ficha.js, etapaDe). */
export function colunaDe(p) {
  const e = String(p.etapa || "");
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
export function pessoasDoPapel(quem, papel) {
  const p1 = ler(quem, "/admin/analise/pessoas?papel=" + papel + "&pagina=1", (j) => j);
  if (!p1.ok) return p1.erro ? { total: 0, pessoas: [], erro: String(p1.erro?.message || p1.erro || "") } : null;
  const total = Number(p1.valor?.total ?? 0);
  const paginas = Math.min(MAX_PAGINAS, Math.ceil(total / 25));
  let pessoas = [...(p1.valor?.pessoas ?? [])];
  for (let i = 2; i <= paginas; i++) {
    const pi = ler(quem, "/admin/analise/pessoas?papel=" + papel + "&pagina=" + i, (j) => j);
    if (pi.ok) pessoas = pessoas.concat(pi.valor?.pessoas ?? []);
  }
  return { total, pessoas, cortado: total > MAX_PAGINAS * 25 };
}

/** Linhas no formato do protótipo: [nome, ph, papel, cidade, coluna, sessões, tempo, último, online, falta, id, etapa]. */
export function linhasDePessoas(quem) {
  const pro = pessoasDoPapel(quem, "profissional");
  const cli = pessoasDoPapel(quem, "cliente");
  const linhas = [];
  const totais = { Profissional: pro?.total ?? 0, Cliente: cli?.total ?? 0 };
  [[pro, "Profissional"], [cli, "Cliente"]].forEach(([r, papel]) => {
    (r?.pessoas ?? []).forEach((p) => {
      const cidade = p.cidade ? p.cidade + (p.uf ? ", " + p.uf : "") : "sem cidade";
      linhas.push([p.nome || "Sem nome", fmt.ph(p.id), papel, cidade, colunaDe(p), null, "", p.ultimo_acesso ? fmt.relativo(p.ultimo_acesso) : "nunca", false, "", p.id, p.etapa || ""]);
    });
  });
  return { linhas, totais, carregando: !pro || !cli, cortado: !!(pro?.cortado || cli?.cortado), erro: pro?.erro || cli?.erro || "" };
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
  return fila.sort((a, b) => b.n - a.n);
}
