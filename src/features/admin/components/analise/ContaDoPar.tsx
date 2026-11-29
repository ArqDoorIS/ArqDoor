import { SectionCard } from "../AdminPrimitives";
import { cn } from "../../utils";
import { Carregando, Erro, quando, useApi } from "./comum";

/**
 * Painel de preço por unidade (spec unidades e conversão de preço, seção 7; D43, D51, D53; fase 7).
 * Só o admin vê: tem reais (D8). Sem cores de abaixo, dentro e acima contra o SINAPI (D53): só o
 * par abaixo da tolerância (o mesmo aviso de preço do app) aparece destacado; a razão é só número.
 */
const rs = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }));
const num = (v: number | null | undefined, casas = 1) => (v == null ? "—" : v.toLocaleString("pt-BR", { maximumFractionDigits: casas }));
const UNIDADE: Record<string, string> = { m2: "m²", m: "m", un: "un", dia: "dia(s)", servico: "serviço" };
const ORIGEM: Record<string, string> = { cliente: "cliente disse", calculadora: "conta da calculadora", aproximada: "conta aproximada", ia: "palpite da IA" };
const POR: Record<string, string> = { preco_do_profissional: "preço dele para o serviço", diaria: "diária × dias", padrao: "faixa padrão dele", padrao_por_servico: "faixa pelo serviço inteiro" };

export type ParteDaEstimativa = {
  id: string; tipo: string; rotulo: string | null; unidade: string; quantidade: number | null; quantidade_min?: number | null; quantidade_max?: number | null;
  origem: string; conta: string | null; confirmada: boolean; composicoes: { codigo: string; descricao?: string | null; quantidade: number; subtotal?: number }[];
  valor_sinapi: number | null; dias: number | null; dias_brutos: number | null; dias_origem: string | null; caracteristicas: string | null;
};

