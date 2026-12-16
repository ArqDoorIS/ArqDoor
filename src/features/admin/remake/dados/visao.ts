/**
 * Dados da Visão geral do remake (Main): contagens das ações rápidas, urgências que o
 * sistema já sabe apontar, calendário, funil e caminhos. Tudo de rotas que já existem.
 */
import { fmt, ler } from "../ponte";
import type { DCLogic } from "../dc/runtime";

const lista = (j: any): any[] => (Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : Array.isArray(j?.itens) ? j.itens : Array.isArray(j?.items) ? j.items : []);

/** Quantos documentos esperam análise (aberto ao revisor). */
export function documentosEmAnalise(quem: DCLogic) {
  return ler(quem, "/admin/documents?status=em_analise", (j) => {
    const itens: any[] = j?.data?.documents ?? [];
    const pessoas = new Set(itens.map((d: any) => d.user?.id).filter(Boolean));
    return { total: itens.length, pessoas: pessoas.size, ids: itens.map((d: any) => d.id) };
  });
}

/** Painel geral (owner): totais, pagamentos e contratos recentes. */
export function painelGeral(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=all&pageSize=50", (j) => j?.data ?? j);
}

export function contratosAtivos(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=contratos&contractStatus=em%20andamento&pageSize=1", (j) => Number(j?.data?.summary?.filtered?.contracts ?? 0));
}

export function pagamentos(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=pagamentos&pageSize=50", (j) => (j?.data?.payments?.items ?? []) as any[]);
}

export function contratos(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=contratos&pageSize=50", (j) => (j?.data?.tickets ?? []) as any[]);
}

/**
 * Fila de repasse inteira (lote 2 da validação do admin, E5): a API pagina por profissional, 50 por
 * página; antes só a primeira entrava na conta. Lê até 6 páginas (300 profissionais) e diz se cortou.
 */
export const FILA_DE_REPASSE = "/admin/dashboard?section=transferencias&pageSize=50";
const PAGINAS_DA_FILA = 6;
export function filaDeRepasse(quem: DCLogic) {
  const p1 = ler(quem, FILA_DE_REPASSE + "&page=1", (j) => ({ t: (j?.data?.transfers ?? []) as any[], paginas: Number(j?.data?.meta?.pagination?.transfers?.total_pages ?? 1) }));
  if (!p1.ok) return { carregando: p1.carregando, ok: false, erro: p1.erro, valor: undefined as any[] | undefined, cortado: false };
  let t = [...p1.valor!.t];
  let carregando = false;
  const paginas = Math.min(PAGINAS_DA_FILA, p1.valor!.paginas);
  for (let i = 2; i <= paginas; i++) {
    const pi = ler(quem, FILA_DE_REPASSE + "&page=" + i, (j) => (j?.data?.transfers ?? []) as any[]);
    if (pi.ok) t = t.concat(pi.valor ?? []);
    else carregando = carregando || pi.carregando;
  }
  if (carregando) return { carregando: true, ok: false, erro: null, valor: undefined, cortado: false };
  return { carregando: false, ok: true, erro: null, valor: t, cortado: p1.valor!.paginas > PAGINAS_DA_FILA };
}

export function repassesNaFila(quem: DCLogic) {
  const F = filaDeRepasse(quem);
  if (!F.ok) return { carregando: F.carregando, ok: false, erro: F.erro, valor: undefined };
  const t = F.valor ?? [];
  // serviço extra pago entra na mesma fila (Rafael, 07/12/2026)
  return { carregando: false, ok: true, erro: null, valor: { contratos: t, fases: t.reduce((s, c) => s + Number(c.ready_steps_count || 0), 0), extras: t.reduce((s, c) => s + Number(c.ready_extras_count || 0), 0), cortado: F.cortado } };
}

/**
 * Calendário da Visão geral por mês (lote 2 da validação do admin, E5): pagamentos e contratos do
 * mês pela data (pago ou criado; aceite), em até 4 páginas de 50, e as visitas marcadas no mês, até
 * 100. Antes eram os 50, 50 e 20 mais recentes, e os meses anteriores ficavam vazios ou pela metade.
 * `cortado` diz que o mês tem mais do que isso.
 */
