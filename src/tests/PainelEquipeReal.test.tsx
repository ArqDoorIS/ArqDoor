/**
 * Itens que eram "falta backend" no painel novo (07/12/2026): urgências da Visão geral, sino da
 * equipe, repasse e estorno de visita (só registro) e convites da equipe. Só interceptação,
 * nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC, navegacao } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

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

describe("Visão geral: urgências e marcar como chamado", () => {
  it("adiciona urgência à mão e resolve uma do servidor", async () => {
    respostas["GET /admin/urgencias"] = { urgencias: [{ id: 7, origem: "manual", titulo: "Urgência de teste", texto: "Detalhe de teste", nivel: 2, area: "Negócios", autor: "Equipe Teste", criada_em: agora, resolvida_em: null }] };
    respostas["POST /admin/urgencias"] = { success: true, urgencia: { id: 8 } };
    const r = await abrir("Main");
    fireEvent.click(botao(r.container, "Ver urgências"));
    await espera();
    expect(r.container.textContent).toContain("Urgência de teste");
    fireEvent.click(botao(r.container, "Urgência de teste"));
    await espera();
    fireEvent.click(botao(r.container, "Marcar como resolvida"));
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/urgencias/7/resolver", {});

    fireEvent.click(botao(r.container, "+ Adicionar urgência"));
    await espera();
    const titulo = r.container.querySelector('input[placeholder="O que precisa de atenção"]') as HTMLInputElement;
    fireEvent.input(titulo, { target: { value: "Nova urgência de teste" } });
    await espera();
    fireEvent.click(botao(r.container, "Adicionar"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/urgencias");
    expect(call?.[2]).toMatchObject({ titulo: "Nova urgência de teste", nivel: 1, area: "Sistema" });
    expect(r.container.textContent).not.toMatch(/urgência · falta backend|resolvida · falta backend/);
    semPagamento();
  });
});

describe("Topbar: sino da equipe", () => {
  it("mostra os avisos do servidor e marca como lido", async () => {
    respostas["GET /admin/sino"] = { itens: [
      { chave: "doc:3", tipo: "documento", titulo: "Documento para verificar", texto: "Conta #9 enviou rg.", quando: agora, link: "Pessoas.dc.html#aba=verificacao", lida: false },
      { chave: "erro:4", tipo: "erro", titulo: "Erro novo (app)", texto: "falha de teste", quando: agora, link: "Sistema.dc.html#aba=erros", lida: true },
    ], nao_lidas: 1 };
    const r = await abrir("Topbar");
    const sino = r.container.querySelector('button[aria-haspopup="dialog"]') as HTMLElement;
    expect(sino.getAttribute("aria-label")).toBe("1 notificação não lida");
    fireEvent.click(sino);
    await espera();
    expect(r.container.textContent).toContain("Documento para verificar");
    fireEvent.click(botao(r.container, "Marcar todas como lidas"));
    await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sino/lidas", { chaves: ["doc:3"] });
  });
});

describe("Topbar: aviso do sino abre a tela (o \"não encontrado\" de 07/12)", () => {
  it("clicar no aviso navega pelo painel, sem seguir o href, e marca como lido", async () => {
    respostas["GET /admin/sino"] = { itens: [
      { chave: "dinheiro:estorno_visita:12", tipo: "estorno_visita", titulo: "Estorno de visita a fazer", texto: "Visita #12", quando: agora, link: "Negocios.dc.html#aba=visitas", lida: false },
    ], nao_lidas: 1 };
    const ir = vi.spyOn(navegacao, "ir").mockImplementation(() => {});
    const r = await abrir("Topbar");
    fireEvent.click(r.container.querySelector('button[aria-haspopup="dialog"]') as HTMLElement);
    await espera();
    const aviso = Array.from(r.container.querySelectorAll("a")).find((a) => a.textContent?.includes("Estorno de visita a fazer")) as HTMLAnchorElement;
    const clique = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    act(() => { aviso.dispatchEvent(clique); });
    await espera();
    expect(clique.defaultPrevented).toBe(true);
    expect(ir).toHaveBeenCalledWith("Negocios.dc.html#aba=visitas");
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/sino/lidas", { chaves: ["dinheiro:estorno_visita:12"] });
    ir.mockRestore();
  });
});

describe("Negócios: repasse de visita só registra", () => {
  it("registra o repasse com ID e data pela rota nova", async () => {
    const visita = { id: 40, status: "completed", total_price: 120, original_price: 110, scheduled_start: "2026-12-03T13:00:00Z", created_at: "2026-12-01T10:00:00Z", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };
    respostas["GET /admin/visitas?pagina=1&pageSize=50"] = { itens: [visita], total: 1 };
    respostas["GET /admin/visitas/40"] = { visita: { ...visita, address: "Rua de Teste, 1", payout_paid_at: null }, historico: [] };
    respostas["GET /admin/visitas/40/repasse"] = { data: { appointment_id: 40, valor_repasse: 110, valor_estorno: 120, repasse: null, estorno: null, pode_registrar_repasse: true, pode_registrar_estorno: false } };
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      const k = metodo + " " + caminho;
      if (k in respostas) return ok(respostas[k]);
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?pagina")) return ok({ itens: [visita], total: 1 });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=visitas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Pro Teste"));
    await espera(); await espera();
    expect(r.container.textContent).toContain("A repassar");
    fireEvent.input(r.container.querySelector('input[aria-label="Data do repasse"]') as Element, { target: { value: "02/12" } });
    fireEvent.input(r.container.querySelector('input[aria-label="ID da operação"]') as Element, { target: { value: "tr_teste123" } });
    await espera();
    fireEvent.click(botao(r.container, "Registrar repasse"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim, registrar"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/visitas/40/repasse");
    expect(call?.[2]).toMatchObject({ pagarme_operacao_id: "tr_teste123" });
    expect(new Date((call?.[2] as any).feito_em).getDate()).toBe(2);
    semPagamento();
  });
});

describe("Negócios: linha do tempo da visita", () => {
  it("mostra cada evento com quem fez e o detalhe, e o estorno pendente a registrar", async () => {
    const visita = { id: 41, status: "cancelled", payment_status: "refund_pending", total_price: 120, original_price: 110, scheduled_start: "2026-12-03T13:00:00Z", created_at: "2026-12-01T10:00:00Z", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };
    const historico = [
      { tipo: "criada", quando: "2026-12-01T10:00:00Z", quem: "profissional", autor: "Pro Teste", o_que: "Visita proposta", detalhe: "Para 03/12/2026, 10:00. Valor R$ 120,00." },
      { tipo: "cancelada", quando: "2026-12-02T10:00:00Z", quem: "cliente", autor: "Cli Teste", o_que: "Visita cancelada", detalhe: "Motivo: mudança de planos" },
      { tipo: "estorno_pendente", quando: "2026-12-02T10:00:01Z", quem: "sistema", autor: null, o_que: "Estorno pendente", detalhe: "Estorno integral a fazer à mão na Pagar.me e registrar no painel." },
    ];
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?pagina")) return ok({ itens: [visita], total: 1 });
      if (caminho === "/admin/visitas/41") return ok({ visita: { ...visita, address: "Rua de Teste, 2" }, historico, historico_aviso: null });
      if (caminho === "/admin/visitas/41/repasse") return ok({ data: { appointment_id: 41, valor_repasse: 110, valor_estorno: 120, repasse: null, estorno: null, estorno_pendente: true, pode_registrar_repasse: false, pode_registrar_estorno: true } });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=visitas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Pro Teste"));
    await espera(); await espera();
    expect(r.container.textContent).toContain("Estorno a fazer");
    expect(r.container.textContent).toContain("o sistema não estorna");
    fireEvent.click(botao(r.container, "Linha do tempo"));
    await espera();
    const t = r.container.textContent || "";
    expect(t).toContain("Visita cancelada · Cli Teste (cliente)");
    expect(t).toContain("Motivo: mudança de planos");
    expect(t).toContain("Estorno pendente · sistema");
    expect(t).toContain("Valor R$ 120,00");
    semPagamento();
  });
});

describe("Negócios: contestação de visita decidida no card de Disputas", () => {
  it("cancelar só registra a decisão: estorno pendente, nada vai à Pagar.me", async () => {
    const visita = { id: 52, status: "disputed", payment_status: "paid", total_price: 90, original_price: 80, scheduled_start: "2026-12-04T13:00:00Z", completion_disputed_at: "2026-12-05T10:00:00Z", completion_dispute_reason: "Motivo de teste da contestação", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?status=contestadas")) return ok({ itens: [visita], total: 1 });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=disputas";
    const r = await abrir("Negocios");
    expect(r.container.textContent).toContain("Motivo de teste da contestação");
    expect(r.container.textContent).not.toContain("Abrir Contestações de visita");
    fireEvent.click(botao(r.container, "Cancelar visita (estorno pendente)"));
    await espera();
    expect(r.container.textContent).toContain("O sistema não estorna sozinho");
    const motivo = r.container.querySelector("textarea") as HTMLTextAreaElement;
    fireEvent.change(motivo, { target: { value: "Profissional não compareceu" } });
    await espera();
    fireEvent.click(botao(r.container, "Registrar decisão"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim, confirmar"));
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/visit-disputes/52/resolve", { decision: "cancel_and_refund", reason: "Profissional não compareceu" });
    expect(r.container.textContent).toContain("Faça o estorno na Pagar.me e registre no modal da visita");
    const ruins = apiRequestMock.mock.calls.filter(([m, c]) => m !== "GET" && /\/pay\b|pagarme|visit-transfers/.test(String(c)));
    expect(ruins).toEqual([]);
  });
});

describe("Visão geral: pendências de dinheiro viram urgências", () => {
  it("estorno de visita, chargeback e serviço extra aparecem nas urgências do sistema", async () => {
    respostas["GET /admin/dashboard?section=transferencias&pageSize=50&page=1"] = { data: { transfers: [{ ready_steps_count: 2, ready_extras_count: 1, contracts: [] }] } };
    respostas["GET /admin/pendencias-de-dinheiro"] = { grupos: [
      { tipo: "estorno_visita", titulo: "Estorno de visita a fazer", onde: "Negocios.dc.html#aba=visitas", nivel: 3, qtd: 1, itens: [{ chave: "estorno:41", texto: "Visita #41: R$ 120,00 a estornar na Pagar.me e registrar no painel." }] },
      { tipo: "revertido", titulo: "Pagamento revertido na Pagar.me", onde: "Financeiro.dc.html", nivel: 3, qtd: 2, itens: [{ chave: "revertido:9", texto: "Pagamento #9: contestado pelo cartão (chargeback)." }, { chave: "revertido:10", texto: "x" }] },
      { tipo: "servico_extra", titulo: "Repasse de serviço extra a fazer", onde: "Negocios.dc.html#aba=repasses", nivel: 2, qtd: 1, itens: [{ chave: "extra:3", texto: "Contrato #70: serviço extra pago." }] },
      { tipo: "repasse_visita", titulo: "Repasse de visita a fazer", onde: "Negocios.dc.html#aba=visitas", nivel: 2, qtd: 0, itens: [] },
    ], falhas: [] };
    const r = await abrir("Main");
    fireEvent.click(botao(r.container, "Ver urgências"));
    await espera();
    const t = r.container.textContent || "";
    expect(t).toContain("1 estorno de visita a fazer");
    expect(t).toContain("2 pagamentos revertidos na Pagar.me");
    // serviço extra pago entra no mesmo aviso da fila de repasses, sem urgência à parte
    expect(t).toContain("2 fases e 1 serviço extra esperando repasse");
    expect(t).not.toContain("repasse à parte");
    expect(t).not.toContain("repasse de visita a fazer");
  });
});

describe("Sistema: convite para quem ainda não tem conta", () => {
  it("cai no convite aguardando quando o e-mail não tem conta, e cancela", async () => {
    respostas["GET /admin/members"] = { data: [{ id: 1, user_id: 10, role: "owner", active: true, last_login_at: agora, user: { id: 10, name: "Dona Teste", email: "dona@teste.com" } }] };
    respostas["GET /admin/members/convites"] = { convites: [{ id: 3, email: "aguardando@teste.com", role: "reviewer", criado_em: agora }] };
    respostas["POST /admin/members"] = { __status: 404, body: { message: "Nenhum usuário com esse e-mail." } };
    const r = await abrir("Sistema");
    await waitFor(() => expect(r.container.textContent).toContain("aguardando@teste.com"));
    expect(r.container.textContent).toContain("Aguardando a pessoa criar a conta");
    fireEvent.click(botao(r.container, "Excluir"));
    await espera();
    fireEvent.click(botao(r.container, "Confirmar exclusão"));
    await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("DELETE", "/admin/members/convites/3", undefined);
  });
});
