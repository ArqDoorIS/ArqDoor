import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { contagem } from "@/lib/numeroBr";
import { SectionCard } from "../AdminPrimitives";
import { cn } from "../../utils";
import { Carregando, Erro, EtiquetaPH, quando, useApi, type ConteudoJanela } from "./comum";
import { BotoesDoPar, LiberacoesDoPedido, type Exibida, type Liberacao } from "./AcoesDoPar";
import { ContaDoPar, PartesDoPedido, type ParteDaEstimativa, type RetratoDoPar } from "./ContaDoPar";

/**
 * Histórico das listas de recomendação (19/11/2026). Cada pedido que recebeu lista, com a
 * versão das regras, quantos o algoritmo olhou e quantos passaram, e o que aconteceu depois.
 * Abrir mostra a lista inteira: o porquê de cada sugerido e quem ficou de fora.
 *
 *   GET /admin/algoritmo/listas?pagina&busca
 *   GET /admin/algoritmo/listas/:demandId
 */
type ItemDaLista = {
  demand_id: number; titulo: string; status: string | null; cliente: { id: number; nome: string | null } | null; criada_em: string | null;
  config_versao: number | null; candidatos: number | null; elegiveis: number | null; sugeridos: number; chamados: number; responderam: number; fecharam: number;
  primeiros: { nome: string; mostrado: number | null }[];
  ia?: { status: string | null; ms: number | null; n: number | null } | null;
};
/** A conta da IA de escolha de um par (fase 4, itens 1.e e 1.g). */
export type ContaIA = {
  lote_id: string | null; status: string; aderencia: number | null; encaixe_obra: number | null; conflito_nao_faz: string | null; fracao_do_escopo: string | null;
  conexoes: { campo: string; trecho_perfil: string; trecho_pedido: string }[]; motivo: string | null; pontos: number; bonus: number; selo: boolean;
  base: number | null; final: number | null; mostrado: number | null; excluido_pela_ia: boolean; ficha: Record<string, unknown> | null; modelo: string | null; ms: number | null;
  // fase 5 (D18): o admin tirou o selo ou o bônus
  selo_removido_em?: string | null; selo_removido_por?: string | null; selo_removido_motivo?: string | null;
  bonus_removido_em?: string | null; bonus_removido_por?: string | null; bonus_removido_motivo?: string | null;
  // D35 (29/11/2026): o bônus = margem x (perfil 0 a 2 + urgência 0 a 1) / 3; null nas avaliações antigas
  bonus_partes?: { perfil: number; intencao: number; urgencia: string | null; intencao_do_cliente: string | null } | null;
};
type AvaliacaoIA = ContaIA & { profissional: { id: number; nome: string | null; profissao: string | null }; na_lista: boolean; fora_porque: string | null };
/** "92,5%" (uma casa, pt-BR). */
export const pct = (v: number | null | undefined) => (v == null ? "—" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);
const STATUS_DA_IA: Record<string, string> = {
  ok: "a IA avaliou", nota_invalida: "nota fora de 0 a 4: vale a regra", sem_resposta: "a IA não avaliou este: vale a regra", erro: "a IA deu erro: vale a regra",
  timeout: "a IA passou do prazo: vale a regra", teto: "teto de gasto da IA: vale a regra", desligada: "IA de escolha desligada: vale a regra", sem_chave: "sem chave de IA: vale a regra",
};
const PRAZO: Record<string, string> = { urgente: "urgente", ate_30_dias: "nas próximas semanas", tempo_razoavel: "nos próximos meses", sem_pressa: "ainda sem data" };
const INTENCAO: Record<string, string> = { contratar: "quer contratar", comparando: "está comparando", so_preco: "só quer ideia de preço", nao_sei: "não sabe" };
const umaOuDuas = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** As partes do bônus (D35): perfil e urgência, com o que o cliente respondeu. Exportada para teste. */
export function PartesDoBonus({ p }: { p: NonNullable<ContaIA["bonus_partes"]> }) {
  const cliente = [p.urgencia ? PRAZO[p.urgencia] ?? p.urgencia : "sem prazo", p.intencao_do_cliente ? INTENCAO[p.intencao_do_cliente] ?? p.intencao_do_cliente : "sem intenção"].join(", ");
  return (
    <p className="mt-0.5" data-testid="partes-do-bonus">
      perfil {umaOuDuas(p.perfil)}/2 + urgência {umaOuDuas(p.intencao)}/1 (cliente: {cliente}) · bônus = margem × soma ÷ 3; o selo olha só o perfil
    </p>
  );
}

