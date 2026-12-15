/**
 * Spec 2026-12-painel-novo-padrao (Vitor, 15/12/2026): o painel novo é o padrão do admin, com o
 * login dele; o antigo abre só com ?painel=antigo, e a escolha não fica guardada no aparelho.
 */
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/admin/remake/PainelRemake", () => ({ default: () => <p>painel novo</p> }));
const sessao = { authChecked: false, isAuthenticated: false, role: null, expireSession: vi.fn(), logout: vi.fn() };
vi.mock("@/features/admin/hooks/useAdminSession", () => ({ useAdminSession: () => sessao }));
vi.mock("@/features/admin/hooks/useAdminPageMeta", () => ({ useAdminPageMeta: () => undefined }));
vi.mock("@/features/admin/hooks/useAdminDashboard", () => ({
  useAdminDashboard: () => ({ activeTab: "dashboard", dashboard: null, setActiveTab: vi.fn() }),
}));

import Admin from "@/pages/Admin";
import entradaDoPainelNovo from "@/features/admin/remake/telas/Entrada.tpl.html?raw";
import { enderecoDoPainelNovo, painelAntigoPedido } from "@/features/admin/entradaDoPainel";

afterEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
});

describe("qual painel abre", () => {
  it("sem nada na rota, abre o painel novo", () => {
    expect(painelAntigoPedido("")).toBe(false);
  });

  it("?painel=antigo abre o antigo; ?painel=novo (link velho) abre o novo", () => {
    expect(painelAntigoPedido("?painel=antigo")).toBe(true);
    expect(painelAntigoPedido("?painel=novo")).toBe(false);
  });

  it("a escolha guardada até 15/12 não vale mais e é apagada", () => {
    localStorage.setItem("painel_remake", "nao");
    expect(painelAntigoPedido("")).toBe(false);
    expect(localStorage.getItem("painel_remake")).toBeNull();
  });

  it("o caminho de volta ao novo é o mesmo endereço, sem o ?painel=antigo", () => {
    expect(enderecoDoPainelNovo("/admin")).toBe("/admin");
    expect(enderecoDoPainelNovo("")).toBe("/");
  });
});

describe("Admin", () => {
  it("/admin mostra o painel novo, mesmo com o antigo guardado no aparelho", async () => {
    localStorage.setItem("painel_remake", "nao");
    window.history.replaceState(null, "", "/admin");
    render(<Admin />);
    expect(await screen.findByText("painel novo")).toBeInTheDocument();
  });

  it("/admin?painel=antigo mostra o painel antigo", () => {
    window.history.replaceState(null, "", "/admin?painel=antigo");
    render(<Admin />);
    expect(screen.getByText(/Verificando sessão administrativa/)).toBeInTheDocument();
    expect(screen.queryByText("painel novo")).not.toBeInTheDocument();
  });
});

describe("login do painel novo", () => {
  // sem sessão, o antigo manda de volta para esta tela: o link virava um vai e volta
  it("não oferece o painel antigo antes de entrar", () => {
    expect(entradaDoPainelNovo).toContain("Entrar");
    expect(entradaDoPainelNovo).not.toContain("painel=antigo");
  });
});
