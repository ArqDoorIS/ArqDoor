/**
 * Spec 2026-12-painel-novo-padrao (Vitor, 15/12/2026): o painel novo é o padrão do admin, com o
 * login dele, e a escolha não fica guardada no aparelho. Desde 16/12/2026 (validação do admin,
 * lote 4) o antigo saiu: nem item no menu, nem ?painel=antigo.
 */
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/admin/remake/PainelRemake", () => ({ default: () => <p>painel novo</p> }));

import Admin from "@/pages/Admin";
import entradaDoPainelNovo from "@/features/admin/remake/telas/Entrada.tpl.html?raw";
import menuDoTopo from "@/features/admin/remake/telas/Topbar.tpl.html?raw";
import logicaDoTopo from "@/features/admin/remake/telas/Topbar.ts?raw";
import { esquecerEscolhaAntiga } from "@/features/admin/entradaDoPainel";

afterEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
});

describe("qual painel abre", () => {
  it("a escolha guardada até 15/12 não vale mais e é apagada", () => {
    localStorage.setItem("painel_remake", "nao");
    esquecerEscolhaAntiga();
    expect(localStorage.getItem("painel_remake")).toBeNull();
  });
});

describe("Admin", () => {
  it("/admin mostra o painel novo e apaga a escolha antiga do aparelho", async () => {
    localStorage.setItem("painel_remake", "nao");
    window.history.replaceState(null, "", "/admin");
    render(<Admin />);
    expect(await screen.findByText("painel novo")).toBeInTheDocument();
    expect(localStorage.getItem("painel_remake")).toBeNull();
  });

  it("/admin?painel=antigo (endereço velho) também abre o novo", async () => {
    window.history.replaceState(null, "", "/admin?painel=antigo");
    render(<Admin />);
    expect(await screen.findByText("painel novo")).toBeInTheDocument();
    expect(screen.queryByText(/Verificando sessão administrativa|Voltar ao painel novo/)).not.toBeInTheDocument();
  });
});

describe("menu da conta", () => {
  it("não tem mais o painel antigo nem o item sem backend", () => {
    expect(menuDoTopo).toContain(">Sair</button>");
    expect(menuDoTopo).not.toMatch(/painel antigo|Customizar perfil|falta backend/i);
    expect(logicaDoTopo).not.toContain("painel=antigo");
  });
});

describe("login do painel novo", () => {
  // sem sessão, o antigo manda de volta para esta tela: o link virava um vai e volta
  it("não oferece o painel antigo antes de entrar", () => {
    expect(entradaDoPainelNovo).toContain("Entrar");
    expect(entradaDoPainelNovo).not.toContain("painel=antigo");
  });
});
