/**
 * Painel da fase 5 da spec 2026-11-sugestoes-com-ia (itens 1.c, 1.e, 1.g, 1.k e 3): chave "só
 * verificados" com texto de ajuda, números da IA de escolha editáveis, tirar selo e bônus, ajustar
 * a % mostrada, liberar pedido para um profissional e o teto de IA por conta.
 */
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { RegrasDoAlgoritmo, AJUDA_EXIGIR_SELO } from "@/features/admin/components/analise/RegrasDoAlgoritmo";
import { BotoesDoPar, LiberacoesDoPedido, lerPercentual } from "@/features/admin/components/analise/AcoesDoPar";
import { TetoDeIADaConta, TetosPorConta, lerDolar } from "@/features/admin/components/TetoDeIADaConta";

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const REGRAS = { max_sugestoes: 6, por_grupo: 3, limite_chamados: 3, max_chamadas_semana: 8, piso_cliente: 55, teto_cliente: 98.5, usar_sinais_na_chance: false, exigir_selo: false, n_candidatos_ia: 20, margem_bonus_ia: 6, limiar_selo_ia: 2.5, espera_pedidos_s: 40, timeout_ia_escolha_s: 30, avisos_combina_por_dia: 3 };
const PARAMS = { palpite: { selo: 1.5 }, intencao: {}, regras: REGRAS, preco: { peso_cliente: 0.5, tolerancia: 0.15, muito_abaixo: 0.3333, peso_nota: 0.3, fator_servico_pequeno: 1.5, limite_servico_pequeno_dias: 2 } };
const V1 = { versao: 1, params: PARAMS, motivo: "inicial", criado_por: "rafael", criado_em: "2026-11-28T10:00:00Z" };
const CONFIG = { ativa: V1, padrao: PARAMS, limites: { palpite: { selo: [0.1, 10] }, intencao: {}, regras: { n_candidatos_ia: [5, 80], margem_bonus_ia: [0, 10], limiar_selo_ia: [0, 10], espera_pedidos_s: [0, 600], timeout_ia_escolha_s: [5, 60], avisos_combina_por_dia: [0, 20], max_sugestoes: [1, 12] }, preco: {} }, versoes: [V1] };

beforeEach(() => apiRequestMock.mockReset());
afterEach(() => vi.restoreAllMocks());

describe("regras do algoritmo (D13, D15)", () => {
  it("mostra a chave do selo com o texto de ajuda e os números da IA de escolha, sem o raio padrão", async () => {
    apiRequestMock.mockImplementation((m: string, rota: string, c?: any) => {
      if (rota === "/admin/algoritmo/config" && m === "GET") return Promise.resolve(ok(CONFIG));
      if (rota === "/admin/algoritmo/config" && m === "PUT") return Promise.resolve(ok({ success: true, versao: 2, params: c.params }));
      return Promise.resolve(ok({}));
    });
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    expect(within(caixa).queryByText(/Raio padrão/)).toBeNull();
    expect(within(caixa).getByText("Só profissionais verificados recebem sugestões")).toBeInTheDocument();
    expect(caixa.textContent).toContain(AJUDA_EXIGIR_SELO);
    expect(AJUDA_EXIGIR_SELO).toMatch(/some das sugestões e da contagem/);
    for (const r of ["Candidatos que vão à IA", "Bônus máximo da IA (pontos de %)", "Espera até a aba Pedidos (segundos)", "Prazo da IA de escolha (segundos)"]) expect(within(caixa).getByLabelText(r)).toBeInTheDocument();
    expect(caixa.textContent).toMatch(/mais candidatos custam mais e demoram mais/i);
    fireEvent.click(within(caixa).getByLabelText("Só profissionais verificados recebem sugestões"));
    fireEvent.change(within(caixa).getByLabelText("Candidatos que vão à IA"), { target: { value: "30" } });
    expect(within(caixa).getByText(/Mudanças: /)).toHaveTextContent("regras.exigir_selo");
    fireEvent.change(within(caixa).getByPlaceholderText(/Motivo da mudança/), { target: { value: "Só verificados no teste" } });
    // salvar pede confirmação (lote 2, E3): cancelar não grava; confirmar grava
    const confirmar = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(within(caixa).getByRole("button", { name: /Salvar como versão 2/ }));
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(apiRequestMock).not.toHaveBeenCalledWith("PUT", "/admin/algoritmo/config", expect.anything());
    fireEvent.click(within(caixa).getByRole("button", { name: /Salvar como versão 2/ }));
    expect(confirmar).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/algoritmo/config", expect.objectContaining({ params: expect.objectContaining({ regras: expect.objectContaining({ exigir_selo: true, n_candidatos_ia: 30 }) }) })));
  });

  it("mostra os dias da diária no grupo de preço (spec unidades e preço, fase 2)", async () => {
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (rota === "/admin/algoritmo/config" && m === "GET") return Promise.resolve(ok(CONFIG));
      return Promise.resolve(ok({}));
    });
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    expect((within(caixa).getByLabelText("Fator de serviço pequeno (dias da diária)") as HTMLInputElement).value).toMatch(/^1[,.]5$/);
    expect((within(caixa).getByLabelText("Limite do serviço pequeno (dias brutos)") as HTMLInputElement).value).toBe("2");
  });

  it("número fora do limite trava o salvar", async () => {
    apiRequestMock.mockResolvedValue(ok(CONFIG));
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    fireEvent.change(within(caixa).getByLabelText("Candidatos que vão à IA"), { target: { value: "90" } });
    fireEvent.change(within(caixa).getByPlaceholderText(/Motivo da mudança/), { target: { value: "teste" } });
    expect(within(caixa).getByText(/Precisa ficar entre 5 e 80/)).toBeInTheDocument();
    expect(within(caixa).getByRole("button", { name: /Salvar como versão 2/ })).toBeDisabled();
  });
});

