import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import type { AdminTransferStepRow } from "../types";
import { formatCurrency } from "../utils";

/**
 * Registro de repasse e estorno de uma fase (01/12/2026, ordem do Rafael). O painel NÃO move
 * dinheiro: a ArqDoor faz o repasse ou o estorno à mão no painel da Pagar.me e registra aqui,
 * para o app mostrar a mesma movimentação ao profissional e ao cliente.
 * Servidor: POST /admin/steps/:id/repasse (travas em services/repasse/regras.js).
 */
type Tipo = "repasse_total" | "repasse_parcial" | "estorno_total" | "estorno_parcial" | "repasse_e_estorno";

const TIPOS: { tipo: Tipo; rotulo: string; explica: string; repasse: boolean; estorno: boolean; soParaNova?: boolean }[] = [
  { tipo: "repasse_total", rotulo: "Repasse total", explica: "O profissional recebeu tudo o que é dele nesta fase.", repasse: false, estorno: false, soParaNova: true },
  { tipo: "repasse_parcial", rotulo: "Repasse parcial", explica: "Parte ao profissional; o resto continua a liberar.", repasse: true, estorno: false },
  { tipo: "estorno_total", rotulo: "Estorno total ao cliente", explica: "Todo o valor pago da fase voltou ao cliente.", repasse: false, estorno: false, soParaNova: true },
  { tipo: "estorno_parcial", rotulo: "Estorno parcial ao cliente", explica: "Parte voltou ao cliente; o resto continua a liberar.", repasse: false, estorno: true },
  { tipo: "repasse_e_estorno", rotulo: "Repasse parcial e estorno do resto", explica: "Parte ao profissional e o resto ao cliente. Fecha a fase.", repasse: true, estorno: true },
];

const lerValor = (v: string) => {
  // "1.234,56" (com vírgula: ponto é milhar) ou "1234.56"
  const t = String(v).trim().replace(/\s|R\$/g, "");
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};
/** Data e hora local no formato do <input type="datetime-local">. */
const agoraLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const novaChave = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

type Props = {
  step: AdminTransferStepRow;
  aoFechar: () => void;
  aoRegistrar: (mensagem: string) => void;
};

