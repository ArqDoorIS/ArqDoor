import { describe, expect, it } from "vitest";
import { faseDoPedido, momentosDoPedido, CANCELADOS, CONFIRMADOS } from "@/features/vitrine/cliente/Acompanhar";
import type { PedidoDoCliente, StatusDoPedido } from "@/features/vitrine/api";

const pedido = (status: StatusDoPedido, historico: { tipo: string; em: string }[] = [], extra: Partial<PedidoDoCliente> = {}): PedidoDoCliente => ({
  codigo: "abc", status, itens: [{ item_id: 1, nome: "Tomada", unidade: "un", quantidade: 1, preco_vitrine: 43.5, subtotal: 43.5 }],
  soma_itens: 43.5, taxa_servico: 4.82, desconto_pix: 0, acrescimo_parcelamento: 0, total_cobrado: 48.32, meio: "pix", parcelas: 1,
  opcoes: { pix: { total: 48.32 } } as PedidoDoCliente["opcoes"], datas_do_cliente: [], data_escolhida: null, endereco: null, observacao: null,
  pago_em: "2026-12-18T15:00:00Z", prazo_resposta_em: "2026-12-23T15:00:00Z", aceito_em: "2026-12-18T15:10:00Z", recusado_em: null, motivo_recusa: null,
  servico_feito_em: "2026-12-18T16:00:00Z", prazo_conferencia_em: "2026-12-21T16:00:00Z", criado_em: "2026-12-18T14:50:00Z",
  profissional: { nome: "Adilson" } as PedidoDoCliente["profissional"], historico: historico.map((h) => ({ ...h, autor: "x" })), ...extra,
});

describe("Vitrine: conferência do cliente em 3 dias", () => {
  it("linha do tempo: serviço feito e problema ficam na etapa de liberar; confirmado fecha tudo", () => {
    // 18/12/2026: etapa nova "marcar a data" entre o aceite e o serviço
    expect(faseDoPedido(pedido("aceito", [], { data_escolhida: { data: "2026-12-19", periodo: "manha", horario: "09:00" } as PedidoDoCliente["data_escolhida"] }))).toBe(3);
    expect(faseDoPedido(pedido("servico_feito"))).toBe(4);
    expect(faseDoPedido(pedido("problema_relatado"))).toBe(4);
    expect(faseDoPedido(pedido("confirmado"))).toBe(5);
    expect(faseDoPedido(pedido("repassado"))).toBe(5);
  });
  it("confirmado não é cancelado, e estorno continua sendo", () => {
    expect(CONFIRMADOS.has("confirmado")).toBe(true);
    expect(CANCELADOS.has("confirmado")).toBe(false);
    expect(CANCELADOS.has("estorno_pendente")).toBe(true);
  });
  it("histórico tem os momentos novos com o prazo de conferência", () => {
    const m = momentosDoPedido(pedido("confirmado", [
      { tipo: "servico_feito", em: "2026-12-18T16:00:00Z" },
      { tipo: "confirmado_automatico", em: "2026-12-21T16:05:00Z" },
    ]));
    expect(m.map((x) => x.titulo)).toEqual(["Serviço feito", "Pagamento liberado"]);
    expect(m[0].texto).toContain("21/12");
    expect(m[1].fonte).toBe("Arqdoor");
  });
  it("problema relatado e sem resposta em 5 dias aparecem no histórico", () => {
    const m = momentosDoPedido(pedido("problema_relatado", [{ tipo: "problema_relatado", em: "2026-12-19T10:00:00Z" }], { problema: { motivo: "nao_apareceu", texto: null } }));
    expect(m[0].texto).toContain("O profissional não apareceu");
    const e = momentosDoPedido(pedido("estorno_pendente", [{ tipo: "prazo_vencido", em: "2026-12-23T15:01:00Z" }]));
    expect(e[0].titulo).toBe("Sem resposta no prazo");
    expect(e[0].texto).toContain("5 dias");
  });
});

describe("Vitrine: texto do estorno (Rafael, 18/12/2026 17:04: estimativa, nunca garantia)", () => {
  const ESTIMATIVA = "Estorno automático, em geral em até 2 dias úteis.";
  it("sem resposta, recusado e cancelado pelo cliente trazem a estimativa no histórico", () => {
    for (const tipo of ["prazo_vencido", "recusado", "cancelado"]) {
      const m = momentosDoPedido(pedido("estorno_pendente", [{ tipo, em: "2026-12-23T15:01:00Z" }]));
      expect(m[0].texto).toContain(ESTIMATIVA);
      expect(m[0].texto).not.toMatch(/garant/i);
    }
  });  it("estorno decidido pela equipe depois de problema relatado também traz a estimativa (6d, 18/12/2026)", () => {
    const m = momentosDoPedido(pedido("estorno_pendente", [{ tipo: "equipe_estornou", em: "2026-12-23T15:01:00Z" }]));
    expect(m[0].texto).toContain("em geral em até 2 dias úteis");
    expect(m[0].cartoes?.[0]).toMatchObject({ t: "Estorno", s: "em andamento" });
  });
});
