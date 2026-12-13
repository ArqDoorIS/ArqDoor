/**
 * Painel antigo: limites do pedido sem conta (modo visitante do app, 12/12/2026).
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { LimitesDoPedidoSemConta, lerLimite } from "@/features/admin/components/LimitesDoPedidoSemConta";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (body: unknown) => ({ ok: true, json: async () => body });

const PADROES = { usd_dia: 5, mensagens_dia: 30, mensagens_ip_hora: 60, codigos_ip_hora: 10, bloqueio_min: 60 };
const FAIXAS = {
  usd_dia: { min: 0.5, max: 200, inteiro: false },
  mensagens_dia: { min: 1, max: 60, inteiro: true },
  mensagens_ip_hora: { min: 5, max: 1000, inteiro: true },
  codigos_ip_hora: { min: 3, max: 100, inteiro: true },
  bloqueio_min: { min: 5, max: 1440, inteiro: true },
};

beforeEach(() => apiRequestMock.mockReset());

describe("limites do pedido sem conta", () => {
  it("mostra os cinco campos com os textos do CMO e salva com motivo", async () => {
    apiRequestMock.mockResolvedValueOnce(ok({ limites: PADROES, padroes: PADROES, faixas: FAIXAS })).mockResolvedValueOnce(ok({ success: true })).mockResolvedValueOnce(ok({ limites: { ...PADROES, usd_dia: 8 }, padroes: PADROES, faixas: FAIXAS }));
    render(<LimitesDoPedidoSemConta />);
    expect(await screen.findByText("Limites do pedido sem conta")).toBeTruthy();
    for (const r of ["Teto de gasto da IA (US$ por dia)", "Mensagens por cliente sem conta (por dia)", "Mensagens por IP (por hora)", "Códigos errados por IP (por hora)", "Tempo de bloqueio (minutos)"]) expect(screen.getByLabelText(r)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Teto de gasto da IA (US$ por dia)"), { target: { value: "8" } });
    const salvar = screen.getByText("Salvar limites").closest("button")!;
    expect(salvar.disabled).toBe(true);
    fireEvent.change(screen.getByPlaceholderText(/Motivo da mudança/), { target: { value: "campanha nova" } });
    fireEvent.click(salvar);
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-visitante-limites", { ...PADROES, usd_dia: 8, motivo: "campanha nova" }));
    expect(await screen.findByText(/Salvo/)).toBeTruthy();
  });

  it("valor fora da faixa ou fração em campo inteiro trava o salvar", () => {
    expect(lerLimite("2,5", FAIXAS.usd_dia)).toBe(2.5);
    expect(lerLimite("2,5", FAIXAS.mensagens_dia)).toBeNull();
    expect(lerLimite("0", FAIXAS.bloqueio_min)).toBeNull();
    expect(lerLimite("", FAIXAS.usd_dia)).toBeNull();
  });
});