const FRACAO: Record<string, string> = { toda: "todo o pedido", maior_parte: "a maior parte", metade: "metade", menos_da_metade: "menos da metade" };

/** A conta da IA de um par, em palavras: notas, conexões, pontos, bônus e o que todos veem. Exportada para teste. */
export function ContaDaIA({ c }: { c: ContaIA }) {
  const [verFicha, setVerFicha] = useState(false);
  return (
    <div className="mt-2 rounded-lg border border-violet-100 bg-violet-50/60 p-2 text-[11px] text-slate-600" data-testid="conta-da-ia">
      <p className="font-semibold text-violet-900">
        IA de escolha{c.lote_id ? ` (${c.lote_id})` : ""}: {STATUS_DA_IA[c.status] ?? c.status}
        {c.selo ? <span className="ml-1 rounded bg-violet-200 px-1.5 text-violet-900">Combina com seu perfil</span> : null}
        {c.excluido_pela_ia ? <span className="ml-1 rounded bg-rose-100 px-1.5 text-rose-700">tirado: conflito com o que ele não faz</span> : null}
      </p>
      {c.status === "ok" ? (
        <p className="mt-0.5">aderência {c.aderencia}/4 · encaixe da obra {c.encaixe_obra}/4 · conflito com o "não faço": {c.conflito_nao_faz} · cobre {FRACAO[c.fracao_do_escopo ?? ""] ?? c.fracao_do_escopo}</p>
      ) : null}
      {c.conexoes?.length ? (
        <ul className="mt-0.5">{c.conexoes.map((x, i) => <li key={i}>conexão ({x.campo}): "{x.trecho_perfil}" ↔ "{x.trecho_pedido}"</li>)}</ul>
      ) : c.status === "ok" ? <p className="mt-0.5">sem conexão válida com o perfil (bônus 0)</p> : null}
      {c.motivo ? <p className="mt-0.5 italic">"{c.motivo}"</p> : null}
      {c.bonus_removido_em ? <p className="mt-0.5 font-semibold text-rose-700" data-testid="bonus-tirado">Bônus e selo tirados pelo admin: {c.bonus_removido_por ?? "—"} · {quando(c.bonus_removido_em)}{c.bonus_removido_motivo ? ` · "${c.bonus_removido_motivo}"` : ""}</p>
        : c.selo_removido_em ? <p className="mt-0.5 font-semibold text-rose-700" data-testid="selo-tirado">Selo tirado pelo admin: {c.selo_removido_por ?? "—"} · {quando(c.selo_removido_em)}{c.selo_removido_motivo ? ` · "${c.selo_removido_motivo}"` : ""}</p> : null}
      {c.status === "ok" && c.bonus_partes ? <PartesDoBonus p={c.bonus_partes} /> : null}
      <p className="mt-0.5 font-semibold text-slate-700">{c.pontos} ponto(s) · bônus +{(c.bonus ?? 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} · código {pct(c.base)} → final {pct(c.final)}{c.mostrado !== c.final ? ` (mostrado ${pct(c.mostrado)})` : ""}</p>
      {c.ficha ? (
        <button type="button" className="mt-0.5 text-violet-700 underline" onClick={() => setVerFicha((v) => !v)}>{verFicha ? "esconder a ficha" : "ver a ficha que foi à IA"}</button>
      ) : null}
      {verFicha && c.ficha ? <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded bg-white p-2 text-[10px]">{JSON.stringify(c.ficha, null, 2)}</pre> : null}
    </div>
  );
}
type Fator = { rotulo: string; peso: number };
type Sugerido = {
  posicao: number; grupo: string; profissional: { id: number; nome: string | null; profissao: string | null };
  real: number | null; mostrado: number | null; chance: number | null; porque: { fatores: Fator[]; encaixe: number } | null;
  chamado_em: string | null; respondeu: boolean; oferta_compatibilidade: number | null; fechou: boolean;
  ia?: ContaIA | null;
  // fase 5 (D11): % ajustada pelo admin e a calculada
  calculado?: number | null; exibida?: Exibida | null; substituida?: boolean;
  // fase 6 (item 1.i): vaga de diversidade e histórico (só a nota e a contagem, nunca valores)
  diversidade?: { motivo: string | null; aparicoes_30d: number | null; empatados: number | null } | null;
  historico?: { nota: number; contratos: number; pesa: boolean } | null;
  // conta de preço do par (unidades e preço, fase 4/7): só o painel
  preco?: RetratoDoPar | null;
};
/** A conta de preço do pedido (fase 3, item 1.d). Só o painel vê: o profissional nunca recebe valores. */
export type EstimativaDoPedido = {
  versao_sinapi: { id: number | null; mes_referencia: string | null; desoneracao: string | null } | null; uf: string | null; uf_usada?: string;
  composicoes: { codigo: string; descricao: string | null; quantidade: number; custo_mo_unitario: number; subtotal: number }[];
  metragem: { min: number | null; max: number | null; usada: number | null } | null; dias: number | null;
  valor_sinapi: number | null; orcamento_cliente: number | null; peso_cliente: number; valor: number | null; regra: string; confianca: string; calculado_em: string;
  // v2 (unidades e preço, fase 3): uma parte por serviço e a cobertura do SINAPI
  versao_estimativa?: number; partes?: ParteDaEstimativa[]; cobertura_sinapi?: { itens: number; de: number } | null;
  orcamento_por_unidade?: { valor: number; unidade: string } | null;
};
const REGRA: Record<string, string> = { sinapi: "sem orçamento do cliente: vale o SINAPI", cliente: "cliente oferece mais que o SINAPI: vale o do cliente", media: "cliente oferece menos que o SINAPI: média", so_cliente: "sem composição no SINAPI: só o valor do cliente", nenhum: "sem dado: nota neutra" };
const rs = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));

