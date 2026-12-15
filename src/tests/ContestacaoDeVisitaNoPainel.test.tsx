/**
 * Contestação de visita com motivo fixo no painel novo (07/12/2026): o card de Disputas mostra o
 * motivo, o texto de "Outro motivo" (só a equipe lê), em que pé está e a resposta do profissional;
 * a equipe decide confirmar, estorno parcial (com valor) ou cancelar. O modal da visita mostra a
 * contestação e o estorno parcial antes do repasse do resto. Só interceptação, nomes de teste;
 * nada vai à Pagar.me.
 */
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });

beforeEach(() => { esquecerTudo(); window.history.pushState(null, "", "/admin"); apiRequestMock.mockReset(); });
afterEach(() => { cleanup(); window.location.hash = ""; });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const botao = (raiz: HTMLElement, texto: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(texto)).slice(-1)[0] as HTMLElement;
const texto = (r: { container: HTMLElement }) => (r.container.textContent || "").replace(/\u00a0/g, " ");
const abrir = async (nome: string) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};
const semPagarme = () => {
  const ruins = apiRequestMock.mock.calls.filter(([m, c]) => m !== "GET" && /\/pay\b|pagarme|visit-transfers/.test(String(c)));
  expect(ruins).toEqual([]);
};

const base = { status: "disputed", payment_status: "paid", total_price: 110, original_price: 100, scheduled_start: "2026-12-04T13:00:00Z", completion_disputed_at: "2026-12-05T10:00:00Z", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };
const comOProfissional = {
  ...base, id: 61, completion_dispute_reason: "Outro motivo",
  contestacao: { motivo: "outro", motivo_rotulo: "Outro motivo", texto: "Texto de teste que só a equipe lê.", situacao: "com_o_profissional", situacao_rotulo: "Esperando a resposta do profissional", prazo_ate: "2026-12-08T10:00:00Z", resposta: null },
};
const recusada = {
  ...base, id: 62, completion_dispute_reason: "Tive problemas no serviço",
  contestacao: { motivo: "problemas", motivo_rotulo: "Tive problemas no serviço", texto: null, situacao: "com_a_arqdoor", situacao_rotulo: "Com a ArqDoor para decidir", resposta: "devolver_parte", resposta_rotulo: "Ofereceu devolver parte do valor", resposta_valor: 30, cliente_aceitou: false, resposta_texto: "Versão de teste do profissional.", disputa: true, motivo_da_disputa: "cliente_recusou", motivo_da_disputa_rotulo: "O cliente recusou a oferta" },
};

