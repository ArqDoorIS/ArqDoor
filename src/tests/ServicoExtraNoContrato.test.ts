/**
 * Serviço extra no contrato (Rafael, 07/12/2026): os modais de proposta e contrato (Negócios, Perfil
 * e Cliente) mostram o que é, o valor, se foi pago e se foi repassado. Dados de teste.
 */
import { describe, expect, it } from "vitest";
import { contratoDoServidor, situacaoDoExtra } from "@/features/admin/remake/dados/detalhes";

const extra = (o: Record<string, unknown>) => ({ id: 1, titulo: "Extra de teste", descricao: "Descrição de teste", valor: 200, total: 210, taxa: 10, status: "PAID", pago: true, revertido: false, pago_em: "2026-12-02T10:00:00Z", repassado: false, repasse: null, criado_em: "2026-12-01T10:00:00Z", ...o });
const contrato = (extras: unknown[]) => ({ id: 77, status: "Em andamento", total_price: 1000, created_at: "2026-12-01T09:00:00Z", provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" }, steps: [], groups: [], reclamacoes: [], extras });

describe("serviço extra no contrato", () => {
  it("o contrato do servidor traz o extra com valor, pago e repassado", () => {
    const P = contratoDoServidor(contrato([extra({}), extra({ id: 2, titulo: "Outro extra", repassado: true, repasse: { feito_em: "2026-12-03T10:00:00Z", pagarme_operacao_id: "tr_teste1", autor: "Equipe Teste" } })]), null);
    expect(P.extras).toHaveLength(2);
    expect(P.extras[0][0]).toBe("Extra de teste");
    expect(P.extras[0][1]).toBe(200);
    const a = situacaoDoExtra(P.extras[0]);
    expect(a.st).toBe("Pago · repasse a registrar");
    expect(a.sub).toContain("Descrição de teste");
    expect(a.sub).toMatch(/o cliente paga R\$\s210/);
    const b = situacaoDoExtra(P.extras[1]);
    expect(b.st).toBe("Pago e repassado");
    expect(b.sub).toContain("tr_teste1");
    expect(b.sub).toContain("Equipe Teste");
  });

  it("aguardando, recusado e estornado não contam no valor do contrato", () => {
    const P = contratoDoServidor(contrato([
      extra({ status: "PENDING", pago: false, pago_em: null }),
      extra({ status: "REFUSED", pago: false, pago_em: null }),
      extra({ status: "PAID", pago: false, revertido: true }),
    ]), null);
    const S = P.extras.map(situacaoDoExtra);
    expect(S.map((s) => s.st)).toEqual(["Aguardando o cliente aceitar", "Recusado pelo cliente", "Pagamento estornado ou contestado"]);
    expect(S.map((s) => s.conta)).toEqual([true, false, false]);
  });

  it("a tupla do protótipo continua com o texto de antes", () => {
    const s = situacaoDoExtra(["Massa corrida", 600, "Cliente Exemplo", "28/11 16:20"]);
    expect(s.st).toBe("Extra");
    expect(s.sub).toContain("Pedida por Cliente Exemplo");
  });
});
