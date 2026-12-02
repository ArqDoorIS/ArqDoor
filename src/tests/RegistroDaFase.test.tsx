/**
 * Transferências > Registrar (01/12/2026): o painel só registra o que a ArqDoor fez na Pagar.me.
 * Formulário por fase, travas antes de enviar, confirmação e a mesma chave no reenvio.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { RegistroDaFase } from "@/features/admin/components/RegistroDaFase";
import type { AdminTransferStepRow } from "@/features/admin/types";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const FASE: AdminTransferStepRow = {
  id: 6, title: "Acabamento", status: "Concluido", price: 800, updated_at: null, group_label: "Grupo 1",
  payout_reason: "", payout_paid_at: null, do_profissional: 800, pago: 840, repassado: 0, estornado: 0, estornavel: 840, registro_parcial: false,
};

beforeEach(() => {
  apiRequestMock.mockReset();
  apiRequestMock.mockResolvedValue({ ok: true, status: 201, json: async () => ({ success: true }) });
});

const escrever = (rotulo: string, valor: string) => fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } });

describe("Registro de repasse e estorno da fase", () => {
  it("mostra os cinco tipos numa fase sem registro e diz que não move dinheiro", () => {
    render(<RegistroDaFase step={FASE} aoFechar={vi.fn()} aoRegistrar={vi.fn()} />);
    for (const t of ["Repasse total", "Repasse parcial", "Estorno total ao cliente", "Estorno parcial ao cliente", "Repasse parcial e estorno do resto"]) {
      expect(screen.getByText(t)).toBeTruthy();
    }
    expect(screen.getByText(/O painel não move dinheiro/)).toBeTruthy();
  });

  it("fase com registro parcial: sem os tipos 'total'", () => {
    render(<RegistroDaFase step={{ ...FASE, registro_parcial: true, repassado: 200, price: 600 }} aoFechar={vi.fn()} aoRegistrar={vi.fn()} />);
    expect(screen.queryByText("Repasse total")).toBeNull();
    expect(screen.queryByText("Estorno total ao cliente")).toBeNull();
  });

  it("trava repasse mais estorno acima do valor pago antes de enviar", () => {
    render(<RegistroDaFase step={FASE} aoFechar={vi.fn()} aoRegistrar={vi.fn()} />);
    fireEvent.click(screen.getByText("Repasse parcial e estorno do resto"));
    escrever("Valor repassado ao profissional", "400");
    escrever("Valor estornado ao cliente", "441");
    escrever("Motivo ou nota", "Acordo");
    expect(screen.getByText(/Repasse mais estorno passa do valor pago/)).toBeTruthy();
    expect((screen.getByText("Revisar registro").closest("button") as HTMLButtonElement).disabled).toBe(true);
  });

  it("pede confirmação e envia o registro com a chave do formulário", async () => {
    const aoRegistrar = vi.fn();
    render(<RegistroDaFase step={FASE} aoFechar={vi.fn()} aoRegistrar={aoRegistrar} />);
    fireEvent.click(screen.getByText("Repasse parcial e estorno do resto"));
    escrever("Valor repassado ao profissional", "400");
    escrever("Valor estornado ao cliente", "420,00");
    escrever("Id da operação na Pagar.me", "tran_9");
    escrever("Motivo ou nota", "Acordo na reclamação");
    fireEvent.click(screen.getByText("Revisar registro"));
    expect(apiRequestMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Registrar não transfere nem estorna nada/)).toBeTruthy();
    fireEvent.click(screen.getByText("Confirmar registro"));
    await waitFor(() => expect(aoRegistrar).toHaveBeenCalled());
    const [metodo, rota, corpo] = apiRequestMock.mock.calls[0];
    expect(metodo).toBe("POST");
    expect(rota).toBe("/admin/steps/6/repasse");
    expect(corpo).toMatchObject({ tipo: "repasse_e_estorno", valor_repasse: 400, valor_estorno: 420, pagarme_operacao_id: "tran_9", motivo: "Acordo na reclamação" });
    expect(typeof corpo.chave).toBe("string");
    expect(typeof corpo.feito_em).toBe("string");
  });

  it("erro do servidor (já registrado) aparece e volta ao formulário", async () => {
    apiRequestMock.mockResolvedValue({ ok: false, status: 409, json: async () => ({ message: "Esta fase já tem o repasse ou o estorno registrado." }) });
    render(<RegistroDaFase step={FASE} aoFechar={vi.fn()} aoRegistrar={vi.fn()} />);
    escrever("Motivo ou nota", "Feito na Pagar.me");
    fireEvent.click(screen.getByText("Revisar registro"));
    fireEvent.click(screen.getByText("Confirmar registro"));
    expect(await screen.findByText(/já tem o repasse ou o estorno registrado/)).toBeTruthy();
    expect(screen.getByText("Revisar registro")).toBeTruthy();
  });
});
