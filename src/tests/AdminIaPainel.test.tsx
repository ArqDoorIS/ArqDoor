/**
 * Aba "IA" do admin: ajustar cada IA sem código e ver as conversas com a IA.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { AdminAiAjustesSection } from "@/features/admin/components/AdminAiAjustesSection";
import { AdminAiConversasSection, virouConta } from "@/features/admin/components/AdminAiConversasSection";
import { AdminAiUsoSection } from "@/features/admin/components/AdminAiUsoSection";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (body: unknown) => ({ ok: true, json: async () => body });

beforeEach(() => apiRequestMock.mockReset());

describe("ajustes de cada IA", () => {
  const ia = { tipo: "perfil", nome: "Perfil de demanda (profissional)", onde: "Conversa do perfil", padrao: "INSTRUCOES DO CODIGO", padroes: { esforco: "medium", max_tokens: 8000 }, ajuste: { ligada: true, instrucoes: null, extra: null, exemplos: null, modelo: null, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null }, historico: [{ instrucoes: null, extra: "Versão antiga", em: "2026-11-15T10:00:00Z", por: "a@b.com" }] };

  it("mostra as instruções do código e salva o acréscimo, o esforço, o limite e o teto", async () => {
    apiRequestMock.mockResolvedValueOnce(ok({ ajustes: [ia] })).mockResolvedValueOnce(ok({ success: true }));
    render(<AdminAiAjustesSection />);
    expect(await screen.findByDisplayValue("INSTRUCOES DO CODIGO")).toBeTruthy();
    expect(screen.getByText("Padrão")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/sempre sugira a vistoria/), { target: { value: "Seja breve" } });
    expect(screen.queryByText(/temperatura/i)).toBeNull();
    fireEvent.change(screen.getByLabelText("Esforço"), { target: { value: "high" } });
    fireEvent.change(screen.getByPlaceholderText(/Padrão: 120/), { target: { value: "30" } });
    fireEvent.change(screen.getByPlaceholderText("Sem teto"), { target: { value: "2.5" } });
    fireEvent.change(screen.getByLabelText("Exemplos"), { target: { value: "Cliente: oi\nIA: olá" } });
    fireEvent.click(screen.getByText("Salvar"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledTimes(2));
    const [metodo, caminho, corpo] = apiRequestMock.mock.calls[1];
    expect(metodo).toBe("PUT");
    expect(caminho).toBe("/admin/ai-settings/ajustes/perfil");
    // instruções iguais às do código não vão como próprias
    expect(corpo).toMatchObject({ ligada: true, extra: "Seja breve", esforco: "high", limite_por_hora: 30, teto_diario_usd: 2.5, max_tokens: null, exemplos: "Cliente: oi\nIA: olá", instrucoes: null });
    expect(await screen.findByText(/Vale no app em até 30 segundos/)).toBeTruthy();
  });
});

describe("caixas de liga/desliga de cada IA (09/12/2026)", () => {
  const interruptores = [
    { chave: "prompt_v2", rotulo: "Instruções novas (reforma de 08/12)", descricao: "Tom sem frases prontas.", padrao: true },
    { chave: "ia_cobranca_incompativel", rotulo: "Jeitos de cobrar que não cabem", descricao: "Aguarda o ok do Rafael.", padrao: false },
  ];
  const ia = { tipo: "proposta", nome: "Proposta", onde: "x", padrao: "PADRAO", interruptores, ajuste: { ligada: true, instrucoes: null, extra: null, exemplos: null, modelo: null, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null, prompt_v2: true, ia_cobranca_incompativel: false }, historico: [] };

  it("mostra cada chave com rótulo e o que faz, e salva o que mudou junto com o resto", async () => {
    apiRequestMock.mockResolvedValueOnce(ok({ ajustes: [ia] })).mockResolvedValueOnce(ok({ success: true }));
    render(<AdminAiAjustesSection />);
    const nova = (await screen.findByLabelText("Instruções novas (reforma de 08/12)")) as HTMLInputElement;
    const lista = screen.getByLabelText("Jeitos de cobrar que não cabem") as HTMLInputElement;
    expect(nova.checked).toBe(true);
    expect(lista.checked).toBe(false);
    expect(screen.getByText("Aguarda o ok do Rafael.")).toBeTruthy();
    fireEvent.click(nova);
    expect(screen.getByText(/padrão: ligada/)).toBeTruthy();
    fireEvent.click(screen.getByText("Salvar"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledTimes(2));
    expect(apiRequestMock.mock.calls[1][2]).toMatchObject({ prompt_v2: false, ia_cobranca_incompativel: false, instrucoes: null, ligada: true });
  });

  it("chave que o ajuste salvo não tem aparece no padrão; backend antigo, sem lista, não mostra caixas", async () => {
    const semValor = { ...ia, ajuste: { ...ia.ajuste, prompt_v2: undefined, ia_cobranca_incompativel: undefined } };
    const antigo = { ...ia, tipo: "pedido", nome: "Pedido", interruptores: undefined };
    apiRequestMock.mockResolvedValueOnce(ok({ ajustes: [semValor, antigo] }));
    render(<AdminAiAjustesSection />);
    expect(((await screen.findByLabelText("Instruções novas (reforma de 08/12)")) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("Jeitos de cobrar que não cabem") as HTMLInputElement).checked).toBe(false);
    expect(screen.getAllByText(/Liga e desliga/)).toHaveLength(1);
  });
});

describe("versões e uso", () => {
  it("carrega uma versão anterior no formulário sem salvar sozinho", async () => {
    const ia = { tipo: "pedido", nome: "Pedido", onde: "x", padrao: "PADRAO", ajuste: { ligada: true, instrucoes: null, extra: "Atual", exemplos: null, modelo: null, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null }, historico: [{ instrucoes: null, extra: "Antiga", em: "2026-11-15T10:00:00Z", por: "a@b.com" }] };
    apiRequestMock.mockResolvedValueOnce(ok({ ajustes: [ia] }));
    render(<AdminAiAjustesSection />);
    fireEvent.click(await screen.findByText(/Versões anteriores \(1\)/));
    fireEvent.click(screen.getByText("Carregar esta versão"));
    expect(screen.getByDisplayValue("Antiga")).toBeTruthy();
    expect(apiRequestMock).toHaveBeenCalledTimes(1);
  });

  it("mostra o gasto de cada IA no período", async () => {
    const USO = { uso: { desde: "2026-10-20", dias: 30, tipos: [{ tipo: "pedido", chamadas: 10, erros: 1, tokens_entrada: 1000, tokens_saida: 500, tokens_cache: 3000, custo_usd: 0.5, hoje_usd: 0.1 }], por_dia: [{ dia: "2026-11-18", custo_usd: 0.5 }] } };
    // fase 5: a aba também carrega o teto de IA por conta
    const TETOS = { padroes: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } }, fabrica: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } } };
    apiRequestMock.mockImplementation((_m: string, rota: string) => Promise.resolve(ok(rota === "/admin/ai-tetos-por-conta" ? TETOS : USO)));
    render(<AdminAiUsoSection />);
    expect(await screen.findByText("Pedido do cliente")).toBeTruthy();
    expect(screen.getByText(/Gasto nos últimos 30 dias/)).toBeTruthy();
    expect(screen.getByText("75%")).toBeTruthy();
    expect(apiRequestMock.mock.calls.map((c) => c[1])).toContain("/admin/ai-uso?dias=30");
    expect(await screen.findByTestId("tetos-por-conta")).toBeTruthy();
  });
});

describe("conversas com a IA", () => {
  it("lista quem usou, qual IA e o botão, e abre a conversa inteira", async () => {
    apiRequestMock
      .mockResolvedValueOnce(ok({ total: 1, origens: ["inicio_barra"], conversas: [{ id: 5, tipo: "proposta", origem: "inicio_barra", publica: false, turnos: 2, erros: 0, ultima_em: "2026-11-15T15:00:00Z", criada_em: "2026-11-15T14:58:00Z", pessoa: { id: 1, nome: "Rafael Pereira", email: "r@x.com" }, primeira_mensagem: "Reforma de banheiro" }] }))
      .mockResolvedValueOnce(ok({ conversa: { id: 5, tipo: "proposta", origem: "inicio_barra", publica: false, turnos: 2, erros: 0, ultima_em: "2026-11-15T15:00:00Z", pessoa: { id: 1, nome: "Rafael Pereira" }, mensagens: [{ de: "eu", texto: "Reforma de banheiro", em: "2026-11-15T14:58:00Z" }, { de: "ia", texto: "Quais são as fases?", em: "2026-11-15T14:58:05Z", bastidores: { entendi: "Quer orçar a reforma", suposicoes: [], faltando: ["fases"], confianca: "media" } }], resultado: null } }));
    render(<AdminAiConversasSection />);
    expect(await screen.findByText(/Rafael Pereira · r@x.com/)).toBeTruthy();
    expect(screen.getByText(/Proposta com IA · Início do profissional: barra/)).toBeTruthy();
    fireEvent.click(screen.getByText(/Rafael Pereira · r@x.com/));
    expect(await screen.findByText("Quais são as fases?")).toBeTruthy();
    expect(screen.getByText(/Entrou por: Início do profissional: barra/)).toBeTruthy();
    expect(screen.getByText("Bastidores")).toBeTruthy();
    expect(screen.getByText("Quer orçar a reforma")).toBeTruthy();
  });
});

describe("conversas com a IA: abas Com conta e Sem conta (03/12/2026)", () => {
  const SEM = { id: 9, tipo: "proposta", origem: "onboarding_teste", publica: true, turnos: 3, erros: 0, ultima_em: "2026-12-03T15:00:00Z", criada_em: "2026-12-03T14:50:00Z", pessoa: null, primeira_mensagem: "Pintura de 70 m²", modo: "roteiro", cidade: "Salvador", conta: { id: 4, nome: "Ana Lima", email: "ana@x.com", criada_em: "2026-12-03T15:10:00Z" } };

  it("começa em Com conta (publica=0) e a aba Sem conta lista o teste com roteiro, cidade e a conta criada", async () => {
    apiRequestMock.mockImplementation((_m: string, rota: string) => Promise.resolve(ok(String(rota ?? "").includes("publica=1") ? { total: 1, origens: [], conversas: [SEM] } : { total: 0, origens: [], conversas: [] })));
    render(<AdminAiConversasSection />);
    await waitFor(() => expect(apiRequestMock.mock.calls[0][1]).toContain("publica=0"));
    fireEvent.click(screen.getByRole("tab", { name: "Sem conta" }));
    expect(await screen.findByText(/Sem conta · 03\/12\/2026/)).toBeTruthy();
    expect(screen.getByText("Roteiro do app")).toBeTruthy();
    expect(screen.getByText("Salvador")).toBeTruthy();
    expect(screen.getByText("Criou a conta: Ana Lima · ana@x.com")).toBeTruthy();
    const ultima = apiRequestMock.mock.calls.at(-1)?.[1] as string;
    expect(ultima).toContain("publica=1");
    // sem conta, a busca procura no que foi dito
    expect(screen.getByPlaceholderText("Palavra da conversa")).toBeTruthy();
  });

  it("a lista dos erros continua sem abas e sem filtro de conta", async () => {
    apiRequestMock.mockResolvedValue(ok({ total: 0, origens: [], conversas: [] }));
    render(<AdminAiConversasSection soComErro />);
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalled());
    expect(screen.queryByRole("tab", { name: "Sem conta" })).toBeNull();
    expect(apiRequestMock.mock.calls[0][1]).not.toContain("publica=");
  });

  it("diz se a conta foi criada depois do teste ou se já existia", () => {
    expect(virouConta(null, "2026-12-03T14:50:00Z")).toBeNull();
    expect(virouConta({ id: 4, nome: "Ana", criada_em: "2026-12-03T15:10:00Z" }, "2026-12-03T14:50:00Z")).toBe("Criou a conta: Ana");
    expect(virouConta({ id: 4, nome: "Ana", criada_em: "2025-01-01T00:00:00Z" }, "2026-12-03T14:50:00Z")).toBe("Entrou na conta: Ana");
  });
});
