/**
 * Parcela mínima da Vitrine (pedido do Rafael, 18/12/2026): a opção Nx só aparece se cada
 * parcela for de pelo menos este valor, em reais. R$ 10 decidido pelo Rafael em 18/12/2026.
 * O servidor aplica a mesma regra (PARCELA_MINIMA_CENTAVOS em precoDaVitrine.js); aqui é a
 * segunda trava, para a tela nunca mostrar uma opção que o servidor recusaria.
 */
export const PARCELA_MINIMA = 10;

/**
 * Centavos do parcelado (Rafael, 18/12/2026 15:36): o cliente nunca paga uma parcela maior do que
 * a que viu. A mesma regra de services/vitrine/precoDaVitrine.js (dividirEmParcelas), que é a fonte
 * do valor cobrado; aqui só para a tela e os testes:
 *   exata (padrão)  o total desce ao múltiplo de n; todas as parcelas iguais à mostrada; a ArqDoor
 *                   absorve a sobra (até n menos 1 centavos). R$ 30,22 em 3x: 3x de R$ 10,07, total R$ 30,21.
 *   não exata       parcela mostrada para cima; a que absorve a diferença sai menor.
 *                   R$ 30,22 em 3x: 3x de R$ 10,08, a menor R$ 10,06, total R$ 30,22.
 * O piso de R$ 10 é conferido sempre contra a parcela mostrada.
 */
export const DIVISAO_EXATA = true;

export function dividirEmParcelas(totalCentavos: number, n: number, exata = DIVISAO_EXATA) {
  const t = Math.round(totalCentavos);
  if (!(n > 1)) return { totalCentavos: t, parcelaCentavos: t, menorCentavos: t, absorvidoCentavos: 0 };
  if (exata) {
    const parcela = Math.floor(t / n);
    return { totalCentavos: parcela * n, parcelaCentavos: parcela, menorCentavos: parcela, absorvidoCentavos: t - parcela * n };
  }
  const parcela = Math.ceil(t / n);
  return { totalCentavos: t, parcelaCentavos: parcela, menorCentavos: t - parcela * (n - 1), absorvidoCentavos: 0 };
}

/** valor de cada parcela mostrada, em reais: o do servidor ou a mesma divisão do servidor */
export const valorDaParcela = (total: number, parcelas: number, parcela?: number) =>
  parcelas <= 1 ? total : parcela ?? dividirEmParcelas(Math.round(total * 100), parcelas).parcelaCentavos / 100;

/** a opção Nx (N > 1) só passa com parcela de pelo menos PARCELA_MINIMA; o 1x sempre passa */
export const cabeNaParcelaMinima = (o: { parcelas: number; total: number; parcela?: number }, minima = PARCELA_MINIMA) =>
  o.parcelas <= 1 || valorDaParcela(o.total, o.parcelas, o.parcela) >= minima;
