/**
 * Ações de dinheiro do painel novo. Em pagamento, o painel novo faz exatamente o que o antigo faz,
 * pelas mesmas rotas, com os mesmos parâmetros e as mesmas confirmações: por isso abre aqui os
 * próprios componentes do painel antigo, por cima da tela.
 *
 *   contrato    DetalheDoContrato (mudar fase, decidir reclamação, reembolso feito, encerrar contrato)
 *   visitas     AdminVisitasSection (decidir contestação de visita)
 *   transferencias  AdminTransfersSection (registro de repasse e estorno por fase, RegistroDaFase)
 *   indicacoes  AdminReferralsSection (marcar indicação como paga)
 *   taxa        AdminFeesSection (taxa da plataforma)
 *
 * Repasse: como no antigo, só REGISTRO interno do que foi feito à mão no painel da Pagar.me ("Registrar
 * repasse" do contrato, registro por fase e "repasse feito" da reclamação; o saque pela API está
 * desligado no servidor). Só o dono abre estes quadros.
 */
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { DetalheDoContrato } from "../components/analise/DetalheDoContrato";
import { ler } from "../components/analise/comum";
import { AdminVisitasSection } from "../components/AdminVisitasSection";
import { AdminReferralsSection } from "../components/AdminReferralsSection";
import { AdminFeesSection } from "../components/AdminFeesSection";
import { AdminTransfersSection } from "../components/AdminTransfersSection";
import { TabelaDoSinapi } from "../components/analise/TabelaDoSinapi";
import type { AdminOperationalTicket, AdminUserOperationsOverview, DashboardData } from "../types";
import { esquecerTudo, type PedidoDoAntigo } from "./ponte";

const TITULO: Record<PedidoDoAntigo["tipo"], string> = {
  contrato: "Ações do contrato",
  visitas: "Contestações de visita",
  indicacoes: "Indicações",
  taxa: "Taxa da plataforma",
  sinapi: "Tabela do SINAPI",
  transferencias: "Transferências",
};

/** Mesma leitura da aba Transferências do painel antigo (useAdminDashboard: section, page e pageSize 8). */
function TransferenciasDoAntigo({ aoMudar }: { aoMudar: () => void }) {
  const [pagina, setPagina] = useState(1);
  const [versao, setVersao] = useState(0);
  const [dados, setDados] = useState<{ transfers: DashboardData["transfers"]; total: number } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [erroDoRepasse, setErroDoRepasse] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    setErro(null);
    apiRequest("GET", `/admin/dashboard?section=transferencias&page=${pagina}&pageSize=8`)
      .then(ler)
      .then((b) => {
        if (!vivo) return;
        const d = (b as { data: DashboardData }).data;
        setDados({ transfers: d.transfers ?? [], total: d.meta?.pagination?.transfers?.total_pages ?? 1 });
      })
      .catch((e: unknown) => vivo && setErro(e instanceof Error ? e.message : "Não foi possível abrir as transferências."));
    return () => { vivo = false; };
  }, [pagina, versao]);
  const registrado = () => { setVersao((v) => v + 1); aoMudar(); };
  // Igual a payTransfer do useAdminDashboard (o componente do antigo recebe, mas hoje registra fase a fase).
  const registrarContrato = async (ticketId: number) => {
    setErroDoRepasse(null);
    try { await apiRequest("POST", `/admin/transfers/${ticketId}/registrar`).then(ler); registrado(); }
    catch (e: unknown) { setErroDoRepasse(e instanceof Error ? e.message : "Erro ao registrar repasse."); }
  };
  if (erro) return <p className="text-sm text-red-600">{erro}</p>;
  if (!dados) return <p className="text-sm text-slate-500">Abrindo as transferências…</p>;
  return (
    <>
      <AdminTransfersSection transfers={dados.transfers} onPayTransfer={registrarContrato} payingTicketId={null} payTransferError={erroDoRepasse} onRegistrado={registrado} />
      {dados.total > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <button type="button" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} className="rounded-lg bg-slate-100 px-3 py-1 disabled:opacity-40">Anterior</button>
          <span>Página {pagina} de {dados.total}</span>
          <button type="button" disabled={pagina >= dados.total} onClick={() => setPagina((p) => p + 1)} className="rounded-lg bg-slate-100 px-3 py-1 disabled:opacity-40">Próxima</button>
        </div>
      )}
    </>
  );
}

function ContratoDoAntigo({ donoId, contratoId, aoMudar }: { donoId: number; contratoId: number; aoMudar: () => void }) {
  const [t, setT] = useState<AdminOperationalTicket | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    apiRequest("GET", `/admin/users/${donoId}/operations`, undefined, undefined, 90000)
      .then(ler)
      .then((b) => {
        if (!vivo) return;
        const d = (b as { data: AdminUserOperationsOverview }).data;
        const achado = d.conversations.flatMap((c) => c.contracts).find((x) => x.id === contratoId) ?? null;
        if (achado) setT(achado);
        else setErro("Contrato não encontrado nesta conta.");
      })
      .catch((e: unknown) => vivo && setErro(e instanceof Error ? e.message : "Não foi possível abrir o contrato."));
    return () => { vivo = false; };
  }, [donoId, contratoId]);
  if (erro) return <p className="text-sm text-red-600">{erro}</p>;
  if (!t) return <p className="text-sm text-slate-500">Abrindo o contrato…</p>;
  return <DetalheDoContrato t={t} donoId={donoId} aoMudar={aoMudar} />;
}

export function AcoesDoPainelAntigo({ pedido, fechar, aoMudar }: { pedido: PedidoDoAntigo; fechar: () => void; aoMudar?: () => void }) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") fechar(); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fechar]);
  const mudou = () => { esquecerTudo(); aoMudar?.(); };
  return (
    <div role="dialog" aria-label={TITULO[pedido.tipo]} data-testid="acoes-do-painel-antigo" style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "28px 16px", background: "rgba(6,7,8,0.62)", backdropFilter: "blur(6px)", overflowY: "auto" }} onClick={fechar}>
      <div className="w-full max-w-4xl rounded-2xl bg-white p-5 text-slate-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="flex-1 text-lg font-semibold">{TITULO[pedido.tipo]}</h2>
          <button type="button" onClick={fechar} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200">Fechar</button>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          Mesmo quadro do painel antigo: mesmas rotas e confirmações. O repasse em si é feito no painel da Pagar.me; aqui fica só o registro.
        </p>
        {pedido.tipo === "contrato" && <ContratoDoAntigo donoId={pedido.donoId} contratoId={pedido.contratoId} aoMudar={mudou} />}
        {pedido.tipo === "visitas" && <AdminVisitasSection />}
        {pedido.tipo === "indicacoes" && <AdminReferralsSection />}
        {pedido.tipo === "taxa" && <AdminFeesSection />}
        {pedido.tipo === "sinapi" && <TabelaDoSinapi />}
        {pedido.tipo === "transferencias" && <TransferenciasDoAntigo aoMudar={mudou} />}
      </div>
    </div>
  );
}
