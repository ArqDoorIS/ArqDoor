import { useEffect, useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { SectionCard } from "./AdminPrimitives";
import { cn } from "../utils";
import { Carregando, Erro, ler, quando, useApi } from "./analise/comum";

/**
 * Denúncias de perfil feitas por clientes no app (01/12/2026), dentro de Punições. Só owner.
 *
 *   GET  /admin/denuncias                  abertas e em análise (?todas=1 inclui as fechadas)
 *   GET  /admin/denuncias/abertas/total    { total } para o selo do menu
 *   GET  /admin/users/:userId/denuncias    as que a pessoa recebeu
 *   POST /admin/denuncias/:id/situacao     { situacao, nota_interna }
 *
 * A denúncia não pune sozinha: o admin lê, decide e, se for o caso, aplica a punição no
 * cartão "Aplicar punição" (o nome do denunciado abre a pessoa lá). O denunciado nunca vê
 * quem denunciou: o nome do cliente só aparece aqui.
 */
export type Situacao = "aberta" | "em_analise" | "resolvida" | "descartada";
type PessoaDaDenuncia = { id: number; name: string | null; email: string | null; type: string } | null;
export type Denuncia = {
  id: number; denunciante_id: number; denunciado_id: number; motivo: string; motivo_rotulo: string; texto: string;
  tinha_contrato: boolean; situacao: Situacao; nota_interna: string | null; decidida_por: string | null; decidida_em: string | null;
  created_at: string | null; denunciante: PessoaDaDenuncia; denunciado: PessoaDaDenuncia; total_do_denunciado: number;
};
type Abrir = (p: { id: number; nome: string | null; papel: "cliente" | "profissional" | null }) => void;

export const SITUACOES: { situacao: Situacao; nome: string; cor: string }[] = [
  { situacao: "aberta", nome: "Aberta", cor: "bg-rose-50 text-rose-700 ring-rose-200" },
  { situacao: "em_analise", nome: "Em análise", cor: "bg-amber-50 text-amber-800 ring-amber-200" },
  { situacao: "resolvida", nome: "Resolvida", cor: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  { situacao: "descartada", nome: "Descartada", cor: "bg-slate-100 text-slate-600 ring-slate-200" },
];
const DA_SITUACAO = Object.fromEntries(SITUACOES.map((s) => [s.situacao, s])) as Record<Situacao, (typeof SITUACOES)[number]>;
const TRECHO = 140;

function SeloDaSituacao({ situacao }: { situacao: Situacao }) {
  const s = DA_SITUACAO[situacao];
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ring-1", s?.cor ?? "bg-slate-100 text-slate-600 ring-slate-200")}>{s?.nome ?? situacao}</span>;
}

/** Uma denúncia: texto (trecho que abre), quem denunciou, botões de situação e nota interna. */
function LinhaDaDenuncia({ d, abrir, aoMudar, mostrarDenunciado = true }: { d: Denuncia; abrir?: Abrir; aoMudar: () => void; mostrarDenunciado?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [nota, setNota] = useState(d.nota_interna ?? "");
  const [ocupado, setOcupado] = useState<Situacao | null>(null);
  const [falha, setFalha] = useState<string | null>(null);
  useEffect(() => { setNota(d.nota_interna ?? ""); }, [d.nota_interna]);

  const nomeDenunciado = d.denunciado?.name || `#${d.denunciado_id}`;
  const longo = d.texto.length > TRECHO;
  const mudar = async (situacao: Situacao) => {
    setOcupado(situacao); setFalha(null);
    try {
      await apiRequest("POST", `/admin/denuncias/${d.id}/situacao`, { situacao, nota_interna: nota.trim() }).then(ler);
      aoMudar();
    } catch (e: any) { setFalha(e.message); } finally { setOcupado(null); }
  };
  const fechada = d.situacao === "resolvida" || d.situacao === "descartada";
  const botoes: { situacao: Situacao; rotulo: string }[] = fechada
    ? [{ situacao: "aberta", rotulo: "Reabrir" }]
    : [
        ...(d.situacao === "aberta" ? [{ situacao: "em_analise" as Situacao, rotulo: "Em análise" }] : []),
        { situacao: "resolvida", rotulo: "Resolvida" },
        { situacao: "descartada", rotulo: "Descartada" },
      ];

  return (
    <li className={cn("space-y-1.5 px-3 py-2", fechada && "opacity-60")} data-testid="denuncia">
      <span className="flex flex-wrap items-center gap-2">
        {mostrarDenunciado ? (
          abrir ? (
            <button type="button" onClick={() => abrir({ id: d.denunciado_id, nome: d.denunciado?.name ?? null, papel: "profissional" })} className="font-semibold text-slate-900 hover:text-orange-700 hover:underline" title="Abrir em Aplicar punição">{nomeDenunciado}</button>
          ) : <b className="text-slate-900">{nomeDenunciado}</b>
        ) : null}
        <SeloDaSituacao situacao={d.situacao} />
        <span className="font-medium text-slate-800">{d.motivo_rotulo}</span>
        {mostrarDenunciado && d.total_do_denunciado > 1 ? (
          <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white" title="Denúncias que este perfil já recebeu">{d.total_do_denunciado} denúncias</span>
        ) : null}
        {d.tinha_contrato ? <span className="text-[11px] text-slate-500">tinha contrato</span> : null}
      </span>
      <p className="whitespace-pre-wrap text-slate-700">
        {aberto || !longo ? d.texto : `${d.texto.slice(0, TRECHO).trimEnd()}…`}
        {longo ? <button type="button" onClick={() => setAberto((a) => !a)} className="ml-1 text-xs font-semibold text-orange-700 hover:underline">{aberto ? "menos" : "ler tudo"}</button> : null}
      </p>
      <span className="block text-xs text-slate-400">
        {quando(d.created_at)} · denunciado por {d.denunciante?.name || `#${d.denunciante_id}`}{d.denunciante?.email ? ` (${d.denunciante.email})` : ""}
        {fechada && d.decidida_por ? ` · ${DA_SITUACAO[d.situacao].nome.toLowerCase()} por ${d.decidida_por} em ${quando(d.decidida_em)}` : ""}
      </span>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[12rem] flex-1 text-[11px] font-semibold text-slate-600">Nota interna
          <input aria-label="Nota interna da denúncia" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Só o painel vê" className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-normal outline-none focus:border-orange-400" />
        </label>
        {botoes.map((b) => (
          <button key={b.situacao} type="button" disabled={!!ocupado} onClick={() => void mudar(b.situacao)} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 ring-1 ring-slate-200 hover:ring-orange-300 disabled:opacity-50">
            {ocupado === b.situacao ? <Loader2 className="h-3 w-3 animate-spin" /> : b.rotulo}
          </button>
        ))}
      </div>
      {falha ? <Erro msg={falha} /> : null}
    </li>
  );
}

/** Cartão do topo de Punições: a fila de denúncias, abertas e em análise primeiro. */
export function CartaoDeDenuncias({ vez, aoMudar, abrir }: { vez: number; aoMudar: () => void; abrir: Abrir }) {
  const [todas, setTodas] = useState(false);
  const { dado, erro, deNovo } = useApi<{ denuncias: Denuncia[] }>(todas ? "/admin/denuncias?todas=1" : "/admin/denuncias");
  useEffect(() => { if (vez) deNovo(); }, [vez, deNovo]);
  const lista = dado?.denuncias ?? [];
  return (
    <SectionCard title="Denúncias" subtitle="Feitas por clientes no perfil do profissional. Abertas e em análise primeiro."
      dica="A denúncia não pune sozinha. Clique no nome para abrir a pessoa em Aplicar punição. O profissional nunca vê quem denunciou.">
      <label className="mb-2 flex items-center gap-2 text-xs text-slate-600">
        <input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} aria-label="Mostrar também as fechadas" />
        Mostrar também as resolvidas e descartadas
      </label>
      {erro ? <Erro msg={erro} /> : !dado ? <Carregando /> : !lista.length ? (
        <p className="flex items-center gap-1.5 text-sm text-slate-400"><Flag className="h-4 w-4" />{todas ? "Nenhuma denúncia até hoje." : "Nenhuma denúncia para analisar."}</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm" data-testid="fila-de-denuncias">
          {lista.map((d) => <LinhaDaDenuncia key={d.id} d={d} abrir={abrir} aoMudar={aoMudar} />)}
        </ul>
      )}
    </SectionCard>
  );
}

/** No histórico da pessoa: as denúncias que ela recebeu. */
export function DenunciasDaPessoa({ pessoaId, vez, aoMudar }: { pessoaId: number; vez: number; aoMudar: () => void }) {
  const { dado, erro, deNovo } = useApi<{ denuncias: Denuncia[] }>(`/admin/users/${pessoaId}/denuncias`);
  useEffect(() => { if (vez) deNovo(); }, [vez, deNovo]);
  const lista = dado?.denuncias ?? [];
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">Denúncias recebidas</p>
      {erro ? <Erro msg={erro} /> : !dado ? <Carregando /> : !lista.length ? <p className="text-sm text-slate-400">Nenhuma denúncia recebida.</p> : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm" data-testid="denuncias-da-pessoa">
          {lista.map((d) => <LinhaDaDenuncia key={d.id} d={d} aoMudar={aoMudar} mostrarDenunciado={false} />)}
        </ul>
      )}
    </div>
  );
}

/** Número de denúncias abertas, para o selo do item Punições no menu. null se falhar. */
export async function buscarDenunciasAbertas(): Promise<number | null> {
  try {
    const b = await apiRequest("GET", "/admin/denuncias/abertas/total").then(ler);
    return typeof b?.total === "number" ? b.total : null;
  } catch { return null; }
}
