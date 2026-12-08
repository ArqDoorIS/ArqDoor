/**
 * Funis do painel sem "percentual esquisito" (Rafael, 08/12/2026: o card do funil mostrava
 * "10 1000%", "2 200%", "3 300%"). Causa: "Baixou o app" vem sempre com n: null (nem o PostHog
 * vê a instalação); o painel tratava como 0, a 1ª etapa ficava 0 e a conta dividia por 1.
 * Regra nova, em todos os funis: % sobre a etapa ANTERIOR, de 0 a 100, "—" sem etapa anterior com gente.
 * Tudo por interceptação: nada chama o servidor e os nomes são de teste.
 */
import { render, cleanup, waitFor, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, painel } from "@/features/admin/remake/ponte";
import { desligarPresenca } from "@/features/admin/remake/dados/presenca";
import { etapasDoFunil, larguraDaBase, pctDaAnterior } from "@/features/admin/remake/dados/visao";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
vi.mock("socket.io-client", () => ({ io: () => ({ on() { return this; }, removeAllListeners() {}, disconnect() {} }) }));

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const P = (id: string, nome: string, n: number | null, extra: Record<string, unknown> = {}) => ({ id, nome, n, detalhes: [], ...extra });
/** Funil do profissional como o backend manda com o PostHog desligado (formato de services/analise/painel/funil.js). */
const FUNIL_PRO = { papel: "profissional", dias: 30, passos: [
  { grupo: "Do download à conta" },
  P("baixou", "Baixou o app", null), P("abriu_app", "Abriu pela 1ª vez", null), P("boas_vindas", "Passou as boas-vindas", null),
  P("escolheu", "Escolheu ser profissional", null, { divide: true }), P("criou_conta", "Criou a conta", 12),
  { grupo: "Montou o perfil" },
  P("comecou_perfil", "Começou o perfil", 11), P("contou_ia", "Contou o que faz à IA", 10), P("fotos", "Pôs fotos de trabalhos", 4),
  P("regiao", "Definiu a região de atendimento", 3), P("visivel", "Perfil ficou visível", 2), P("recebimento", "Cadastrou o recebimento", 1, { ramo: true }),
  { grupo: "Recebeu trabalho" },
  P("convite", "Recebeu o 1º convite ou oferta da IA", 5), P("abriu", "Abriu o convite", 4), P("respondeu", "Mandou oferta ou aceitou", 3),
  P("conversou", "Conversou com o cliente", 3),
  { grupo: "Fechou" },
  P("montou", "Montou a proposta", 3), P("mandou", "Mandou a proposta", 3), P("assinou", "Cliente assinou", 1), P("recebeu", "Recebeu a 1ª fase", 0, { fim: true }),
] };

beforeEach(() => {
  esquecerTudo();
  desligarPresenca();
  painel.membro = { id: 1, role: "owner" };
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => ok(/^\/admin\/analise\/funil/.test(caminho) ? FUNIL_PRO : {}));
});
afterEach(() => { cleanup(); desligarPresenca(); painel.membro = null; });

const percentuais = (texto: string) => (texto.match(/\d+(?=%)/g) || []).map(Number);

describe("regra dos percentuais", () => {
  it("% da etapa anterior, de 0 a 100, sem dividir por zero", () => {
    expect(pctDaAnterior(10, 11)).toBe(91);
    expect(pctDaAnterior(5, 2)).toBe(100); // grupo seguinte com mais gente: nunca passa de 100
    expect(pctDaAnterior(10, 0)).toBeNull();
    expect(pctDaAnterior(3, null)).toBeNull();
    expect(pctDaAnterior(0, 4)).toBe(0);
    expect(larguraDaBase(10, 0)).toBe(0);
    expect(larguraDaBase(15, 12)).toBe(100);
  });

  it("tira as etapas sem número (Baixou o app, PostHog desligado) e os ramos", () => {
    const e = etapasDoFunil(FUNIL_PRO.passos);
    expect(e[0].id).toBe("criou_conta");
    expect(e.map((x) => x.id)).not.toContain("recebimento");
    expect(e.map((x) => x.id)).not.toContain("baixou");
  });
});

describe("card do funil na Visão geral (ao lado de Perfis online)", () => {
  it("antes mostrava 10 1000%; agora 10 91% e nenhum percentual acima de 100", async () => {
    await carregarTela("Main");
    render(<TelaDC nome="Main" registro={registro} />);
    await waitFor(() => expect(screen.getAllByText("Contou o que faz à IA").length).toBeGreaterThan(0));
    const texto = document.body.textContent || "";
    expect(texto).toContain("10 91%"); // Contou o que faz à IA: 10 de 11
    expect(texto).toContain("2 67%"); // Perfil ficou visível: 2 de 3
    expect(texto).toContain("3 100%"); // Mandou a proposta: 3 de 3
    expect(texto).not.toContain("1000%");
    expect(Math.max(...percentuais(texto))).toBeLessThanOrEqual(100);
  });
});

describe("funil de Pessoas (painel de vendas por estado)", () => {
  it("nenhum percentual acima de 100 e nenhuma barra com largura infinita", async () => {
    window.history.pushState(null, "", "/admin?tela=pessoas#aba=funil");
    await carregarTela("Pessoas");
    const { container } = render(<TelaDC nome="Pessoas" registro={registro} />);
    await waitFor(() => expect(screen.getAllByText(/da etapa anterior/).length).toBeGreaterThan(0));
    const texto = document.body.textContent || "";
    expect(texto).toContain("91% da etapa anterior");
    expect(Math.max(...percentuais(texto))).toBeLessThanOrEqual(100);
    expect(container.innerHTML).not.toMatch(/Infinity|NaN/);
  });
});
