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
 * desligado no servidor). Só o dono abre estes quadros (menos Pesquisas, que o revisor também via no antigo).
 *
 * Desde 15/12/2026 (spec 2026-12-painel-novo-padrao, o painel novo virou o padrão), também o que
 * só o antigo tinha e não é dinheiro, para ninguém precisar abrir o antigo:
 *
 *   punicoes         AdminPunicoesSection (a lista geral de punições e denúncias)
 *   contaDeTeste     NovaContaDeTeste (só no staging, onde o backend dela existe)
 *   impulsionamento  AdminImpulsionamentoSection (profissionais com o multiplicador, restaurar o padrão)
 *   algoritmo        RegrasDoAlgoritmo (restaurar as regras de fábrica ou uma versão)
 *   iaChave          AdminAiSection e LimitesDoPedidoSemConta (testar a chave, limites do pedido sem conta)
 *   publicacoes      AdminListingsSection (inclui as ofertas dos profissionais: esconder e apagar)
 *   atendimento      SupportPanel do antigo (a conversa da ArqDoor com a pessoa: histórico e enviar)
 *   notificacoes     AdminNotificacoesSection (comunicados, personalizadas, eventos automáticos, modelos)
 *   pesquisas        AdminPesquisasSection (respostas das pesquisas do app; o revisor também abre, como no antigo)
 *   analise          AdminAnaliseSection (visão geral, caminhos, perfis, pessoas, investigar, algoritmo com o
 *                    histórico de listas e o preço do profissional, precisão da IA, planilha), num quadro mais largo
 *
 * Camada: o quadro abre num portal no fim da página, no z-index 50, o mesmo das janelas do Radix
 * (Dialog, AlertDialog e a Janela da Análise). O que já estava na tela (o aviso de cookies, por
 * exemplo) fica por baixo dele; as janelas que abrem de dentro entram depois no fim da página e
 * ficam por cima. Até 15/12 ele ficava dentro do painel no 60, e elas abriam escondidas atrás dele
 * (a página travava até o Esc).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { apiRequest } from "@/lib/queryClient";
import { DetalheDoContrato } from "../components/analise/DetalheDoContrato";
import { ler } from "../components/analise/comum";
import { AdminVisitasSection } from "../components/AdminVisitasSection";
import { AdminReferralsSection } from "../components/AdminReferralsSection";
import { AdminFeesSection } from "../components/AdminFeesSection";
import { AdminTransfersSection } from "../components/AdminTransfersSection";
import { TabelaDoSinapi } from "../components/analise/TabelaDoSinapi";
import { RegrasDoAlgoritmo } from "../components/analise/RegrasDoAlgoritmo";
import { AdminPunicoesSection } from "../components/AdminPunicoesSection";
import { NovaContaDeTeste } from "../components/ContasDeTeste";
import { AdminImpulsionamentoSection } from "../components/AdminImpulsionamentoSection";
import { AdminAiSection } from "../components/AdminAiSection";
import { LimitesDoPedidoSemConta } from "../components/LimitesDoPedidoSemConta";
import { AdminListingsSection } from "../components/AdminListingsSection";
import { SupportPanel } from "../components/AdminUsersSection";
import { AdminNotificacoesSection } from "../components/AdminNotificacoesSection";
import { AdminPesquisasSection } from "../components/AdminPesquisasSection";
import { AdminAnaliseSection } from "../components/AdminAnaliseSection";
import { FilaDaVitrine } from "../components/vitrine/FilaDaVitrine";
import { FotosDeAuditoria } from "../components/vitrine/FotosDeAuditoria";
import { CLIENT_MESSAGE_PAGE_SIZE } from "../constants";
import { paginateClientSide } from "../utils";
import type { AdminDirectConversation, AdminOperationalTicket, AdminUserOperationsOverview, DashboardData } from "../types";
import { esquecerTudo, type PedidoDoAntigo } from "./ponte";

