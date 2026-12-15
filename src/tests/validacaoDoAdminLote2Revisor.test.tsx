/**
 * Lote 2 da validação do admin, E7 (15/12/2026): o revisor que abre uma tela fora do acesso dele
 * cai na Visão geral, e agora vê por quê. Tudo por interceptação, nomes de teste.
 */
import { render, cleanup, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import PainelRemake from "@/features/admin/remake/PainelRemake";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { carregarTela } from "@/features/admin/remake/registro";
import { desligarPresenca } from "@/features/admin/remake/dados/presenca";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
vi.mock("socket.io-client", () => ({ io: () => ({ on() { return this; }, removeAllListeners() {}, disconnect() {} }) }));

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
let papel = "reviewer";
const sessao = () => ({ data: { csrfToken: "t", member: { id: 2, role: papel }, user: { name: "Equipe Teste", email: "equipe@teste.local" } } });

beforeEach(() => {
  esquecerTudo();
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_m: string, caminho: string) => ok(caminho === "/admin/auth/session" ? sessao() : {}));
});
afterEach(() => { cleanup(); desligarPresenca(); window.history.pushState(null, "", "/"); });

const montar = async (endereco: string) => {
  await carregarTela("Main");
  window.history.pushState(null, "", endereco);
  const r = render(<PainelRemake />);
  await waitFor(() => expect(r.container.querySelector(".dc-painel")?.children.length ?? 0).toBeGreaterThan(1), { timeout: 5000 });
  return r;
};

describe("E7: revisor fora do acesso dele", () => {
  it("abrir um perfil mostra o aviso de acesso de revisor", async () => {
    papel = "reviewer";
    const r = await montar("/admin?tela=perfil&id=3");
    expect(r.getByTestId("aviso-do-revisor").textContent).toContain("não faz parte do acesso de revisor");
  });

  it("na Visão geral, o revisor não vê o aviso", async () => {
    papel = "reviewer";
    const r = await montar("/admin?tela=visao");
    expect(r.queryByTestId("aviso-do-revisor")).toBeNull();
  });

  it("o dono não vê o aviso", async () => {
    papel = "owner";
    await carregarTela("Perfil");
    const r = await montar("/admin?tela=perfil&id=3");
    expect(r.queryByTestId("aviso-do-revisor")).toBeNull();
  });
});