describe("ações no par (D11, D18)", () => {
  it("tirar o bônus pede motivo e chama a rota; ajustar a % manda o número e o motivo", async () => {
    apiRequestMock.mockResolvedValue(ok({ success: true }));
    const aoMudar = vi.fn();
    const prompt = vi.spyOn(window, "prompt");
    render(<BotoesDoPar demandId={90} userId={50} selo bonus={4} bonusTirado={false} mostrado={94.1} exibida={null} aoMudar={aoMudar} />);
    prompt.mockReturnValueOnce("bônus sem motivo");
    fireEvent.click(screen.getByText("Tirar bônus da IA"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/algoritmo/pares/90/50/tirar-bonus", { motivo: "bônus sem motivo" }));
    expect(aoMudar).toHaveBeenCalled();
    prompt.mockReturnValueOnce("72,5").mockReturnValueOnce("cliente pediu");
    fireEvent.click(screen.getByText("Ajustar % mostrada"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/algoritmo/pares/90/50/compatibilidade", { compatibilidade: 72.5, motivo: "cliente pediu" }));
  });

  it("sem motivo não chama; sem selo não mostra o botão de tirar selo", () => {
    vi.spyOn(window, "prompt").mockReturnValue("");
    vi.spyOn(window, "alert").mockImplementation(() => {});
    render(<BotoesDoPar demandId={90} userId={50} selo={false} bonus={0} bonusTirado={false} mostrado={80} exibida={null} aoMudar={() => {}} />);
    expect(screen.queryByText("Tirar selo")).toBeNull();
    expect(screen.queryByText("Tirar bônus da IA")).toBeNull();
    fireEvent.click(screen.getByText("Ajustar % mostrada"));
    expect(apiRequestMock).not.toHaveBeenCalled();
  });

  it("lê a % no padrão brasileiro e recusa fora de 55 a 98,5", () => {
    expect(lerPercentual("72,5")).toBe(72.5);
    expect(lerPercentual("")).toBeNull();
    expect(lerPercentual("54,9")).toBeUndefined();
    expect(lerPercentual("99")).toBeUndefined();
  });

  it("liberar: busca o profissional, pede motivo e manda o par; mostra a % real das liberações", async () => {
    apiRequestMock.mockImplementation((m: string, rota: string) => {
      if (String(rota ?? "").startsWith("/admin/demands/90/ofertas/candidatos")) return Promise.resolve(ok({ profissionais: [{ user_id: 77, nome: "Ivo Eletricista", profissao: "Eletricista" }] }));
      return Promise.resolve(ok({ success: true }));
    });
    vi.spyOn(window, "prompt").mockReturnValue("cliente pediu este");
    const lib = { id: 1, profissional: { id: 60, nome: "Lia Gesso" }, liberada_por: "rafael", motivo: "teste", liberada_em: "2026-11-28T10:00:00Z", removida_em: null, removida_por: null, compatibilidade: 61.5, compatibilidade_exibida: null, exibida_original: null, exibida_por: null, exibida_em: null, exibida_motivo: null };
    render(<LiberacoesDoPedido demandId={90} aberto liberacoes={[lib]} aoMudar={() => {}} />);
    expect(screen.getByTestId("liberacao-ativa").textContent).toMatch(/61,5%/);
    fireEvent.change(screen.getByLabelText("Buscar profissional para liberar"), { target: { value: "Ivo" } });
    fireEvent.submit(screen.getByLabelText("Buscar profissional para liberar").closest("form")!);
    fireEvent.click(await screen.findByText("Liberar"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/algoritmo/liberacoes", { demand_id: 90, provider_user_id: 77, motivo: "cliente pediu este" }));
  });
});

describe("teto de IA por conta (D12)", () => {
  const ESTADO = { papel: "cliente", gasto: { dia: 0.42, mes: 3.1 }, padrao: { dia: 1, mes: 10 }, teto: { dia: 1, mes: 10, origem: { dia: "padrao", mes: "padrao" } }, individual: null, atingido: null, aviso: null };

  it("mostra o gasto do dia e do mês e salva o teto próprio com motivo", async () => {
    apiRequestMock.mockImplementation((m: string) => Promise.resolve(ok(m === "GET" ? ESTADO : { ...ESTADO, teto: { dia: 5, mes: 10, origem: { dia: "individual", mes: "padrao" } }, individual: { dia: 5, mes: null, motivo: "x", por: "rafael", em: null } })));
    render(<TetoDeIADaConta userId={10} />);
    const caixa = await screen.findByTestId("teto-de-ia-da-conta");
    expect(caixa.textContent).toMatch(/US\$ 0,42/);
    expect(caixa.textContent).toMatch(/padrão do tipo de conta/);
    fireEvent.change(screen.getByLabelText("Teto próprio por dia"), { target: { value: "5" } });
    fireEvent.change(screen.getByPlaceholderText(/Motivo/), { target: { value: "cliente grande" } });
    fireEvent.click(screen.getByText("Salvar teto"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-conta/10/teto", { dia_usd: 5, mes_usd: null, motivo: "cliente grande" }));
    expect(await screen.findByText("Teto salvo.")).toBeInTheDocument();
  });

  it("conta no teto: avisa que a IA está parada; zerar manda 0", async () => {
    apiRequestMock.mockResolvedValue(ok({ ...ESTADO, atingido: "dia" }));
    render(<TetoDeIADaConta userId={10} />);
    expect(await screen.findByTestId("teto-atingido")).toHaveTextContent(/IA parada/);
    fireEvent.change(screen.getByPlaceholderText(/Motivo/), { target: { value: "abuso" } });
    fireEvent.click(screen.getByText("Zerar"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-conta/10/teto", { dia_usd: 0, mes_usd: 0, motivo: "abuso" }));
  });

  it("padrões por tipo de conta: campos com texto de ajuda, salvar com motivo", async () => {
    const P = { padroes: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } }, fabrica: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } } };
    apiRequestMock.mockResolvedValue(ok(P));
    render(<TetosPorConta />);
    const caixa = await screen.findByTestId("tetos-por-conta");
    expect(within(caixa).getByLabelText("Cliente, por dia")).toHaveValue("1");
    expect(caixa.textContent).toMatch(/Soma de todas as IAs da conta no dia/);
    fireEvent.change(within(caixa).getByLabelText("Cliente, por dia"), { target: { value: "0,5" } });
    fireEvent.change(within(caixa).getByPlaceholderText(/Motivo/), { target: { value: "staging" } });
    fireEvent.click(within(caixa).getByText("Salvar padrões"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-tetos-por-conta", { cliente: { dia: 0.5, mes: 10 }, profissional: { dia: 2, mes: 20 }, motivo: "staging" }));
  });

  it("lê dólar no padrão brasileiro", () => {
    expect(lerDolar("0,5")).toBe(0.5);
    expect(lerDolar("")).toBeNull();
    expect(lerDolar("-1")).toBeUndefined();
  });
});
