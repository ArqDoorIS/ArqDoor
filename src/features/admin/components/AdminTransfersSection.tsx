import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCnpj, formatCpf } from "@/lib/utils";
import type { AdminTransferRow, DashboardData, ResumoDaFilaDeRepasse } from "../types";
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTime,
  participantSubtitle,
  receivingMethodLabel,
} from "../utils";
import { EmptyState, SectionCard, StatusBadge } from "./AdminPrimitives";
import { RegistroDaFase } from "./RegistroDaFase";
import { RegistroDoExtra } from "./RegistroDoExtra";

type AdminTransfersSectionProps = {
  transfers: DashboardData["transfers"];
  onPayTransfer: (ticketId: number) => Promise<void>;
  payingTicketId: number | null;
  payTransferError: string | null;
  /** recarrega a lista depois de um registro de repasse ou estorno */
  onRegistrado?: () => void;
  /**
   * Total da fila inteira, de todas as páginas (summary.transferencias da API; lote 3, B21).
   * Sem ele (API antiga), os números do alto somam só a página aberta e dizem isso.
   */
  resumo?: ResumoDaFilaDeRepasse | null;
};

const maskBankDocument = (value: string | null | undefined) => {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "Documento não informado";
  if (digits.length <= 11) {
    const formatted = formatCpf(digits);
    return `${formatted.slice(0, 3)}.***.***-${formatted.slice(-2)}`;
  }
  const formatted = formatCnpj(digits);
  return `${formatted.slice(0, 2)}.***.***/****-${formatted.slice(-2)}`;
};

