/**
 * Lote 2 da validação do admin (spec specs/features/2026-12-validacao-do-admin, 15/12/2026).
 * Só interceptação, nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC, navegacao } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, ler, painel, RELER_DEPOIS_MS, tentarDeNovoOsErros } from "@/features/admin/remake/ponte";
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

describe("E1: leitura com erro não fica com erro para sempre, e o dado velho é relido", () => {
  it("leitura que deu erro é tentada de novo depois da troca de tela", async () => {
    respostas["GET /admin/teste-e1"] = { __status: 500, body: { message: "fora do ar" } };
    ler(null, "/admin/teste-e1");
    await espera();
    expect(ler(null, "/admin/teste-e1").erro).toBeTruthy();
    respostas["GET /admin/teste-e1"] = { valor: 7 };
    tentarDeNovoOsErros();
    ler(null, "/admin/teste-e1");
    await espera();
    const l = ler<any>(null, "/admin/teste-e1");
    expect(l.ok).toBe(true);
    expect(l.valor.valor).toBe(7);
    expect(apiRequestMock.mock.calls.filter(([m, c]) => m === "GET" && c === "/admin/teste-e1")).toHaveLength(2);
  });

  it("dado com mais de 2 minutos é relido, e o valor antigo fica na tela até o novo chegar", async () => {
    respostas["GET /admin/teste-e1b"] = { n: 1 };
    ler(null, "/admin/teste-e1b");
    await espera();
    expect(ler<any>(null, "/admin/teste-e1b").valor.n).toBe(1);
    const depois = Date.now() + RELER_DEPOIS_MS + 1000;
    const relogio = vi.spyOn(Date, "now").mockReturnValue(depois);
    try {
      respostas["GET /admin/teste-e1b"] = { n: 2 };
      expect(ler<any>(null, "/admin/teste-e1b").valor.n).toBe(1);
      await espera();
      expect(ler<any>(null, "/admin/teste-e1b").valor.n).toBe(2);
      expect(apiRequestMock.mock.calls.filter(([m, c]) => m === "GET" && c === "/admin/teste-e1b")).toHaveLength(2);
    } finally {
      relogio.mockRestore();
    }
  });
});

describe("E1: na tela, erro de leitura não aparece como vazio ou zero", () => {
  const erro500 = { __status: 500, body: { message: "servidor fora" } };

  it("Negócios: fila de repasses que não leu não diz 'Nada esperando repasse'", async () => {
    respostas["GET /admin/dashboard?section=transferencias&pageSize=50"] = erro500;
    window.location.hash = "aba=repasses";
    const r = await abrir("Negocios");
    const t = r.container.textContent || "";
    expect(t).toContain("Não deu para ler a fila de repasses");
    expect(t).not.toContain("Nada esperando repasse");
  });

  it("Negócios: com a leitura certa, o vazio continua dizendo que não há nada", async () => {
    respostas["GET /admin/dashboard?section=transferencias&pageSize=50"] = { data: { transfers: [] } };
    window.location.hash = "aba=repasses";
    const r = await abrir("Negocios");
    expect(r.container.textContent).toContain("Nada esperando repasse");
  });

  it("Visão geral: documentos que não leram viram '?' e aviso no topo, não zero", async () => {
    respostas["GET /admin/documents?status=em_analise"] = erro500;
    const r = await abrir("Main");
    const aviso = r.container.querySelector('p[role="status"]') as HTMLElement;
    expect(aviso.style.display).not.toBe("none");
    expect(aviso.textContent).toContain("Não deu para ler: documentos");
    expect(r.container.querySelector('[aria-label="Não deu para ler os documentos"]')?.textContent).toBe("?");
  });

  it("Visão geral: sem erro, o aviso do topo fica escondido", async () => {
    const r = await abrir("Main");
    const aviso = r.container.querySelector('p[role="status"]') as HTMLElement;
    expect(aviso.style.display).toBe("none");
  });

  it("Pessoas: documentos que não leram não aparecem como 'Nenhum documento'", async () => {
    respostas["GET /admin/documents?status=todos"] = erro500;
    window.location.hash = "aba=verificacao";
    const r = await abrir("Pessoas");
    const t = r.container.textContent || "";
    expect(t).toContain("Não deu para ler os documentos");
  });
});

describe("E7: navegação", () => {
  it("a busca da barra de cima chega na Lista de Pessoas e vai ao servidor", async () => {
    window.location.hash = "aba=lista&busca=Ana";
    const r = await abrir("Pessoas");
    const caminhos = apiRequestMock.mock.calls.map(([, c]) => String(c));
    expect(caminhos).toContain("/admin/analise/pessoas?papel=profissional&busca=Ana&pagina=1");
    expect(r.container.textContent).toContain('Buscando por "Ana"');
  });

  it("'Mandar aviso' abre o quadro de Notificações", async () => {
    const antes = painel.abrirAntigo;
    const abrirAntigo = vi.fn();
    painel.abrirAntigo = abrirAntigo;
    try {
      const r = await abrir("Main");
      const a = Array.from(r.container.querySelectorAll("a")).find((x) => x.textContent?.includes("Mandar aviso")) as HTMLElement;
      fireEvent.click(a);
      expect(abrirAntigo).toHaveBeenCalledWith({ tipo: "notificacoes" });
    } finally {
      painel.abrirAntigo = antes;
    }
  });

  it("no calendário, 'Abrir contrato' e 'Abrir perfil' levam o id", async () => {
    respostas["GET /admin/dashboard?section=pagamentos&pageSize=50"] = { data: { payments: { items: [
      { id: 5, ticket_id: 70, paid_at: agora, amount: 100, status_bucket: "paid", contractor: { id: 8, name: "Cliente Teste" }, provider: { id: 9, name: "Profissional Teste" } },
    ] } } };
    const r = await abrir("Main");
    const d = new Date();
    const ddmm = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
    const dia = Array.from(r.container.querySelectorAll("button")).find((b) => (b.getAttribute("aria-label") || "").endsWith(" em " + ddmm)) as HTMLElement;
    expect(dia).toBeTruthy();
    fireEvent.click(dia);
    await espera();
    const links = Array.from(r.container.querySelectorAll("a"));
    expect(links.find((a) => a.textContent?.includes("Abrir contrato"))?.getAttribute("href")).toBe("Negocios.dc.html#aba=propostas&aberto=ct70");
    expect(links.find((a) => a.textContent?.includes("Abrir perfil"))?.getAttribute("href")).toBe("Perfil.dc.html?id=9");
  });
});
