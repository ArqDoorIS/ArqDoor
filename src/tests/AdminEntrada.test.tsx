/**
 * Entrar no painel não pode derrubar a página.
 *
 * Em 28/11/2026 o painel do staging caía em "Algo deu errado" logo depois do e-mail e da senha:
 * um useEffect ficava depois dos retornos antecipados de Admin (verificando sessão, tela de
 * login), e ao entrar o React via um hook a mais ("Rendered more hooks than during the previous
 * render"). Este teste faz o caminho real: verificando, login, logado, no mesmo componente.
 *
 * Desde 15/12/2026 o painel antigo só abre com ?painel=antigo e não tem login: sem sessão, manda
 * para a entrada do painel novo (spec 2026-12-painel-novo-padrao).
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const sessao: Record<string, unknown> = {};
vi.mock("@/features/admin/hooks/useAdminSession", () => ({ useAdminSession: () => sessao }));
vi.mock("@/features/admin/hooks/useAdminPageMeta", () => ({ useAdminPageMeta: () => undefined }));
vi.mock("@/features/admin/hooks/useAdminDashboard", () => ({
  useAdminDashboard: () => ({ activeTab: "dashboard", dashboard: null, setActiveTab: vi.fn() }),
}));
const abrirEntrada = vi.fn();
vi.mock("@/features/admin/entradaDoPainel", async (original) => ({
  ...(await original<typeof import("@/features/admin/entradaDoPainel")>()),
  abrirEntradaDoPainelNovo: () => abrirEntrada(),
}));
const apiRequest = vi.fn(async () => ({ json: async () => ({ contestacoes_abertas: 2 }) }));
vi.mock("@/lib/queryClient", async (original) => ({
  ...(await original<typeof import("@/lib/queryClient")>()),
  apiRequest: (...a: unknown[]) => apiRequest(...(a as [])),
}));

import Admin from "@/pages/Admin";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const estado = (over: Record<string, unknown>) => {
  for (const k of Object.keys(sessao)) delete sessao[k];
  Object.assign(sessao, { authChecked: true, isAuthenticated: false, role: null, expireSession: vi.fn(), ...over });
};

const montar = () => render(<ErrorBoundary><Admin /></ErrorBoundary>);

describe("Admin: entrada no painel", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/admin?painel=antigo");
    apiRequest.mockClear();
    abrirEntrada.mockClear();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("verificando, sem sessão e depois logado como owner não cai no ErrorBoundary", () => {
    estado({ authChecked: false });
    const tela = montar();
    expect(screen.getByText(/Verificando sessão administrativa/)).toBeInTheDocument();

    estado({});
    tela.rerender(<ErrorBoundary><Admin /></ErrorBoundary>);
    // sem sessão: nada de tela de login no antigo, vai para a entrada do painel novo
    expect(screen.getByText(/Abrindo a entrada do painel/)).toBeInTheDocument();
    expect(abrirEntrada).toHaveBeenCalledTimes(1);

    estado({ isAuthenticated: true, role: "owner" });
    tela.rerender(<ErrorBoundary><Admin /></ErrorBoundary>);
    expect(screen.queryByText("Algo deu errado")).not.toBeInTheDocument();
    expect(apiRequest).toHaveBeenCalledWith("GET", "/admin/visitas?status=contestadas&pagina=1");
  });

  it("reviewer entra sem cair e sem pedir o contador de contestações", () => {
    estado({});
    const tela = montar();
    estado({ isAuthenticated: true, role: "reviewer" });
    tela.rerender(<ErrorBoundary><Admin /></ErrorBoundary>);
    expect(screen.queryByText("Algo deu errado")).not.toBeInTheDocument();
    expect(apiRequest).not.toHaveBeenCalled();
  });
});
