import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Filter, Loader2, LogOut, Menu, RefreshCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TABS } from "@/features/admin/constants";
import { AdminAuditLogSection } from "@/features/admin/components/AdminAuditLogSection";
import { AdminContractsSection } from "@/features/admin/components/AdminContractsSection";
import { AdminConversationsSection } from "@/features/admin/components/AdminConversationsSection";
import { AdminDocumentsSection } from "@/features/admin/components/AdminDocumentsSection";
import { AdminTeamSection } from "@/features/admin/components/AdminTeamSection";
import { AdminVerificationSection } from "@/features/admin/components/AdminVerificationSection";
import { AdminFeesSection } from "@/features/admin/components/AdminFeesSection";
import { AdminIaPainel } from "@/features/admin/components/AdminIaPainel";
import { AdminAnaliseSection } from "@/features/admin/components/AdminAnaliseSection";
import { AdminErrosSection } from "@/features/admin/components/AdminErrosSection";
import { AdminAppSection } from "@/features/admin/components/AdminAppSection";
import { AdminTermosSection } from "@/features/admin/components/AdminTermosSection";
import { AdminReferralsSection } from "@/features/admin/components/AdminReferralsSection";
import { AdminListingsSection } from "@/features/admin/components/AdminListingsSection";
import { AdminImpulsionamentoSection } from "@/features/admin/components/AdminImpulsionamentoSection";
import { AdminPunicoesSection, type PessoaEscolhida } from "@/features/admin/components/AdminPunicoesSection";
import { buscarDenunciasAbertas } from "@/features/admin/components/AdminDenuncias";
import { AdminNotificacoesSection } from "@/features/admin/components/AdminNotificacoesSection";
import { AdminVisitasSection } from "@/features/admin/components/AdminVisitasSection";
import { AdminPesquisasSection } from "@/features/admin/components/AdminPesquisasSection";
import { AdminFiltersModal } from "@/features/admin/components/AdminFiltersModal";
import { AdminLoginView } from "@/features/admin/components/AdminLoginView";
import { AdminDashboardView } from "@/features/admin/components/AdminOverviewSection";
import { AdminPaymentsSection } from "@/features/admin/components/AdminPaymentsSection";
import { PaginationControls } from "@/features/admin/components/AdminPrimitives";
import { AdminTransfersSection } from "@/features/admin/components/AdminTransfersSection";
import { AdminUsersSection } from "@/features/admin/components/AdminUsersSection";
import { useAdminDashboard } from "@/features/admin/hooks/useAdminDashboard";
import { useAdminPageMeta } from "@/features/admin/hooks/useAdminPageMeta";
import { useAdminSession } from "@/features/admin/hooks/useAdminSession";
import type { AdminTab } from "@/features/admin/types";
import { cn, formatRelativeTime, openSecureFile } from "@/features/admin/utils";
import { ADMIN_TOKENS } from "@/features/admin/tokens";
import { FaixaDoAmbiente, SeletorDeAmbiente } from "@/features/admin/components/AmbienteDoPainel";
import { apiRequest } from "@/lib/queryClient";

const PainelRemake = lazy(() => import("@/features/admin/remake/PainelRemake"));

/**
 * Painel novo (remake de 07/12/2026) e painel antigo, nos dois ambientes. O antigo é o padrão;
 * o botão "Abrir o painel novo" (ou ?painel=novo) guarda a escolha neste aparelho e
 * "Abrir o painel antigo" (ou ?painel=antigo) volta. Ver features/admin/remake/PainelRemake.tsx.
 */
export default function Admin() {
  const usarRemake = remakeLigado();
  if (usarRemake) {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B0C0D" }} />}>
        <PainelRemake />
      </Suspense>
    );
  }
  return <AdminAntigo />;
}

export function remakeLigado(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get("painel");
    if (q === "antigo") localStorage.setItem("painel_remake", "nao");
    if (q === "novo") localStorage.setItem("painel_remake", "sim");
    return localStorage.getItem("painel_remake") === "sim";
  } catch {
    return false;
  }
}

