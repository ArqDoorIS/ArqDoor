/**
 * Painel "Pesquisas" (12/12/2026): tipos e regras puras. A tela não tem texto de pergunta fixo:
 * tudo vem da definição que o backend manda (src/constants/pesquisas.js no arqdoor-backend), então
 * pesquisa nova não pede código aqui.
 */

export type Campo = "p1" | "p2" | "p3";
export type Pergunta = {
  campo: Campo;
  tipo: "texto" | "opcao" | "escala";
  texto: string;
  contexto?: string | null;
  opcoes?: { id: string; rotulo: string }[];
  min?: number;
  max?: number;
  rotulos?: string[];
};
export type Definicao = { chave: string; titulo: string; descricao?: string | null; publico: string; perguntas: Pergunta[] };
export type ResumoDaPergunta = {
  tipo: Pergunta["tipo"];
  respondidas: number;
  contagem?: { id: string; rotulo: string; total: number; fora_da_definicao?: boolean }[];
  media?: number | null;
  distribuicao?: { nota: number; rotulo: string; total: number }[];
};
export type Resumo = { total: number; agora_nao: number; responderam: number; perguntas: Partial<Record<Campo, ResumoDaPergunta>> };
export type LinhaDaPesquisa = {
  id: number;
  user_id: number;
  nome: string | null;
  conta_removida: boolean;
  profissao: string | null;
  cidade: string | null;
  uf: string | null;
  conta_desde: string | null;
  verificado: boolean;
  data: string;
  agora_nao: boolean;
  p1: string | null;
  p2: string | null;
  p2_outra: string | null;
  p2_posicao: number | null;
  p3: number | null;
  pulou: string[];
  plataforma: string | null;
  versao: string | null;
};
export type RespostaDoServidor = { pesquisa: Definicao; resumo: Resumo; respostas: LinhaDaPesquisa[]; truncado: boolean; limite: number };
export type PesquisaNoSeletor = { chave: string; titulo: string; descricao?: string | null; publico: string; total: number };

export const nomeDaPessoa = (l: Pick<LinhaDaPesquisa, "nome" | "user_id" | "conta_removida">) =>
  l.nome || (l.conta_removida ? `Conta removida #${l.user_id}` : `Conta ${l.user_id}`);

/** A resposta de uma pessoa a uma pergunta, em texto, com os rótulos da definição. */
export function respostaEmTexto(p: Pergunta, l: LinhaDaPesquisa): string {
  if (l.agora_nao) return "Agora não";
  if (l.pulou.includes(p.campo)) return "Pulou";
  if (p.tipo === "texto") return l.p1 || "-";
  if (p.tipo === "opcao") {
    if (!l.p2) return "-";
    const rotulo = p.opcoes?.find((o) => o.id === l.p2)?.rotulo ?? l.p2;
    return l.p2 === "outra" && l.p2_outra ? `${rotulo}: ${l.p2_outra}` : rotulo;
  }
  if (l.p3 == null) return "-";
  const r = p.rotulos?.[l.p3 - (p.min ?? 1)];
  return r ? `${l.p3} · ${r}` : String(l.p3);
}

/** Linhas filtradas pela busca (nome, profissão, cidade ou código) e pelo tipo de resposta. */
export function filtrarLinhas(linhas: LinhaDaPesquisa[], busca: string, quais: "todas" | "responderam" | "agora_nao") {
  const b = busca.trim().toLowerCase().replace(/^#/, "");
  return linhas.filter((l) => {
    if (quais === "responderam" && l.agora_nao) return false;
    if (quais === "agora_nao" && !l.agora_nao) return false;
    if (!b) return true;
    return [l.nome, l.profissao, l.cidade, String(l.user_id)].some((v) => v && v.toLowerCase().includes(b));
  });
}

const celula = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const dataBr = (iso: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");

/**
 * CSV das respostas (separador ";" e BOM, para o Excel em português abrir com acento). As
 * colunas das perguntas usam o texto da definição; a P2 leva também o id e a posição na tela.
 */
export function csvDasRespostas(d: Definicao, linhas: LinhaDaPesquisa[]): string {
  const cab = ["código da conta", "nome", "profissão", "cidade", "UF", "data", "agora não"];
  for (const p of d.perguntas) {
    cab.push(p.texto);
    if (p.tipo === "opcao") cab.push(`${p.campo}: id da opção`, `${p.campo}: posição na tela`);
    if (p.tipo === "escala") cab.push(`${p.campo}: nota`);
  }
  cab.push("pulou", "plataforma", "versão do app");
  const linhasCsv = linhas.map((l) => {
    const c: unknown[] = [l.user_id, nomeDaPessoa(l), l.profissao, l.cidade, l.uf, dataBr(l.data), l.agora_nao ? "sim" : "não"];
    for (const p of d.perguntas) {
      c.push(l.agora_nao ? "" : respostaEmTexto(p, l));
      if (p.tipo === "opcao") c.push(l.p2, l.p2_posicao);
      if (p.tipo === "escala") c.push(l.p3);
    }
    c.push(l.pulou.join(","), l.plataforma, l.versao);
    return c.map(celula).join(";");
  });
  return `﻿${[cab.map(celula).join(";"), ...linhasCsv].join("\r\n")}\r\n`;
}