/** A conta aberta do pedido, por parte (7.1). Exportada para teste. */
export function PartesDoPedido({ partes, cobertura }: { partes: ParteDaEstimativa[]; cobertura?: { itens: number; de: number } | null }) {
  return (
    <div className="mt-2" data-testid="partes-do-pedido">
      {cobertura ? <p className="font-semibold text-slate-700">SINAPI cobre {cobertura.itens} de {cobertura.de} {cobertura.de === 1 ? "item" : "itens"}</p> : null}
      <div className="mt-1 overflow-x-auto">
        <table className="w-full min-w-[620px] text-left">
          <thead className="text-[10px] uppercase tracking-wide text-slate-400"><tr><th className="py-1">Parte</th><th>Quantidade</th><th>Origem</th><th>SINAPI</th><th>Dias (1 pessoa)</th></tr></thead>
          <tbody>{partes.map((p) => (
            <tr key={p.id} className="border-t border-slate-200 align-top" data-testid="parte-do-pedido">
              <td className="py-1"><b className="text-slate-800">{p.rotulo ?? p.tipo}</b><small className="block text-slate-400">{p.tipo}</small>{p.caracteristicas ? <small className="block text-slate-500">{p.caracteristicas}</small> : null}</td>
              <td>{p.quantidade != null ? `${num(p.quantidade, 2)} ${UNIDADE[p.unidade] ?? p.unidade}` : "sem quantidade"}{p.quantidade_min != null && p.quantidade_max != null && p.quantidade_min !== p.quantidade_max ? <small className="block text-slate-400">faixa {num(p.quantidade_min, 2)} a {num(p.quantidade_max, 2)}</small> : null}</td>
              <td>{ORIGEM[p.origem] ?? p.origem}{p.conta ? <small className="block text-slate-500">{p.conta}{p.confirmada ? " · confirmada" : " · não confirmada"}</small> : null}</td>
              <td>{rs(p.valor_sinapi)}{p.composicoes?.length ? <small className="block text-slate-400">{p.composicoes.map((c) => c.codigo).join(", ")}</small> : null}</td>
              <td>{p.dias != null ? `${num(p.dias)}` : "—"}{p.dias_brutos != null ? <small className="block text-slate-400">brutos {num(p.dias_brutos, 2)} · {p.dias_origem === "sinapi" ? "SINAPI" : p.dias_origem === "ia" ? "IA" : "—"}</small> : null}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

export type RetratoDoPar = {
  versao: number; modelo: "etapas" | "diaria"; pessoas: number | null; equipe_resposta?: string | null;
  cobertura: { itens: number; de: number; pct: number };
  partes: { id: string; tipo: string; unidade: string; entrou: boolean; por: string | null; referencia: number | null; valor_sinapi: number | null; faixa: { minimo: number | null; ideal: number | null; maximo: number | null } | null; dias: number | null; dias_origem: string | null }[];
  dias: number | null; referencia: number | null; faixa: { minimo: number | null; ideal: number | null; maximo: number | null; piso: number | null } | null;
  estimativa: number | null; regra: string; posicao: "abaixo" | "dentro" | "acima" | null; razao: number | null; aviso?: boolean; orcamento_cliente?: number | null; orcamento_bem_acima?: boolean;
};

/** A equipe ao lado da faixa: o número da conta e a resposta como ele escreveu. Exportada para teste. */
export function textoDaEquipe(r: Pick<RetratoDoPar, "pessoas" | "equipe_resposta">): string {
  if (r.pessoas == null && !r.equipe_resposta) return "sem resposta, conta como sozinho";
  const n = r.pessoas == null ? "conta como sozinho" : r.pessoas === 1 ? "1 pessoa" : `${num(r.pessoas)} pessoas`;
  return r.equipe_resposta ? `${n} ("${r.equipe_resposta}")` : n;
}

/** A conta de preço do par, lado a lado (7.3). Exportada para teste. */
export function ContaDoPar({ r }: { r: RetratoDoPar }) {
  return (
    <div className={cn("mt-2 rounded-lg border p-2 text-[11px] text-slate-600", r.aviso ? "border-rose-200 bg-rose-50" : "border-slate-200 bg-slate-50")} data-testid="conta-do-par">
      <p>
        <b className="text-slate-800">Preço do par</b> · {r.modelo === "diaria" ? "diária" : "por etapa"} · equipe: {textoDaEquipe(r)}
        {r.aviso ? <span className="ml-1 rounded bg-rose-600 px-1 font-bold text-white" data-testid="par-abaixo">abaixo da tolerância</span> : null}
      </p>
      <p className="mt-0.5">
        Cliente {rs(r.orcamento_cliente)}{r.orcamento_bem_acima ? <span className="ml-1 font-semibold text-slate-800" data-testid="orcamento-bem-acima">(orçamento bem acima da conta)</span> : null}
        {" "}· referência {rs(r.referencia)} · estimativa usada {rs(r.estimativa)} ({r.regra}) · faixa dele {rs(r.faixa?.minimo)} / {rs(r.faixa?.ideal)} / {rs(r.faixa?.maximo)}
        {r.razao != null ? ` · ${num(r.razao, 2)}× o SINAPI` : ""}{r.modelo === "diaria" && r.dias != null ? ` · ${num(r.dias)} dia(s) do par` : ""}
      </p>
      <p className="mt-0.5">A conta cobre {r.cobertura.itens} de {r.cobertura.de} {r.cobertura.de === 1 ? "item" : "itens"} ({r.cobertura.pct}%): {r.partes.map((p) => `${p.tipo} ${p.entrou ? `(${POR[p.por ?? ""] ?? p.por}${p.dias != null && r.modelo === "diaria" ? `, ${num(p.dias)} dia(s) ${p.dias_origem === "sinapi" ? "SINAPI" : "IA"}` : ""})` : "(fora)"}`).join(" · ")}</p>
    </div>
  );
}

type PrecoDoProfissionalResp = {
  profissional: { id: number; modelo: string | null; equipe: { pessoas: number | null; resposta: string | null } | null };
  resumo: { pedidos: number; com_razao: number; razao_media: number | null; razao_min: number | null; razao_max: number | null; cobertura_media: number | null };
  linhas: { pedido: { id: number; titulo: string | null }; em: string | null; valor_sinapi: number | null; faixa: { minimo: number | null; ideal: number | null; maximo: number | null } | null; razao: number | null; estimativa: number | null; regra: string | null; posicao: string | null; cobertura: { itens: number; de: number; pct: number } | null; modelo: string | null; destaque: boolean; calculado_agora: boolean }[];
};

/** Profissional contra o SINAPI (7.2): quanto ele cobra em relação ao SINAPI nos pedidos em que foi sugerido. */
export function PrecoDoProfissional({ id }: { id: number }) {
  const { dado, erro } = useApi<PrecoDoProfissionalResp>(`/admin/algoritmo/profissional/${id}/preco`);
  if (erro) return <Erro msg={erro} />;
  if (!dado) return <Carregando />;
  if (!dado.resumo) return null;
  const { resumo: r, linhas = [] } = dado;
  return (
    <SectionCard title="Preço contra o SINAPI" subtitle="Quanto ele cobra em relação ao SINAPI nos pedidos em que foi sugerido"
      dica="Razão = o ideal dele convertido para o pedido ÷ o valor do SINAPI, só nas partes que têm os dois. Só o par abaixo da tolerância (o aviso de preço) fica destacado.">
      <div data-testid="preco-do-profissional">
        <p className="text-sm text-slate-700" data-testid="resumo-do-preco">
          {r.razao_media != null ? <>Em média <b>{num(r.razao_media, 2)}× o SINAPI</b> (de {num(r.razao_min, 2)}× a {num(r.razao_max, 2)}×), </> : "Sem razão calculada ainda, "}
          {r.pedidos} {r.pedidos === 1 ? "pedido" : "pedidos"}{r.cobertura_media != null ? ` · cobertura média ${r.cobertura_media}%` : ""}
          {dado.profissional.equipe ? ` · equipe: ${dado.profissional.equipe.resposta ?? num(dado.profissional.equipe.pessoas)}` : ""}
        </p>
        {!linhas.length ? <p className="mt-2 text-sm text-slate-500">Nenhum pedido com a conta por partes ainda.</p> : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wide text-slate-400"><tr><th className="py-1">Pedido</th><th>SINAPI</th><th>Faixa dele</th><th>Razão</th><th>Estimativa</th><th>Posição</th><th>Cobertura</th></tr></thead>
              <tbody>{linhas.map((l) => (
                <tr key={l.pedido.id} className={cn("border-t border-slate-100", l.destaque && "bg-rose-50")} data-testid="linha-do-preco">
                  <td className="py-1"><b className="text-slate-900">{l.pedido.titulo ?? `Pedido ${l.pedido.id}`}</b><small className="block text-slate-400">{quando(l.em)}{l.calculado_agora ? " · calculado agora" : ""}</small></td>
                  <td>{rs(l.valor_sinapi)}</td>
                  <td>{rs(l.faixa?.minimo)} a {rs(l.faixa?.maximo)}</td>
                  <td>{l.razao != null ? `${num(l.razao, 2)}×` : "—"}</td>
                  <td>{rs(l.estimativa)}</td>
                  <td>{l.destaque ? <b className="text-rose-700">abaixo da tolerância</b> : l.posicao ?? "—"}</td>
                  <td>{l.cobertura ? `${l.cobertura.itens} de ${l.cobertura.de}` : "—"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
