/**
 * Lote 2 da validação do admin (spec specs/features/2026-12-validacao-do-admin, 15/12/2026).
 * Só interceptação, nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC, navegacao } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { chaveDaUrgencia, marcaDosItens } from "@/features/admin/remake/dados/marcaDaUrgencia";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });
const agora = new Date().toISOString();

let respostas: Record<string, unknown> = {};
beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  respostas = {};
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    const k = metodo + " " + caminho;
    if (k in respostas) { const r = respostas[k] as any; return r && r.__status ? ok(r.body, r.__status) : ok(r); }
    if (metodo === "GET") return ok({});
    return ok({ success: true });
  });
});
afterEach(() => { cleanup(); window.location.hash = ""; });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const botao = (raiz: HTMLElement, texto: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(texto)).slice(-1)[0] as HTMLElement;
const semPagamento = () => {
  const ruins = apiRequestMock.mock.calls.filter(([m, c]) => m !== "GET" && /\/pay\b|pagarme|\/resolve\b|visit-transfers/.test(String(c)));
  expect(ruins).toEqual([]);
};
const abrir = async (nome: string) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};

describe("E6: urgência do sistema resolvida não engole item novo com a mesma contagem", () => {
  it("a chave muda quando mudam os itens abertos, e não depende da ordem", () => {
    expect(chaveDaUrgencia("den", 1, [4])).not.toBe(chaveDaUrgencia("den", 1, [9]));
    expect(chaveDaUrgencia("rep", 3, ["70.2.1", "71.0.0"])).toBe(chaveDaUrgencia("rep", 3, ["71.0.0", "70.2.1"]));
    expect(chaveDaUrgencia("den", 1, [4])).toMatch(/^[a-z]{2,12}:[0-9a-z:-]{1,60}$/);
    expect(marcaDosItens([null, undefined, ""])).toBe("");
  });

  it("sem itens (API antiga), a chave é a de antes: tipo:quantidade", () => {
    expect(chaveDaUrgencia("den", 1, [])).toBe("den:1");
    expect(chaveDaUrgencia("den", 1, undefined)).toBe("den:1");
  });

  // "Nenhuma urgência aberta." fica sempre na página; com urgência aberta ele vem escondido
  const vazioAparece = (raiz: HTMLElement) => {
    const el = Array.from(raiz.querySelectorAll("*")).find((e) => e.children.length === 0 && e.textContent === "Nenhuma urgência aberta.") as HTMLElement | undefined;
    expect(el).toBeTruthy();
    return el!.style.display !== "none";
  };
  const resolvida = (chave: string) => ({ urgencias: [{ id: 3, origem: "sistema", chave, titulo: "1 denúncia aberta", texto: "", nivel: 2, area: "Pessoas", autor: "Equipe Teste", criada_em: agora, resolvida_em: agora, resolvida_por: "Equipe Teste" }] });

  it("denúncia nova, com a mesma contagem da já resolvida, aparece aberta", async () => {
    // a resolvida foi gravada com a chave antiga, "den:1" (é o que existe no banco hoje)
    respostas["GET /admin/urgencias"] = resolvida("den:1");
    respostas["GET /admin/denuncias/abertas/total"] = { success: true, total: 1, ids: [9] };
    const r = await abrir("Main");
    fireEvent.click(botao(r.container, "Ver urgências"));
    await espera();
    expect(r.container.textContent).toContain("1 denúncia aberta");
    expect(vazioAparece(r.container)).toBe(false);
  });

  it("a mesma denúncia já resolvida continua resolvida", async () => {
    respostas["GET /admin/urgencias"] = resolvida(chaveDaUrgencia("den", 1, [4]));
    respostas["GET /admin/denuncias/abertas/total"] = { success: true, total: 1, ids: [4] };
    const r = await abrir("Main");
    fireEvent.click(botao(r.container, "Ver urgências"));
    await espera();
    expect(vazioAparece(r.container)).toBe(true);
  });

  it("marcar como resolvida manda a chave com a marca", async () => {
    respostas["GET /admin/denuncias/abertas/total"] = { success: true, total: 1, ids: [9] };
    const r = await abrir("Main");
    fireEvent.click(botao(r.container, "Ver urgências"));
    await espera();
    fireEvent.click(botao(r.container, "Marcar como resolvida"));
    await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/urgencias/sistema/resolver");
    expect((call?.[2] as any)?.chave).toBe(chaveDaUrgencia("den", 1, [9]));
    semPagamento();
  });
});
