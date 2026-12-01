import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileUp, Loader2, RotateCcw, Search, ShieldCheck, XCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { SectionCard } from "../AdminPrimitives";
import { cn } from "../../utils";
import { Carregando, Erro, ler, quando, useApi } from "./comum";

/**
 * Tabela do SINAPI (28/11/2026, spec 2026-11-sugestoes-com-ia, item 1.d, D30). O admin envia o
 * arquivo do mês (ZIP ou XLSX baixado do site da Caixa), confere se a IA consegue ler e ativa.
 * A versão que sai fica guardada e dá para voltar. Tudo vai para o registro de ações do painel.
 *
 *   GET  /admin/sinapi                       versão ativa e as enviadas
 *   POST /admin/sinapi/versoes               multipart "arquivo" (+ mes_referencia)
 *   POST /admin/sinapi/versoes/:id/checar    "Checar se a IA consegue ler"
 *   POST /admin/sinapi/versoes/:id/ativar    "Ativar esta versão"
 *   POST /admin/sinapi/voltar                volta à anterior
 *   POST /admin/sinapi/buscar                { texto, uf }: o que a IA acharia
 */
type Composicao = { codigo: string; descricao: string; unidade: string; horas_mo: number | null; custo_mo_unitario?: number | null };
type Teste = { descricao: string; uf: string | null; quantidade: number; composicoes: Composicao[]; custo_calculado: number | null; achou: boolean };
type Checagem = {
  passou: boolean; em: string; resumo: string; problemas: string[]; avisos: string[];
  numeros: { composicoes: number; estados: number; ufs: string[]; custos: number | null; com_horas: number; linhas_que_falharam: number };
  colunas: Record<string, unknown> | null; planilha: string | null; desoneracao: string | null; mes_referencia: string | null;
  falhas: { planilha: string; linha: number; motivo: string }[]; testes: Teste[];
};
export type VersaoSinapi = {
  id: number; mes_referencia: string | null; desoneracao: string | null; status: string; arquivo_nome: string | null;
  composicoes: number; ufs: string[]; leitura: { planilha?: string; linhas_lidas?: number; total_falhas?: number } | null; checagem: Checagem | null; erro: string | null;
  enviado_por: string | null; enviado_em: string | null; ativada_em: string | null; ativada_por: string | null;
};
type Resposta = { ativa: VersaoSinapi | null; versoes: VersaoSinapi[]; limite_mb: number };

const STATUS: Record<string, [string, string]> = {
  lendo: ["Lendo o arquivo…", "bg-slate-100 text-slate-600"],
  lida: ["Lida: falta checar", "bg-amber-50 text-amber-700"],
  erro: ["Não deu para ler", "bg-red-50 text-red-700"],
  checada: ["Checada: pode ativar", "bg-emerald-50 text-emerald-700"],
  reprovada: ["Checagem não passou", "bg-red-50 text-red-700"],
  ativa: ["Em uso", "bg-slate-900 text-white"],
  arquivada: ["Guardada", "bg-slate-100 text-slate-500"],
};
const mes = (m: string | null) => (m ? `${m.slice(5, 7)}/${m.slice(0, 4)}` : "sem mês");
const brl = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const desonera = (d: string | null) => (d === "sem" ? "sem desoneração" : d === "com" ? "com desoneração" : "desoneração não informada");

/** Pode ativar esta versão? Só depois da checagem passar, e nunca a que já está em uso. Exportada para teste. */
export const podeAtivar = (v: VersaoSinapi) => v.status !== "ativa" && !!v.checagem?.passou && !!v.mes_referencia;

function Selo({ status }: { status: string }) {
  const [t, c] = STATUS[status] ?? [status, "bg-slate-100 text-slate-600"];
  return <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", c)}>{t}</span>;
}

