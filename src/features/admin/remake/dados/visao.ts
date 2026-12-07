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
    return { total: itens.length, pessoas: pessoas.size };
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

export function repassesNaFila(quem: DCLogic) {
  return ler(quem, "/admin/dashboard?section=transferencias&pageSize=50", (j) => {
    const t = (j?.data?.transfers ?? []) as any[];
    // serviço extra pago entra na mesma fila (Rafael, 07/12/2026)
    return { contratos: t, fases: t.reduce((s, c) => s + Number(c.ready_steps_count || 0), 0), extras: t.reduce((s, c) => s + Number(c.ready_extras_count || 0), 0) };
  });
}

export function pedidos(quem: DCLogic) {
  return ler(quem, "/admin/listings?type=demand&pageSize=100", (j) => ({ itens: lista(j) as any[], total: Number(j?.counts?.demands?.total ?? 0) }));
}

export function visitas(quem: DCLogic) {
  return ler(quem, "/admin/visitas?pagina=1", (j) => ({ itens: (j?.itens ?? []) as any[], contestadas: Number(j?.contestacoes_abertas ?? 0) }));
}

export function denunciasAbertas(quem: DCLogic) {
  return ler(quem, "/admin/denuncias/abertas/total", (j) => Number(j?.total ?? j?.data?.total ?? 0));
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
