/**
 * Negócios: abas "Rascunhos" e "Por link" e, na tela da pessoa, o parcelamento liberado
 * (10/12/2026, caso da conta 95). Tudo por interceptação, nomes de teste.
 */
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const ontem = new Date(Date.now() - 86400000).toISOString();

beforeEach(() => {
  esquecerTudo();
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (caminho.startsWith("/admin/negocios/rascunhos")) return ok({ dados: [{ id: "r1", titulo: "Piso da sala de teste", profissional: { id: 50, nome: "Profissional Teste B" }, situacao: "em_andamento", total: 3200, etapa: "datas", versao: 2, atualizado_em: ontem }] });
    if (caminho.startsWith("/admin/negocios/propostas-por-link")) return ok({ dados: [{ id: 3, titulo: "Banheiro de teste", profissional: { id: 50, nome: "Profissional Teste B" }, cliente: null, situacao: "active", total: 1400, fases: 2, atualizado_em: ontem }] });
    if (/\/admin\/users\/50\/parcelamento/.test(caminho)) return ok({ data: { avista: true, liberado: metodo === "PUT", limite: metodo === "PUT" ? 12 : 1 } });
    return ok({});
  });
});
afterEach(() => cleanup());

describe("Negócios: rascunhos e propostas por link", () => {
  it("aba Rascunhos lê /admin/negocios/rascunhos com o filtro da pessoa", async () => {
    window.history.pushState(null, "", "/admin#aba=rascunhos&pessoa=50");
    await carregarTela("Negocios");
    render(<TelaDC nome="Negocios" registro={registro} props={{}} />);
    expect(await screen.findByText("Piso da sala de teste")).toBeTruthy();
    expect(apiRequestMock.mock.calls.some(([, c]) => c === "/admin/negocios/rascunhos?por_pagina=50&situacao=em_andamento&user_id=50")).toBe(true);
    expect(document.body.textContent).toContain("Filtrando pela conta 50");
  });

  it("aba Por link mostra a proposta enviada com o total", async () => {
    window.history.pushState(null, "", "/admin#aba=links");
    await carregarTela("Negocios");
    render(<TelaDC nome="Negocios" registro={registro} props={{}} />);
    expect(await screen.findByText("Banheiro de teste")).toBeTruthy();
    expect(document.body.textContent).toContain("Enviada");
    expect(document.body.textContent).toContain("R$ 1.400");
  });
});

describe("Pessoa: parcelamento liberado", () => {
  it("mostra à vista e libera pelo PUT", async () => {
    window.history.pushState(null, "", "/admin");
    await carregarTela("Perfil");
    render(<TelaDC nome="Perfil" registro={registro} props={{ id: 50 }} />);
    const abaPag = screen.queryAllByText("Repasses")[0];
    if (abaPag) fireEvent.click(abaPag);
    const botao = await screen.findByText("Liberar parcelamento");
    expect(document.body.textContent).toContain("À vista (padrão)");
    fireEvent.click(botao);
    await waitFor(() => expect(apiRequestMock.mock.calls.some(([m, c, b]) => m === "PUT" && c === "/admin/users/50/parcelamento" && (b as any).liberado === true)).toBe(true));
  });
});