/**
 * Quanto o cliente oferece por unidade (spec unidades e preço, fase 1): orçamento ÷ metragem usada
 * e orçamento ÷ dias. Só no painel; serve para ler se o orçamento faz sentido. Exportada para teste.
 */
export function porUnidadeDoCliente(e: EstimativaDoPedido): { m2: number | null; dia: number | null } {
  const o = e.orcamento_cliente;
  if (!o || o <= 0) return { m2: null, dia: null };
  const m = e.metragem?.usada;
  return { m2: m && m > 0 ? o / m : null, dia: e.dias && e.dias > 0 ? o / e.dias : null };
}

/** A conta completa de preço do pedido. Exportada para teste. */
export function ContaDoPreco({ e }: { e: EstimativaDoPedido }) {
  const pu = porUnidadeDoCliente(e);
  const partes = [pu.m2 != null ? `${rs(pu.m2)}/m²` : null, pu.dia != null ? `${rs(pu.dia)}/dia` : null].filter(Boolean);
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600" data-testid="conta-do-preco">
      <p className="font-bold text-slate-800">Estimativa de preço: {rs(e.valor)} <span className="font-normal text-slate-500">({REGRA[e.regra] ?? e.regra}; confiança {e.confianca})</span></p>
      <p className="mt-0.5">SINAPI {rs(e.valor_sinapi)}{e.versao_sinapi?.mes_referencia ? ` (tabela ${e.versao_sinapi.mes_referencia}, ${e.uf_usada ?? e.uf ?? "sem UF"})` : ""} · cliente {rs(e.orcamento_cliente)} · peso do cliente {e.peso_cliente}{e.dias ? ` · ${e.dias} dia(s)` : ""}{e.metragem?.usada ? ` · ${e.metragem.usada} m²${e.metragem.min !== e.metragem.max ? ` (faixa ${e.metragem.min} a ${e.metragem.max})` : ""}` : ""}</p>
      {partes.length ? <p className="mt-0.5" data-testid="cliente-por-unidade">Cliente oferece cerca de {partes.join(" · ")}</p> : null}
      {e.orcamento_por_unidade ? <p className="mt-0.5">Cliente disse {rs(e.orcamento_por_unidade.valor)} por {e.orcamento_por_unidade.unidade === "m2" ? "m²" : e.orcamento_por_unidade.unidade}</p> : null}
      {e.partes?.length ? <PartesDoPedido partes={e.partes} cobertura={e.cobertura_sinapi ?? null} /> : null}
      {!e.partes?.length && e.composicoes?.length ? <ul className="mt-1 space-y-0.5">{e.composicoes.map((c) => <li key={c.codigo}>{c.codigo} · {(c.descricao ?? "").slice(0, 90)} · {c.quantidade} × {rs(c.custo_mo_unitario)} = {rs(c.subtotal)}</li>)}</ul> : null}
    </div>
  );
}