function AdminAntigo() {
  useAdminPageMeta();

  const [navigationOpen, setNavigationOpen] = useState(false);
  // contador de contestacoes abertas, atualizado pela aba Visitas
  const [contestacoesAbertas, setContestacoesBadge] = useState(0);
  // denúncias de perfil abertas, no selo do item Punições (01/12/2026)
  const [denunciasAbertas, setDenunciasAbertas] = useState(0);
  // pessoa que o botão "Punições" da aba Usuários manda para a aba Punições
  const [pessoaDaPunicao, setPessoaDaPunicao] = useState<PessoaEscolhida | null>(null);
  // a aba Punições avisa quando já usou a pessoa: voltar pela barra lateral não reabre a antiga
  const limparPessoaDaPunicao = useCallback(() => setPessoaDaPunicao(null), []);
  const session = useAdminSession();
  const admin = useAdminDashboard({
    isAuthenticated: session.isAuthenticated,
    onUnauthorized: session.expireSession,
  });

  // Altura do topo fixo (faixa do staging + cabeçalho). O menu lateral fica logo abaixo dele
  // e só pode ocupar o resto da tela, com rolagem própria; com 4rem fixos o menu passava do
  // rodapé quando a faixa do staging aparecia ou o cabeçalho quebrava em duas linhas.
  // Fica antes dos retornos antecipados, como o efeito do contador abaixo.
  const topoRef = useRef<HTMLDivElement>(null);
  const [alturaDoTopo, setAlturaDoTopo] = useState(64);
  useEffect(() => {
    const topo = topoRef.current;
    if (!topo) return;
    const medir = () => setAlturaDoTopo(Math.round(topo.getBoundingClientRect().height));
    medir();
    if (typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(medir);
    observador.observe(topo);
    return () => observador.disconnect();
  }, [session.authChecked, session.isAuthenticated]);

  const selectTab = (tab: AdminTab) => {
    admin.setActiveTab(tab);
    setNavigationOpen(false);
  };

  // Busca o contador de contestações ao abrir o painel (owner). Silencioso em caso de falha.
  // Fica antes dos retornos antecipados (verificando sessão, tela de login): hook depois deles
  // muda a contagem de hooks ao entrar e o React derruba a página no ErrorBoundary
  // ("Rendered more hooks than during the previous render").
  useEffect(() => {
    if (!session.isAuthenticated || session.role !== "owner") return;
    apiRequest("GET", "/admin/visitas?status=contestadas&pagina=1")
      .then((r) => r.json())
      .then((b: { contestacoes_abertas?: number }) => {
        if (typeof b.contestacoes_abertas === "number") {
          setContestacoesBadge(b.contestacoes_abertas);
        }
      })
      .catch(() => { /* silencioso */ });
  }, [session.isAuthenticated, session.role]);

  useEffect(() => {
    if (!session.isAuthenticated || session.role !== "owner") return;
    void buscarDenunciasAbertas().then((t) => { if (t !== null) setDenunciasAbertas(t); });
  }, [session.isAuthenticated, session.role]);

  if (!session.authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Verificando sessão administrativa...
      </div>
    );
  }

  if (!session.isAuthenticated) {
    return (
      <>
      {/* Também na tela de entrada do painel antigo (pedido do Rafael, 07/12): abre o painel novo. */}
      <a
          href="/admin?painel=novo"
          data-testid="abrir-painel-novo-login"
          className="fixed right-4 top-4 z-50 rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-orange-700"
        >
          Abrir o painel novo
        </a>
      <AdminLoginView
        email={session.email}
        password={session.password}
        authSubmitting={session.authSubmitting}
        authError={session.authError}
        onEmailChange={session.setEmail}
        onPasswordChange={session.setPassword}
        onSubmit={session.login}
        desafio={session.desafio}
        codigo={session.codigo}
        onCodigoChange={session.setCodigo}
        onVerificar={session.verificarCodigo}
        onCancelar={session.cancelarVerificacao}
      />
      </>
    );
  }

  const dashboard = admin.dashboard;
  // Um reviewer nao deve ver aba que sempre responde 403: a tela pareceria quebrada em
  // vez de restrita. Enquanto o papel nao chegou, mostra so o que todo mundo alcanca,
  // para nao piscar abas que vao sumir (ADR-001).
  const papel = session.role;
  const abasVisiveis = TABS.filter((tab) => (papel ? tab.papeis.includes(papel) : tab.papeis.includes("reviewer")));

  const activeTab = TABS.find((tab) => tab.key === admin.activeTab);
  const ActiveTabIcon = activeTab?.icon;
  const showPagination = Boolean(
    admin.activePagination &&
      !["dashboard", "all", "taxas", "ia", "erros", "app", "termos", "auditoria", "impulsionamento", "punicoes", "notificacoes", "visitas", "pesquisas"].includes(admin.activeTab)
  );

  const renderActiveSection = () => {
    if (!dashboard) return null;

    switch (admin.activeTab) {
      case "usuarios":
        return (
          <AdminUsersSection
            users={dashboard.users}
            selectedUserId={admin.selectedUserId}
            selectedUser={admin.selectedUser}
            onSelectUser={admin.selectUser}
            detailTab={admin.userDetailTab}
            onDetailTabChange={admin.setUserDetailTab}
            userProfile={admin.userProfile}
            loadingUserProfile={admin.loadingUserProfile}
            userProfileError={admin.userProfileError}
            savingUserProfile={admin.savingUserProfile}
            saveUserProfileError={admin.saveUserProfileError}
            onUpdateUserProfile={admin.updateUserProfile}
            operationsOverview={admin.operationsOverview}
            loadingOperationsOverview={admin.loadingOperationsOverview}
            operationsOverviewError={admin.operationsOverviewError}
            selectedOperationsConversationId={admin.selectedOperationsConversationId}
            onSelectOperationsConversation={admin.selectOperationsConversation}
            selectedOperationsTicketId={admin.selectedOperationsTicketId}
            onSelectOperationsTicket={admin.selectOperationsTicket}
            paginatedUserConversations={admin.paginatedUserConversations}
            paginatedUserContracts={admin.paginatedUserContracts}
            paginatedUserSteps={admin.paginatedUserSteps}
            onPrevUserConversationsPage={admin.prevUserConversationsPage}
            onNextUserConversationsPage={admin.nextUserConversationsPage}
            onPrevUserContractsPage={admin.prevUserContractsPage}
            onNextUserContractsPage={admin.nextUserContractsPage}
            onPrevUserStepsPage={admin.prevUserStepsPage}
            onNextUserStepsPage={admin.nextUserStepsPage}
            directConversation={admin.directConversation}
            loadingDirectConversation={admin.loadingDirectConversation}
            directConversationError={admin.directConversationError}
            paginatedAdminMessages={admin.paginatedAdminMessages}
            onPrevAdminMessagesPage={admin.prevAdminMessagesPage}
            onNextAdminMessagesPage={admin.nextAdminMessagesPage}
            messageDraft={admin.messageDraft}
            onMessageDraftChange={admin.setMessageDraft}
            sendingMessage={admin.sendingMessage}
            adminMessageError={admin.adminMessageError}
            onSendAdminMessage={admin.sendAdminMessage}
            onVerifyUser={admin.verifyUser}
            verifyingUserId={admin.verifyingUserId}
            verifyUserError={admin.verifyUserError}
            onUpdateStepStatus={admin.updateStepStatus}
            updatingStepId={admin.updatingStepId}
            updateStepError={admin.updateStepError}
            onSuspendUser={admin.suspendUser}
            suspendingUserId={admin.suspendingUserId}
            suspendUserError={admin.suspendUserError}
            onDeleteEarlyUser={admin.deleteEarlyUser}
            deletingUserId={admin.deletingUserId}
            deleteUserError={admin.deleteUserError}
            onContasDeTesteMudaram={admin.refreshDashboard}
            onOpenPunicoes={(u) => {
              setPessoaDaPunicao({ id: u.id, nome: u.name, papel: u.type === "prestador" ? "profissional" : "cliente" });
              selectTab("punicoes");
            }}
          />
        );
      case "contratos":
        return <AdminContractsSection tickets={dashboard.tickets} />;
      case "pagamentos":
        return <AdminPaymentsSection dashboard={dashboard} />;
      case "transferencias":
        return (
          <AdminTransfersSection
            transfers={dashboard.transfers}
            onPayTransfer={admin.payTransfer}
            payingTicketId={admin.payingTransferTicketId}
            payTransferError={admin.payTransferError}
            onRegistrado={admin.refreshDashboard}
          />
        );
      case "documentos":
        return <AdminDocumentsSection documents={dashboard.documents} />;
      case "verificacao":
        return <AdminVerificationSection />;
      case "equipe":
        return <AdminTeamSection />;
      case "taxas":
        return <AdminFeesSection />;
      case "ia":
        return <AdminIaPainel />;
      case "analise":
        return <AdminAnaliseSection />;
      case "erros":
        return <AdminErrosSection />;
      case "app":
        return <AdminAppSection />;
      case "termos":
        return <AdminTermosSection />;
      case "indicacoes":
        return <AdminReferralsSection />;
      case "publicacoes":
        return <AdminListingsSection />;
      case "conversas":
        return (
          <AdminConversationsSection
            conversations={dashboard.conversations}
            selectedConversationId={admin.selectedConversationId}
            selectedConversationRow={admin.selectedConversationRow}
            conversationViewer={admin.conversationViewer}
            loadingConversationViewer={admin.loadingConversationViewer}
            conversationViewerError={admin.conversationViewerError}
            paginatedConversationMessages={admin.paginatedConversationMessages}
            onSelectConversation={admin.loadConversationViewer}
            onPrevMessagesPage={admin.prevConversationMessagesPage}
            onNextMessagesPage={admin.nextConversationMessagesPage}
            onOpenTicket={() => selectTab("contratos")}
          />
        );
      case "auditoria":
        return <AdminAuditLogSection />;
      case "impulsionamento":
        return <AdminImpulsionamentoSection />;
      case "punicoes":
        return <AdminPunicoesSection pessoaInicial={pessoaDaPunicao} aoUsarPessoaInicial={limparPessoaDaPunicao} aoContarDenuncias={setDenunciasAbertas} />;
      case "notificacoes":
        return <AdminNotificacoesSection />;
      case "visitas":
        return <AdminVisitasSection onContestacoes={setContestacoesBadge} />;
      case "pesquisas":
        return <AdminPesquisasSection />;
      default:
        return (
          <AdminDashboardView
            activeTab={admin.activeTab}
            dashboard={dashboard}
            onOpenDocument={openSecureFile}
            onOpenConversation={admin.loadConversationViewer}
            onNavigateToTab={selectTab}
          />
        );
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-100 text-slate-950"
      style={{ "--admin-topo": `${alturaDoTopo}px` } as CSSProperties}
    >
      <div ref={topoRef} className="sticky top-0 z-40">
      <FaixaDoAmbiente />
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setNavigationOpen((open) => !open)}
            aria-label={navigationOpen ? "Fechar navegação" : "Abrir navegação"}
            aria-expanded={navigationOpen}
          >
            {navigationOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-700">ArqDoor</p>
            <div className="flex min-w-0 items-center gap-2">
              {ActiveTabIcon ? <ActiveTabIcon className="h-4 w-4 shrink-0 text-orange-600" /> : null}
              <h1 className="truncate text-base font-semibold text-slate-950">
                {activeTab?.label || "Painel administrativo"}
              </h1>
            </div>
          </div>

          <SeletorDeAmbiente compacto />

          <div className="hidden text-right text-xs text-slate-500 xl:block">
            <p>Atualização automática a cada minuto</p>
            <p>{dashboard?.meta.generated_at ? `Dados ${formatRelativeTime(dashboard.meta.generated_at)}` : "Carregando dados"}</p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={admin.refreshDashboard}
            disabled={admin.loading}
            aria-label="Atualizar dados"
            title="Atualizar dados"
          >
            {admin.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => admin.setShowFilters(true)}
            className="gap-1.5"
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filtros</span>
            {admin.appliedFilterCount ? (
              <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {admin.appliedFilterCount}
              </span>
            ) : null}
          </Button>
          {/* Abre o painel novo: ?painel=novo guarda a escolha neste aparelho. */}
          <Button asChild size="sm" className="gap-1.5 bg-orange-600 text-white hover:bg-orange-700" data-testid="abrir-painel-novo">
            <a href="/admin?painel=novo">Abrir o painel novo</a>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void session.logout()}
            className="gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </header>
      </div>

      <div className="mx-auto flex max-w-[1600px]">
        <aside
          className={cn(
            "fixed inset-x-0 top-[var(--admin-topo)] z-30 max-h-[calc(100dvh-var(--admin-topo))] overflow-y-auto overscroll-contain border-b border-slate-200 bg-white p-3 shadow-lg lg:sticky lg:top-[var(--admin-topo)] lg:block lg:h-[calc(100dvh-var(--admin-topo))] lg:w-56 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-4 lg:shadow-none",
            // barra de rolagem sempre visível (no Mac a padrão some até rolar)
            "[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent",
            navigationOpen ? "block" : "hidden"
          )}
        >
          <nav className="grid gap-1 sm:grid-cols-2 lg:block" aria-label="Seções administrativas">
            {abasVisiveis.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => selectTab(key)}
                className={cn(
                  "flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition",
                  admin.activeTab === key
                    ? ADMIN_TOKENS.selectable.active
                    : ADMIN_TOKENS.selectable.inactive
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate flex-1">{label}</span>
                {key === "punicoes" && denunciasAbertas > 0 ? (
                  <span className="ml-auto rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white" title="Denúncias abertas" data-testid="selo-denuncias">
                    {denunciasAbertas}
                  </span>
                ) : null}
                {key === "visitas" && contestacoesAbertas > 0 ? (
                  <span className="ml-auto rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {contestacoesAbertas}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-3 sm:p-5 lg:p-6">
          {admin.error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {admin.error}
            </div>
          ) : null}

          {dashboard ? renderActiveSection() : null}

          {!dashboard && admin.loading ? (
            <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando painel...
            </div>
          ) : null}

          {showPagination && admin.activePagination ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <PaginationControls
                page={admin.activePagination.page}
                totalPages={admin.activePagination.total_pages}
                onPrevious={admin.goToPreviousPage}
                onNext={admin.goToNextPage}
              />
            </div>
          ) : null}
        </main>
      </div>

      <AdminFiltersModal
        open={admin.showFilters}
        activeTab={admin.activeTab}
        dashboard={dashboard}
        draftFilters={admin.draftFilters}
        onClose={() => admin.setShowFilters(false)}
        onReset={admin.resetFilters}
        onApply={admin.applyFilters}
        onChange={admin.updateDraftFilter}
      />
    </div>
  );
}
