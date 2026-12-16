import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import type { AdminTransferExtraRow } from "../types";
import { formatCurrency, formatDateTime } from "../utils";

/**
 * Registro do repasse de um serviço extra pago (validação do admin, lote 2, E9). O painel NÃO move
 * dinheiro: a ArqDoor faz o repasse à mão no painel da Pagar.me e registra aqui. O mesmo corpo e
 * as mesmas travas do painel novo (Negócios > Repasses, `registrarRepasseDoExtra`):
 * ID da operação obrigatório, data que não seja no futuro, motivo opcional e um passo de
 * confirmação. Servidor: POST /admin/extras/:id/repasse (services/repasse/registroDeExtra.js).
 */

/** Data e hora local no formato do <input type="datetime-local">. */
const agoraLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
// a mesma regra do servidor para o ID da operação
const ID_DA_OPERACAO = /^[A-Za-z0-9_-]{6,80}$/;

type Props = {
  extra: AdminTransferExtraRow;
  aoFechar: () => void;
  aoRegistrar: (mensagem: string) => void;
};

export function RegistroDoExtra({ extra, aoFechar, aoRegistrar }: Props) {
  const doProfissional = Number(extra.do_profissional ?? extra.price);
  const [operacao, setOperacao] = useState("");
  const [feitoEm, setFeitoEm] = useState(agoraLocal());
  const [motivo, setMotivo] = useState("");
  const [conferindo, setConferindo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const quando = feitoEm ? new Date(feitoEm) : null;
  const problema = !ID_DA_OPERACAO.test(operacao.trim())
    ? "Cole o ID da operação na Pagar.me (letras, números, _ ou -)."
    : !quando || Number.isNaN(quando.getTime())
      ? "Informe a data em que foi feito na Pagar.me."
      : quando.getTime() > Date.now() + 60_000
        ? "A data não pode ser no futuro."
        : motivo.trim().length > 1000
          ? "O motivo vai até 1000 letras."
          : null;

  const enviar = async () => {
    if (problema || !quando) return;
    setEnviando(true);
    setErro(null);
    try {
      const resposta = await apiRequest("POST", `/admin/extras/${extra.id}/repasse`, {
        pagarme_operacao_id: operacao.trim(),
        feito_em: quando.toISOString(),
        motivo: motivo.trim() || undefined,
      });
      const corpo = (await resposta.json().catch(() => ({}))) as { message?: string };
      if (!resposta.ok) throw new Error(corpo.message || "Não foi possível registrar.");
      aoRegistrar(`Repasse do serviço extra registrado: ${extra.title}.`);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível registrar.");
      setConferindo(false);
    } finally {
      setEnviando(false);
    }
  };

  const campo = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400";

  return (
    <div role="group" aria-label={`Registrar repasse do serviço extra: ${extra.title}`} className="mt-3 w-full space-y-3 rounded-xl border border-orange-200 bg-orange-50/50 p-3 text-sm">
      <p className="text-xs text-slate-600">
        O painel não move dinheiro. Faça o repasse no painel da Pagar.me e registre aqui o que foi feito.
      </p>
      <div className="grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
        <span>Do profissional: <b className="text-slate-900">{formatCurrency(doProfissional)}</b></span>
        {extra.pago != null ? (
          <span>Pago pelo cliente: <b className="text-slate-900">{formatCurrency(Number(extra.pago))}</b></span>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Id da operação na Pagar.me</span>
          <input aria-label="Id da operação na Pagar.me" value={operacao} onChange={(x) => setOperacao(x.target.value)} disabled={conferindo} className={campo} placeholder="tran_... ou ch_..." />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Feito na Pagar.me em</span>
          <input aria-label="Data da operação" type="datetime-local" value={feitoEm} max={agoraLocal()} onChange={(x) => setFeitoEm(x.target.value)} disabled={conferindo} className={campo} />
        </label>
      </div>
      <label className="block">
        <span className="text-xs font-semibold text-slate-600">Motivo ou nota (opcional)</span>
        <textarea aria-label="Motivo ou nota" value={motivo} onChange={(x) => setMotivo(x.target.value)} disabled={conferindo} rows={2} className={campo} />
      </label>

      {conferindo ? (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
          <p className="font-semibold text-slate-900">Registrar o repasse do serviço extra?</p>
          <p className="text-slate-700">
            Confira se o repasse de {formatCurrency(doProfissional)} já foi feito na Pagar.me (operação {operacao.trim()}, em {formatDateTime(quando ? quando.toISOString() : null)}). Este painel só grava o registro; não move dinheiro.
          </p>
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