type ListaInteira = {
  estimativa?: EstimativaDoPedido | null;
  pedido: { id: number; titulo: string; resumo: string | null; status: string; profissoes: string[] | null; cliente: { id: number; nome: string | null }; criado_em: string | null };
  config_versao: number; candidatos: number | null; elegiveis: number | null; criada_em: string | null;
  sugeridos: Sugerido[]; excluidos: { user_id: number; nome: string | null; motivo: string }[]; excluidos_por_motivo: Record<string, number>;
  ia?: { status: string; modelo: string | null; ms: number | null; n: number; em: string; erro?: string } | null;
  avaliacoes_ia?: AvaliacaoIA[];
  liberacoes?: Liberacao[];
};

const pesoTxt = (p: number) => `×${p.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}`;
const Sim = ({ ok, texto }: { ok: boolean; texto: string }) => (
  <span className={cn("inline-flex items-center gap-0.5 whitespace-nowrap rounded px-1.5 text-[11px] font-semibold", ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400")}>
    {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}{texto}
  </span>
);

/** A lista inteira de um pedido (usada no histórico e nos matchs da pessoa). */
export function DetalheDaLista({ demandId, investigar }: { demandId: number; investigar?: (id: number) => void }) {
  const { dado, erro, deNovo } = useApi<ListaInteira>(`/admin/algoritmo/listas/${demandId}`);
  if (erro) return <Erro msg={erro} />;
  if (!dado) return <Carregando />;
  if (!dado.pedido) return <p className="text-sm text-slate-500">Lista não encontrada.</p>;
  const l = { ...dado, sugeridos: dado.sugeridos ?? [], excluidos: dado.excluidos ?? [] };
  const motivos = Object.entries(l.excluidos_por_motivo || {}).sort((a, b) => b[1] - a[1]);
  const foraDaLista = (dado.avaliacoes_ia ?? []).filter((a) => !a.na_lista);
  return (
    <div className="space-y-4 text-sm" data-testid="detalhe-da-lista">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>Cliente: <b className="text-slate-800">{l.pedido.cliente.nome ?? "—"}</b> <EtiquetaPH id={l.pedido.cliente.id} leve /></span>
        <span>Profissões do pedido: <b className="text-slate-800">{(l.pedido.profissoes ?? []).join(", ") || "—"}</b></span>
        <span>Regras: <b className="text-slate-800">{l.config_versao ? `versão ${l.config_versao}` : "de fábrica"}</b></span>
        <span>Feita em {quando(l.criada_em)}</span>
      </div>
      {l.estimativa ? <ContaDoPreco e={l.estimativa} /> : null}
      {l.ia ? (
        <p className="rounded-xl border border-violet-100 bg-violet-50 px-3 py-2 text-xs text-violet-900" data-testid="ia-da-lista">
          IA de escolha: {STATUS_DA_IA[l.ia.status] ?? l.ia.status} · {l.ia.n} candidato(s) · {l.ia.modelo ?? "modelo padrão"}{l.ia.ms != null ? ` · ${(l.ia.ms / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s` : ""}{l.ia.erro ? ` · ${l.ia.erro}` : ""}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {([["Olhou", l.candidatos ?? "—"], ["Passaram no filtro", l.elegiveis ?? "—"], ["Sugeridos", l.sugeridos.length], ["Fecharam", l.sugeridos.filter((s) => s.fechou).length]] as [string, string | number][]).map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-200 px-3 py-2"><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{k}</p><p className="text-lg font-bold text-slate-950">{v}</p></div>
        ))}
      </div>

      {!l.sugeridos.length ? <p className="text-slate-500">Ninguém foi sugerido para este pedido.</p> : (
        <ol className="space-y-2">
          {l.sugeridos.map((s) => (
            <li key={s.profissional.id} className="rounded-xl border border-slate-200 p-3" data-testid="sugerido-da-lista">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">{s.posicao}</span>
                <b className="text-slate-900">{s.profissional.nome ?? "Profissional"}</b>
                <button type="button" onClick={() => investigar?.(s.profissional.id)} className="text-left"><EtiquetaPH id={s.profissional.id} leve /></button>
                <span className="text-xs text-slate-500">{s.profissional.profissao ?? ""}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{s.grupo === "principal" ? "os que mais combinam" : "outras opções"}</span>
                {s.diversidade ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800" data-testid="vaga-de-diversidade">vaga de diversidade</span> : null}
                <span className="ml-auto text-right">
                  <b className="text-base text-slate-950">{pct(s.mostrado)}</b>
                  <span className="block text-[11px] text-slate-400">real {s.real ?? "—"} · chance {s.chance != null ? `${(s.chance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%` : "—"}</span>
                </span>
              </div>
              {s.porque ? (
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-500">Por quê:</span>
                  {s.porque.fatores.map((f) => (
                    <span key={f.rotulo} className={cn("rounded px-1.5 text-[11px]", f.peso > 1.001 ? "bg-emerald-50 text-emerald-800" : f.peso < 0.999 ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-500")}>{f.rotulo} {pesoTxt(f.peso)}</span>
                  ))}
                  <span className="text-[11px] font-bold text-slate-700">= encaixe {s.porque.encaixe.toLocaleString("pt-BR")}</span>
                </div>
              ) : <p className="mt-1 text-[11px] text-slate-400">Lista feita antes de o porquê ser guardado.</p>}
              {s.diversidade?.motivo ? <p className="mt-1 text-[11px] text-amber-800" data-testid="motivo-da-diversidade">Por que esta vaga: {s.diversidade.motivo}. A % mostrada é a real dele.</p> : null}
              {s.historico ? (
                <p className="mt-1 text-[11px] text-slate-500" data-testid="historico-do-sugerido">
                  Histórico: {s.historico.contratos} {s.historico.contratos === 1 ? "contrato concluído" : "contratos concluídos"} · nota {s.historico.nota.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} de 4{s.historico.pesa ? "" : " (neutra, ainda não pesa)"}
                </p>
              ) : null}
              {s.preco ? <ContaDoPar r={s.preco} /> : null}
              {s.ia ? <ContaDaIA c={s.ia} /> : null}
              {!s.substituida ? (
                <BotoesDoPar demandId={l.pedido.id} userId={s.profissional.id} selo={!!s.ia?.selo} bonus={s.ia?.bonus ?? 0} bonusTirado={!!s.ia?.bonus_removido_em}
                  mostrado={s.mostrado} exibida={s.exibida ?? null} aoMudar={deNovo} />
              ) : <p className="mt-1 text-[11px] text-slate-400">Saiu da lista no recálculo.</p>}
              <div className="mt-2 flex flex-wrap gap-1">
                <Sim ok={!!s.chamado_em} texto={s.chamado_em ? `chamado ${quando(s.chamado_em)}` : "não chamado"} />
                <Sim ok={s.respondeu} texto={s.respondeu ? "respondeu" : "não respondeu"} />
                <Sim ok={s.fechou} texto={s.fechou ? "fechou contrato" : "não fechou"} />
              </div>
            </li>
          ))}
        </ol>
      )}

      <LiberacoesDoPedido demandId={l.pedido.id} aberto={l.pedido.status === "pendente"} liberacoes={dado.liberacoes ?? []} aoMudar={deNovo} investigar={investigar} />

      {foraDaLista.length ? (
        <div data-testid="cortados-pela-ia">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">Foram à IA e ficaram fora da lista</p>
          <ul className="space-y-1.5">
            {foraDaLista.map((a) => (
              <li key={a.profissional.id} className="rounded-xl border border-slate-200 p-2 text-xs">
                <span className="font-semibold text-slate-800">{a.profissional.nome ?? "Profissional"}</span> <button type="button" onClick={() => investigar?.(a.profissional.id)}><EtiquetaPH id={a.profissional.id} leve /></button>
                <span className="ml-1 text-slate-500">{a.fora_porque ?? ""}</span>
                <ContaDaIA c={a} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">Quem ficou de fora</p>
        {!l.excluidos.length ? <p className="text-xs text-slate-400">{l.candidatos == null ? "Lista feita antes de o retrato ser guardado." : "Ninguém."}</p> : (
          <>
            <div className="mb-1.5 flex flex-wrap gap-1">{motivos.map(([m, n]) => <span key={m} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{m}: {contagem(n)}</span>)}</div>
            <ul className="max-h-56 divide-y divide-slate-100 overflow-auto rounded-xl border border-slate-200 text-xs">
              {l.excluidos.map((x) => (
                <li key={x.user_id} className="flex items-center gap-2 px-3 py-1.5" data-testid="excluido-da-lista">
                  <span className="flex-1">{x.nome ?? "Profissional"} <button type="button" onClick={() => investigar?.(x.user_id)}><EtiquetaPH id={x.user_id} leve /></button></span>
                  <span className="text-slate-500">{x.motivo}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export function HistoricoDeListas({ abrir, investigar }: { abrir: (c: ConteudoJanela) => void; investigar: (id: number) => void }) {
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [buscaFeita, setBuscaFeita] = useState("");
  const { dado, erro } = useApi<{ total: number; por_pagina: number; listas: ItemDaLista[]; ia_tempo?: { listas: number; p50_ms: number | null; p90_ms: number | null } }>(`/admin/algoritmo/listas?pagina=${pagina}${buscaFeita ? `&busca=${encodeURIComponent(buscaFeita)}` : ""}`);
  const itens = Array.isArray(dado?.listas) ? dado!.listas : [];
  const paginas = dado?.total && dado?.por_pagina ? Math.max(1, Math.ceil(dado.total / dado.por_pagina)) : 1;
  return (
    <SectionCard title="Histórico das listas de recomendação" subtitle="Cada pedido que recebeu lista. Abra para ver o porquê de cada sugerido e quem ficou de fora."
      dica="Cada lista guarda a versão das regras com que foi feita, os pesos que contaram para cada profissional e o que aconteceu depois: se o cliente chamou, se o profissional respondeu e se fecharam contrato.">
      <div className="space-y-2">
        <form onSubmit={(e) => { e.preventDefault(); setPagina(1); setBuscaFeita(busca.trim()); }} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo pedido, pelo cliente ou pelo número" aria-label="Buscar lista" className="w-full bg-transparent text-sm outline-none" />
        </form>
        {dado?.ia_tempo?.listas ? (
          <p className="text-xs text-slate-500" data-testid="tempo-da-ia">Tempo da IA de escolha nas últimas {dado.ia_tempo.listas} lista(s): metade em até {((dado.ia_tempo.p50_ms ?? 0) / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s, 90% em até {((dado.ia_tempo.p90_ms ?? 0) / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s.</p>
        ) : null}
        {erro ? <Erro msg={erro} /> : !dado ? <Carregando /> : !itens.length ? <p className="text-sm text-slate-500">Nenhuma lista ainda.</p> : (
          <>
            <ul className="space-y-1.5">
              {itens.map((l) => (
                <li key={l.demand_id}>
                  <button type="button" data-testid="lista-do-historico"
                    onClick={() => abrir({ titulo: `Lista do pedido "${l.titulo}"`, sub: `Pedido ${l.demand_id} · ${l.cliente?.nome ?? "—"}`, corpo: <DetalheDaLista demandId={l.demand_id} investigar={investigar} /> })}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-orange-300">
                    <span className="min-w-0">
                      <b className="block text-[13px] text-slate-900">{l.titulo} <span className="font-normal text-slate-400">· pedido {l.demand_id} · {l.cliente?.nome ?? "—"}</span></b>
                      <small className="block text-xs text-slate-500">{quando(l.criada_em)} · {l.config_versao ? `regras v${l.config_versao}` : "regras de fábrica"} · olhou {l.candidatos ?? "—"}, passaram {l.elegiveis ?? "—"}, sugeriu {l.sugeridos} · chamou {l.chamados} · responderam {l.responderam} · fecharam {l.fecharam}</small>
                      <small className="block truncate text-xs text-slate-400">{l.primeiros.map((p) => `${p.nome} ${pct(p.mostrado)}`).join(" · ") || "ninguém sugerido"}{l.ia ? ` · IA: ${STATUS_DA_IA[l.ia.status ?? ""] ?? l.ia.status}` : ""}</small>
                    </span>
                    <span className="text-slate-400">›</span>
                  </button>
                </li>
              ))}
            </ul>
            {paginas > 1 ? (
              <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
                <button type="button" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30" aria-label="Página anterior"><ChevronLeft className="h-4 w-4" /></button>
                página {pagina} de {paginas}
                <button type="button" disabled={pagina >= paginas} onClick={() => setPagina((p) => p + 1)} className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30" aria-label="Próxima página"><ChevronRight className="h-4 w-4" /></button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </SectionCard>
  );
}
