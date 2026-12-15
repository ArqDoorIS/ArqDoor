/**
 * Painel da fase 6 da spec 2026-11-sugestoes-com-ia (item 1.i, D14): histórico e diversidade
 * editáveis com texto de ajuda; a lista marca a vaga de diversidade e o porquê; o histórico aparece
 * só como nota e contagem de contratos, nunca em reais.
 */
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { RegrasDoAlgoritmo } from "@/features/admin/components/analise/RegrasDoAlgoritmo";
import { DetalheDaLista } from "@/features/admin/components/analise/HistoricoDeListas";

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const REGRAS = { max_sugestoes: 6, por_grupo: 3, limite_chamados: 3, max_chamadas_semana: 8, piso_cliente: 55, teto_cliente: 98.5, usar_sinais_na_chance: false, exigir_selo: false, n_candidatos_ia: 20, margem_bonus_ia: 6, limiar_selo_ia: 2.5, espera_pedidos_s: 40, timeout_ia_escolha_s: 30, avisos_combina_por_dia: 3, historico_min_contratos: 6, peso_historico: 0.3, vagas_diversidade: 1 };
const PARAMS = { palpite: {}, intencao: {}, regras: REGRAS, preco: {} };
const V1 = { versao: 1, params: PARAMS, motivo: "inicial", criado_por: "rafael", criado_em: "2026-11-28T10:00:00Z" };
const CONFIG = { ativa: V1, padrao: PARAMS, limites: { palpite: {}, intencao: {}, regras: { historico_min_contratos: [1, 100], peso_historico: [0, 3], vagas_diversidade: [0, 2], max_sugestoes: [1, 12] }, preco: {} }, versoes: [V1] };

beforeEach(() => apiRequestMock.mockReset());

describe("regras de histórico e diversidade (D14, item 1.i)", () => {
  it("os três números aparecem com texto de ajuda e são editáveis", async () => {
    apiRequestMock.mockImplementation((m: string, rota: string, c?: any) => {
      if (rota === "/admin/algoritmo/config" && m === "GET") return Promise.resolve(ok(CONFIG));
      if (rota === "/admin/algoritmo/config" && m === "PUT") return Promise.resolve(ok({ success: true, versao: 2, params: c.params }));
      return Promise.resolve(ok({}));
    });
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    for (const r of ["Contratos concluídos para o histórico pesar", "Peso do histórico no encaixe", "Vagas de diversidade na lista"]) expect(within(caixa).getByLabelText(r)).toBeInTheDocument();
    expect(caixa.textContent).toMatch(/Abaixo disto o histórico não conta \(peso 0\) e a nota fica neutra/);
    expect(caixa.textContent).toMatch(/apareceu menos em listas nos últimos 30 dias/);
    expect(caixa.textContent).toMatch(/Ninguém vê valores faturados/);
    fireEvent.change(within(caixa).getByLabelText("Vagas de diversidade na lista"), { target: { value: "2" } });
    fireEvent.change(within(caixa).getByLabelText("Contratos concluídos para o histórico pesar"), { target: { value: "8" } });
    fireEvent.change(within(caixa).getByPlaceholderText(/Motivo da mudança/), { target: { value: "teste da fase 6" } });
    // salvar pede confirmação (lote 2, E3)
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(within(caixa).getByRole("button", { name: /Salvar como versão 2/ }));
    confirmar.mockRestore();
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/algoritmo/config", expect.objectContaining({ params: expect.objectContaining({ regras: expect.objectContaining({ vagas_diversidade: 2, historico_min_contratos: 8 }) }) })));
  });

  it("vagas fora de 0 a 2 travam o salvar", async () => {
    apiRequestMock.mockResolvedValue(ok(CONFIG));
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    fireEvent.change(within(caixa).getByLabelText("Vagas de diversidade na lista"), { target: { value: "3" } });
    fireEvent.change(within(caixa).getByPlaceholderText(/Motivo da mudança/), { target: { value: "teste" } });
    expect(within(caixa).getByText(/Precisa ficar entre 0 e 2/)).toBeInTheDocument();
    expect(within(caixa).getByRole("button", { name: /Salvar como versão 2/ })).toBeDisabled();
  });
});

describe("lista do pedido: vaga de diversidade e histórico", () => {
  const sugerido = (posicao: number, extra: Record<string, unknown> = {}) => ({
    posicao, grupo: posicao <= 3 ? "principal" : "talvez", profissional: { id: 100 + posicao, nome: `Pro ${posicao}`, profissao: "Azulejista" },
    real: 70, mostrado: 80, chance: 0.1, porque: { fatores: [], encaixe: 1 }, chamado_em: null, respondeu: false, oferta_compatibilidade: null, fechou: false, ...extra,
  });
  const LISTA = {
    pedido: { id: 90, titulo: "Azulejo", resumo: "", status: "pendente", profissoes: ["azulejista"], cliente: { id: 1, nome: "Cliente" }, criado_em: "2026-11-28T10:00:00Z" },
    estimativa: null, config_versao: 1, candidatos: 10, elegiveis: 8, criada_em: "2026-11-28T10:00:00Z",
    sugeridos: [
      sugerido(1, { historico: { nota: 3, contratos: 9, pesa: true } }),
      sugerido(6, { diversidade: { motivo: "vaga de diversidade: apareceu em 0 listas em 30 dias; sorteado entre 3 com o mesmo número (semente: pedido 90)", aparicoes_30d: 0, empatados: 3 }, historico: { nota: 2, contratos: 2, pesa: false } }),
    ],
    excluidos: [], excluidos_por_motivo: {}, liberacoes: [], ia: null, avaliacoes_ia: [],
  };

  it("marca qual vaga é de diversidade e por quê; histórico só com nota e contagem", async () => {
    apiRequestMock.mockResolvedValue(ok(LISTA));
    render(<DetalheDaLista demandId={90} />);
    await screen.findByTestId("detalhe-da-lista");
    const itens = screen.getAllByTestId("sugerido-da-lista");
    expect(within(itens[0]).queryByTestId("vaga-de-diversidade")).toBeNull();
    expect(within(itens[1]).getByTestId("vaga-de-diversidade")).toHaveTextContent("vaga de diversidade");
    expect(within(itens[1]).getByTestId("motivo-da-diversidade").textContent).toMatch(/apareceu em 0 listas em 30 dias; sorteado entre 3.*A % mostrada é a real dele/);
    expect(within(itens[0]).getByTestId("historico-do-sugerido")).toHaveTextContent("Histórico: 9 contratos concluídos · nota 3 de 4");
    expect(within(itens[1]).getByTestId("historico-do-sugerido")).toHaveTextContent("(neutra, ainda não pesa)");
    expect(screen.getByTestId("detalhe-da-lista").textContent).not.toMatch(/R\$/);
  });
});
