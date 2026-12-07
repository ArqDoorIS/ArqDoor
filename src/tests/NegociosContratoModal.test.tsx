/**
 * Negócios > Propostas (Rafael, 07/12/2026): o contrato real abre no modal do protótipo, com as fases
 * do servidor, e mudar o estado de uma fase grava em POST /admin/steps/:id/status. Pausar e ocultar
 * não têm rota: dizem que nada mudou. Só interceptação, nomes de teste.
 */
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

const ticket = { id: 77, status: "em andamento", total_price: 1000, created_at: "2026-12-01T10:00:00Z", provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" } };
beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (caminho.startsWith("/admin/dashboard?section=contratos")) return ok({ data: { tickets: [ticket] } });
    if (caminho === "/admin/users/6/operations") return ok({ data: { conversations: [{ conversation_id: 9, participants: [], contracts: [{ ...ticket, steps: [{ id: 301, title: "Fase de teste A", price: 420, original_price: 400, fee_amount: 20, status: "Pendente", is_financially_cleared: true }, { id: 302, title: "Fase de teste B", price: 630, original_price: 600, fee_amount: 30, status: "Pendente" }], groups: [{ label: "Obra toda", total_amount: 1050, steps_count: 2, financially_cleared_steps_count: 2 }] }] }] } });
    if (metodo === "POST" && caminho === "/admin/steps/301/status") return ok({ success: true });
    return ok({});
  });
});
afterEach(() => cleanup());
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

describe("modal do contrato real em Negócios", () => {
  it("abre no modelo do protótipo com as fases do servidor", async () => {
    window.location.hash = "aba=propostas";
    await carregarTela("Negocios");
    const r = render(<TelaDC nome="Negocios" registro={registro} props={{}} />);
    await espera();
    const card = Array.from(r.container.querySelectorAll("button.lin")).find((b) => b.textContent?.includes("Contrato #77")) as HTMLElement;
    expect(card).toBeTruthy();
    fireEvent.click(card);
    await espera(); await espera();
    const txt = r.container.textContent || "";
    expect(txt).toContain("Fase de teste A");
    expect(txt).toContain("Fase de teste B");
    expect(apiRequestMock.mock.calls.some(([, c]) => c === "/admin/users/6/operations")).toBe(true);
    // dinheiro do contrato real: taxa gravada nas fases, sem a tarifa de saque de R$ 3,67 no que o cliente paga
    expect(txt).toContain("R$ 1.050,00");
    expect(txt).toContain("R$ 1.000,00");
    expect(txt).not.toContain("3,67");
    window.location.hash = "";
  });
});