function ResultadoDaChecagem({ c }: { c: Checagem }) {
  return (
    <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className={cn("flex items-center gap-1.5 text-sm font-bold", c.passou ? "text-emerald-700" : "text-red-700")}>
        {c.passou ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}{c.resumo}
      </p>
      {c.problemas.length ? <ul className="list-disc pl-5 text-sm text-red-700">{c.problemas.map((p) => <li key={p}>{p}</li>)}</ul> : null}
      {c.avisos.length ? <ul className="list-disc pl-5 text-xs text-amber-700">{c.avisos.map((p) => <li key={p}>{p}</li>)}</ul> : null}
      <p className="text-xs text-slate-600">
        {c.numeros.composicoes.toLocaleString("pt-BR")} composições · {c.numeros.estados} estados ({c.numeros.ufs.join(", ") || "nenhum"}) · {c.numeros.com_horas.toLocaleString("pt-BR")} com horas de mão de obra · {c.numeros.linhas_que_falharam} linhas que falharam · planilha {c.planilha ?? "—"} · {desonera(c.desoneracao)} · mês {mes(c.mes_referencia)}
      </p>
      {c.colunas ? <details className="text-xs text-slate-500"><summary className="cursor-pointer font-semibold">Colunas que o leitor achou</summary><pre className="mt-1 whitespace-pre-wrap break-all">{JSON.stringify(c.colunas, null, 1)}</pre></details> : null}
      {c.falhas.length ? (
        <details className="text-xs text-slate-600"><summary className="cursor-pointer font-semibold">Linhas que falharam e por quê</summary>
          <ul className="mt-1 space-y-0.5">{c.falhas.map((f) => <li key={`${f.planilha}-${f.linha}`}>{f.planilha}, linha {f.linha}: {f.motivo}</li>)}</ul>
        </details>
      ) : null}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Teste de busca (o que a IA acharia)</p>
        {c.testes.map((t) => (
          <div key={t.descricao} className="rounded-lg bg-white p-2 text-xs">
            <p className="font-semibold text-slate-800">"{t.descricao}" <span className={t.achou ? "text-emerald-700" : "text-red-700"}>{t.achou ? `custo de mão de obra ${brl(t.custo_calculado)} (${t.quantidade} un. em ${t.uf})` : "não achou"}</span></p>
            <ul className="mt-0.5 text-slate-500">{t.composicoes.map((x) => <li key={x.codigo}>{x.codigo} · {x.descricao.slice(0, 110)} · {x.unidade} · {brl(x.custo_mo_unitario)}/{x.unidade}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function BuscaDeTeste({ versaoId }: { versaoId: number }) {
  const [texto, setTexto] = useState("");
  const [uf, setUf] = useState("SP");
  const [r, setR] = useState<{ composicoes: Composicao[] } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const buscar = async () => {
    setErro(null);
    try { setR(await apiRequest("POST", "/admin/sinapi/buscar", { texto, uf, versao_id: versaoId }).then(ler)); } catch (e) { setErro((e as Error).message); }
  };
  return (
    <div className="mt-3 rounded-xl border border-slate-200 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: trocar azulejo do banheiro" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm" />
        <input value={uf} onChange={(e) => setUf(e.target.value.toUpperCase().slice(0, 2))} aria-label="UF" className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
        <button type="button" onClick={buscar} disabled={!texto.trim()} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"><Search className="h-4 w-4" />Buscar</button>
      </div>
      {erro ? <p className="mt-2 text-xs text-red-700">{erro}</p> : null}
      {r ? <ul className="mt-2 space-y-0.5 text-xs text-slate-600">{r.composicoes.length ? r.composicoes.map((x) => <li key={x.codigo}>{x.codigo} · {x.descricao.slice(0, 120)} · {x.unidade} · {brl(x.custo_mo_unitario)}/{x.unidade}</li>) : <li>Nada encontrado.</li>}</ul> : null}
    </div>
  );
}

export function TabelaDoSinapi() {
  const { dado, erro, deNovo } = useApi<Resposta>("/admin/sinapi");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [mesRef, setMesRef] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const versoes = Array.isArray(dado?.versoes) ? dado.versoes : [];
  const lendo = versoes.some((v) => v.status === "lendo");
  // enquanto um arquivo está sendo lido no servidor, confere de novo a cada 4 s
  useEffect(() => { if (!lendo) return; const t = setInterval(deNovo, 4000); return () => clearInterval(t); }, [lendo, deNovo]);

  if (erro) return <SectionCard title="Tabela do SINAPI"><Erro msg={erro} /></SectionCard>;
  if (!dado) return <SectionCard title="Tabela do SINAPI"><Carregando /></SectionCard>;

  const agir = async (nome: string, fazer: () => Promise<unknown>, ok: string) => {
    setOcupado(nome); setAviso(null);
    try { await fazer(); setAviso({ texto: ok }); deNovo(); } catch (e) { setAviso({ texto: (e as Error).message, ruim: true }); } finally { setOcupado(null); }
  };
  const enviar = () => agir("enviar", async () => {
    if (!arquivo) throw new Error("Escolha o arquivo do SINAPI (.zip ou .xlsx).");
    const f = new FormData();
    f.append("arquivo", arquivo);
    if (mesRef) f.append("mes_referencia", mesRef);
    await apiRequest("POST", "/admin/sinapi/versoes", f, undefined, 300000).then(ler);
    setArquivo(null); setMesRef(""); if (campo.current) campo.current.value = "";
  }, "Arquivo recebido. A leitura segue no servidor; quando terminar, clique em \"Checar se a IA consegue ler\".");
  const checar = (v: VersaoSinapi) => agir(`checar-${v.id}`, () => apiRequest("POST", `/admin/sinapi/versoes/${v.id}/checar`, {}).then(ler), "Checagem feita: veja o resultado na versão.");
  const ativar = (v: VersaoSinapi) => {
    if (!window.confirm(`Ativar a tabela de ${mes(v.mes_referencia)}? A IA do pedido passa a usar esta versão nos pedidos novos. A versão em uso fica guardada.`)) return;
    void agir(`ativar-${v.id}`, () => apiRequest("POST", `/admin/sinapi/versoes/${v.id}/ativar`, {}).then(ler), `Tabela de ${mes(v.mes_referencia)} ativada.`);
  };
  const voltar = () => {
    if (!window.confirm("Voltar à versão anterior do SINAPI? A atual fica guardada.")) return;
    void agir("voltar", () => apiRequest("POST", "/admin/sinapi/voltar", {}).then(ler), "Voltou à versão anterior.");
  };
  const a = dado.ativa ?? null;
  const temAnterior = versoes.some((v) => v.status === "arquivada");

  return (
    <SectionCard title="Tabela do SINAPI" dica="Custos de mão de obra da Caixa que a IA do pedido usa para estimar o preço de cada serviço. O profissional nunca vê esses valores. A estimativa de cada pedido guarda o mês da tabela usada.">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-300" />
          {a ? <p className="text-sm"><b>Em uso: tabela de {mes(a.mes_referencia)}</b> ({desonera(a.desoneracao)}, {a.composicoes.toLocaleString("pt-BR")} composições, {a.ufs.length} estados) · ativada em {quando(a.ativada_em)}{a.ativada_por ? ` por ${a.ativada_por}` : ""}</p> : <p className="text-sm"><b>Nenhuma tabela em uso.</b> Sem ela, a estimativa do pedido usa só o orçamento do cliente.</p>}
        </div>
        {temAnterior ? <button type="button" onClick={voltar} disabled={!!ocupado} className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20 disabled:opacity-40"><RotateCcw className="h-4 w-4" />Voltar à anterior</button> : null}
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4">
        <p className="text-sm font-semibold text-slate-800">Enviar a tabela do mês</p>
        <p className="mt-0.5 text-xs text-slate-500">No site da Caixa (SINAPI, "Relatórios Mensais"), baixe o ZIP do mês com todos os estados e envie aqui o ZIP ou o XLSX de dentro dele. Até {dado.limite_mb ?? 150} MB. O mês sai do nome do arquivo; se não sair, informe abaixo.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input ref={campo} type="file" accept=".zip,.xlsx" onChange={(e) => setArquivo(e.target.files?.[0] ?? null)} className="text-sm" />
          <input type="month" value={mesRef} onChange={(e) => setMesRef(e.target.value)} aria-label="Mês de referência" className="rounded-lg border border-slate-200 px-2 py-1 text-sm" />
          <button type="button" onClick={enviar} disabled={!arquivo || !!ocupado} className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
            {ocupado === "enviar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}Enviar
          </button>
        </div>
      </div>

      {aviso ? <p className={cn("mt-3 text-sm", aviso.ruim ? "text-red-700" : "text-emerald-700")}>{aviso.texto}</p> : null}

      <div className="mt-4 space-y-3">
        {versoes.length === 0 ? <p className="text-sm text-slate-500">Nenhuma tabela enviada ainda.</p> : null}
        {versoes.map((v) => (
          <div key={v.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-sm text-slate-900">Tabela de {mes(v.mes_referencia)}</b><Selo status={v.status} />
                <span className="text-xs text-slate-500">{v.arquivo_nome ?? "arquivo"} · enviada em {quando(v.enviado_em)}{v.enviado_por ? ` por ${v.enviado_por}` : ""}{v.composicoes ? ` · ${v.composicoes.toLocaleString("pt-BR")} composições` : ""}</span>
              </div>
              <div className="flex gap-2">
                {v.status !== "lendo" && v.status !== "erro" ? (
                  <button type="button" onClick={() => checar(v)} disabled={!!ocupado} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 disabled:opacity-40">
                    {ocupado === `checar-${v.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}Checar se a IA consegue ler
                  </button>
                ) : null}
                {v.status !== "ativa" && v.status !== "lendo" && v.status !== "erro" ? (
                  <button type="button" onClick={() => ativar(v)} disabled={!podeAtivar(v) || !!ocupado} title={podeAtivar(v) ? "" : "Rode a checagem e espere ela passar"} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
                    {ocupado === `ativar-${v.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}Ativar esta versão
                  </button>
                ) : null}
              </div>
            </div>
            {v.status === "lendo" ? <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" />Lendo o arquivo no servidor. Pode levar alguns minutos.</p> : null}
            {v.erro ? <p className="mt-2 text-sm text-red-700">{v.erro}</p> : null}
            {v.checagem ? <ResultadoDaChecagem c={v.checagem} /> : null}
            {v.status !== "lendo" && v.status !== "erro" && v.composicoes > 0 ? <BuscaDeTeste versaoId={v.id} /> : null}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
