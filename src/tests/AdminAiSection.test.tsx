/**
 * Aba "IA" do admin: a chave da API do assistente de orçamentos.
 *
 * O que protege: a chave nunca aparece na tela, o campo vazio não apaga a chave gravada e
 * ligar/desligar manda só o que muda.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { AdminAiSection } from "@/features/admin/components/AdminAiSection";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const estado = (over = {}) => ({
  enabled: false,
  model: "claude-sonnet-5-5",
  models: ["claude-sonnet-5-5", "claude-haiku-5-5", "claude-opus-5-5"],
  has_key: false,
  key_last4: null,
  ready: false,
  updated_by: null,
  updated_at: null,
  ...over,
});
const resposta = (data: unknown) => ({ ok: true, json: async () => ({ success: true, data }) });

beforeEach(() => apiRequestMock.mockReset());

describe("aba IA do admin", () => {
  it("sem chave: não deixa ligar nem testar", async () => {
    apiRequestMock.mockResolvedValueOnce(resposta(estado()));
    render(<AdminAiSection />);
    expect(await screen.findByText("Sem chave")).toBeTruthy();
    expect((screen.getByText("Ligar no app").closest("button") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByText("Testar a chave").closest("button") as HTMLButtonElement).disabled).toBe(true);
  });

  it("grava a chave, limpa o campo e mostra só o final", async () => {
    apiRequestMock
      .mockResolvedValueOnce(resposta(estado()))
      .mockResolvedValueOnce(resposta(estado({ has_key: true, key_last4: "WXYZ" })));
    render(<AdminAiSection />);
    const campo = (await screen.findByPlaceholderText("sk-ant-...")) as HTMLInputElement;
    expect(campo.type).toBe("password");
    fireEvent.change(campo, { target: { value: "sk-ant-api03-segredo-WXYZ" } });
    fireEvent.click(screen.getByText("Salvar"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-settings", { api_key: "sk-ant-api03-segredo-WXYZ", model: "claude-sonnet-5-5" }));
    expect(await screen.findByText("Chave gravada.")).toBeTruthy();
    expect(document.body.innerHTML).not.toContain("segredo");
    expect((screen.getByPlaceholderText(/termina em WXYZ/) as HTMLInputElement).value).toBe("");
  });

  it("ligar manda só enabled, sem reenviar chave", async () => {
    apiRequestMock
      .mockResolvedValueOnce(resposta(estado({ has_key: true, key_last4: "WXYZ" })))
      .mockResolvedValueOnce(resposta(estado({ has_key: true, key_last4: "WXYZ", enabled: true, ready: true })));
    render(<AdminAiSection />);
    // ligar pede confirmação antes de gravar (lote 2, E3)
    const confirmar = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(await screen.findByText("Ligar no app"));
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(apiRequestMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("Ligar no app"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenLastCalledWith("PUT", "/admin/ai-settings", { enabled: true }));
    expect(await screen.findByText("Ligada no app")).toBeTruthy();
    confirmar.mockRestore();
  });

  it("teste sem conta: mostra ligado e desligar manda só teste_sem_conta", async () => {
    const pronta = { has_key: true, key_last4: "WXYZ", enabled: true, ready: true, teste_sem_conta_forcado_desligado: false };
    apiRequestMock
      .mockResolvedValueOnce(resposta(estado({ ...pronta, teste_sem_conta: true, teste_sem_conta_ativo: true })))
      .mockResolvedValueOnce(resposta(estado({ ...pronta, teste_sem_conta: false, teste_sem_conta_ativo: false })));
    render(<AdminAiSection />);
    expect(await screen.findByText("Teste sem conta")).toBeTruthy();
    expect(screen.getByText("Ligado no app")).toBeTruthy();
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByText("Desligar teste sem conta"));
    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining("Desligar o teste sem conta"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenLastCalledWith("PUT", "/admin/ai-settings", { teste_sem_conta: false }));
    expect(await screen.findByText("Ligar teste sem conta")).toBeTruthy();
    expect(screen.getByText("Desligado")).toBeTruthy();
    confirmar.mockRestore();
  });

  it("teste sem conta forçado desligado pelo servidor: avisa", async () => {
    apiRequestMock.mockResolvedValueOnce(resposta(estado({ has_key: true, enabled: true, ready: true, teste_sem_conta: true, teste_sem_conta_ativo: false, teste_sem_conta_forcado_desligado: true })));
    render(<AdminAiSection />);
    expect(await screen.findByText("Desligado pelo servidor")).toBeTruthy();
    expect(screen.getByText(/AI_TESTE_ABERTO=false/)).toBeTruthy();
  });

  it("backend sem o campo: o cartão do teste sem conta não aparece", async () => {
    apiRequestMock.mockResolvedValueOnce(resposta(estado()));
    render(<AdminAiSection />);
    await screen.findByText("Sem chave");
    expect(screen.queryByText("Teste sem conta")).toBeNull();
  });

  it("mostra o erro do servidor", async () => {
    apiRequestMock
      .mockResolvedValueOnce(resposta(estado()))
      .mockResolvedValueOnce({ ok: false, json: async () => ({ message: "A chave não parece uma chave da Anthropic (começa com sk-ant-)." }) });
    render(<AdminAiSection />);
    fireEvent.change(await screen.findByPlaceholderText("sk-ant-..."), { target: { value: "abc" } });
    fireEvent.click(screen.getByText("Salvar"));
    expect(await screen.findByText(/não parece uma chave/)).toBeTruthy();
  });
});