const PAGINAS_DO_MES = 4;
function paginasDoMes(quem: DCLogic, caminho: string, itens: (j: any) => any[], meta: (j: any) => any) {
  const p1 = ler(quem, caminho + "&page=1", (j) => ({ itens: itens(j), paginas: Number(meta(j)?.total_pages ?? 1), total: Number(meta(j)?.total ?? 0) }));
  if (!p1.ok) return { carregando: p1.carregando, erro: p1.erro, itens: [] as any[], cortado: false };
  let lista = [...(p1.valor?.itens ?? [])];
  const paginas = Math.min(PAGINAS_DO_MES, p1.valor?.paginas ?? 1);
  let carregando = false;
  for (let i = 2; i <= paginas; i++) {
    const pi = ler(quem, caminho + "&page=" + i, (j) => itens(j));
    if (pi.ok) lista = lista.concat(pi.valor ?? []);
    else carregando = carregando || pi.carregando;
  }
  return { carregando, erro: null, itens: lista, cortado: (p1.valor?.paginas ?? 1) > PAGINAS_DO_MES };
}

export function limitesDoMes(deslocamento: number, agora = new Date()) {
  const ini = new Date(agora.getFullYear(), agora.getMonth() + deslocamento, 1);
  const fim = new Date(ini.getFullYear(), ini.getMonth() + 1, 0);
  const k = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  return { de: k(ini), ate: k(fim) };
}

export function calendarioDoMes(quem: DCLogic, deslocamento: number) {
  const { de, ate } = limitesDoMes(deslocamento);
  const datas = "&dateFrom=" + de + "&dateTo=" + ate;
  const pagamentos = paginasDoMes(quem, "/admin/dashboard?section=pagamentos&pageSize=50" + datas, (j) => j?.data?.payments?.items ?? [], (j) => j?.data?.meta?.pagination?.payments);
  const contratos = paginasDoMes(quem, "/admin/dashboard?section=contratos&pageSize=50" + datas, (j) => j?.data?.tickets ?? [], (j) => j?.data?.meta?.pagination?.tickets);
  const vis = ler(quem, "/admin/visitas?pagina=1&por_pagina=100&de=" + de + "&ate=" + ate, (j) => ({ itens: (j?.itens ?? []) as any[], total: Number(j?.total ?? 0) }));
  const visitas = vis.ok ? vis.valor!.itens : [];
  return {
    pagamentos: pagamentos.itens,
    contratos: contratos.itens,
    visitas,
    carregando: pagamentos.carregando || contratos.carregando || vis.carregando,
    falhas: [pagamentos.erro && "pagamentos", contratos.erro && "contratos", vis.erro && "visitas"].filter(Boolean) as string[],
    cortado: pagamentos.cortado || contratos.cortado || (vis.ok && vis.valor!.total > visitas.length),
  };
}

/** Pedidos abertos pelo total da API (lote 2 da validação do admin, E5), não pelos 100 mais recentes. */
export function pedidosAbertos(quem: DCLogic) {
  return ler(quem, "/admin/listings?type=demand&status=pendente&pageSize=1", (j) => Number(j?.pagination?.total ?? 0));
}

/**
 * Em proteção (lote 2, E5): o que os clientes pagaram e ainda está guardado, sem repasse nem
 * estorno, somado pela API em todas as fases pagas e, desde o lote 3 (B24), nas visitas pagas
 * ainda sem repasse. `null` quando a API ainda não manda o total.
 */
export function emProtecao(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=pagamentos&pageSize=50", (j) => {
    const v = j?.data?.summary?.monetary?.em_protecao;
    return v === null || v === undefined ? null : Number(v);
  });
}

export function pedidos(quem: DCLogic) {
  return ler(quem, "/admin/listings?type=demand&pageSize=100", (j) => ({ itens: lista(j) as any[], total: Number(j?.counts?.demands?.total ?? 0) }));
}

export function visitas(quem: DCLogic) {
  return ler(quem, "/admin/visitas?pagina=1", (j) => ({ itens: (j?.itens ?? []) as any[], contestadas: Number(j?.contestacoes_abertas ?? 0), idsContestadas: (j?.contestacoes_abertas_ids ?? []) as number[] }));
}

export function denunciasAbertas(quem: DCLogic) {
  return ler(quem, "/admin/denuncias/abertas/total", (j) => ({ total: Number(j?.total ?? j?.data?.total ?? 0), ids: (j?.ids ?? []) as number[] }));
}

