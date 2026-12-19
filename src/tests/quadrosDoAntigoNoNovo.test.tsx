/**
 * Spec 2026-12-painel-novo-padrao (15/12/2026): o que só o painel antigo tinha e não é dinheiro
 * abre no painel novo como quadro do antigo (mesmas rotas, mesmas confirmações), para ninguém
 * precisar abrir o antigo: punições, conta de teste, impulsionamento, regras do algoritmo, chave
 * e limites da IA, publicações e o atendimento da pessoa. Depois Notificações, Pesquisas e a Análise.
 */
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { AcoesDoPainelAntigo } from "@/features/admin/remake/AcoesDoPainelAntigo";
import { quadrosDaBarra } from "@/features/admin/remake/PainelRemake";
import type { PedidoDoAntigo } from "@/features/admin/remake/ponte";

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const rotulos = (b: ReturnType<typeof quadrosDaBarra>) => b.map((x) => x.rotulo);

beforeEach(() => {
  apiRequestMock.mockReset();
  // os quadros ficam "carregando": aqui só importa qual quadro abre e com que título
  apiRequestMock.mockImplementation(() => new Promise(() => {}));
});
afterEach(() => cleanup());

describe("barra do painel antigo no painel novo", () => {
  it("só o dono vê, menos Pesquisas, que o revisor também via no antigo", () => {
    for (const tela of ["visao", "sistema", "ia", "negocios", "financeiro", "perfil", "cliente"]) {
      expect(quadrosDaBarra(tela, "12", "reviewer", true)).toEqual([]);
    }
    for (const tela of ["visao", "pessoas", "sistema", "ia", "negocios", "financeiro", "perfil"]) {
      expect(quadrosDaBarra(tela, "12", null, true)).toEqual([]);
    }
    expect(quadrosDaBarra("pessoas", null, "reviewer", true)).toEqual([{ pedido: { tipo: "pesquisas" }, rotulo: "Pesquisas" }]);
  });

  it("cada tela oferece o que só o antigo tinha", () => {
    expect(rotulos(quadrosDaBarra("pessoas", null, "owner", true))).toEqual(["Punições", "Nova conta de teste", "Notificações", "Pesquisas"]);
    expect(rotulos(quadrosDaBarra("sistema", null, "owner", true))).toEqual(["Impulsionamento", "Regras do algoritmo"]);
    expect(rotulos(quadrosDaBarra("ia", null, "owner", true))).toEqual(["Chave e limites da IA"]);
    expect(rotulos(quadrosDaBarra("negocios", null, "owner", true))).toEqual(["Transferências", "Publicações", "Fila da Vitrine", "Fotos de auditoria"]);
    expect(rotulos(quadrosDaBarra("financeiro", null, "owner", true))).toEqual(["Transferências", "Taxa da plataforma", "Indicações", "Fila da Vitrine"]);
    expect(quadrosDaBarra("visao", null, "owner", true)).toEqual([{ pedido: { tipo: "analise" }, rotulo: "Análise" }]);
    expect(quadrosDaBarra("online", null, "owner", true)).toEqual([]);
  });

  it("nova conta de teste só no staging, onde o backend dela existe", () => {
    expect(rotulos(quadrosDaBarra("pessoas", null, "owner", false))).toEqual(["Punições", "Notificações", "Pesquisas"]);
  });

  it("atendimento no perfil e no cliente, com a pessoa da tela", () => {
    expect(quadrosDaBarra("perfil", "12", "owner", false)).toEqual([{ pedido: { tipo: "atendimento", userId: 12 }, rotulo: "Atendimento" }]);
    expect(quadrosDaBarra("cliente", "7", "owner", false)).toEqual([{ pedido: { tipo: "atendimento", userId: 7 }, rotulo: "Atendimento" }]);
    expect(quadrosDaBarra("perfil", null, "owner", false)).toEqual([]);
    expect(quadrosDaBarra("perfil", "demo", "owner", false)).toEqual([]);
  });
});

