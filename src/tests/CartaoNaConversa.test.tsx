/**
 * Cartões abertos na conversa com a IA (03/12/2026): no painel, entre as falas, um bloco cinza
 * com ícone, o nome do cartão, como terminou, o resumo e o que a pessoa fez; e no .txt baixado.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { AdminAiConversasSection } from "@/features/admin/components/AdminAiConversasSection";
import { conversaEmJson, conversaEmTexto } from "@/features/admin/components/conversaParaBaixar";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const CARTAO = { de: "cartao", id: "c1-abcdef", cartao: "incluso", titulo: "O que entra no preço", fim: "confirmou", resumo: "Incluso: Material, Retirada de entulho. Fica com o cliente: Limpeza", acoes: ["Abriu o cartão", "Marcou como incluso: Retirada de entulho"], texto: "O que entra no preço: Incluso...", em: "2026-12-03T15:01:00Z" };
const CONVERSA = {
  id: 9, tipo: "proposta", origem: "onboarding_teste", publica: true, turnos: 2, erros: 0, ultima_em: "2026-12-03T15:05:00Z", criada_em: "2026-12-03T15:00:00Z", pessoa: null, modo: "roteiro",
  mensagens: [
    { de: "ia", texto: "O que entra no preço?", em: "2026-12-03T15:00:30Z" },
    { de: "eu", texto: "Ver sugestões", em: "2026-12-03T15:00:50Z" },
    CARTAO,
    { de: "cartao", id: "c2-abcdef", cartao: "taxa", titulo: "Taxa da ArqDoor", fim: "recusou", resumo: "", acoes: [] },
    { de: "ia", texto: "Fechado!", em: "2026-12-03T15:02:00Z" },
  ],
  resultado: null,
};

beforeEach(() => apiRequestMock.mockReset());

describe("cartões na conversa do painel", () => {
  it("mostra o cartão como bloco próprio, na ordem, com nome, fim, resumo e ações", async () => {
    apiRequestMock.mockImplementation((_m: string, rota: string) => Promise.resolve(ok(String(rota).startsWith("/admin/ai-conversas/9")
      ? { conversa: CONVERSA }
      : { total: 1, origens: [], conversas: [{ ...CONVERSA, primeira_mensagem: "Ver sugestões" }] })));
    render(<AdminAiConversasSection />);
    fireEvent.click(await screen.findByRole("tab", { name: "Sem conta" }));
    fireEvent.click(await screen.findByText(/Sem conta · 03\/12\/2026/));
    const blocos = await screen.findAllByTestId("cartao-da-conversa");
    expect(blocos).toHaveLength(2);
    const um = within(blocos[0]);
    expect(um.getByText("O que entra no preço")).toBeTruthy();
    expect(um.getByText("confirmou")).toBeTruthy();
    expect(um.getByText(/Fica com o cliente: Limpeza/)).toBeTruthy();
    expect(um.getByText("Marcou como incluso: Retirada de entulho")).toBeTruthy();
    expect(within(blocos[1]).getByText("não abriu")).toBeTruthy();
    expect(screen.getByText("Ver sugestões")).toBeTruthy();
    expect(screen.getByText("Fechado!")).toBeTruthy();
  });

  it("o .txt e o .json levam o cartão", () => {
    const txt = conversaEmTexto(CONVERSA as never);
    expect(txt).toMatch(/Cartão O que entra no preço \(confirmou\): Incluso: Material, Retirada de entulho\. Fica com o cliente: Limpeza · Abriu o cartão; Marcou como incluso: Retirada de entulho/);
    expect(txt).toMatch(/Pessoa: Ver sugestões\n.*Cartão O que entra no preço/);
    const json = JSON.parse(conversaEmJson(CONVERSA as never));
    expect(json.mensagens[2]).toMatchObject({ de: "cartao", cartao: "incluso", fim: "confirmou" });
  });
});
