/**
 * Presença ao vivo no painel novo (Rafael, 07/12/2026): lista do Socket.IO (namespace /painel),
 * rota GET /admin/presenca quando o socket não conecta, e o "saiu há X min".
 * Tudo por interceptação: nada conecta ao servidor e os nomes são de teste.
 */
import { render, screen, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, painel } from "@/features/admin/remake/ponte";
import { desligarPresenca, duracao, linhaDaPresenca, presencaAoVivo } from "@/features/admin/remake/dados/presenca";

const { apiRequestMock, ioMock, sockets } = vi.hoisted(() => {
  const sockets: any[] = [];
  const ioMock = vi.fn((url: string, opcoes: unknown) => {
    const ouvintes = new Map<string, (d?: unknown) => void>();
    const s = {
      url, opcoes,
      on: (ev: string, fn: (d?: unknown) => void) => { ouvintes.set(ev, fn); return s; },
      emitir: (ev: string, d?: unknown) => ouvintes.get(ev)?.(d),
      removeAllListeners: vi.fn(), disconnect: vi.fn(),
    };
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
  online: [
    { user_id: 50, id: 50, nome: "Profissional Teste B", papel: "profissional", cidade: "Cidade Teste", uf: "SP", online: true, desde: haMin(14) },
    { user_id: 5, id: 5, nome: "Cliente Teste A", papel: "cliente", cidade: null, uf: null, online: true, desde: haMin(2) },
  ],
  recentes: [{ user_id: 7, id: 7, nome: "Cliente Teste C", papel: "cliente", online: false, visto_em: haMin(5) }],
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

describe("presença ao vivo (dados/presenca.ts)", () => {
  it("o dono conecta no /painel com o cookie e recebe a lista e as mudanças", () => {
    const quem: any = { __vivo: true, __redesenhar: vi.fn() };
    expect(presencaAoVivo(quem).carregou).toBe(false);
    expect(ioMock).toHaveBeenCalledTimes(1);
    expect(sockets[0].url).toBe("https://api.test/painel");
    expect(sockets[0].opcoes).toMatchObject({ path: "/socket.io", withCredentials: true, forceNew: true });

    sockets[0].emitir("connect");
    sockets[0].emitir("presenca:lista", RETRATO);
    let p = presencaAoVivo(quem);
    expect(p.conectado).toBe(true);
    expect(p.online.map((x) => x.user_id)).toEqual([5, 50]); // mais recente primeiro
    expect(p.recentes.map((x) => x.user_id)).toEqual([7]);
    expect(p.estaOnline(50)).toBe(true);
    expect(quem.__redesenhar).toHaveBeenCalled();

    // saiu: vai para os recentes com a hora da saída; entrou: sai dos recentes
    sockets[0].emitir("presenca:mudou", { user_id: 50, nome: "Profissional Teste B", papel: "profissional", online: false, visto_em: haMin(0) });
    sockets[0].emitir("presenca:mudou", { user_id: 7, nome: "Cliente Teste C", papel: "cliente", online: true, desde: haMin(0) });
    p = presencaAoVivo(quem);
    expect(p.estaOnline(50)).toBe(false);
    expect(p.estaOnline(7)).toBe(true);
    expect(p.recentes.map((x) => x.user_id)).toEqual([50]);
    expect(ioMock).toHaveBeenCalledTimes(1); // uma conexão só
    expect(apiRequestMock).not.toHaveBeenCalled(); // sem polling
  });

  it("revisor não conecta e não vê presença", () => {
    painel.membro = { id: 2, role: "reviewer" };
    const p = presencaAoVivo({ __vivo: true, __redesenhar: vi.fn() } as any);
    expect(p.disponivel).toBe(false);
    expect(p.estaOnline(50)).toBe(false);
    expect(ioMock).not.toHaveBeenCalled();
  });

  it("sem socket, lê uma vez pela rota GET /admin/presenca", async () => {
    apiRequestMock.mockImplementation(async (_m: string, caminho: string) => ok(caminho === "/admin/presenca" ? { success: true, ...RETRATO } : {}));
    const quem: any = { __vivo: true, __redesenhar: vi.fn() };
    presencaAoVivo(quem);
    sockets[0].emitir("connect_error");
    await vi.waitFor(() => expect(presencaAoVivo(quem).carregou).toBe(true));
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/presenca", undefined);
    expect(presencaAoVivo(quem).conectado).toBe(false);
    expect(presencaAoVivo(quem).online).toHaveLength(2);
  });

  it("formatos: duração, situação e link do perfil", () => {
    const agora = Date.now();
    expect(duracao(new Date(agora - 30000).toISOString(), agora)).toBe("agora");
    expect(duracao(new Date(agora - 14 * 60000).toISOString(), agora)).toBe("14 min");
    expect(duracao(new Date(agora - 125 * 60000).toISOString(), agora)).toBe("2 h 5 min");
    const saiu = linhaDaPresenca({ user_id: 7, nome: "Cliente Teste C", papel: "cliente", online: false, visto_em: haMin(5) });
    expect(saiu.tela).toBe("Saiu há 5 min");
    expect(saiu.href).toBe("Cliente.dc.html?id=7");
    const on = linhaDaPresenca(RETRATO.online[0]);
    expect(on.papel).toBe("Profissional · Cidade Teste, SP");
    expect(on.href).toBe("Perfil.dc.html?id=50");
    expect(on.dur).toBe("14 min");
  });
});

describe("tela Online com dados reais", () => {
  it("mostra quem está online e quem saiu, sem o exemplo do protótipo", async () => {
    await carregarTela("Online");
    render(<TelaDC nome="Online" registro={registro} props={{}} />);
    expect(await screen.findByText("Carregando quem está online...")).toBeTruthy();
    await act(async () => {
      sockets[0].emitir("connect");
      sockets[0].emitir("presenca:lista", RETRATO);
    });
    expect(await screen.findByText(/2 pessoas no app ou no site agora, ao vivo\./)).toBeTruthy();
    expect(screen.getByText("Profissional Teste B")).toBeTruthy();
    expect(screen.getByText("Saiu há 5 min")).toBeTruthy();
    expect(document.body.textContent).not.toContain("Diego Ramos");
    expect(document.body.textContent).not.toContain("Rita Gomes");
  });
});
