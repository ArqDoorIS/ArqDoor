/**
 * Painel sem a faixa laranja do alto (Rafael, 08/12/2026: "tira ela de todas as paginas").
 * A faixa "Dados reais: ..." saiu de todas as telas, inclusive com o dono logado em Produção.
 * Tudo por interceptação: nada chama o servidor e os nomes são de teste.
 */
import { render, cleanup, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import PainelRemake from "@/features/admin/remake/PainelRemake";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { desligarPresenca } from "@/features/admin/remake/dados/presenca";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
vi.mock("socket.io-client", () => ({ io: () => ({ on() { return this; }, removeAllListeners() {}, disconnect() {} }) }));

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const SESSAO = { data: { csrfToken: "t", member: { id: 1, role: "owner" }, user: { name: "Dono Teste", email: "dono@teste.local" } } };

beforeEach(() => {
  esquecerTudo();
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => ok(caminho === "/admin/auth/session" ? SESSAO : {}));
});
afterEach(() => { cleanup(); desligarPresenca(); });

describe("faixa laranja do alto", () => {
  it.each([["pessoas", "Pessoas"], ["negocios", "Negocios"], ["ia", "IA"], ["sistema", "Sistema"], ["financeiro", "Financeiro"], ["visao", "Main"]])("não aparece na tela %s", async (tela, arquivo) => {
    await carregarTela(arquivo);
    expect(registro[arquivo]).toBeTruthy();
    window.history.pushState(null, "", "/admin?tela=" + tela);
    const { container } = render(<PainelRemake />);
    await waitFor(() => expect(container.querySelector(".dc-painel")?.children.length ?? 0).toBeGreaterThan(1), { timeout: 5000 });
    expect(container.textContent).not.toMatch(/Dados reais:/);
    expect(container.textContent).not.toMatch(/Demonstração: esta tela/);
    expect(container.querySelector('[style*="background: rgb(232, 97, 26)"][role="status"]')).toBeNull();
  });
});
