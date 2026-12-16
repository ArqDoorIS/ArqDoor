/**
 * Lote 2 da validação do admin (spec specs/features/2026-12-validacao-do-admin, 15/12/2026).
 * Só interceptação, nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC, navegacao } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, ler, painel, RELER_DEPOIS_MS, tentarDeNovoOsErros } from "@/features/admin/remake/ponte";
import { limitesDoMes } from "@/features/admin/remake/dados/visao";
import { caminhoDasTaxas } from "@/features/admin/remake/dados/financeiro";
import { pedidoDetalhe } from "@/features/admin/remake/dados/detalhes";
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
    respostas["GET /admin/dashboard?section=transferencias&pageSize=50&page=1"] = erro500;
    window.location.hash = "aba=repasses";
    const r = await abrir("Negocios");
    const t = r.container.textContent || "";
    expect(t).toContain("Não deu para ler a fila de repasses");
    expect(t).not.toContain("Nada esperando repasse");
  });

  it("Negócios: com a leitura certa, o vazio continua dizendo que não há nada", async () => {
    respostas["GET /admin/dashboard?section=transferencias&pageSize=50&page=1"] = { data: { transfers: [] } };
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
    const { de, ate } = limitesDoMes(0);
    respostas["GET /admin/dashboard?section=pagamentos&pageSize=50&dateFrom=" + de + "&dateTo=" + ate + "&page=1"] = { data: { payments: { items: [
      { id: 5, ticket_id: 70, paid_at: agora, amount: 100, status_bucket: "paid", contractor: { id: 8, name: "Cliente Teste" }, provider: { id: 9, name: "Profissional Teste" } },
    ] }, meta: { pagination: { payments: { total: 1, total_pages: 1 } } } } };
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

describe("E5: totais da barra de cima", () => {
  it("Pedidos abertos e Em proteção vêm dos totais da API", async () => {
    respostas["GET /admin/listings?type=demand&status=pendente&pageSize=1"] = { pagination: { total: 137 } };
    respostas["GET /admin/dashboard?section=pagamentos&pageSize=50"] = { data: { payments: { items: [] }, summary: { monetary: { em_protecao: 98765.4 } } } };
    const r = await abrir("Topbar");
    const texto = (r.container.textContent || "").replace(/\s+/g, " ");
    expect(texto).toMatch(/137/);
    expect(texto).toMatch(/98\.765,40/);
  });
});

describe("E5: calendário por mês", () => {
  it("cada mês busca os próprios eventos e os meses anteriores não ficam vazios", async () => {
    const { de, ate } = limitesDoMes(-2);
    const meio = de.slice(0, 8) + "15T15:00:00.000Z";
    respostas["GET /admin/dashboard?section=contratos&pageSize=50&dateFrom=" + de + "&dateTo=" + ate + "&page=1"] = { data: { tickets: [
      { id: 71, created_at: meio, provider: { id: 9, name: "Profissional Teste" }, contractor: { id: 8, name: "Cliente Teste" } },
    ], meta: { pagination: { tickets: { total: 1, total_pages: 1 } } } } };
    const r = await abrir("Main");
    fireEvent.click(r.getByLabelText("Mês anterior"));
    await espera();
    fireEvent.click(r.getByLabelText("Mês anterior"));
    await espera();
    const caminhos = apiRequestMock.mock.calls.map(([, c]) => String(c));
    expect(caminhos).toContain("/admin/dashboard?section=contratos&pageSize=50&dateFrom=" + de + "&dateTo=" + ate + "&page=1");
    const dia = Array.from(r.container.querySelectorAll("button")).find((b) => (b.getAttribute("aria-label") || "") === "1 evento em 15/" + de.slice(5, 7));
    expect(dia).toBeTruthy();
  });

  it("mês com mais páginas lê as seguintes e avisa quando passa do limite", async () => {
    const { de, ate } = limitesDoMes(0);
    const base = "/admin/dashboard?section=pagamentos&pageSize=50&dateFrom=" + de + "&dateTo=" + ate + "&page=";
    respostas["GET " + base + "1"] = { data: { payments: { items: [] }, meta: { pagination: { payments: { total: 260, total_pages: 6 } } } } };
    const r = await abrir("Main");
    await espera();
    const caminhos = apiRequestMock.mock.calls.map(([, c]) => String(c));
    expect(caminhos).toContain(base + "4");
    expect(caminhos).not.toContain(base + "5");
    expect(r.container.textContent).toContain("Mês com muitos eventos");
  });
});

describe("E5: fila de repasse e contestadas inteiras", () => {
  it("a Visão geral soma as fases prontas de todas as páginas da fila", async () => {
    const base = "GET /admin/dashboard?section=transferencias&pageSize=50&page=";
    respostas[base + "1"] = { data: { transfers: [{ provider_id: 1, ready_steps_count: 2, ready_extras_count: 0, contracts: [] }], meta: { pagination: { transfers: { total: 51, total_pages: 2 } } } } };
    respostas[base + "2"] = { data: { transfers: [{ provider_id: 2, ready_steps_count: 3, ready_extras_count: 0, contracts: [] }], meta: { pagination: { transfers: { total: 51, total_pages: 2 } } } } };
    const r = await abrir("Main");
    await espera();
    const repasses = Array.from(r.container.querySelectorAll("a")).find((a) => a.textContent?.includes("Registrar repasse")) as HTMLElement;
    expect(repasses.textContent?.replace("Registrar repasse", "").trim()).toBe("5");
  });

  it("Negócios conta as visitas contestadas pelo total da API", async () => {
    respostas["GET /admin/visitas?pagina=1&por_pagina=100"] = { itens: [], total: 0, contestacoes_abertas: 7, contestacoes_abertas_ids: [] };
    window.location.hash = "aba=visitas";
    const r = await abrir("Negocios");
    expect(r.container.textContent).toContain("7 contestadas");
  });
});

describe("E4: Financeiro", () => {
  const PAGS = "GET /admin/dashboard?section=pagamentos&pageSize=50&page=1";
  const ontem = new Date(Date.now() - 86400000).toISOString();
  const pagina = (items: unknown[], visitas: unknown = []) => ({ data: { payments: { items, visitas }, meta: { pagination: { payments: { total: items.length, total_pages: 1 } } } } });

  it("estorno e contestação não aparecem como Recusado, e pagamento de visita entra na lista", async () => {
    respostas[PAGS] = pagina([
      { id: 1, ticket_id: 70, status: "REFUNDED", status_bucket: "failed", refund_kind: "estorno", amount: 300, method: "PIX", created_at: ontem, contractor: { name: "Cliente Teste" }, provider: { name: "Profissional Teste" } },
      { id: 2, ticket_id: 71, status: "CHARGEDBACK", status_bucket: "failed", refund_kind: "contestacao", amount: 200, method: "CREDIT_CARD", created_at: ontem },
      { id: 3, ticket_id: 72, status: "CANCELLED", status_bucket: "failed", refund_kind: null, amount: 50, method: "PIX", created_at: ontem },
    ], [{ id: 9, tipo: "visita", appointment_id: 44, status: "PAID", status_bucket: "paid", refund_kind: null, amount: 150, method: "PIX", paid_at: ontem, created_at: ontem }]);
    const r = await abrir("Financeiro");
    fireEvent.click(botao(r.container, "Pagamentos"));
    await espera();
    const texto = r.container.textContent || "";
    expect(texto).toContain("Estornado");
    expect(texto).toContain("Contestado");
    expect(texto).toContain("Visita #44");
    expect(texto.match(/Recusado(?!s)/g) || []).toHaveLength(1);
  });

  it("a taxa mostrada é a realizada, com a prevista ao lado", async () => {
    respostas[PAGS] = pagina([]);
    respostas["GET " + caminhoDasTaxas(30)] = { data: { summary: { total_fees: 500, total_fees_steps: 480, total_fees_additional: 20, total_fees_realizada: 120, total_fees_steps_realizada: 110, total_fees_additional_realizada: 10 }, monthly_histogram: [], top_providers: [] } };
    const r = await abrir("Financeiro");
    const texto = (r.container.textContent || "").replace(/\s+/g, " ");
    expect(texto).toContain("Taxa realizada");
    expect(texto).toMatch(/R\$ 120/);
    expect(texto).toMatch(/R\$ 380 prevista em fases ainda não pagas/);
  });

  it("pagamentos que não leram mostram '?' e o motivo, não R$ 0 nem 'Sem pagamentos ainda'", async () => {
    respostas[PAGS] = { __status: 500, body: { message: "servidor fora" } };
    const r = await abrir("Financeiro");
    const texto = (r.container.textContent || "").replace(/\s+/g, " ");
    expect(texto).toContain("não deu para ler os pagamentos");
    fireEvent.click(botao(r.container, "Pagamentos"));
    await espera();
    expect(r.container.textContent).not.toContain("Sem pagamentos ainda");
    expect(r.container.textContent).toContain("Não deu para ler os pagamentos");
  });
});

describe("integração das frentes: pontas soltas", () => {
  it("a estimativa do pedido mostra o valor único da API (não mais mínimo e máximo)", async () => {
    respostas["GET /admin/algoritmo/listas/5"] = { pedido: { resumo: "Pintura da sala" }, estimativa: { valor: 3200, valor_sinapi: 3000 }, sugeridos: [] };
    pedidoDetalhe(null, 5);
    await espera();
    const d = pedidoDetalhe(null, 5) as { resumo: string[][] };
    expect(d.resumo[0]).toEqual(["Pedido", "Pintura da sala"]);
    expect(d.resumo[1][0]).toBe("Estimativa da IA");
    expect(d.resumo[1][1]).toMatch(/3\.200/);
    expect(d.resumo[1][1]).toMatch(/SINAPI/);
  });

  it("no Negócios, contrato que veio de pedido não diz que o match ficou de fora", async () => {
    respostas["GET /admin/dashboard?section=contratos&pageSize=50"] = { data: { tickets: [
      { id: 11, status: "em andamento", total_price: 1000, created_at: agora, contractor: { id: 6, name: "Cli Teste" }, provider: { id: 5, name: "Pro Teste" } },
    ], meta: { pagination: { tickets: { total: 1, total_pages: 1 } } } } };
    respostas["GET /admin/users/6/operations"] = { data: { conversations: [{ conversation_id: 1, is_negotiation: false, contracts: [{
      id: 11, status: "em andamento", total_price: 1000, created_at: agora, groups: [], reclamacoes: [], origem: "pedido",
      provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" },
      steps: [{ id: 2, title: "Pintura", price: 1000, signature: true, is_signature_step: false, status: "Em andamento" }],
    }] }] } };
    window.location.hash = "aba=propostas&aberto=ct11";
    const r = await abrir("Negocios");
    await espera();
    fireEvent.click(botao(r.container, "Match"));
    await espera();
    const t = r.container.textContent || "";
    expect(t).toContain("Veio de um pedido público, pelo match");
    expect(t).not.toContain("Ainda não foi enviada para ninguém");
  });
});

describe("conferência no staging: status cru não aparece na tela", () => {
  it("pagamento com status PROCESSING aparece como 'Processando'; status desconhecido, como 'Outra situação'", async () => {
    const ontem = new Date(Date.now() - 86400000).toISOString();
    respostas["GET /admin/dashboard?section=pagamentos&pageSize=50&page=1"] = { data: { payments: { items: [
      { id: 3, ticket_id: 72, status: "ALGO_NOVO", status_bucket: "other", refund_kind: null, amount: 50, method: "PIX", created_at: ontem },
    ], visitas: [{ id: 9, tipo: "visita", appointment_id: 4, status: "PROCESSING", status_bucket: "other", refund_kind: null, amount: 227.45, method: "PIX", created_at: ontem }] }, meta: { pagination: { payments: { total: 1, total_pages: 1 } } } } };
    const r = await abrir("Financeiro");
    fireEvent.click(botao(r.container, "Pagamentos"));
    await espera();
    const texto = r.container.textContent || "";
    expect(texto).toContain("Visita #4");
    expect(texto).toContain("Processando");
    expect(texto).not.toContain("PROCESSING");
    expect(texto).toContain("Outra situação (ALGO_NOVO)");
  });

  it("no calendário, a situação da visita sai em português", async () => {
    const { de, ate } = limitesDoMes(0);
    respostas["GET /admin/visitas?pagina=1&por_pagina=100&de=" + de + "&ate=" + ate] = { itens: [
      { id: 8, status: "completed", scheduled_start: agora, total_price: 0, cliente: { id: 3, nome: "Cliente Teste" }, profissional: { id: 4, nome: "Profissional Teste" } },
    ], total: 1 };
    const r = await abrir("Main");
    const d = new Date();
    const ddmm = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
    const dia = Array.from(r.container.querySelectorAll("button")).find((b) => (b.getAttribute("aria-label") || "").endsWith(" em " + ddmm)) as HTMLElement;
    expect(dia).toBeTruthy();
    fireEvent.click(dia);
    await espera();
    const texto = r.container.textContent || "";
    expect(texto).toContain("Visita técnica #8");
    expect(texto).toContain("Realizada");
    expect(texto).not.toContain("completed");
  });
});
