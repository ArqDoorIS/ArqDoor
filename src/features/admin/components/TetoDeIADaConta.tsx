import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { lerNumero } from "@/lib/numeroBr";
import { SectionCard } from "./AdminPrimitives";
import { cn } from "../utils";

/**
 * Teto de gasto de IA por perfil (fase 5 da spec 2026-11-sugestoes-com-ia, item 1.k, D12, 28/11/2026).
 * Soma todas as IAs da conta (pedido, perfil, proposta, escolha, classificação...). Ao chegar no
 * teto, a IA da conta para e o app segue sem IA, com um aviso amigável. Os tetos de cada IA (aba
 * Ajustes) continuam valendo por cima. Valores em dólar, como a Anthropic cobra. Tudo fica no
 * registro do painel (AdminAuditLog).
 *
 *   GET/PUT /admin/ai-tetos-por-conta       padrão por tipo de conta
 *   GET     /admin/ai-conta/:userId         gasto no dia e no mês e o teto que vale
 *   PUT     /admin/ai-conta/:userId/teto    { dia_usd, mes_usd, motivo } (vazio = padrão, 0 = zerar)
 */
type Par = { dia: number; mes: number };
type Padroes = { cliente: Par; profissional: Par };
type EstadoDaConta = {
  papel: "cliente" | "profissional"; gasto: Par; padrao: Par;
  teto: Par & { origem: { dia: "individual" | "padrao"; mes: "individual" | "padrao" } };
  individual: { dia: number | null; mes: number | null; motivo: string | null; por: string | null; em: string | null } | null;
  atingido: "dia" | "mes" | null; aviso: string | null;
};

const ler = async (res: Response) => {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message || "Não foi possível falar com o servidor.");
  return body;
};
export const dolar = (v: number | null | undefined) => (v == null ? "—" : `US$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: v > 0 && v < 1 ? 4 : 2 })}`);
const mostrar = (v: number | null | undefined) => (v == null ? "" : String(v).replace(".", ","));
/** Campo em dólar: vazio = null (padrão); inválido = undefined. Exportada para teste. */
export function lerDolar(t: string): number | null | undefined {
  if (!t.trim()) return null;
  const n = lerNumero(t);
  return Number.isFinite(n) && n >= 0 && n <= 1000 ? Math.round(n * 100) / 100 : undefined;
}
const campo = "mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold outline-none focus:border-orange-400";
const AJUDA_PADRAO = "Quanto cada conta pode gastar de IA, somando todas as IAs dela. Ao chegar no teto, a IA da conta para e o app segue sem IA, com um aviso. Cada pessoa pode ter um teto próprio no perfil dela (Usuários > Perfil).";

