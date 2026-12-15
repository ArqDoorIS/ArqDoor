import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { carregarTela, registro } from "@/features/admin/remake/registro";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const hojeISO = new Date().toISOString().slice(0, 10);
const USO = { uso: { dias: 30, tipos: [{ tipo: "proposta", chamadas: 40, erros: 2, custo_usd: 3.2 }, { tipo: "pedido", chamadas: 10, erros: 0, custo_usd: 0.8 }], por_dia: [{ dia: hojeISO, custo_usd: 1.25 }], por_dia_tipo: { [hojeISO]: { proposta: 1 } } } };
const PAINEL = { painel: {
  dias: 30, hoje: hojeISO,
  conversas: { total: 20, com_resultado: 5, por_tipo: { proposta: { total: 12, com_resultado: 3, com_erro: 1, custo_usd: 2 } }, por_dia: { [hojeISO]: 4 }, por_hora_hoje: [] },
  pessoas_por_tipo: { proposta: [{ id: 50, nome: "Profissional Teste", tipo: "profissional", conversas: 6, custo_usd: 1.1 }] },
  teste: { conversas: 8, custo_usd: 0.4, hoje: 2, mensagens_hoje: 9, criaram_conta: 1, limite_mensagens_dia: 600, ligado_no_painel: true, forcado_desligado: false, ativo: true },
  padroes: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } },
  contas: [{ id: 50, nome: "Profissional Teste", tipo: "profissional", gasto_dia: 0.3, gasto_mes: 4, individual: null }],
} };
const AJUSTES = { ajustes: [{ tipo: "proposta", nome: "Proposta com IA (profissional)", onde: "Monta a proposta", padrao: "INSTRUÇÕES DO CÓDIGO", padroes: { esforco: "high", max_tokens: 16000, teto_diario_usd: null, max_rodadas: 6 },
  ajuste: { ligada: true, instrucoes: null, extra: null, exemplos: null, modelo: null, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null, max_rodadas: null }, historico: [] }] };
const CONVERSAS = { total: 1, conversas: [{ id: 77, tipo: "proposta", publica: false, turnos: 2, erros: 0, custo_usd: 0.05, ultima_em: new Date().toISOString(), pessoa: { id: 50, nome: "Profissional Teste" }, com_resultado: true, mensagens_total: 4, ultima_mensagem: { de: "ia", texto: "Proposta pronta" } }] };
const CONVERSA = { conversa: { id: 77, mensagens: [{ de: "eu", texto: "Quero montar a proposta", em: new Date().toISOString() }, { de: "ia", texto: "Proposta pronta", em: new Date().toISOString(), bastidores: { fases: 2 } }] } };

function servidor() {
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (metodo !== "GET") return ok({ success: true });
    if (caminho.startsWith("/admin/ai-uso")) return ok(USO);
    if (caminho.startsWith("/admin/ai-painel")) return ok(PAINEL);
    if (caminho.startsWith("/admin/ai-settings/ajustes")) return ok(AJUSTES);
    if (caminho === "/admin/ai-conversas/77") return ok(CONVERSA);
    if (caminho.startsWith("/admin/ai-conversas")) return ok(CONVERSAS);
    return { ok: false, status: 404, json: async () => ({ message: "rota inesperada " + caminho }) };
  });
}

const texto = () => document.body.textContent || "";
const clicar = (t: string | RegExp) => {
  const el = screen.getAllByText(t).find((x) => x.closest("button,[onclick],[role=button]")) || screen.getAllByText(t)[0];
  fireEvent.click(el.closest("button") || el);
};

describe("painel novo: IA e regras com dado real", () => {
  beforeEach(async () => { cleanup(); esquecerTudo(); apiRequestMock.mockReset(); servidor(); await carregarTela("IA"); });

  it("Geral mostra os números das rotas e nada de exemplo", async () => {
    render(<TelaDC nome="IA" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Com resultado montado"));
    expect(texto()).toContain("25%");
    expect(texto()).toContain("US$ 1,25");
    expect(texto()).toContain("US$ 3,20");
    expect(texto()).toContain("Proposta com IA");
    expect(texto()).not.toMatch(/Visitante c45b|Diego Ramos|\+18%/);
    expect(texto()).toContain("9 de 600 mensagens hoje");
    expect(apiRequestMock.mock.calls.some((c) => /ai-settings$|ai-settings\?/.test(c[1]))).toBe(false);
  });

  it("API: chaves fora do painel novo", async () => {
    render(<TelaDC nome="IA" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Com resultado montado"));
    await act(async () => clicar("API"));
    expect(texto()).toContain("As chaves de API ficam fora do painel novo");
    expect(texto()).not.toMatch(/sk-ant|Nova API/);
  });

  it("conversa abre com as mensagens reais e o que a IA fez por trás", async () => {
    render(<TelaDC nome="IA" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Com resultado montado"));
    await act(async () => clicar("Conversas"));
    await waitFor(() => expect(texto()).toContain("Profissional Teste e a IA"));
    await act(async () => clicar("Profissional Teste e a IA"));
    await waitFor(() => expect(texto()).toContain("Quero montar a proposta"));
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/ai-conversas/77", undefined);
  });

  it("Ajustes: desligar a IA da proposta salva a ficha inteira", async () => {
    render(<TelaDC nome="IA" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Com resultado montado"));
    await act(async () => clicar("Ajustes"));
    const sw = await waitFor(() => { const b = screen.getByText("IA da proposta").parentElement!.querySelector('button[role="switch"]') as HTMLElement; if (!b) throw new Error("sem chave"); return b; });
    await act(async () => { fireEvent.click(sw); });
    // o interruptor só pergunta; o "Sim" grava (lote 2, E3)
    expect(apiRequestMock.mock.calls.some((c) => c[0] === "PUT")).toBe(false);
    await act(async () => clicar("Tem certeza? Sim, desligar"));
    await waitFor(() => expect(apiRequestMock.mock.calls.some((c) => c[0] === "PUT")).toBe(true));
    const put = apiRequestMock.mock.calls.find((c) => c[0] === "PUT")!;
    expect(put[1]).toBe("/admin/ai-settings/ajustes/proposta");
    expect(put[2]).toMatchObject({ ligada: false, instrucoes: null, esforco: null, max_tokens: null });
  });

  it("ficha da IA: mudar o esforço salva só o que mudou e não mostra chave", async () => {
    render(<TelaDC nome="IA" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Com resultado montado"));
    await act(async () => clicar("Diretrizes"));
    await act(async () => clicar("Proposta com IA"));
    expect(texto()).not.toContain("Chave de API");
    await act(async () => clicar("Baixo"));
    await act(async () => clicar("Confirmar alteração"));
    await waitFor(() => expect(apiRequestMock.mock.calls.some((c) => c[0] === "PUT")).toBe(true));
    const put = apiRequestMock.mock.calls.find((c) => c[0] === "PUT")!;
    expect(put[1]).toBe("/admin/ai-settings/ajustes/proposta");
    expect(put[2]).toMatchObject({ ligada: true, modelo: null, esforco: "low", max_tokens: null, teto_diario_usd: null });
  });
});
