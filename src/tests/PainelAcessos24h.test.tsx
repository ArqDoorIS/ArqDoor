/**
 * Bloco "Acessaram nas últimas 24 horas" na Visão geral (Rafael, 08/12/2026), logo abaixo de
 * Perfis online: quem está online, quem saiu nas últimas 24 h (last_seen_at) e as contas criadas
 * nas últimas 24 h com o selo "conta nova", do mais recente para o mais antigo. Tocar abre o perfil.
 * Tudo por interceptação: nada conecta ao servidor e os nomes são de teste.
 */
import { render, screen, cleanup, act, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC, navegacao } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, painel } from "@/features/admin/remake/ponte";
import { contaNova, desligarPresenca, linhaDaPresenca } from "@/features/admin/remake/dados/presenca";

const { apiRequestMock, ioMock, sockets } = vi.hoisted(() => {
  const sockets: any[] = [];
  const ioMock = vi.fn(() => {
    const ouvintes = new Map<string, (d?: unknown) => void>();
    const s = { on: (ev: string, fn: (d?: unknown) => void) => { ouvintes.set(ev, fn); return s; }, emitir: (ev: string, d?: unknown) => ouvintes.get(ev)?.(d), removeAllListeners: vi.fn(), disconnect: vi.fn() };
    sockets.push(s);
    return s;
  });
  return { apiRequestMock: vi.fn(), ioMock, sockets };
});
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test/" }));
vi.mock("socket.io-client", () => ({ io: ioMock }));

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const haMin = (m: number) => new Date(Date.now() - m * 60000).toISOString();

const RETRATO = {
  gerado_em: haMin(0),
  online: [{ user_id: 50, id: 50, nome: "Profissional Teste B", papel: "profissional", online: true, desde: haMin(14), criado_em: haMin(60 * 24 * 40) }],
  recentes: [
    { user_id: 7, id: 7, nome: "Cliente Teste C", papel: "cliente", online: false, visto_em: haMin(90), criado_em: haMin(60 * 24 * 10) },
    { user_id: 8, id: 8, nome: "Cliente Novo D", papel: "cliente", online: false, visto_em: null, criado_em: haMin(30) },
    { user_id: 9, id: 9, nome: "Profissional Novo E", papel: "profissional", online: false, visto_em: haMin(5), criado_em: haMin(200) },
    { user_id: 10, id: 10, nome: "Cliente Antigo F", papel: "cliente", online: false, visto_em: haMin(60 * 25), criado_em: haMin(60 * 24 * 90) },
  ],
};

beforeEach(() => {
  desligarPresenca();
  esquecerTudo();
  sockets.length = 0;
  ioMock.mockClear();
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async () => ok({}));
  painel.membro = { id: 1, role: "owner" };
  window.history.pushState(null, "", "/admin");
});
afterEach(() => { cleanup(); desligarPresenca(); painel.membro = null; });

describe("acessos das últimas 24 horas", () => {
  it("lista online, recentes e contas novas, do mais recente para o mais antigo, com o selo", async () => {
    await carregarTela("Main");
    render(<TelaDC nome="Main" registro={registro} props={{}} />);
    await act(async () => { sockets[0].emitir("connect"); sockets[0].emitir("presenca:lista", RETRATO); });
    const bloco = await screen.findByRole("region", { name: "Acessaram nas últimas 24 horas" });
    const nomes = Array.from(bloco.querySelectorAll("button")).map((b) => b.textContent || "");
    expect(nomes.map((t) => t.match(/(Profissional|Cliente) (Teste|Novo|Antigo) [A-Z]/)?.[0])).toEqual([
      "Profissional Teste B", "Profissional Novo E", "Cliente Novo D", "Cliente Teste C",
    ]);
    expect(bloco.textContent).not.toContain("Cliente Antigo F"); // último acesso há 25 h
    expect(nomes[0]).toContain("online agora");
    expect(nomes[1]).toContain("conta nova");
    expect(nomes[1]).toContain("acessou há 5 min");
    expect(nomes[2]).toContain("conta nova");
    expect(nomes[2]).toContain("criou a conta há 30 min");
    expect(nomes[3]).not.toContain("conta nova");
    expect(bloco.textContent).toContain("2 contas novas");

    // tocar abre o perfil, como em Perfis online
    const ir = vi.fn();
    navegacao.ir = ir;
    fireEvent.click(bloco.querySelectorAll("button")[2]);
    expect(ir).toHaveBeenCalledWith("Cliente.dc.html?id=8");
  });

  it("conta nova sem acesso gravado aparece como criada, não como 'saiu nunca'", () => {
    const l = linhaDaPresenca(RETRATO.recentes[1]);
    expect(l.tela).toBe("Criou a conta há 30 min");
    expect(contaNova(RETRATO.recentes[1])).toBe(true);
    expect(contaNova(RETRATO.recentes[0])).toBe(false);
    expect(contaNova({})).toBe(false); // backend antigo, sem criado_em: sem selo
  });

  // lote 4 da validação do admin: o quadro, que para o revisor só dizia "só para o dono", não aparece
  it("revisor não vê o quadro de acessos", async () => {
    painel.membro = { id: 2, role: "reviewer" };
    await carregarTela("Main");
    render(<TelaDC nome="Main" registro={registro} props={{}} />);
    expect(await screen.findByText("Ações rápidas")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Acessaram nas últimas 24 horas" })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Acessos só para o dono do painel.");
  });
});