export function RegistroDaFase({ step, aoFechar, aoRegistrar }: Props) {
  const doProfissional = Number(step.do_profissional ?? step.price);
  const pago = Number(step.pago ?? step.price);
  const repassado = Number(step.repassado ?? 0);
  const estornado = Number(step.estornado ?? 0);
  const aLiberar = Number(step.price);
  const estornavel = Number(step.estornavel ?? pago);
  const nova = !step.registro_parcial && repassado === 0 && estornado === 0;

  const opcoes = TIPOS.filter((t) => nova || !t.soParaNova);
  const [tipo, setTipo] = useState<Tipo>(opcoes[0].tipo);
  const [valorRepasse, setValorRepasse] = useState("");
  const [valorEstorno, setValorEstorno] = useState("");
  const [operacao, setOperacao] = useState("");
  const [feitoEm, setFeitoEm] = useState(agoraLocal());
  const [motivo, setMotivo] = useState("");
  const [conferindo, setConferindo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // uma chave por formulário aberto: clicar duas vezes não grava dois registros
  const [chave] = useState(novaChave);

  const def = TIPOS.find((t) => t.tipo === tipo)!;
  const r = tipo === "repasse_total" ? doProfissional : def.repasse ? lerValor(valorRepasse) : 0;
  const e = tipo === "estorno_total" ? pago : def.estorno ? lerValor(valorEstorno) : 0;

  // mesmas travas do servidor, para o erro aparecer antes de enviar
  const problema = useMemo(() => {
    if (def.repasse && !(r > 0)) return "Informe o valor repassado.";
    if (def.estorno && !(e > 0)) return "Informe o valor estornado.";
    if (tipo === "repasse_parcial" && r > aLiberar + 0.005) return `O repasse passa do que falta liberar (${formatCurrency(aLiberar)}).`;
    if (tipo === "estorno_parcial" && e >= estornavel - 0.005) return `O estorno parcial precisa ser menor que ${formatCurrency(estornavel)}. Para devolver tudo, use estorno total.`;
    if (repassado + r > doProfissional + 0.005) return `O repasse passa do valor do profissional (${formatCurrency(doProfissional)}).`;
    if (repassado + estornado + r + e > pago + 0.005) return `Repasse mais estorno passa do valor pago da fase (${formatCurrency(pago)}).`;
    if (motivo.trim().length < 3) return "Escreva o motivo ou uma nota.";
    if (!feitoEm) return "Informe a data.";
    return null;
  }, [def, r, e, tipo, aLiberar, estornavel, repassado, estornado, doProfissional, pago, motivo, feitoEm]);

  const enviar = async () => {
    setEnviando(true);
    setErro(null);
    try {
      const resposta = await apiRequest("POST", `/admin/steps/${step.id}/repasse`, {
        tipo,
        ...(def.repasse ? { valor_repasse: r } : {}),
        ...(def.estorno ? { valor_estorno: e } : {}),
        motivo: motivo.trim(),
        pagarme_operacao_id: operacao.trim() || null,
        feito_em: new Date(feitoEm).toISOString(),
        chave,
      });
      const corpo = (await resposta.json().catch(() => ({}))) as { message?: string };
      if (!resposta.ok) throw new Error(corpo.message || "Não foi possível registrar.");
      aoRegistrar(`${def.rotulo} registrado na fase ${step.title}.`);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível registrar.");
      setConferindo(false);
    } finally {
      setEnviando(false);
    }
  };

  const campo = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400";

  return (
    <div role="group" aria-label={`Registrar repasse ou estorno: ${step.title}`} className="mt-3 w-full space-y-3 rounded-xl border border-orange-200 bg-orange-50/50 p-3 text-sm">
      <p className="text-xs text-slate-600">
        O painel não move dinheiro. Faça o repasse ou o estorno no painel da Pagar.me e registre aqui o que foi feito.
      </p>
      <div className="grid gap-1 text-xs text-slate-600 sm:grid-cols-4">
        <span>Do profissional: <b className="text-slate-900">{formatCurrency(doProfissional)}</b></span>
        <span>Pago pelo cliente: <b className="text-slate-900">{formatCurrency(pago)}</b></span>
        <span>Já repassado: <b className="text-slate-900">{formatCurrency(repassado)}</b></span>
        <span>Já estornado: <b className="text-slate-900">{formatCurrency(estornado)}</b></span>
      </div>

      <fieldset className="space-y-1" disabled={conferindo || enviando}>
        <legend className="text-xs font-semibold text-slate-600">Tipo</legend>
        {opcoes.map((t) => (
          <label key={t.tipo} className="flex cursor-pointer items-start gap-2">
            <input type="radio" name={`tipo-${step.id}`} className="mt-1" checked={tipo === t.tipo} onChange={() => setTipo(t.tipo)} />
            <span><span className="font-semibold text-slate-900">{t.rotulo}</span> <span className="text-xs text-slate-500">{t.explica}</span></span>
          </label>
        ))}
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        {def.repasse ? (
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Valor repassado ao profissional</span>
            <input aria-label="Valor repassado ao profissional" inputMode="decimal" value={valorRepasse} onChange={(x) => setValorRepasse(x.target.value)} disabled={conferindo} className={campo} placeholder={`até ${formatCurrency(aLiberar)}`} />
          </label>
        ) : null}
        {def.estorno ? (
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Valor estornado ao cliente</span>
            <input aria-label="Valor estornado ao cliente" inputMode="decimal" value={valorEstorno} onChange={(x) => setValorEstorno(x.target.value)} disabled={conferindo} className={campo} placeholder={`até ${formatCurrency(estornavel)}`} />
          </label>
        ) : null}
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Id da operação na Pagar.me (opcional)</span>
          <input aria-label="Id da operação na Pagar.me" value={operacao} onChange={(x) => setOperacao(x.target.value)} disabled={conferindo} className={campo} placeholder="tran_... ou ch_..." />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Feito na Pagar.me em</span>
          <input aria-label="Data da operação" type="datetime-local" value={feitoEm} max={agoraLocal()} onChange={(x) => setFeitoEm(x.target.value)} disabled={conferindo} className={campo} />
        </label>
      </div>
      <label className="block">
        <span className="text-xs font-semibold text-slate-600">Motivo ou nota</span>
        <textarea aria-label="Motivo ou nota" value={motivo} onChange={(x) => setMotivo(x.target.value)} disabled={conferindo} rows={2} className={campo} />
      </label>

      {conferindo ? (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
          <p className="font-semibold text-slate-900">Confirme o registro</p>
          <ul className="list-disc space-y-0.5 pl-5 text-slate-700">
            <li>{def.rotulo} · fase {step.title}</li>
            {r > 0 ? <li>Profissional: {formatCurrency(r)} entra como recebido na Carteira dele.</li> : null}
            {e > 0 ? <li>Cliente: {formatCurrency(e)} aparece como devolvido nos Pagamentos dele.</li> : null}
            <li>Registrar não transfere nem estorna nada. Só registre o que já foi feito na Pagar.me.</li>
          </ul>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setConferindo(false)} disabled={enviando}>Voltar</Button>
            <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={enviar} disabled={enviando}>
              {enviando ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
              Confirmar registro
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={aoFechar}>Cancelar</Button>
          <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" disabled={Boolean(problema)} onClick={() => setConferindo(true)}>
            Revisar registro
          </Button>
          {problema ? <span className="text-xs font-semibold text-rose-700">{problema}</span> : null}
        </div>
      )}
      {erro ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p> : null}
    </div>
  );
}
