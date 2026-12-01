/**
 * Painel > Análise > Algoritmo > Tabela do SINAPI (fase 3 da spec 2026-11-sugestoes-com-ia, item
 * 1.d, D30): versão em uso no topo, envio do arquivo, "Checar se a IA consegue ler", "Ativar esta
 * versão" só depois de a checagem passar e voltar à anterior. E a conta de preço do pedido.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { TabelaDoSinapi, podeAtivar, type VersaoSinapi } from "@/features/admin/components/analise/TabelaDoSinapi";
import { ContaDoPreco, porUnidadeDoCliente } from "@/features/admin/components/analise/HistoricoDeListas";

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const CHECAGEM = {
  passou: true, em: "2026-11-28T20:00:00Z", resumo: "Pronto para usar: a IA consegue ler esta tabela.", problemas: [], avisos: ["Só 3 de 27 estados têm custo."],
  numeros: { composicoes: 8, estados: 3, ufs: ["MG", "RJ", "SP"], custos: 24, com_horas: 8, linhas_que_falharam: 0 },
  colunas: { formato: "largo" }, planilha: "CSD", desoneracao: "sem", mes_referencia: "2025-10", falhas: [],
  testes: [{ descricao: "trocar azulejo do banheiro, 10 m²", uf: "SP", quantidade: 10, custo_calculado: 360, achou: true, composicoes: [{ codigo: "87265", descricao: "REVESTIMENTO CERÂMICO PARA PAREDES", unidade: "M2", horas_mo: 0.9, custo_mo_unitario: 36 }] }],
};
const versao = (extra: Partial<VersaoSinapi>): VersaoSinapi => ({
  id: 1, mes_referencia: "2025-10", desoneracao: "sem", status: "lida", arquivo_nome: "SINAPI_2025_10.zip", composicoes: 8, ufs: ["MG", "RJ", "SP"],
  leitura: null, checagem: null, erro: null, enviado_por: "rafael", enviado_em: "2026-11-28T19:00:00Z", ativada_em: null, ativada_por: null, ...extra,
});

describe("Tabela do SINAPI", () => {
  beforeEach(() => apiRequestMock.mockReset());

  it("só deixa ativar depois de a checagem passar, e nunca a que já está em uso", () => {
    expect(podeAtivar(versao({}))).toBe(false);
    expect(podeAtivar(versao({ status: "reprovada", checagem: { ...CHECAGEM, passou: false } }))).toBe(false);
    expect(podeAtivar(versao({ status: "checada", checagem: CHECAGEM }))).toBe(true);
    expect(podeAtivar(versao({ status: "ativa", checagem: CHECAGEM }))).toBe(false);
  });

  it("mostra a versão em uso no topo, o resultado da checagem e ativa com confirmação", async () => {
    const ativa = versao({ id: 1, status: "ativa", checagem: CHECAGEM, ativada_em: "2026-11-28T19:30:00Z", ativada_por: "rafael" });
    const nova = versao({ id: 2, mes_referencia: "2025-11", status: "checada", checagem: CHECAGEM });
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (rota === "/admin/sinapi" && m === "GET") return Promise.resolve(ok({ success: true, ativa, versoes: [nova, ativa], limite_mb: 150 }));
      return Promise.resolve(ok({ success: true, versao: { ...nova, status: "ativa" } }));
    });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<TabelaDoSinapi />);
    expect(await screen.findByText(/Em uso: tabela de 10\/2025/)).toBeInTheDocument();
    expect(screen.getAllByText(/Pronto para usar/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/custo de mão de obra R\$\s?360,00/).length).toBeGreaterThan(0);
    const botoes = screen.getAllByRole("button", { name: /Ativar esta versão/ });
    expect(botoes).toHaveLength(1);
    fireEvent.click(botoes[0]);
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sinapi/versoes/2/ativar", {}));
    // sem versão guardada (arquivada), não há "Voltar à anterior"
    expect(screen.queryByRole("button", { name: /Voltar à anterior/ })).toBeNull();
  });

  it("com versão guardada, volta à anterior com confirmação", async () => {
    const ativa = versao({ id: 2, status: "ativa", checagem: CHECAGEM, ativada_em: "2026-11-28T19:30:00Z" });
    const guardada = versao({ id: 1, status: "arquivada", checagem: CHECAGEM });
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (rota === "/admin/sinapi" && m === "GET") return Promise.resolve(ok({ success: true, ativa, versoes: [ativa, guardada], limite_mb: 150 }));
      return Promise.resolve(ok({ success: true, versao: guardada }));
    });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<TabelaDoSinapi />);
    fireEvent.click(await screen.findByRole("button", { name: /Voltar à anterior/ }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sinapi/voltar", {}));
  });

  it("sem checagem, o botão de ativar fica desligado; checar chama a rota", async () => {
    const lida = versao({ id: 3 });
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (rota === "/admin/sinapi" && m === "GET") return Promise.resolve(ok({ success: true, ativa: null, versoes: [lida], limite_mb: 150 }));
      return Promise.resolve(ok({ success: true, versao: lida }));
    });
    render(<TabelaDoSinapi />);
    expect(await screen.findByText(/Nenhuma tabela em uso/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ativar esta versão/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Checar se a IA consegue ler/ }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sinapi/versoes/3/checar", {}));
  });

  it("envia o arquivo como formulário (multipart), com o mês", async () => {
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (rota === "/admin/sinapi" && m === "GET") return Promise.resolve(ok({ success: true, ativa: null, versoes: [], limite_mb: 150 }));
      return Promise.resolve(ok({ success: true, versao: versao({ status: "lendo" }) }));
    });
    const { container } = render(<TabelaDoSinapi />);
    await screen.findByText(/Enviar a tabela do mês/);
    const arquivo = new File(["zip"], "SINAPI_2025_10.zip", { type: "application/zip" });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [arquivo] } });
    fireEvent.change(screen.getByLabelText("Mês de referência"), { target: { value: "2025-10" } });
    fireEvent.click(screen.getByRole("button", { name: /Enviar/ }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sinapi/versoes", expect.any(FormData), undefined, 300000));
    const corpo = apiRequestMock.mock.calls.find((c) => c[1] === "/admin/sinapi/versoes")![2] as FormData;
    expect((corpo.get("arquivo") as File).name).toBe("SINAPI_2025_10.zip");
    expect(corpo.get("mes_referencia")).toBe("2025-10");
  });
});

describe("conta de preço do pedido no painel", () => {
  it("mostra SINAPI, cliente, regra e estimativa (cliente 300 x SINAPI 500 = 400)", () => {
    render(<ContaDoPreco e={{ versao_sinapi: { id: 1, mes_referencia: "2025-10", desoneracao: "sem" }, uf: "SP", composicoes: [{ codigo: "87265", descricao: "REVESTIMENTO", quantidade: 10, custo_mo_unitario: 50, subtotal: 500 }], metragem: { min: 10, max: 10, usada: 10 }, dias: 2, valor_sinapi: 500, orcamento_cliente: 300, peso_cliente: 0.5, valor: 400, regra: "media", confianca: "alta", calculado_em: "2026-11-28T20:00:00Z" }} />);
    expect(screen.getByTestId("conta-do-preco")).toHaveTextContent(/Estimativa de preço: R\$\s?400,00/);
    expect(screen.getByTestId("conta-do-preco")).toHaveTextContent(/média/);
    expect(screen.getByTestId("conta-do-preco")).toHaveTextContent(/SINAPI R\$\s?500,00/);
  });

  it("mostra quanto o cliente oferece por m² e por dia (300 em 10 m² e 2 dias)", () => {
    render(<ContaDoPreco e={{ versao_sinapi: null, uf: "SP", composicoes: [], metragem: { min: 10, max: 10, usada: 10 }, dias: 2, valor_sinapi: null, orcamento_cliente: 300, peso_cliente: 0.5, valor: 300, regra: "so_cliente", confianca: "media", calculado_em: "2026-11-29T12:00:00Z" }} />);
    expect(screen.getByTestId("cliente-por-unidade")).toHaveTextContent(/R\$\s?30,00\/m²/);
    expect(screen.getByTestId("cliente-por-unidade")).toHaveTextContent(/R\$\s?150,00\/dia/);
  });

  it("sem orçamento, sem metragem e sem dias não mostra a linha por unidade", () => {
    const base = { versao_sinapi: null, uf: "SP", composicoes: [], metragem: null, dias: null, valor_sinapi: 500, orcamento_cliente: null, peso_cliente: 0.5, valor: 500, regra: "sinapi", confianca: "media", calculado_em: "2026-11-29T12:00:00Z" };
    render(<ContaDoPreco e={base} />);
    expect(screen.queryByTestId("cliente-por-unidade")).toBeNull();
    expect(porUnidadeDoCliente({ ...base, orcamento_cliente: 600, metragem: { min: 18, max: 22, usada: 20 } })).toEqual({ m2: 30, dia: null });
    expect(porUnidadeDoCliente({ ...base, orcamento_cliente: 600, dias: 0 })).toEqual({ m2: null, dia: null });
  });
});
