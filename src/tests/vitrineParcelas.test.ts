import { describe, expect, it } from "vitest";
import { linhaDoParcelamento, rotuloDaParcela, totalDaOpcao, type Metodo } from "@/features/vitrine/cliente/Passos";
import { DIVISAO_EXATA, PARCELA_MINIMA, cabeNaParcelaMinima, dividirEmParcelas, valorDaParcela } from "@/features/vitrine/parcelas";

const m = (parcelas: number, total: number, parcela?: number): Metodo => ({ id: `c${parcelas}`, meio: "cartao", parcelas, parcela, total, desconto: 0, rotulo: "" });

describe("Vitrine: rótulo das parcelas (18/12/2026, nada que sugira acréscimo)", () => {
  // reais() pode usar espaço fino ou não separável depois do R$: compara com espaços normais
  const plano = (x: string) => x.replace(/\s/g, " ");
  it("1x diz só 1x de R$ X", () => expect(plano(rotuloDaParcela(m(1, 29.82)))).toBe("1x de R$ 29,82"));
  it("calcula a parcela quando o servidor não manda", () => {
    expect(plano(rotuloDaParcela(m(2, 30.22)))).toBe("2x de R$ 15,11");
    expect(plano(rotuloDaParcela(m(3, 30.21)))).toBe("3x de R$ 10,07");
  });
  it("usa a parcela do servidor e o rótulo não leva o total", () => expect(plano(rotuloDaParcela(m(3, 30.22, 10.07)))).toBe("3x de R$ 10,07"));
  it("na lista: 3x de R$ X (total R$ Y); no 1x não repete o total", () => {
    expect(plano(`${rotuloDaParcela(m(3, 30.21, 10.07))} ${totalDaOpcao(m(3, 30.21, 10.07))}`)).toBe("3x de R$ 10,07 (total R$ 30,21)");
    expect(plano(`${rotuloDaParcela(m(2, 30.22, 15.11))} ${totalDaOpcao(m(2, 30.22, 15.11))}`)).toBe("2x de R$ 15,11 (total R$ 30,22)");
    expect(totalDaOpcao(m(1, 29.82))).toBe("");
  });
  it("nenhum rótulo fala em acréscimo, juros ou à vista", () => {
    for (const x of [m(1, 29.82), m(2, 30.22), m(3, 30.22, 10.07)]) expect(`${rotuloDaParcela(x)} ${totalDaOpcao(x)}`).not.toMatch(/acr[ée]scimo|juros|à vista|sem /i);
  });
});

describe("Vitrine: parcela mínima (R$ 10)", () => {
  it("a constante é única e vale 10", () => expect(PARCELA_MINIMA).toBe(10));
  it("1x sempre passa, mesmo abaixo do mínimo", () => expect(cabeNaParcelaMinima(m(1, 6))).toBe(true));
  it("3x de 10,07 passa; 4x de 7,55 não", () => {
    expect(cabeNaParcelaMinima(m(3, 30.22, 10.07))).toBe(true);
    expect(cabeNaParcelaMinima(m(4, 30.22, 7.55))).toBe(false);
  });
  it("parcela exatamente no mínimo passa", () => expect(cabeNaParcelaMinima(m(2, 20, 10))).toBe(true));
});

describe("Vitrine: centavos do parcelado (Rafael, 18/12/2026 15:36), mesma regra do servidor", () => {
  const soma = (d: ReturnType<typeof dividirEmParcelas>, n: number) => d.parcelaCentavos * (n - 1) + d.menorCentavos;
  it("o padrão é a divisão exata", () => expect(DIVISAO_EXATA).toBe(true));
  it("R$ 30,22 em 2x, 3x e 6x (divisão exata)", () => {
    expect(dividirEmParcelas(3022, 2)).toEqual({ totalCentavos: 3022, parcelaCentavos: 1511, menorCentavos: 1511, absorvidoCentavos: 0 });
    expect(dividirEmParcelas(3022, 3)).toEqual({ totalCentavos: 3021, parcelaCentavos: 1007, menorCentavos: 1007, absorvidoCentavos: 1 });
    expect(dividirEmParcelas(3022, 6)).toEqual({ totalCentavos: 3018, parcelaCentavos: 503, menorCentavos: 503, absorvidoCentavos: 4 });
  });
  it("total que não divide: R$ 100,05 em 2x, 3x e 6x", () => {
    expect(dividirEmParcelas(10005, 2)).toMatchObject({ totalCentavos: 10004, parcelaCentavos: 5002, absorvidoCentavos: 1 });
    expect(dividirEmParcelas(10005, 3)).toMatchObject({ totalCentavos: 10005, parcelaCentavos: 3335, absorvidoCentavos: 0 });
    expect(dividirEmParcelas(10005, 6)).toMatchObject({ totalCentavos: 10002, parcelaCentavos: 1667, absorvidoCentavos: 3 });
  });
  it("regra do item 3 (não exata): 3x de R$ 10,08 com a menor de R$ 10,06", () => {
    expect(dividirEmParcelas(3022, 3, false)).toEqual({ totalCentavos: 3022, parcelaCentavos: 1008, menorCentavos: 1006, absorvidoCentavos: 0 });
    expect(dividirEmParcelas(3022, 2, false)).toMatchObject({ parcelaCentavos: 1511, menorCentavos: 1511 });
    expect(dividirEmParcelas(3022, 6, false)).toMatchObject({ parcelaCentavos: 504, menorCentavos: 502 });
  });
  it("para qualquer total e n, nenhuma parcela passa da mostrada e a soma fecha", () => {
    for (let t = 2000; t < 2400; t += 1) for (let n = 2; n <= 6; n += 1) for (const exata of [true, false]) {
      const d = dividirEmParcelas(t, n, exata);
      expect(soma(d, n)).toBe(d.totalCentavos);
      expect(d.menorCentavos).toBeLessThanOrEqual(d.parcelaCentavos);
      expect(d.absorvidoCentavos).toBeLessThan(n);
      if (exata) expect(d.totalCentavos % n).toBe(0);
      else expect(d.totalCentavos).toBe(t);
    }
  });
  it("o piso usa a parcela mostrada: 3x de 10,07 passa, 4x de 7,55 não", () => {
    expect(valorDaParcela(30.22, 3)).toBe(10.07);
    expect(cabeNaParcelaMinima(m(3, 30.21))).toBe(true);
    expect(cabeNaParcelaMinima(m(4, 30.2))).toBe(false);
  });
});

describe("Vitrine: \"Em até Nx\" na opção do cartão (opção B, 18/12/2026 17:35)", () => {
  const pix: Metodo = { id: "pix", meio: "pix", parcelas: 1, total: 29.2, desconto: 0.62, rotulo: "Pix" };
  it("N é a maior opção oferecida (máximo do profissional limitado pelo piso)", () => expect(linhaDoParcelamento([pix, m(1, 29.82), m(2, 30.22, 15.11), m(3, 30.21, 10.07)])).toBe("Em até 3x"));
  it("só à vista: nenhuma linha", () => expect(linhaDoParcelamento([pix, m(1, 29.82)])).toBeNull());
});