const TITULO: Record<PedidoDoAntigo["tipo"], string> = {
  contrato: "Ações do contrato",
  visitas: "Contestações de visita",
  indicacoes: "Indicações",
  taxa: "Taxa da plataforma",
  sinapi: "Tabela do SINAPI",
  transferencias: "Transferências",
  punicoes: "Punições",
  contaDeTeste: "Nova conta de teste",
  impulsionamento: "Impulsionamento",
  algoritmo: "Regras do algoritmo",
  iaChave: "Chave e limites da IA",
  publicacoes: "Publicações",
  atendimento: "Atendimento",
  notificacoes: "Notificações",
  pesquisas: "Pesquisas",
  analise: "Análise",
  vitrineFila: "Fila da Vitrine",
  vitrineFotos: "Fotos de auditoria da Vitrine",
};

/**
 * Quadros do antigo que mudam dados sem avisar quem os abriu: ao fechar, o painel novo lê tudo de
 * novo, para a tela de trás não ficar com o dado velho (uma punição dada, uma oferta escondida).
 */
const RELER_AO_FECHAR = new Set<PedidoDoAntigo["tipo"]>(["punicoes", "impulsionamento", "algoritmo", "iaChave", "publicacoes", "analise"]);

/** Quadros que no antigo ocupavam a largura toda (até 1600px): abrem mais largos. */
const LARGO = new Set<PedidoDoAntigo["tipo"]>(["analise"]);

/** Quadros que mexem em dinheiro: só neles vale o aviso do repasse feito na Pagar.me. */
const DE_DINHEIRO = new Set<PedidoDoAntigo["tipo"]>(["contrato", "transferencias", "indicacoes", "taxa", "visitas", "vitrineFila"]);

/**
 * Atendimento: a conversa da ArqDoor com a pessoa, como na aba Usuários do painel antigo
 * (useAdminDashboard: GET /admin/messages/:id, POST /admin/message { userId, content } e a
 * conversa lida de novo depois de enviar).
 */
