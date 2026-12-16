/**
 * Lote 3 da validação do admin (spec specs/features/2026-12-validacao-do-admin, 15/12/2026).
 * Só interceptação, nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { caminhoDasTaxas } from "@/features/admin/remake/dados/financeiro";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });

let respostas: Record<string, unknown> = {};
beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  respostas = {};
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    const k = metodo + " " + caminho;
    if (k in respostas) return ok(respostas[k]);
    if (metodo === "GET") return ok({});
    return ok({ success: true });
  });
});
afterEach(() => { cleanup(); window.location.hash = ""; });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const abrir = async (nome: string) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};

describe("B22: taxa realizada no período do Financeiro", () => {
  it("o endereço leva o período em dias do calendário daqui, de N-1 dias atrás até hoje", () => {
    const hoje = new Date(2026, 11, 15, 22, 30); // 15/12 às 22h30 (depois das 21h ainda é dia 15 aqui)
    expect(caminhoDasTaxas(30, hoje)).toBe("/admin/fees-report?dateFrom=2026-11-16&dateTo=2026-12-15");
    expect(caminhoDasTaxas(7, hoje)).toBe("/admin/fees-report?dateFrom=2026-12-09&dateTo=2026-12-15");
    expect(caminhoDasTaxas()).toBe("/admin/fees-report");
  });

  it("com o período da API, o número grande é a taxa do período, e a de desde o início fica ao lado", async () => {
    respostas["GET " + caminhoDasTaxas(30)] = { data: { summary: {
      total_fees: 500, total_fees_steps: 480, total_fees_additional: 20,
      total_fees_realizada: 120, total_fees_steps_realizada: 110, total_fees_additional_realizada: 10,
      periodo: { de: "x", ate: "y", fees_realizada: 45, fees_steps_realizada: 40, fees_additional_realizada: 5, steps_count: 2, additional_count: 1 },
    }, monthly_histogram: [], top_providers: [] } };
    const r = await abrir("Financeiro");
    const texto = (r.container.textContent || "").replace(/\s+/g, " ");
    expect(texto).toMatch(/Taxa realizada\s*R\$ 45\s*no período, pela data do pagamento aprovado/);
    expect(texto).toMatch(/R\$ 120 desde o início/);
    expect(texto).toMatch(/R\$ 380 prevista em fases ainda não pagas/);
  });
});
