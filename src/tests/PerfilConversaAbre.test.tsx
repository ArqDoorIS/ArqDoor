/**
 * Perfil (Rafael, 07/12/2026): a conversa abre com as mensagens inteiras de
 * GET /admin/conversations/:id/messages. Antes o modal nunca abria (o template lia um campo que
 * a tela não devolvia). Só interceptação, nomes de teste.
 */
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });
const partes = [{ id: 3, name: "Pro Teste", type: "prestador" }, { id: 4, name: "Cli Teste", type: "contratante" }];

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
    if (caminho === "/admin/users/3/operations") return ok({ data: { conversations: [{ conversation_id: 9, message_count: 2, last_message_preview: "até amanhã", participants: partes, contracts: [] }] } });
    if (caminho === "/admin/conversations/9/messages") return ok({ data: { conversation: { participants: partes }, messages: [{ sender_id: 4, content: "Mensagem antiga de teste", createdAt: "2026-12-01T10:00:00Z" }, { sender_id: 3, content: "até amanhã", createdAt: "2026-12-01T11:00:00Z" }] } });
    if (/punicoes$/.test(caminho)) return ok({ punicoes: [] });
    if (/denuncias$/.test(caminho)) return ok({ denuncias: [] });
    return ok({});
  });
});
afterEach(() => cleanup());
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

describe("conversa no Perfil", () => {
  it("abre e mostra a conversa inteira", async () => {
    await carregarTela("Perfil");
    const r = render(<TelaDC nome="Perfil" registro={registro} props={{ id: 3 }} />);
    await espera();
    const aba = Array.from(r.container.querySelectorAll("*")).find((b) => b.children.length === 0 && b.textContent?.trim() === "Conversas") as HTMLElement;
    fireEvent.click(aba);
    await espera();
    const linha = Array.from(r.container.querySelectorAll("button")).find((b) => b.textContent?.includes("Última mensagem")) as HTMLElement;
    expect(linha).toBeTruthy();
    fireEvent.click(linha);
    await espera(); await espera();
    expect(r.container.querySelector("[role=dialog][aria-label=Conversa]")).toBeTruthy();
    expect(r.container.textContent).toContain("Mensagem antiga de teste");
  });
});
