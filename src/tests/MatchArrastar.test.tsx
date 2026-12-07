/**
 * Arrastar no quadro do Match (Rafael, 07/12/2026): No match e Fora do match gravam no servidor
 * (PATCH /admin/algoritmo/elegiveis) e ficam depois de recarregar; Pendência e Pausado vêm da conta
 * e dizem por que não aceitam. Só interceptação, nomes de teste.
 */
import { render, fireEvent, cleanup, act, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

let banco: any[];
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  banco = [
    { user_id: 1, nome: "Pro Teste Um", elegivel: true, verificado: true, profissoes_reconhecidas: ["pintor"], profissao: "Pintor", cidade: "Cidade A" },
    { user_id: 2, nome: "Pro Teste Dois", elegivel: true, verificado: false, profissoes_reconhecidas: ["pintor"], profissao: "Pintor", cidade: "Cidade A" },
    { user_id: 3, nome: "Pro Teste Tres", elegivel: false, verificado: true, profissoes_reconhecidas: ["pintor"], profissao: "Pintor", cidade: "Cidade A" },
  ];
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string, corpo: any) => {
    if (caminho.startsWith("/admin/algoritmo/elegiveis")) {
      if (metodo === "PATCH") { banco.forEach((p) => { if (corpo.ids.includes(p.user_id)) p.elegivel = corpo.elegivel; }); return ok({ success: true }); }
      return ok({ profissionais: banco.map((p) => ({ ...p })) });
    }
    return ok({});
  });
});
afterEach(() => cleanup());

const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const coluna = (c: HTMLElement, titulo: string) => Array.from(c.querySelectorAll("section")).find((s) => s.textContent?.includes(titulo) && s.querySelector("[draggable]") !== undefined && s.getAttribute("style")?.includes("flex: 1 0 260px")) as HTMLElement;
function arrasta(c: HTMLElement, nome: string, para: string) {
  const card = Array.from(c.querySelectorAll("[draggable=true]")).find((d) => d.textContent?.includes(nome)) as HTMLElement;
  expect(card, nome).toBeTruthy();
  const dados: Record<string, string> = {};
  const dataTransfer = { setData: (k: string, v: string) => { dados[k] = v; }, getData: (k: string) => dados[k], effectAllowed: "", dropEffect: "" };
  fireEvent.dragStart(card, { dataTransfer });
  const alvo = coluna(c, para);
  expect(alvo, para).toBeTruthy();
  fireEvent.dragOver(alvo, { dataTransfer });
  fireEvent.drop(alvo, { dataTransfer });
  fireEvent.dragEnd(card, { dataTransfer });
}
const naColuna = (c: HTMLElement, titulo: string, nome: string) => !!coluna(c, titulo)?.textContent?.includes(nome);

describe("quadro do Match", () => {
  it("move entre No match e Fora do match, grava e continua lá depois de recarregar", async () => {
    await carregarTela("Match");
    const r = render(<TelaDC nome="Match" registro={registro} props={{}} />);
    await espera();
    expect(naColuna(r.container, "No match", "Pro Teste Um")).toBe(true);
    arrasta(r.container, "Pro Teste Um", "Fora do match");
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PATCH", "/admin/algoritmo/elegiveis", { ids: [1], elegivel: false });
    expect(naColuna(r.container, "Fora do match", "Pro Teste Um")).toBe(true);
    // recarregar: tela nova, cache limpo
    cleanup(); esquecerTudo();
    const r2 = render(<TelaDC nome="Match" registro={registro} props={{}} />);
    await espera();
    expect(naColuna(r2.container, "Fora do match", "Pro Teste Um")).toBe(true);
  });

  it("Pendência não aceita entrar no match e diz por quê; pode sair do match", async () => {
    await carregarTela("Match");
    const r = render(<TelaDC nome="Match" registro={registro} props={{}} />);
    await espera();
    arrasta(r.container, "Pro Teste Dois", "No match");
    await espera();
    expect(screen.getByText(/não entra no match enquanto: falta a verificação/)).toBeTruthy();
    arrasta(r.container, "Pro Teste Dois", "Fora do match");
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PATCH", "/admin/algoritmo/elegiveis", { ids: [2], elegivel: false });
    expect(naColuna(r.container, "Fora do match", "Pro Teste Dois")).toBe(true);
  });

  it("erro ao salvar aparece e o cartão fica onde estava", async () => {
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "PATCH") return { ok: false, status: 500, json: async () => ({ message: "falhou no servidor" }) };
      return ok(caminho.startsWith("/admin/algoritmo/elegiveis") ? { profissionais: banco } : {});
    });
    await carregarTela("Match");
    const r = render(<TelaDC nome="Match" registro={registro} props={{}} />);
    await espera();
    arrasta(r.container, "Pro Teste Tres", "No match");
    await espera(); await espera();
    expect(screen.getByText(/Não deu para salvar Pro Teste Tres/)).toBeTruthy();
    expect(naColuna(r.container, "Fora do match", "Pro Teste Tres")).toBe(true);
  });
});
