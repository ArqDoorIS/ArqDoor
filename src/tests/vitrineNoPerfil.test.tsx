/** A Vitrine no perfil do profissional (17/12/2026): aparece só quando o servidor devolve uma. */
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const vitrineDoPerfil = vi.fn();
vi.mock("@/features/vitrine/api", async (orig) => ({ ...(await orig<typeof import("@/features/vitrine/api")>()), vitrineDoPerfil: (id: number) => vitrineDoPerfil(id) }));

import { VitrineNoPerfil } from "@/features/vitrine/VitrineNoPerfil";

const montar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <VitrineNoPerfil userId={7} />
    </QueryClientProvider>,
  );

describe("VitrineNoPerfil", () => {
  it("com Vitrine ativa: mostra os itens disponíveis e o botão para a página do link", async () => {
    vitrineDoPerfil.mockResolvedValue({
      vitrine: { endereco: "adilson-7k2m9x", apresentacao: null, parcelas_max: 1, taxa_servico: 4.82, itens: [
        { id: 1, nome: "Instalar tomada", descricao: null, unidade: "ponto", preco_vitrine: 43.5, disponivel: true, foto_url: null },
        { id: 2, nome: "Instalar chuveiro", descricao: null, unidade: "unidade", preco_vitrine: 98, disponivel: false, foto_url: null },
      ] },
      profissional: { nome: "Adilson", nome_completo: null, profissao: null, sobre: null, foto: null, verificado: false },
    });
    montar();
    await waitFor(() => expect(screen.getByTestId("vitrine-no-perfil")).toBeTruthy());
    expect(screen.getByText("Instalar tomada")).toBeTruthy();
    expect(screen.queryByText("Instalar chuveiro")).toBeNull();
    expect(screen.getByTestId("abrir-vitrine-do-perfil").closest("a")?.getAttribute("href")).toBe("/adilson-7k2m9x");
    expect(vitrineDoPerfil).toHaveBeenCalledWith(7);
  });

  it("sem Vitrine, ou pausada (o servidor devolve null): a seção não aparece", async () => {
    vitrineDoPerfil.mockResolvedValue(null);
    const { container } = montar();
    await waitFor(() => expect(vitrineDoPerfil).toHaveBeenCalled());
    expect(container.innerHTML).toBe("");
  });
});