export function AtendimentoDoAntigo({ userId, aoMudar }: { userId: number; aoMudar?: () => void }) {
  const [conversa, setConversa] = useState<AdminDirectConversation | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [rascunho, setRascunho] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroDoEnvio, setErroDoEnvio] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const b = (await apiRequest("GET", `/admin/messages/${userId}`).then(ler)) as { data: AdminDirectConversation };
      setConversa(b.data);
    } catch {
      setConversa(null);
      setErro("Não foi possível carregar a conversa administrativa.");
    } finally {
      setCarregando(false);
    }
  }, [userId]);

  useEffect(() => { void carregar(); }, [carregar]);

  const paginacao = useMemo(
    () => paginateClientSide(conversa?.messages || [], pagina, CLIENT_MESSAGE_PAGE_SIZE),
    [conversa?.messages, pagina],
  );

  const enviar = async () => {
    if (!rascunho.trim()) return;
    setEnviando(true);
    setErroDoEnvio(null);
    try {
      await apiRequest("POST", "/admin/message", { userId, content: rascunho.trim() }).then(ler);
      setRascunho("");
      await carregar();
      aoMudar?.();
    } catch {
      setErroDoEnvio("Não foi possível enviar a mensagem administrativa.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SupportPanel
      directConversation={conversa}
      loading={carregando}
      error={erro}
      pagination={paginacao}
      onPrevious={() => setPagina((p) => Math.max(1, p - 1))}
      onNext={() => setPagina((p) => Math.min(paginacao.totalPages, p + 1))}
      messageDraft={rascunho}
      onMessageDraftChange={setRascunho}
      sendingMessage={enviando}
      adminMessageError={erroDoEnvio}
      onSendAdminMessage={enviar}
    />
  );
}

/** Mesma leitura da aba Transferências do painel antigo (useAdminDashboard: section, page e pageSize 8). */
function TransferenciasDoAntigo({ aoMudar }: { aoMudar: () => void }) {
  const [pagina, setPagina] = useState(1);
  const [versao, setVersao] = useState(0);
  const [dados, setDados] = useState<{ transfers: DashboardData["transfers"]; total: number; resumo: DashboardData["summary"]["transferencias"] } | null>(null);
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
        // resumo: o total da fila inteira, não só desta página de 8 (lote 3, B21)
        setDados({ transfers: d.transfers ?? [], total: d.meta?.pagination?.transfers?.total_pages ?? 1, resumo: d.summary?.transferencias ?? null });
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
      <AdminTransfersSection transfers={dados.transfers} resumo={dados.resumo} onPayTransfer={registrarContrato} payingTicketId={null} payTransferError={erroDoRepasse} onRegistrado={registrado} />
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

export function AcoesDoPainelAntigo({ pedido, fechar: fecharQuadro, aoMudar }: { pedido: PedidoDoAntigo; fechar: () => void; aoMudar?: () => void }) {
  const mudou = useCallback(() => { esquecerTudo(); aoMudar?.(); }, [aoMudar]);
  const fechar = useCallback(() => {
    if (RELER_AO_FECHAR.has(pedido.tipo)) mudou();
    fecharQuadro();
  }, [pedido.tipo, mudou, fecharQuadro]);
  // O quadro de Notificações guarda a sub-aba no # do endereço, o mesmo lugar onde o painel novo
  // guarda a aba da tela (#aba=...). Fechou o quadro, o # volta a ser o da tela.
  useEffect(() => {
    const hashDaTela = window.location.hash;
    return () => {
      if (window.location.hash === hashDaTela) return;
      try { window.history.replaceState(null, "", window.location.pathname + window.location.search + hashDaTela); } catch { /* sem histórico */ }
    };
  }, []);
  useEffect(() => {
    // Uma janela aberta dentro do quadro (Radix) já fecha com o Esc e marca o evento: aí o quadro fica.
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) fechar(); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fechar]);
  return createPortal(
    <div role="dialog" aria-label={TITULO[pedido.tipo]} data-testid="acoes-do-painel-antigo" style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "28px 16px", background: "rgba(6,7,8,0.62)", backdropFilter: "blur(6px)", overflowY: "auto" }} onClick={fechar}>
      <div className={`w-full ${LARGO.has(pedido.tipo) ? "max-w-7xl" : "max-w-4xl"} rounded-2xl bg-white p-5 text-slate-900 shadow-xl`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="flex-1 text-lg font-semibold">{TITULO[pedido.tipo]}</h2>
          <button type="button" onClick={fechar} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200">Fechar</button>
        </div>
        {/* lote 4 da validação do admin: o quadro não fala mais em "painel antigo" (ele saiu em 16/12) */}
        {DE_DINHEIRO.has(pedido.tipo) && (
          <p className="mb-4 text-xs text-slate-500">O repasse em si é feito no painel da Pagar.me; aqui fica só o registro.</p>
        )}
        {pedido.tipo === "contrato" && <ContratoDoAntigo donoId={pedido.donoId} contratoId={pedido.contratoId} aoMudar={mudou} />}
        {pedido.tipo === "visitas" && <AdminVisitasSection />}
        {pedido.tipo === "indicacoes" && <AdminReferralsSection />}
        {pedido.tipo === "taxa" && <AdminFeesSection />}
        {pedido.tipo === "sinapi" && <TabelaDoSinapi />}
        {pedido.tipo === "transferencias" && <TransferenciasDoAntigo aoMudar={mudou} />}
        {pedido.tipo === "punicoes" && <AdminPunicoesSection />}
        {pedido.tipo === "contaDeTeste" && <NovaContaDeTeste aoCriar={mudou} />}
        {pedido.tipo === "impulsionamento" && <AdminImpulsionamentoSection />}
        {pedido.tipo === "algoritmo" && <RegrasDoAlgoritmo />}
        {pedido.tipo === "iaChave" && <><AdminAiSection /><LimitesDoPedidoSemConta /></>}
        {pedido.tipo === "publicacoes" && <AdminListingsSection />}
        {pedido.tipo === "atendimento" && <AtendimentoDoAntigo userId={pedido.userId} aoMudar={mudou} />}
        {pedido.tipo === "notificacoes" && <AdminNotificacoesSection />}
        {pedido.tipo === "pesquisas" && <AdminPesquisasSection />}
        {pedido.tipo === "analise" && <AdminAnaliseSection />}
        {pedido.tipo === "vitrineFila" && <FilaDaVitrine />}
        {pedido.tipo === "vitrineFotos" && <FotosDeAuditoria />}
      </div>
    </div>,
    document.body,
  );
}
