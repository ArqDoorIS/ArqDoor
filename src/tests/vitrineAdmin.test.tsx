/**
 * Vitrine no painel (18/12/2026): fila de estornos, problemas e repasses (só registro do que foi
 * feito na Pagar.me) e as fotos de auditoria com apagar e confirmação.
 */
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { FilaDaVitrine } from "@/features/admin/components/vitrine/FilaDaVitrine";
import { FotosDeAuditoria, listaDeFotos } from "@/features/admin/components/vitrine/FotosDeAuditoria";

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const pessoa = (id: number, nome: string) => ({ id, nome: nome.split(" ")[0], nome_completo: nome, email: `${id}@x.test`, telefone: "71988887777" });
const FILA = {
  estornos_pendentes: [{ codigo: "est1", status: "estorno_pendente", motivo: "prazo_para_agendar", cliente: pessoa(2, "Maria Souza"), profissional: pessoa(1, "Adilson Santos"), total_cobrado: 48.32, valor_profissional: 40, meio: "pix", pago_em: "2026-12-18T15:00:00Z", desde: "2026-12-23T19:00:00Z", dias_esperando: 1, historico: [{ tipo: "aceito", autor: "profissional", em: "2026-12-18T16:00:00Z" }, { tipo: "prazo_agendar_vencido", autor: "sistema", em: "2026-12-23T19:00:00Z" }] }],
  problemas: [{ codigo: "pro1", status: "problema_relatado", problema: { motivo: "nao_apareceu", texto: null }, data_passou_sem_servico_feito: true, data_agendada: "2026-12-19", horario_agendado: "09:00", cliente: pessoa(2, "Maria Souza"), profissional: pessoa(1, "Adilson Santos"), total_cobrado: 1234.5, valor_profissional: 1100, meio: "cartao", parcelas: 3, pago_em: "2026-12-18T15:00:00Z", desde: null, dias_esperando: 0, fotos_do_servico: [{ url: "vitrine/fotos/a.jpg?ate=1&ass=x", recebida_em: "2026-12-19T12:00:00Z" }] }],
  repasses_liberados: [],
};

beforeEach(() => { apiRequestMock.mockReset(); vi.spyOn(window, "confirm").mockReturnValue(true); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("fila da Vitrine no painel", () => {
  it("mostra tipo, valor, motivo, contatos, histórico, a marca de data passada e as fotos", async () => {
    apiRequestMock.mockResolvedValue(ok({ success: true, data: FILA }));
    render(<FilaDaVitrine />);
    await screen.findByTestId("fila-da-vitrine");
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/vitrine/fila", undefined, undefined, 60000);
    const est = screen.getByTestId("fila-est1");
    expect(est.textContent).toContain("Estorno pendente");
    expect(est.textContent).toContain("R$ 48,32");
    expect(est.textContent).toContain("Sem data marcada em 3 dias úteis");
    expect(est.textContent).toContain("Maria Souza");
    expect(est.textContent).toContain("2@x.test");
    expect(est.textContent).toContain("Sem data em 3 dias úteis");
    const pro = screen.getByTestId("fila-pro1");
    expect(pro.textContent).toContain("Data passou sem serviço feito");
    expect(pro.textContent).toContain("R$ 1.234,50");
    expect(pro.textContent).toContain("Cartão em 3x");
    expect(screen.getByTestId("fotos-pro1").querySelector("img")?.getAttribute("src")).toBe("https://api.test/vitrine/fotos/a.jpg?ate=1&ass=x");
  });

  it("registra o estorno com o ID da transação da Pagar.me", async () => {
    apiRequestMock.mockResolvedValue(ok({ success: true, data: FILA }));
    render(<FilaDaVitrine />);
    await screen.findByTestId("fila-da-vitrine");
    fireEvent.change(screen.getByTestId("id-pagarme-est1"), { target: { value: "or_teste123" } });
    fireEvent.click(screen.getByText("Registrar estorno"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/vitrine/pedidos/est1/estorno", expect.objectContaining({ pagarme_operacao_id: "or_teste123" })));
  });
});

describe("fotos de auditoria", () => {
  it("aceita a lista crua ou no envelope do admin", () => {
    const f = { id: 1, pedido_codigo: "abc", url: "u", recebida_em: "2026-12-19T12:00:00Z", selo: "ok" };
    expect(listaDeFotos([f])).toEqual([f]);
    expect(listaDeFotos({ success: true, data: [f] })).toEqual([f]);
    expect(listaDeFotos(null)).toEqual([]);
  });

  it("mostra data, pedido e selo; apagar pede confirmação e chama o DELETE", async () => {
    apiRequestMock.mockImplementation((m: string) => Promise.resolve(ok(m === "GET" ? [{ id: 7, pedido_codigo: "pro1", url: "vitrine/fotos/a.jpg?ate=1&ass=x", recebida_em: "2026-12-19T12:00:00Z", selo: "data_distante" }] : { success: true })));
    render(<FotosDeAuditoria />);
    const foto = await screen.findByTestId("foto-auditoria-7");
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/vitrine/fotos?pagina=1");
    expect(foto.textContent).toContain("19/12/2026");
    expect(foto.textContent).toContain("pro1");
    expect(foto.textContent).toContain("Data da foto distante");
    fireEvent.click(screen.getByTestId("apagar-foto-7"));
    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("DELETE", "/admin/vitrine/fotos/7"));
    await waitFor(() => expect(screen.queryByTestId("foto-auditoria-7")).toBeNull());
  });

  it("sem confirmação, não apaga", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    apiRequestMock.mockResolvedValue(ok([{ id: 8, pedido_codigo: "x", url: "u", recebida_em: "2026-12-19T12:00:00Z" }]));
    render(<FotosDeAuditoria />);
    fireEvent.click(await screen.findByTestId("apagar-foto-8"));
    expect(apiRequestMock).not.toHaveBeenCalledWith("DELETE", expect.anything());
  });
});
