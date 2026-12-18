import { describe, expect, it } from "vitest";
import { COM_FOTOS, momentosDoPedido, textoDasFotos } from "@/features/vitrine/cliente/Acompanhar";
import { enderecoDaFoto, type PedidoDoCliente } from "@/features/vitrine/api";

describe("Vitrine: fotos do serviço feito no site", () => {
  it("junta a base da API ao endereço relativo e assinado, sem perder a assinatura", () => {
    expect(enderecoDaFoto("vitrine/fotos/a.jpg?ate=1&ass=x", "http://localhost:3489")).toBe("http://localhost:3489/vitrine/fotos/a.jpg?ate=1&ass=x");
    expect(enderecoDaFoto("/vitrine/fotos/a.jpg?ate=1&ass=x", "https://api.exemplo/")).toBe("https://api.exemplo/vitrine/fotos/a.jpg?ate=1&ass=x");
    expect(enderecoDaFoto("https://cdn.exemplo/a.jpg", "http://localhost:3489")).toBe("https://cdn.exemplo/a.jpg");
  });

  it("aparecem em serviço feito, problema relatado, confirmado e repassado; não antes nem em cancelado", () => {
    for (const s of ["servico_feito", "problema_relatado", "confirmado", "repassado"]) expect(COM_FOTOS.has(s)).toBe(true);
    for (const s of ["aguardando_resposta", "aceito", "recusado", "cancelado_cliente", "estornado"]) expect(COM_FOTOS.has(s)).toBe(false);
  });

  it("o histórico do Serviço feito diz quantas fotos vieram", () => {
    expect(textoDasFotos(undefined)).toBe("");
    expect(textoDasFotos(0)).toBe("");
    expect(textoDasFotos(1)).toBe(" e mandou 1 foto");
    expect(textoDasFotos(3)).toBe(" e mandou 3 fotos");
    const p = {
      status: "servico_feito", prazo_conferencia_em: "2026-12-21T16:00:00Z", pago_em: "2026-12-18T15:00:00Z", criado_em: "2026-12-18T14:50:00Z",
      profissional: { nome: "Adilson" }, itens: [], total_cobrado: 48.32,
      historico: [{ tipo: "servico_feito", autor: "profissional", em: "2026-12-18T16:00:00Z", dados: { quantidade_de_fotos: 3 } }],
    } as unknown as PedidoDoCliente;
    const feito = momentosDoPedido(p).find((m) => m.titulo === "Serviço feito");
    expect(feito?.texto).toContain("O Adilson marcou o serviço como feito e mandou 3 fotos. Você confere até");
  });
});