describe("quadros novos", () => {
  const casos: [PedidoDoAntigo, string][] = [
    [{ tipo: "punicoes" }, "Punições"],
    [{ tipo: "impulsionamento" }, "Impulsionamento"],
    [{ tipo: "algoritmo" }, "Regras do algoritmo"],
    [{ tipo: "iaChave" }, "Chave e limites da IA"],
    [{ tipo: "publicacoes" }, "Publicações"],
    [{ tipo: "atendimento", userId: 50 }, "Atendimento"],
    [{ tipo: "notificacoes" }, "Notificações"],
    [{ tipo: "pesquisas" }, "Pesquisas"],
    [{ tipo: "analise" }, "Análise"],
  ];

  it.each(casos)("%o abre com o título e sem o aviso do repasse, que é só de dinheiro", (pedido, titulo) => {
    render(<AcoesDoPainelAntigo pedido={pedido} fechar={() => {}} />);
    expect(screen.getByRole("dialog", { name: titulo })).toBeInTheDocument();
    // lote 4: o quadro não fala mais em "painel antigo"
    expect(screen.queryByText(/painel antigo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/painel da Pagar\.me/)).not.toBeInTheDocument();
  });

  it("os quadros de dinheiro continuam com o aviso do repasse", () => {
    render(<AcoesDoPainelAntigo pedido={{ tipo: "taxa" }} fechar={() => {}} />);
    expect(screen.getByText(/painel da Pagar\.me/)).toBeInTheDocument();
  });

  it("fechar um quadro que muda dados sem avisar faz o painel novo ler de novo", () => {
    const fechar = vi.fn();
    const aoMudar = vi.fn();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "punicoes" }} fechar={fechar} aoMudar={aoMudar} />);
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(aoMudar).toHaveBeenCalledTimes(1);
    expect(fechar).toHaveBeenCalledTimes(1);
  });

  it("o # da tela volta ao fechar (Notificações guarda a sub-aba no #)", () => {
    window.history.replaceState(null, "", "/admin?tela=pessoas#aba=lista");
    const { unmount } = render(<AcoesDoPainelAntigo pedido={{ tipo: "notificacoes" }} fechar={() => {}} />);
    window.history.replaceState(null, "", "#modelos-de-email");
    unmount();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/admin?tela=pessoas#aba=lista");
    window.history.replaceState(null, "", "/");
  });

  it("o quadro abre no fim da página, na camada das janelas do Radix (50): as de dentro abrem por cima", () => {
    const { container } = render(<AcoesDoPainelAntigo pedido={{ tipo: "pesquisas" }} fechar={() => {}} />);
    const quadro = screen.getByTestId("acoes-do-painel-antigo");
    expect(quadro.style.zIndex).toBe("50");
    expect(quadro.parentElement).toBe(document.body);
    expect(container.contains(quadro)).toBe(false);
  });

  it("Esc fecha o quadro, menos quando uma janela de dentro já fechou com ele", () => {
    const fechar = vi.fn();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "pesquisas" }} fechar={fechar} />);
    const tratado = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    tratado.preventDefault();
    window.dispatchEvent(tratado);
    expect(fechar).not.toHaveBeenCalled();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    expect(fechar).toHaveBeenCalledTimes(1);
  });

  it("a Análise abre mais larga, como ocupava a tela no antigo, e relê ao fechar", () => {
    const aoMudar = vi.fn();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "analise" }} fechar={() => {}} aoMudar={aoMudar} />);
    expect(screen.getByTestId("acoes-do-painel-antigo").firstElementChild?.className).toMatch(/max-w-7xl/);
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(aoMudar).toHaveBeenCalledTimes(1);
    cleanup();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "pesquisas" }} fechar={() => {}} />);
    expect(screen.getByTestId("acoes-do-painel-antigo").firstElementChild?.className).toMatch(/max-w-4xl/);
  });

  it("na Análise, investigar uma pessoa leva o quadro de volta ao topo", async () => {
    const rolar = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    apiRequestMock.mockImplementation((_m: string, rota: string) =>
      rota.startsWith("/admin/analise/pessoas?")
        ? Promise.resolve(ok({ total: 1, pessoas: [{ id: 7, nome: "Ana Teste", papel: "cliente", temperatura: "quente", categoria: null }] }))
        : new Promise(() => {}));
    render(<AcoesDoPainelAntigo pedido={{ tipo: "analise" }} fechar={() => {}} />);
    fireEvent.click(screen.getByRole("tab", { name: /Pessoas/ }));
    const cartao = await screen.findByText("Ana Teste");
    const quadro = screen.getByTestId("acoes-do-painel-antigo");
    let topo = 900;
    Object.defineProperty(quadro, "scrollTop", { configurable: true, get: () => topo, set: (v: number) => { topo = v; } });
    fireEvent.click(cartao);
    expect(topo).toBe(0);
    expect(screen.getByRole("tab", { name: /Investigar/ })).toHaveAttribute("aria-selected", "true");
    rolar.mockRestore();
  });

  it("fechar a taxa (que já avisava do jeito dela) não força a releitura", () => {
    const fechar = vi.fn();
    const aoMudar = vi.fn();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "taxa" }} fechar={fechar} aoMudar={aoMudar} />);
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(aoMudar).not.toHaveBeenCalled();
    expect(fechar).toHaveBeenCalledTimes(1);
  });
});

describe("atendimento: como a aba Usuários do painel antigo", () => {
  const CONVERSA = { data: { conversation_id: 9, admin_id: 1, messages: [
    { message_id: 1, sender_id: 1, content: "Olá, aqui é a ArqDoor", createdAt: "2026-12-14T10:00:00Z" },
  ] } };

  it("mostra o histórico e envia como a ArqDoor, pela mesma rota, e lê a conversa de novo", async () => {
    apiRequestMock.mockImplementation(async (metodo: string) => (metodo === "GET" ? ok(CONVERSA) : ok({ success: true })));
    const aoMudar = vi.fn();
    render(<AcoesDoPainelAntigo pedido={{ tipo: "atendimento", userId: 50 }} fechar={() => {}} aoMudar={aoMudar} />);

    expect(await screen.findByText("Olá, aqui é a ArqDoor")).toBeInTheDocument();
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/messages/50");

    fireEvent.change(screen.getByPlaceholderText(/Digite aqui uma orientação/), { target: { value: "  Tudo certo com a obra?  " } });
    fireEvent.click(screen.getByRole("button", { name: /^Enviar/ }));

    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/message", { userId: 50, content: "Tudo certo com a obra?" }));
    await waitFor(() => expect(apiRequestMock.mock.calls.filter((c) => c[0] === "GET")).toHaveLength(2));
    expect(aoMudar).toHaveBeenCalledTimes(1);
  });

  it("erro ao carregar aparece no quadro", async () => {
    apiRequestMock.mockImplementation(async () => ({ ok: false, status: 500, json: async () => ({ message: "falhou" }) }));
    render(<AcoesDoPainelAntigo pedido={{ tipo: "atendimento", userId: 50 }} fechar={() => {}} />);
    expect(await screen.findByText("Não foi possível carregar a conversa administrativa.")).toBeInTheDocument();
  });
});