describe("Disputas: contestação de visita com motivo fixo", () => {
  it("mostra motivo, texto e situação; com o profissional fica em Entre as partes e a equipe pode decidir estorno parcial", async () => {
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?status=contestadas")) return ok({ itens: [comOProfissional, recusada], total: 2 });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=disputas";
    const r = await abrir("Negocios");
    let t = texto(r);
    // a recusada está para decidir; a que está com o profissional fica em "Entre as partes"
    expect(t).toContain("Tive problemas no serviço");
    expect(t).toContain("O cliente recusou a devolução parcial oferecida pelo profissional.");
    expect(t).toContain("Ofereceu devolver parte do valor: R$ 30,00. O cliente recusou. Versão do profissional: Versão de teste do profissional.");
    expect(t).toContain("1 entre as partes");
    expect(t).not.toContain("Texto de teste que só a equipe lê.");

    fireEvent.click(botao(r.container, "Entre as partes"));
    await espera();
    t = texto(r);
    expect(t).toContain("Outro motivo. Texto do cliente (só a equipe lê): Texto de teste que só a equipe lê.");
    expect(t).toContain("Com o profissional");
    expect(t).toContain("o profissional tem 3 dias para responder");
    expect(t).toContain("O profissional ainda não respondeu.");

    fireEvent.click(botao(r.container, "Estorno parcial (estorno pendente)"));
    await espera();
    expect(texto(r)).toContain("O sistema não estorna sozinho");
    const valor = r.container.querySelector('input[placeholder="0,00"]') as HTMLInputElement;
    fireEvent.input(valor, { target: { value: "100" } });
    await espera();
    expect(texto(r)).toContain("Aceita mais de R$ 0,00 e menos de R$ 100,00");
    fireEvent.input(valor, { target: { value: "40" } });
    fireEvent.change(r.container.querySelector("textarea") as HTMLTextAreaElement, { target: { value: "Decisão de teste da equipe" } });
    await espera();
    fireEvent.click(botao(r.container, "Registrar decisão"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim, confirmar"));
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/visit-disputes/61/resolve", { decision: "partial_refund", reason: "Decisão de teste da equipe", valor: 40 });
    expect(texto(r)).toContain("Estorno parcial de R$ 40,00 pendente");
    semPagarme();
  });

  it("visita sem pagamento não oferece estorno parcial", async () => {
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?status=contestadas")) return ok({ itens: [{ ...recusada, payment_status: "not_required", total_price: 0, original_price: 0 }], total: 1 });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=disputas";
    const r = await abrir("Negocios");
    expect(botao(r.container, "Confirmar visita feita")).toBeTruthy();
    expect(botao(r.container, "Estorno parcial")).toBeUndefined();
  });
});

describe("Modal da visita: contestação e estorno parcial", () => {
  it("mostra a contestação inteira e pede o estorno parcial antes do repasse do resto", async () => {
    const visita = { ...base, id: 63, status: "completed", payment_status: "partial_refund_pending", created_at: "2026-12-01T10:00:00Z" };
    const contestacao = { ...recusada.contestacao, situacao: "resolvida", situacao_rotulo: "Resolvida", desfecho: "equipe_estorno_parcial", estorno_valor: 30, resolvida_em: "2026-12-06T10:00:00Z", resolvida_por: "Equipe Teste" };
    let registro: any = { appointment_id: 63, valor_repasse: 70, valor_estorno: 30, estorno_parcial: true, repasse: null, estorno: null, estorno_pendente: true, pode_registrar_repasse: false, pode_registrar_estorno: true };
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?pagina")) return ok({ itens: [visita], total: 1 });
      if (caminho === "/admin/visitas/63") return ok({ visita, contestacao, historico: [], historico_aviso: null });
      if (caminho === "/admin/visitas/63/repasse") return ok({ data: registro });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=visitas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Pro Teste"));
    await espera(); await espera();
    const t = texto(r);
    expect(t).toContain("Contestação da visita");
    expect(t).toContain("Motivo: Tive problemas no serviço");
    expect(t).toContain("Estorno combinado: R$ 30");
    expect(t).toContain("Resolvida");
    expect(t).toContain("Estorno parcial ao cliente");
    expect(t).toContain("Estorno parcial a fazer: R$ 30");
    expect(t).toContain("o repasse do resto vem depois");
    semPagarme();
  });

  it("depois do estorno parcial registrado, o modal mostra o repasse do resto", async () => {
    const visita = { ...base, id: 64, status: "completed", payment_status: "partially_refunded", created_at: "2026-12-01T10:00:00Z" };
    const registro = { appointment_id: 64, valor_repasse: 70, valor_estorno: 30, estorno_parcial: true, repasse: null, estorno: { valor: 30, feito_em: "2026-12-06T12:00:00Z", pagarme_operacao_id: "re_teste_parcial", autor: "Equipe Teste" }, estorno_pendente: false, pode_registrar_repasse: true, pode_registrar_estorno: false };
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?pagina")) return ok({ itens: [visita], total: 1 });
      if (caminho === "/admin/visitas/64") return ok({ visita, contestacao: null, historico: [], historico_aviso: null });
      if (caminho === "/admin/visitas/64/repasse") return ok({ data: registro });
      if (metodo === "GET") return ok({});
      return ok({ success: true });
    });
    window.location.hash = "aba=visitas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Pro Teste"));
    await espera(); await espera();
    const t = texto(r);
    expect(t).toContain("Repasse da visita (o resto, depois do estorno parcial)");
    expect(t).toContain("A repassar R$ 70");
    expect(t).toContain("Estorno parcial de R$ 30,00 registrado");
    expect(t).not.toContain("Contestação da visita");
  });
});
