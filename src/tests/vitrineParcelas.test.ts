import { describe, expect, it } from "vitest";
import { rotuloDaParcela, totalDaOpcao, type Metodo } from "@/features/vitrine/cliente/Passos";
import { PARCELA_MINIMA, cabeNaParcelaMinima } from "@/features/vitrine/parcelas";

const m = (parcelas: number, total: number, parcela?: number): Metodo => ({ id: `c${parcelas}`, meio: "cartao", parcelas, parcela, total, desconto: 0, acrescimo: 0, rotulo: "" });

describe("Vitrine: rótulo das parcelas (18/12/2026, nada que sugira acréscimo)", () => {
  // reais() pode usar espaço fino ou não separável depois do R$: compara com espaços normais
  const plano = (x: string) => x.replace(/\s/g, " ");
  it("1x diz só 1x de R$ X", () => expect(plano(rotuloDaParcela(m(1, 29.82)))).toBe("1x de R$ 29,82"));
  it("calcula a parcela quando o servidor não manda", () => expect(plano(rotuloDaParcela(m(2, 30.22)))).toBe("2x de R$ 15,11"));
  it("usa a parcela do servidor e o rótulo não leva o total", () => expect(plano(rotuloDaParcela(m(3, 30.22, 10.07)))).toBe("3x de R$ 10,07"));
  it("o total fica à parte, para a lista aberta", () => expect(plano(totalDaOpcao(m(3, 30.22, 10.07)))).toBe("total R$ 30,22"));
  it("nenhum rótulo fala em acréscimo, juros ou à vista", () => {
    for (const x of [m(1, 29.82), m(2, 30.22), m(3, 30.22, 10.07)]) expect(`${rotuloDaParcela(x)} ${totalDaOpcao(x)}`).not.toMatch(/acr[ée]scimo|juros|à vista|sem /i);
  });
});

describe("Vitrine: parcela mínima (R$ 10 provisório)", () => {
  it("a constante é única e vale 10", () => expect(PARCELA_MINIMA).toBe(10));
  it("1x sempre passa, mesmo abaixo do mínimo", () => expect(cabeNaParcelaMinima(m(1, 6))).toBe(true));
  it("3x de 10,07 passa; 4x de 7,55 não", () => {
    expect(cabeNaParcelaMinima(m(3, 30.22, 10.07))).toBe(true);
    expect(cabeNaParcelaMinima(m(4, 30.22, 7.55))).toBe(false);
  });
  it("parcela exatamente no mínimo passa", () => expect(cabeNaParcelaMinima(m(2, 20, 10))).toBe(true));
});