/** Padrão por tipo de conta (aba Uso e custo). */
export function TetosPorConta() {
  const [dado, setDado] = useState<{ padroes: Padroes; fabrica: Padroes } | null>(null);
  const [campos, setCampos] = useState<Record<string, string>>({});
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const carregar = () => apiRequest("GET", "/admin/ai-tetos-por-conta").then(ler).then((b) => {
    setDado(b);
    setCampos({ "cliente.dia": mostrar(b.padroes.cliente.dia), "cliente.mes": mostrar(b.padroes.cliente.mes), "profissional.dia": mostrar(b.padroes.profissional.dia), "profissional.mes": mostrar(b.padroes.profissional.mes) });
  }).catch((e) => setAviso({ texto: e.message, ruim: true }));
  useEffect(() => { void carregar(); }, []);
  if (!dado) return <SectionCard title="Teto de IA por conta" dica={AJUDA_PADRAO}>{aviso ? <p className="text-sm text-rose-700">{aviso.texto}</p> : <p className="text-sm text-slate-500">Carregando...</p>}</SectionCard>;
  const valores = Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, lerDolar(v)]));
  const invalido = Object.values(valores).some((v) => v == null);
  const salvar = async () => {
    setSalvando(true); setAviso(null);
    try {
      await apiRequest("PUT", "/admin/ai-tetos-por-conta", {
        cliente: { dia: valores["cliente.dia"], mes: valores["cliente.mes"] },
        profissional: { dia: valores["profissional.dia"], mes: valores["profissional.mes"] },
        motivo: motivo.trim(),
      }).then(ler);
      setAviso({ texto: "Salvo. Vale para as próximas chamadas à IA (em até 30 s)." });
      setMotivo("");
      void carregar();
    } catch (e: any) { setAviso({ texto: e.message, ruim: true }); } finally { setSalvando(false); }
  };
  const rotulos: [string, string][] = [["cliente.dia", "Cliente, por dia"], ["cliente.mes", "Cliente, por mês"], ["profissional.dia", "Profissional, por dia"], ["profissional.mes", "Profissional, por mês"]];
  return (
    <SectionCard title="Teto de IA por conta" subtitle="Padrão por tipo de conta, em dólar" dica={AJUDA_PADRAO}>
      <div className="space-y-2" data-testid="tetos-por-conta">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {rotulos.map(([k, r]) => {
            const [papel, per] = k.split(".") as ["cliente" | "profissional", "dia" | "mes"];
            return (
              <label key={k} className={cn("block rounded-xl border px-3 py-2", valores[k] == null ? "border-rose-300 bg-rose-50/40" : "border-slate-200")}>
                <span className="block text-xs font-semibold text-slate-800">{r} (US$)</span>
                <input aria-label={r} inputMode="decimal" value={campos[k] ?? ""} onChange={(e) => setCampos((c) => ({ ...c, [k]: e.target.value }))} className={campo} />
                <span className="mt-0.5 block text-[11px] text-slate-400">{per === "dia" ? "Soma de todas as IAs da conta no dia (UTC)." : "Soma do mês (UTC); o do dia não pode passar dele."} 0 deixa a IA parada para todas as contas deste tipo. Fábrica: {dolar(dado.fabrica[papel][per])}.</span>
              </label>
            );
          })}
        </div>
        <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} placeholder="Motivo da mudança (fica no registro do painel)" className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400" />
        {aviso ? <p role="status" className={cn("rounded-lg px-3 py-1.5 text-xs font-semibold", aviso.ruim ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{aviso.texto}</p> : null}
        <div className="flex justify-end">
          <button type="button" disabled={invalido || motivo.trim().length < 3 || salvando} onClick={() => void salvar()} className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            {salvando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Salvar padrões
          </button>
        </div>
      </div>
    </SectionCard>
  );
}

/** O teto e o gasto de IA de uma pessoa (perfil dela no painel). */
export function TetoDeIADaConta({ userId }: { userId: number }) {
  const [e, setE] = useState<EstadoDaConta | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const aplicar = (b: EstadoDaConta) => { setE(b); setDia(mostrar(b.individual?.dia)); setMes(mostrar(b.individual?.mes)); };
  useEffect(() => {
    let vivo = true;
    setE(null); setErro(null); setAviso(null);
    apiRequest("GET", `/admin/ai-conta/${userId}`).then(ler).then((b) => { if (vivo) aplicar(b); }).catch((x) => { if (vivo) setErro(x.message); });
    return () => { vivo = false; };
  }, [userId]);
  if (erro) return <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>;
  if (!e) return <p className="text-sm text-slate-500">Carregando o uso de IA...</p>;
  const vDia = lerDolar(dia);
  const vMes = lerDolar(mes);
  const salvar = async (dados: { dia_usd: number | null; mes_usd: number | null }, feito: string) => {
    setSalvando(true); setAviso(null);
    try {
      const b = (await apiRequest("PUT", `/admin/ai-conta/${userId}/teto`, { ...dados, motivo: motivo.trim() }).then(ler)) as EstadoDaConta;
      aplicar(b); setMotivo(""); setAviso({ texto: feito });
    } catch (x: any) { setAviso({ texto: x.message, ruim: true }); } finally { setSalvando(false); }
  };
  const semMotivo = motivo.trim().length < 3;
  return (
    <div className="rounded-2xl border border-slate-200 p-4" data-testid="teto-de-ia-da-conta">
      <h3 className="text-sm font-semibold text-slate-900">Uso de IA da conta</h3>
      <p className="text-[11px] text-slate-500">Soma de todas as IAs desta conta ({e.papel}). Ao chegar no teto, a IA dela para e o app segue sem IA, com um aviso. Os tetos de cada IA continuam valendo por cima.</p>
      {e.atingido ? <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800" data-testid="teto-atingido">IA parada para esta conta: chegou no teto do {e.atingido === "dia" ? "dia" : "mês"}.</p> : null}
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {(["dia", "mes"] as const).map((p) => (
          <div key={p} className="rounded-xl border border-slate-200 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{p === "dia" ? "Hoje" : "Este mês"}</p>
            <p className="text-lg font-bold text-slate-950">{dolar(e.gasto[p])} <span className="text-xs font-normal text-slate-500">de {dolar(e.teto[p])} ({e.teto.origem[p] === "individual" ? "teto próprio" : "padrão do tipo de conta"})</span></p>
          </div>
        ))}
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-700">Teto próprio por dia (US$)
          <input aria-label="Teto próprio por dia" inputMode="decimal" value={dia} onChange={(x) => setDia(x.target.value)} placeholder={`Vazio = padrão (${dolar(e.padrao.dia)})`} className={cn(campo, vDia === undefined && "border-rose-300")} />
        </label>
        <label className="text-xs font-semibold text-slate-700">Teto próprio por mês (US$)
          <input aria-label="Teto próprio por mês" inputMode="decimal" value={mes} onChange={(x) => setMes(x.target.value)} placeholder={`Vazio = padrão (${dolar(e.padrao.mes)})`} className={cn(campo, vMes === undefined && "border-rose-300")} />
        </label>
      </div>
      <p className="mt-1 text-[11px] text-slate-400">Aumente ou diminua o teto só desta conta; vazio volta ao padrão; 0 zera (a IA da conta fica parada).{e.individual?.por ? ` Último ajuste: ${e.individual.por}${e.individual.motivo ? `, "${e.individual.motivo}"` : ""}.` : ""}</p>
      <textarea value={motivo} onChange={(x) => setMotivo(x.target.value)} rows={2} placeholder="Motivo (fica no registro do painel)" className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400" />
      {aviso ? <p role="status" className={cn("mt-1 rounded-lg px-3 py-1.5 text-xs font-semibold", aviso.ruim ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{aviso.texto}</p> : null}
      <div className="mt-2 flex flex-wrap justify-end gap-2">
        <button type="button" disabled={semMotivo || salvando} onClick={() => void salvar({ dia_usd: 0, mes_usd: 0 }, "IA zerada para esta conta.")} className="rounded-full px-3 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200 disabled:opacity-40">Zerar</button>
        <button type="button" disabled={semMotivo || salvando || vDia === undefined || vMes === undefined} onClick={() => void salvar({ dia_usd: vDia ?? null, mes_usd: vMes ?? null }, "Teto salvo.")} className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40">
          {salvando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Salvar teto
        </button>
      </div>
    </div>
  );
}
