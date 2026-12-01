/**
 * Painel > Usuários: criar conta de teste, marcar e desmarcar a etiqueta (30/11/2026).
 * Criar e marcar só aparecem com o painel no staging.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.staging.arqdoor.com" }));

import {
  EtiquetaDeTeste,
  MarcarContaDeTeste,
  NovaContaDeTeste,
  podeUsarContasDeTeste,
} from "@/features/admin/components/ContasDeTeste";

const resposta = (ok: boolean, body: unknown) => ({ ok, json: async () => body });

beforeEach(() => apiRequestMock.mockReset());

describe("contas de teste no painel", () => {
  it("só no staging", () => {
    expect(podeUsarContasDeTeste("https://api.staging.arqdoor.com")).toBe(true);
    expect(podeUsarContasDeTeste("https://api.arqdoor.com")).toBe(false);
  });

  it("cria um profissional e mostra a senha gerada uma vez", async () => {
    apiRequestMock.mockResolvedValue(
      resposta(true, {
        data: { user_id: 41, tipo: "profissional", nome: "QA Profissional Teste", email: "qa.pro@teste.arqdoor.invalid", senha_gerada: "Teste-abc9", profissao: "Pedreiro" },
      })
    );
    const aoCriar = vi.fn();
    render(<NovaContaDeTeste aoCriar={aoCriar} />);
    fireEvent.click(screen.getByText("Nova conta de teste"));
    fireEvent.change(screen.getByLabelText("Tipo da conta"), { target: { value: "profissional" } });
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "QA Profissional Teste" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "qa.pro@teste.arqdoor.invalid" } });
    fireEvent.change(screen.getByLabelText("UF"), { target: { value: "SP" } });
    fireEvent.click(screen.getByText("Criar conta de teste"));

    await waitFor(() => expect(screen.getByText(/Conta criada/)).toBeTruthy());
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/contas-de-teste", {
      tipo: "profissional",
      nome: "QA Profissional Teste",
      email: "qa.pro@teste.arqdoor.invalid",
      uf: "SP",
    });
    expect(screen.getByText("Teste-abc9")).toBeTruthy();
    expect(aoCriar).toHaveBeenCalled();
  });

  it("mostra o erro do servidor", async () => {
    apiRequestMock.mockResolvedValue(resposta(false, { message: "O email enviado já existe" }));
    render(<NovaContaDeTeste />);
    fireEvent.click(screen.getByText("Nova conta de teste"));
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "QA Cliente Teste" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "qa@teste.arqdoor.invalid" } });
    fireEvent.click(screen.getByText("Criar conta de teste"));
    await waitFor(() => expect(screen.getByText("O email enviado já existe")).toBeTruthy());
  });

  it("marca e tira a etiqueta", async () => {
    apiRequestMock.mockResolvedValue(resposta(true, { data: { is_test: true } }));
    const aoMudar = vi.fn();
    const { rerender } = render(<MarcarContaDeTeste userId={7} teste={false} aoMudar={aoMudar} />);
    fireEvent.click(screen.getByText("Marcar como teste"));
    await waitFor(() => expect(aoMudar).toHaveBeenCalled());
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/users/7/conta-de-teste", { teste: true });

    rerender(<MarcarContaDeTeste userId={7} teste aoMudar={aoMudar} />);
    fireEvent.click(screen.getByText("Tirar etiqueta de teste"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenLastCalledWith("PUT", "/admin/users/7/conta-de-teste", { teste: false }));
  });

  it("etiqueta", () => {
    render(<EtiquetaDeTeste />);
    expect(screen.getByText("Teste")).toBeTruthy();
  });
});