const bankSummary = (contract: AdminTransferRow["contracts"][number]) => {
  const lines: string[] = [];

  if (contract.provider_bank_name) {
    lines.push(
      [
        contract.provider_bank_name,
        contract.provider_bank_agency ? `Agência ${contract.provider_bank_agency}` : null,
        contract.provider_bank_account ? `Conta ${contract.provider_bank_account}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    );
  }

  if (contract.provider_bank_document) {
    lines.push(`Documento da conta: ${maskBankDocument(contract.provider_bank_document)}`);
  }

  if (contract.provider_pix_key) {
    lines.push(`PIX: ${contract.provider_pix_key}`);
  }

  return lines;
};

/**
 * Transferências: fases pagas e aprovadas esperando o repasse. Desde 01/12/2026 o painel só
 * REGISTRA, fase a fase, o que a ArqDoor fez à mão no painel da Pagar.me (repasse, estorno ou
 * os dois). O botão "Pagar prestador", que sacava pela API, saiu daqui; desde 07/12/2026 o servidor
 * não tem mais código de saque (adminPayTransferController só registra).
 */
export function AdminTransfersSection({
  transfers,
  payTransferError,
  onRegistrado,
  resumo,
}: AdminTransfersSectionProps) {
  const [registrando, setRegistrando] = useState<number | null>(null);
  // serviço extra pago (lote 2, E9): `ready_total` já soma o valor deles; agora a lista também mostra
  const [registrandoExtra, setRegistrandoExtra] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // números do alto: a fila inteira quando a API manda o resumo; senão, só esta página (B21)
  const nesta = resumo ? "" : " (nesta página)";
  const prestadores = resumo ? Number(resumo.prestadores || 0) : transfers.length;
  const etapas = resumo
    ? Number(resumo.etapas || 0)
    : transfers.reduce((sum, item) => sum + Number(item.ready_steps_count || 0), 0);
  const aLiberar = resumo
    ? Number(resumo.a_liberar || 0)
    : transfers.reduce((sum, item) => sum + Number(item.ready_total || 0), 0);
  return (
    <div className="mt-2 space-y-2">
      <div className="grid gap-2 grid-cols-3">
        <SectionCard title="Prestadores prontos" subtitle={`Com repasse liberado${nesta}`}>
          <p className="text-xl font-semibold tracking-tight text-slate-950">
            {prestadores}
          </p>
        </SectionCard>
        <SectionCard title="Etapas liberadas" subtitle={`Já pagas e concluídas${nesta}`}>
          <p className="text-xl font-semibold tracking-tight text-slate-950">
            {etapas}
          </p>
        </SectionCard>
        <SectionCard title="A liberar" subtitle={`Falta repassar ao profissional${nesta}`}>
          <p className="text-xl font-semibold tracking-tight text-slate-950">
            {formatCurrency(aLiberar)}
          </p>
        </SectionCard>
      </div>

      {aviso && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {aviso}
        </div>
      )}

      {payTransferError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {payTransferError}
        </div>
      )}

      {transfers.length ? (
        <div className="space-y-4">
          {transfers.map((transfer) => (
            <SectionCard
              key={`${transfer.provider?.id || "provider"}-${transfer.provider_id || "na"}`}
              title={transfer.provider?.name || "Prestador"}
              subtitle={participantSubtitle(transfer.provider)}
            >
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <InfoBox
                    label="Pronto para repasse"
                    value={formatCurrency(transfer.ready_total)}
                  />
                  <InfoBox
                    label="Etapas liberadas"
                    value={`${transfer.ready_steps_count} etapa(s)`}
                  />
                  <InfoBox
                    label="Contratos ativos"
                    value={`${transfer.active_contracts_count} ativo(s)`}
                  />
                </div>

                <div className="space-y-3">
                  {transfer.contracts.map((contract) => (
                    <div
                      key={contract.ticket_id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              Contrato #{contract.ticket_id}
                            </p>
                            <StatusBadge label={contract.status} tone="amber" />
                            <StatusBadge
                              label={receivingMethodLabel(contract.provider_receiving_method)}
                              tone={contract.provider_receiving_method === "standard" ? "sky" : "slate"}
                            />
                          </div>
                          <p className="mt-2 text-sm text-slate-500">
                            Cliente: {contract.contractor?.name || "Não identificado"}
                          </p>
                          <p className="mt-1 text-sm text-slate-500" title={formatDateTime(contract.updated_at)}>
                            Atualizado {formatRelativeTime(contract.updated_at)}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <p className="text-lg font-semibold text-slate-950">
                            {formatCurrency(contract.ready_total)}
                          </p>
                          <p className="text-sm text-slate-500">
                            {contract.ready_steps_count} etapa(s)
                            {(contract.extras || []).length
                              ? ` e ${(contract.extras || []).length} serviço(s) extra(s)`
                              : ""}{" "}
                            a registrar
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-2">
                          {contract.steps.length ? (
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                              Etapas disponíveis
                            </p>
                          ) : null}
                          <div className="space-y-2">
                            {contract.steps.map((step) => (
                              <div
                                key={step.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3"
                              >
                                <div>
                                  <p className="text-sm font-semibold text-slate-900">
                                    {step.title}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {step.group_label} • {step.payout_reason}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <p className="text-sm font-semibold text-slate-900">
                                      {formatCurrency(step.price)}
                                    </p>
                                    <p className="text-xs text-slate-500" title={formatDateTime(step.updated_at)}>
                                      {step.registro_parcial
                                        ? `já repassado ${formatCurrency(step.repassado ?? 0)} · estornado ${formatCurrency(step.estornado ?? 0)}`
                                        : formatRelativeTime(step.updated_at)}
                                    </p>
                                  </div>
                                  {registrando !== step.id ? (
                                    <Button
                                      size="sm"
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                      onClick={() => { setAviso(null); setRegistrando(step.id); }}
                                    >
                                      Registrar
                                    </Button>
                                  ) : null}
                                </div>
                                {registrando === step.id ? (
                                  <RegistroDaFase
                                    step={step}
                                    aoFechar={() => setRegistrando(null)}
                                    aoRegistrar={(mensagem) => {
                                      setRegistrando(null);
                                      setAviso(mensagem);
                                      onRegistrado?.();
                                    }}
                                  />
                                ) : null}
                              </div>
                            ))}
                          </div>
                          {(contract.extras || []).length ? (
                            <>
                              <p className="pt-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                Serviços extras pagos
                              </p>
                              <div className="space-y-2">
                                {(contract.extras || []).map((extra) => (
                                  <div
                                    key={extra.id}
                                    data-testid="extra-a-repassar"
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3"
                                  >
                                    <div>
                                      <p className="text-sm font-semibold text-slate-900">
                                        Serviço extra · {extra.title}
                                      </p>
                                      <p className="mt-1 text-xs text-slate-500">
                                        {extra.payout_reason || "Serviço extra pago pelo cliente. Faça o repasse na Pagar.me e registre aqui."}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <div className="text-right">
                                        <p className="text-sm font-semibold text-slate-900">
                                          {formatCurrency(extra.price)}
                                        </p>
                                        <p className="text-xs text-slate-500" title={formatDateTime(extra.updated_at)}>
                                          {extra.updated_at ? `pago ${formatRelativeTime(extra.updated_at)}` : "pago"}
                                        </p>
                                      </div>
                                      {registrandoExtra !== extra.id ? (
                                        <Button
                                          size="sm"
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                          onClick={() => { setAviso(null); setRegistrandoExtra(extra.id); }}
                                        >
                                          Registrar repasse
                                        </Button>
                                      ) : null}
                                    </div>
                                    {registrandoExtra === extra.id ? (
                                      <RegistroDoExtra
                                        extra={extra}
                                        aoFechar={() => setRegistrandoExtra(null)}
                                        aoRegistrar={(mensagem) => {
                                          setRegistrandoExtra(null);
                                          setAviso(mensagem);
                                          onRegistrado?.();
                                        }}
                                      />
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                            </>
                          ) : null}
                        </div>

                        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                            Dados para transferência
                          </p>

                          <div className="space-y-2 text-sm text-slate-600">
                            <p className="font-semibold text-slate-900">
                              {contract.provider_receiving_account_label || "Conta selecionada no contrato"}
                            </p>
                            {contract.provider_receiving_method === "standard" ? (
                              bankSummary(contract).length ? (
                                bankSummary(contract).map((line) => <p key={line}>{line}</p>)
                              ) : (
                                <p>Nenhum dado bancário salvo no snapshot desse contrato.</p>
                              )
                            ) : (
                              <p>
                                Recebimento via Escrow. O contrato está pronto para repasse, mas não
                                usa conta bancária manual neste fluxo.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nenhum repasse a registrar agora"
          description="Quando uma etapa estiver paga e aprovada pelo cliente, ela aparece aqui. Faça o repasse ou o estorno na Pagar.me e registre cada etapa."
        />
      )}
    </div>
  );
}

type InfoBoxProps = {
  label: string;
  value: string;
};

function InfoBox({ label, value }: InfoBoxProps) {
  return (
    <div className="rounded-[22px] bg-slate-50/80 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
