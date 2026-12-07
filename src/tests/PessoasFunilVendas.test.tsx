/**
 * Aba Funil de Pessoas (07/12/2026): o painel de vendas (rosca, winrate, ranking e gaps) vem de
 * GET /admin/analise/vendas, por estado. Fora do ?demo, nenhum nome do protótipo. Só interceptação.
 */
import { render, cleanup, act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

const parte = (n: number, nome: string) => ({ cadastros: 10 * n, fecharam: 2 * n, rosca: { pronto: [["Pintor", n]], todos: [["Pintor", 3 * n], ["Pedreiro", n]] }, ranking: [{ id: 70 + n, nome, profissao: "Pintor", uf: "SP", taxa: 50 * n, total: 1000 * n }], gaps: [{ id: 70 + n, nome, uf: "SP", contratos: 2, dias: [10, 20, 5] }] });
beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
    if (caminho.startsWith("/admin/analise/vendas?papel=profissional")) return ok({ papel: "profissional", ufs: ["SP"], por_uf: { BR: parte(2, "Pro Ranking Global"), SP: parte(1, "Pro Ranking SP") } });
    if (caminho.startsWith("/admin/analise/funil")) return ok({ passos: [{ id: "cadastro", nome: "Cadastrou", n: 20 }, { id: "contrato", nome: "Fechou contrato", n: 4 }] });
    return ok({});
  });
});
afterEach(() => cleanup());
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

describe("aba Funil com o painel de vendas real", () => {
  it("mostra rosca, winrate, ranking e gaps do servidor e troca por estado", async () => {
    await carregarTela("Pessoas");
    const r = render(<TelaDC nome="Pessoas" registro={registro} props={{}} />);
    await espera();
    await act(async () => fireEvent.click(screen.getAllByText("Funil")[0].closest("button") || screen.getAllByText("Funil")[0]));
    await espera(); await espera();
    const txt = () => (r.container.textContent || "").replace(/\s+/g, " ");
    expect(txt()).toContain("Pro Ranking Global");
    expect(txt()).toContain("20%");
    expect(txt()).toContain("4 de 20 cadastros fecharam o primeiro contrato");
    expect(txt()).not.toMatch(/Bruno Teixeira|Diego Ramos/);
    await act(async () => fireEvent.click(screen.getByText("SP")));
    await espera();
    expect(txt()).toContain("Pro Ranking SP");
    expect(txt()).toContain("Brasil todo: o funil não separa por estado");
  });
});
