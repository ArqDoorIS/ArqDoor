/**
 * Quadro de Pessoas (Rafael, 07/12/2026): a coluna do profissional é automática. Vem do servidor
 * (campo `coluna` da lista e contagem de GET /admin/analise/pessoas/colunas), mostra o motivo e
 * nenhum cartão pode ser arrastado. Só interceptação, nomes de teste.
 */
import { render, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { colunaDe } from "@/features/admin/remake/dados/pessoas";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

const pro = (id: number, nome: string, coluna: string, motivo: string) => ({ id, nome, papel: "profissional", etapa: "Esperando o 1º convite", coluna, coluna_motivo: motivo, cidade: "Cidade A", uf: "SP" });

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
    if (caminho.startsWith("/admin/analise/pessoas/colunas")) return ok({ total: 40, dias_abandono: 30, por_coluna: { alerta: 1, hab: 31, abandono: 2, recorrente: 1, primeiro: 3, pronto: 2 } });
    if (caminho.startsWith("/admin/analise/pessoas?papel=profissional")) return ok({ total: 3, pessoas: [
      pro(1, "Pro Teste Hab", "hab", "falta RG ou CNH aprovado; sem conta de recebimento"),
      pro(2, "Pro Teste Alerta", "alerta", "1 denúncia aberta"),
      pro(3, "Pro Teste Recorrente", "recorrente", "2 contratos fechados"),
    ] });
    if (caminho.startsWith("/admin/analise/pessoas?papel=cliente")) return ok({ total: 0, pessoas: [] });
    return ok({});
  });
});
afterEach(() => cleanup());
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

describe("coluna automática do profissional", () => {
  it("usa a coluna do servidor, não a frase da etapa", () => {
    expect(colunaDe({ papel: "profissional", etapa: "Esperando o 1º convite", coluna: "hab" })).toBe("hab");
    expect(colunaDe({ papel: "profissional", etapa: "Concluiu 3 contratos", coluna: "alerta" })).toBe("alerta");
    // backend antigo, sem o campo: continua pela etapa
    expect(colunaDe({ papel: "profissional", etapa: "Concluiu 3 contratos" })).toBe("recorrente");
  });

  it("mostra cada um na sua coluna, com o motivo, o total de todos e nada arrastável", async () => {
    await carregarTela("Pessoas");
    const r = render(<TelaDC nome="Pessoas" registro={registro} props={{}} />);
    await espera(); await espera();
    const txt = r.container.textContent || "";
    expect(txt).toContain("falta RG ou CNH aprovado; sem conta de recebimento");
    expect(txt).toContain("1 denúncia aberta");
    const secao = (titulo: string) => Array.from(r.container.querySelectorAll("section")).find((s) => (s.textContent || "").replace(/\s+/g, " ").trim().startsWith(titulo)) as HTMLElement;
    const hab = secao("Em habilitação");
    expect(hab?.textContent).toContain("Pro Teste Hab");
    expect(hab?.textContent).toContain("31");
    expect(secao("Em alerta")?.textContent).toContain("Pro Teste Alerta");
    expect(secao("Recorrentes")?.textContent).toContain("Pro Teste Recorrente");
    expect(r.container.querySelectorAll("[draggable=true]").length).toBe(0);
  });
});
