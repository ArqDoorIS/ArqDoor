/**
 * Ações de dinheiro do painel novo. Em pagamento, o painel novo faz exatamente o que o antigo faz,
 * pelas mesmas rotas, com os mesmos parâmetros e as mesmas confirmações: por isso abre aqui os
 * próprios componentes do painel antigo, por cima da tela.
 *
 *   contrato    DetalheDoContrato (mudar fase, decidir reclamação, reembolso feito, encerrar contrato)
 *   visitas     AdminVisitasSection (decidir contestação de visita)
 *   indicacoes  AdminReferralsSection (marcar indicação como paga)
 *   taxa        AdminFeesSection (taxa da plataforma)
 *
 * O repasse é feito só no painel da Pagar.me: o contrato abre com semRepasse (sem "Registrar repasse",
 * sem registro de repasse por fase e sem "repasse feito" de reclamação). Só o dono abre estes quadros.
 */
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { DetalheDoContrato } from "../components/analise/DetalheDoContrato";
import { ler } from "../components/analise/comum";
import { AdminVisitasSection } from "../components/AdminVisitasSection";
import { AdminReferralsSection } from "../components/AdminReferralsSection";
import { AdminFeesSection } from "../components/AdminFeesSection";
import type { AdminOperationalTicket, AdminUserOperationsOverview } from "../types";
import { esquecerTudo, type PedidoDoAntigo } from "./ponte";

const TITULO: Record<PedidoDoAntigo["tipo"], string> = {
  contrato: "Ações do contrato",
  visitas: "Contestações de visita",
  indicacoes: "Indicações",
  taxa: "Taxa da plataforma",
};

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
  return <DetalheDoContrato t={t} donoId={donoId} aoMudar={aoMudar} semRepasse />;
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
          Mesmo quadro do painel antigo: mesmas rotas e confirmações. O repasse é feito só no painel da Pagar.me.
        </p>
        {pedido.tipo === "contrato" && <ContratoDoAntigo donoId={pedido.donoId} contratoId={pedido.contratoId} aoMudar={mudou} />}
        {pedido.tipo === "visitas" && <AdminVisitasSection />}
        {pedido.tipo === "indicacoes" && <AdminReferralsSection />}
        {pedido.tipo === "taxa" && <AdminFeesSection />}
      </div>
    </div>
  );
}
