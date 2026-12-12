import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { lerNumero } from "@/lib/numeroBr";
import { SectionCard } from "./AdminPrimitives";
import { cn } from "../utils";

/**
 * Limites do pedido sem conta (modo visitante do app, 12/12/2026, decisão do Rafael): o cliente
 * monta o pedido com a IA antes de criar a conta. Configuração só para isso, separada da página
 * /pedir/ dos anúncios. Os padrões são os recomendados pelo CTO e pelo CFO. Tudo fica no registro
 * do painel (AdminAuditLog).
 *
 *   GET/PUT /admin/ai-visitante-limites   { usd_dia, mensagens_dia, mensagens_ip_hora, codigos_ip_hora, bloqueio_min, motivo }
 */
type Limites = { usd_dia: number; mensagens_dia: number; mensagens_ip_hora: number; codigos_ip_hora: number; bloqueio_min: number };
type Chave = keyof Limites;
type Faixa = { min: number; max: number; inteiro: boolean };

export const CAMPOS_DOS_LIMITES: { chave: Chave; rotulo: string; ajuda: string }[] = [
  { chave: "usd_dia", rotulo: "Teto de gasto da IA (US$ por dia)", ajuda: "Soma de todas as conversas de quem ainda não tem conta, no dia (UTC). Ao chegar no teto, a IA pede para criar a conta." },
  { chave: "mensagens_dia", rotulo: "Mensagens por cliente sem conta (por dia)", ajuda: "Por aparelho. Na vida do aparelho sem conta, o máximo é 60." },
  { chave: "mensagens_ip_hora", rotulo: "Mensagens por IP (por hora)", ajuda: "Mais folgado que a página /pedir/: muita gente sai pelo mesmo IP da operadora." },
  { chave: "codigos_ip_hora", rotulo: "Códigos errados por IP (por hora)", ajuda: "Código da página /pedir/ digitado no app. Acerto não conta." },
  { chave: "bloqueio_min", rotulo: "Tempo de bloqueio (minutos)", ajuda: "Primeiro bloqueio de quem erra demais. No mesmo dia, o segundo é 6 vezes este tempo e o terceiro, 24 vezes." },
];
const AJUDA = "Limites da IA para o cliente que ainda não tem conta no app. Separados da página /pedir/ dos anúncios e do teste do profissional.";
const campo = "mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold outline-none focus:border-orange-400";

const ler = async (res: Response) => {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message || "Não foi possível falar com o servidor.");
  return body;
};
const mostrar = (v: number | null | undefined) => (v == null ? "" : String(v).replace(".", ","));

/** Valor digitado dentro da faixa; inválido = null. Exportada para teste. */
export function lerLimite(t: string, f: Faixa): number | null {
  if (!t.trim()) return null;
  const n = lerNumero(t);
  if (!Number.isFinite(n) || n < f.min || n > f.max) return null;
  if (f.inteiro && !Number.isInteger(n)) return null;
  return f.inteiro ? n : Math.round(n * 100) / 100;
}

export function LimitesDoPedidoSemConta() {
  const [dado, setDado] = useState<{ limites: Limites; padroes: Limites; faixas: Record<Chave, Faixa> } | null>(null);
  const [campos, setCampos] = useState<Record<string, string>>({});
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const carregar = () => apiRequest("GET", "/admin/ai-visitante-limites").then(ler).then((b) => {
    setDado(b);
    setCampos(Object.fromEntries(CAMPOS_DOS_LIMITES.map(({ chave }) => [chave, mostrar(b.limites[chave])])));
  }).catch((e) => setAviso({ texto: e.message, ruim: true }));
  useEffect(() => { void carregar(); }, []);
  if (!dado) {
    return (
      <SectionCard title="Limites do pedido sem conta" dica={AJUDA}>
        {aviso ? <p className="text-sm text-rose-700">{aviso.texto}</p> : <p className="text-sm text-slate-500">Carregando...</p>}
      </SectionCard>
    );
  }
  const valores = Object.fromEntries(CAMPOS_DOS_LIMITES.map(({ chave }) => [chave, lerLimite(campos[chave] ?? "", dado.faixas[chave])])) as Record<Chave, number | null>;
  const invalido = Object.values(valores).some((v) => v == null);
  const salvar = async () => {
    setSalvando(true); setAviso(null);
    try {
      await apiRequest("PUT", "/admin/ai-visitante-limites", { ...valores, motivo: motivo.trim() }).then(ler);
      setAviso({ texto: "Salvo. Vale para as próximas mensagens (em até 1 minuto)." });
      setMotivo("");
      void carregar();
    } catch (e: any) { setAviso({ texto: e.message, ruim: true }); } finally { setSalvando(false); }
  };
  const voltarAoPadrao = () => setCampos(Object.fromEntries(CAMPOS_DOS_LIMITES.map(({ chave }) => [chave, mostrar(dado.padroes[chave])])));
  return (
    <SectionCard title="Limites do pedido sem conta" subtitle="Cliente que monta o pedido com a IA antes de criar a conta" dica={AJUDA}>
      <div className="space-y-2" data-testid="limites-do-pedido-sem-conta">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CAMPOS_DOS_LIMITES.map(({ chave, rotulo, ajuda }) => (
            <label key={chave} className={cn("block rounded-xl border px-3 py-2", valores[chave] == null ? "border-rose-300 bg-rose-50/40" : "border-slate-200")}>
              <span className="block text-xs font-semibold text-slate-800">{rotulo}</span>
              <input aria-label={rotulo} inputMode="decimal" value={campos[chave] ?? ""} onChange={(e) => setCampos((c) => ({ ...c, [chave]: e.target.value }))} className={campo} />
              <span className="mt-0.5 block text-[11px] text-slate-400">{ajuda} Padrão: {mostrar(dado.padroes[chave])}. Aceita de {mostrar(dado.faixas[chave].min)} a {mostrar(dado.faixas[chave].max)}.</span>
            </label>
          ))}
        </div>
        <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} placeholder="Motivo da mudança (fica no registro do painel)" className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400" />
        {aviso ? <p role="status" className={cn("rounded-lg px-3 py-1.5 text-xs font-semibold", aviso.ruim ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{aviso.texto}</p> : null}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={voltarAoPadrao} className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700">Voltar aos padrões</button>
          <button type="button" disabled={invalido || motivo.trim().length < 3 || salvando} onClick={() => void salvar()} className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            {salvando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Salvar limites
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