export function erros(quem: DCLogic) {
  return ler(quem, "/admin/erros?status=novo", (j) => ({ novos: Number(j?.novos ?? 0), itens: (j?.erros ?? []) as any[] }));
}

/** Conversas com IA que tiveram erro (a contagem da ação rápida). */
export function conversasDeIAComErro(quem: DCLogic) {
  return ler(quem, "/admin/ai-conversas?com_erro=1&por_pagina=10", (j) => ({ total: Number(j?.total ?? 0), itens: (j?.conversas ?? []) as any[] }));
}

export function funil(quem: DCLogic, papel: "profissional" | "cliente") {
  return ler(quem, "/admin/analise/funil?papel=" + papel + "&dias=30", (j) => j);
}

/**
 * Etapas que os funis do painel mostram (Rafael, 08/12/2026: "percentual esquisito"). Só as
 * etapas principais (sem ramo) que têm número. "Baixou o app" vem sempre com n: null (nem o
 * PostHog vê a instalação), como as etapas do PostHog quando ele está desligado; antes elas
 * entravam como 0, a 1ª etapa ficava 0, o painel dividia por 1 e "10 contas" virava "1000%".
 */
export function etapasDoFunil(passos: any): any[] {
  return (Array.isArray(passos) ? passos : []).filter((x) => x && x.id && !x.ramo && x.n != null && Number.isFinite(Number(x.n)));
}

/**
 * Regra única dos percentuais de funil do painel: quanto a etapa é da etapa ANTERIOR, inteiro
 * de 0 a 100. Sem etapa anterior com gente (0 ou sem número), devolve null e a tela mostra "—".
 * Nunca passa de 100: etapas de grupos ou fontes diferentes (PostHog e banco) podem ter mais
 * gente que a de cima, e aí a passagem conta como 100%.
 */
export function pctDaAnterior(n: unknown, anterior: unknown): number | null {
  const a = Number(anterior), v = Number(n);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(v)) return null;
  return Math.min(100, Math.max(0, Math.round((v / a) * 100)));
}

/** Largura de barra em % de uma base (a 1ª etapa), de 0 a 100; base 0 dá 0. */
export function larguraDaBase(n: unknown, base: unknown): number {
  const b = Number(base), v = Number(n);
  if (!Number.isFinite(b) || b <= 0 || !Number.isFinite(v)) return 0;
  return Math.min(100, Math.max(0, (v / b) * 100));
}

export function caminhos(quem: DCLogic, papel: "cliente" | "profissional" | "pos") {
  return ler(quem, "/admin/analise/caminhos?papel=" + papel + "&dias=90", (j) => j);
}

/** Etapas do mapa de caminhos: quantas pessoas chegaram a cada coluna sem parar antes. */
export function etapasDosCaminhos(c: any): { etapas: [string, number][]; paradosApos: Record<number, { nome: string; id: string; situacao: string }[]> } {
  if (!c || !Array.isArray(c.etapas)) return { etapas: [], paradosApos: {} };
  const nos = c.nos || {};
  const liga: [string, string, number][] = c.liga || [];
  const entra: Record<string, number> = {};
  const sai: Record<string, number> = {};
  liga.forEach(([a, b, v]) => { sai[a] = (sai[a] || 0) + v; entra[b] = (entra[b] || 0) + v; });
  const valor = (id: string) => (nos[id]?.coluna === 0 ? sai[id] || entra[id] || 0 : entra[id] || 0);
  const etapas: [string, number][] = c.etapas.map((nome: string, col: number) => {
    let n = 0;
    Object.keys(nos).forEach((id) => {
      if (nos[id].coluna !== col) return;
      if (col > 0 && nos[id].parou) return;
      n += valor(id);
    });
    if (col === 0 && !n) n = Number(c.total || 0);
    return [nome, n];
  });
  const paradosApos: Record<number, { nome: string; id: string; situacao: string }[]> = {};
  Object.keys(nos).forEach((id) => {
    if (!nos[id].parou) return;
    const col = Number(nos[id].coluna) - 1;
    const ids: number[] = (c.pessoas_no && c.pessoas_no[id]) || [];
    ids.forEach((pid) => {
      const p = c.pessoas?.[pid];
      (paradosApos[col] = paradosApos[col] || []).push({ id: String(pid), nome: p?.nome || fmt.ph(pid), situacao: nos[id].nome + (p?.situacao ? " · " + p.situacao : "") });
    });
  });
  return { etapas, paradosApos };
}
