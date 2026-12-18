import { describe, expect, it } from "vitest";
import { dataMarcada, diaEHora, faseDoPedido, linhaDoTempo, momentosDoPedido } from "@/features/vitrine/cliente/Acompanhar";
import type { PedidoDoCliente, StatusDoPedido } from "@/features/vitrine/api";

const pedido = (status: StatusDoPedido, extra: Partial<PedidoDoCliente> = {}, historico: PedidoDoCliente["historico"] = []): PedidoDoCliente => ({
  codigo: "abc", status, itens: [], soma_itens: 43.5, taxa_servico: 4.82, desconto_pix: 0, acrescimo_parcelamento: 0, total_cobrado: 48.32,
  meio: "pix", parcelas: 1, opcoes: { pix: { total: 48.32 } } as PedidoDoCliente["opcoes"], datas_do_cliente: [], data_escolhida: null, endereco: null,
  observacao: null, pago_em: "2026-12-18T15:00:00Z", prazo_resposta_em: "2026-12-23T15:00:00Z", aceito_em: "2026-12-18T16:00:00Z", recusado_em: null,
  motivo_recusa: null, criado_em: "2026-12-18T14:50:00Z", profissional: { nome: "Adilson" } as PedidoDoCliente["profissional"], historico, ...extra,
});

describe("Vitrine: aceitar = marcar a data", () => {
  it("aceito sem data fica na etapa de marcar a data; com data, na etapa do serviço", () => {
    const semData = pedido("aceito", { prazo_para_agendar: "2026-12-23T19:00:00Z" });
    expect(dataMarcada(semData)).toBeNull();
    expect(faseDoPedido(semData)).toBe(2);
    const comData = pedido("aceito", { prazo_para_agendar: "2026-12-23T19:00:00Z", data_agendada: "2026-12-19", horario_agendado: "09:00" });
    expect(dataMarcada(comData)).toEqual({ data: "2026-12-19", horario: "09:00" });
    expect(faseDoPedido(comData)).toBe(3);
  });

  it("pedido aceito antes da mudança usa o dia de data_escolhida", () => {
    const antigo = pedido("aceito", { data_escolhida: { data: "2026-12-19", periodo: "manha", horario: "14:30" } as PedidoDoCliente["data_escolhida"] });
    expect(dataMarcada(antigo)).toEqual({ data: "2026-12-19", horario: "14:30" });
  });

  it("dia e hora curtos", () => {
    expect(diaEHora("2026-12-19", "09:00")).toBe("sáb, 19/12 às 9h");
    expect(diaEHora("2026-12-18", "14:30")).toBe("sex, 18/12 às 14h30");
    expect(diaEHora("2026-12-18", null)).toBe("sex, 18/12");
  });

  it("relato depois da data passada fica na etapa do serviço, não na de liberar", () => {
    const p = pedido("problema_relatado", { data_agendada: "2026-12-19", horario_agendado: "09:00", problema: { motivo: "nao_apareceu", texto: null, data_passou_sem_servico_feito: true } });
    expect(faseDoPedido(p)).toBe(3);
  });

  it("histórico: data marcada e prazo de marcar vencido, com a frase dos 2 dias úteis", () => {
    const p = pedido("estorno_pendente", { prazo_para_agendar: "2026-12-23T19:00:00Z" }, [
      { tipo: "aceito", autor: "profissional", em: "2026-12-18T16:00:00Z" },
      { tipo: "prazo_agendar_vencido", autor: "sistema", em: "2026-12-23T19:05:00Z" },
    ]);
    const m = momentosDoPedido(p);
    expect(m[0].texto).toBe("Agora ele escolhe um dos dias que você marcou, com o horário, até 23/12.");
    expect(m[1].titulo).toBe("A data não foi marcada a tempo");
    expect(m[1].texto).toContain("Estorno automático, em geral em até 2 dias úteis.");
    const marcada = momentosDoPedido(pedido("aceito", { data_agendada: "2026-12-19", horario_agendado: "09:00" }, [
      { tipo: "data_marcada", autor: "profissional", em: "2026-12-18T17:00:00Z", dados: { data: "2026-12-19", horario: "09:00" } },
    ]));
    expect(marcada[0]).toMatchObject({ titulo: "Data marcada", texto: "O Adilson marcou o serviço para sáb, 19/12 às 9h." });
  });

  it("não manifestação: momento próprio no histórico e fase final", () => {
    const p = pedido("confirmado", { data_agendada: "2026-12-19", horario_agendado: "09:00", confirmado_por: "nao_manifestacao", confirmado_em: "2026-12-22T12:05:00Z", foto_pendente: true }, [
      { tipo: "nao_manifestacao", autor: "sistema", em: "2026-12-22T12:05:00Z" },
    ]);
    expect(faseDoPedido(p)).toBe(5);
    const [m] = momentosDoPedido(p);
    expect(m).toMatchObject({ titulo: "Pagamento liberado", fonte: "Arqdoor" });
    expect(m.texto).toBe("Passaram 3 dias da data marcada sem confirmação nem relato de problema, então o pagamento foi liberado para o Adilson.");
    expect(m.texto).not.toMatch(/acréscimo|juros/i);
  });

  it("linha do tempo da não manifestação: rótulo próprio, sem Serviço feito nem Você libera", () => {
    const fases = ["Pagamento recebido", "Adilson aceitou o pedido", "Data marcada", "Serviço feito", "Você libera o pagamento"].map((t) => ({ t, meta: "" }));
    const p = pedido("confirmado", { confirmado_por: "nao_manifestacao", confirmado_em: "2026-12-22T12:05:00Z" });
    const l = linhaDoTempo(p, fases, 5);
    expect(l.fases.map((f) => f.t)).toEqual(["Pagamento recebido", "Adilson aceitou o pedido", "Data marcada", "Liberado: 3 dias sem manifestação"]);
    expect(l.fases[3].meta).toBe("22/12");
    expect(l.atual).toBe(4);
    expect(linhaDoTempo(pedido("confirmado", { confirmado_por: "cliente" }), fases, 5)).toEqual({ fases, atual: 5 });
  });
});
