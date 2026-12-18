import { describe, expect, it } from "vitest";
import { rotuloDaParcela, type Metodo } from "@/features/vitrine/cliente/Passos";

const m = (parcelas: number, total: number, parcela?: number): Metodo => ({ id: `c${parcelas}`, meio: "cartao", parcelas, parcela, total, desconto: 0, acrescimo: 0, rotulo: "" });

describe("Vitrine: rótulo das parcelas", () => {
  // reais() pode usar espaço fino ou não separável depois do R$: compara com espaços normais
  const plano = (x: string) => x.replace(/\s/g, " ");
  it("1x é à vista", () => expect(plano(rotuloDaParcela(m(1, 29.82)))).toBe("1x de R$ 29,82 à vista"));
  it("calcula a parcela quando o servidor não manda", () => expect(plano(rotuloDaParcela(m(2, 30.22)))).toBe("2x de R$ 15,11"));
  it("usa a parcela do servidor e mostra o total na lista", () => {
    const r = rotuloDaParcela(m(3, 30.22, 10.07), true);
    expect(r.startsWith("3x de R$")).toBe(true);
    expect(r).toContain("10,07");
    expect(r).toContain("total R$");
    expect(r).toContain("30,22");
  });
});
