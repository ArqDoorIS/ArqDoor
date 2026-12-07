/**
 * Negócios (Rafael, 07/12/2026): pedido, repasse, visita e disputa reais abrem no modelo do protótipo,
 * com o dado do servidor, e as ações gravam pelas rotas do admin. Nenhuma chama a Pagar.me nem rota
 * de pagamento: o repasse e o reembolso são só registro. Só interceptação, nomes de teste.
 */
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

const pedido = { id: 10, title: "Pedido de teste", description: "Texto do pedido de teste", status: "pendente", price: 500, created_at: "2026-12-01T10:00:00Z", author: { user_id: 6, name: "Cli Teste" }, endereco: { cidade: "Cidade Teste" } };
const repasses = [{ provider: { id: 5, name: "Pro Teste" }, contracts: [{ ticket_id: 77, steps: [{ id: 301, title: "Fase de teste A", price: 400, updated_at: "2026-12-02T10:00:00Z" }], extras: [{ id: 9, title: "Extra de teste", price: 150, pago: 157.5, updated_at: "2026-12-03T10:00:00Z" }] }] }];
const visita = { id: 40, status: "completed", total_price: 120, scheduled_start: "2026-12-03T13:00:00Z", created_at: "2026-12-01T10:00:00Z", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };
const reclamacao = { id: 55, ticket_id: 77, situacao: "com_a_arqdoor", disputa: true, texto: "Reclamação de teste", created_at: "2026-12-04T10:00:00Z", fase: { titulo: "Fase de teste A", valor: 400 }, cliente: { id: 6, nome: "Cli Teste" }, profissional: { id: 5, nome: "Pro Teste" }, motivo_da_disputa: "discordo" };

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (metodo === "GET" && caminho.startsWith("/admin/listings?type=demand")) return ok({ data: [pedido], pagination: { total: 1 } });
    if (caminho.startsWith("/admin/dashboard?section=transferencias")) return ok({ data: { transfers: repasses } });
    if (caminho.startsWith("/admin/visitas?status=contestadas")) return ok({ itens: [] });
    if (caminho.startsWith("/admin/visitas?pagina")) return ok({ itens: [visita], total: 1 });
    if (caminho === "/admin/reclamacoes") return ok({ data: [reclamacao] });
    if (caminho === "/admin/algoritmo/listas/10") return ok({ sugeridos: [{ profissional: { id: 5, nome: "Pro Teste", profissao: "Pintor" }, mostrado: 80, chamado_em: "2026-12-01T11:00:00Z" }], pedido: { resumo: "Resumo de teste" } });
    if (caminho === "/admin/demands/10/ofertas") return ok({ ofertas: [] });
    if (caminho === "/admin/demands/10/ofertas/candidatos") return ok({ profissionais: [{ user_id: 8, nome: "Outro Pro", profissao: "Pedreiro", cidades: [] }] });
    if (metodo === "GET" && caminho === "/admin/steps/301/repasse") return ok({ data: { step_id: 301, pode_registrar: true, saldo: { do_profissional: 380, pago: 400, repassado: 0, estornado: 0, a_liberar: 380, estornavel: 400, encerrada: false, registros: 0 }, registros: [] } });
    if (metodo === "GET" && caminho === "/admin/extras/9/repasse") return ok({ data: { additional_payment_id: 9, ticket_id: 77, tipo: "extra", pode_registrar: true, saldo: { do_profissional: 150, pago: 157.5, repassado: 0, estornado: 0, a_liberar: 150, estornavel: 0, encerrada: false, registros: 0 }, registros: [] } });
    if (caminho === "/admin/visitas/40") return ok({ visita: { ...visita, address: "Rua de Teste, 1", notes: "Serviço de teste", payout_paid_at: null }, historico: [{ quando: "2026-12-03T15:00:00Z", quem: "cliente", o_que: "O cliente confirmou a realização" }], localizacoes: [] });
    return ok({ success: true });
  });
});
afterEach(() => { cleanup(); window.location.hash = ""; });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const abrirTela = async (aba: string) => {
  window.location.hash = "aba=" + aba;
  await carregarTela("Negocios");
  const r = render(<TelaDC nome="Negocios" registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};
const botao = (raiz: HTMLElement, texto: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(texto)).slice(-1)[0] as HTMLElement;
const digitar = (el: Element | null, valor: string) => { expect(el).toBeTruthy(); fireEvent.input(el as Element, { target: { value: valor } }); };
const semPagamento = () => {
  const ruins = apiRequestMock.mock.calls.filter(([m, c]) => m !== "GET" && /\/pay\b|pagarme|\/resolve\b|visit-transfers/.test(String(c)));
  expect(ruins).toEqual([]);
};

describe("modais reais de Negócios", () => {
  it("pedido abre o modal com o match do servidor e ocultar grava pela API", async () => {
    const r = await abrirTela("pedidos");
    fireEvent.click(botao(r.container, "Pedido de teste"));
    await espera(); await espera();
    expect(r.container.textContent).toContain("Resumo de teste");
    fireEvent.click(botao(r.container, "Match e propostas"));
    await espera();
    expect(r.container.textContent).toContain("Pro Teste");
    fireEvent.click(botao(r.container, "Ações"));
    await espera();
    fireEvent.click(botao(r.container, "Ocultar"));
    await espera();
    digitar(r.container.querySelector('textarea[aria-label="Motivo interno"]'), "motivo de teste");
    await espera();
    fireEvent.click(botao(r.container, "Ocultar"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "PATCH" && c === "/admin/listings/demands/10/visibility");
    expect(call?.[2]).toEqual({ hidden: true, reason: "motivo de teste" });
    semPagamento();
  });

  it("repasse lê o saldo e só registra (POST /admin/steps/:id/repasse)", async () => {
    const r = await abrirTela("repasses");
    fireEvent.click(botao(r.container, "Fase de teste A"));
    await espera(); await espera();
    expect(r.container.textContent).toContain("R$ 380");
    fireEvent.click(botao(r.container, "Repasse parcial"));
    await espera();
    digitar(r.container.querySelector('input[aria-label="Valor ao profissional"]'), "200");
    digitar(r.container.querySelector('input[aria-label="Data"]'), "01/12");
    digitar(r.container.querySelector('input[aria-label="ID da operação"]'), "tr_teste123");
    digitar(r.container.querySelector('input[aria-label="Motivo"]'), "registro de teste");
    await espera();
    fireEvent.click(botao(r.container, "Registrar repasse parcial"));
    await espera();
    fireEvent.click(botao(r.container, "Sim, confirmar"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/steps/301/repasse");
    expect(call).toBeTruthy();
    expect(call?.[2]).toMatchObject({ tipo: "repasse_parcial", valor_repasse: 200, motivo: "registro de teste", pagarme_operacao_id: "tr_teste123" });
    semPagamento();
  });

  it("serviço extra pago entra na mesma fila e registra como extra (POST /admin/extras/:id/repasse)", async () => {
    const r = await abrirTela("repasses");
    expect(r.container.textContent).toContain("1 fase pronta e 1 serviço extra pago para registrar o repasse");
    fireEvent.click(botao(r.container, "Serviço extra · Extra de teste"));
    await espera(); await espera();
    expect(r.container.textContent).toContain("R$ 150");
    expect(r.container.textContent).not.toContain("Estorno parcial");
    digitar(r.container.querySelector('input[aria-label="Data"]'), "02/12");
    digitar(r.container.querySelector('input[aria-label="ID da operação"]'), "tr_extra123");
    await espera();
    fireEvent.click(botao(r.container, "Registrar repasse do extra"));
    await espera();
    fireEvent.click(botao(r.container, "Sim, confirmar"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/extras/9/repasse");
    expect(call).toBeTruthy();
    expect(call?.[2]).toMatchObject({ pagarme_operacao_id: "tr_extra123" });
    expect(String(call?.[2]?.feito_em)).toMatch(/-12-02T/);
    expect(apiRequestMock.mock.calls.some(([m, c]) => m === "POST" && String(c).startsWith("/admin/steps/"))).toBe(false);
    semPagamento();
  });

  it("visita mostra endereço e histórico do servidor, sem registrar repasse", async () => {
    const r = await abrirTela("visitas");
    fireEvent.click(botao(r.container, "Pro Teste"));
    await espera(); await espera();
    const txt = r.container.textContent || "";
    expect(txt).toContain("Rua de Teste, 1");
    expect(txt).toContain("Ainda não repassado");
    fireEvent.click(botao(r.container, "Linha do tempo"));
    await espera();
    expect(r.container.textContent).toContain("O cliente confirmou a realização");
    semPagamento();
  });

  it("disputa de contrato decide pela API, sem Pagar.me", async () => {
    const r = await abrirTela("disputas");
    expect(r.container.textContent).toContain("Reclamação de teste");
    fireEvent.click(botao(r.container, "Liberar sem reembolso"));
    await espera();
    digitar(r.container.querySelector('textarea[aria-label="Motivo interno"]'), "decisão de teste");
    await espera();
    fireEvent.click(botao(r.container, "Registrar decisão"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim, confirmar"));
    await espera(); await espera();
    const call = apiRequestMock.mock.calls.find(([m, c]) => m === "POST" && c === "/admin/reclamacoes/55/decidir");
    expect(call?.[2]).toMatchObject({ decisao: "sem_reembolso", motivo: "decisão de teste" });
    semPagamento();
  });
});
