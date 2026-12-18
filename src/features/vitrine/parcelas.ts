/**
 * Parcela mínima da Vitrine (pedido do Rafael, 18/12/2026): a opção Nx só aparece se cada
 * parcela for de pelo menos este valor, em reais. R$ 10 decidido pelo Rafael em 18/12/2026.
 * O servidor aplica a mesma regra (PARCELA_MINIMA_CENTAVOS em precoDaVitrine.js); aqui é a
 * segunda trava, para a tela nunca mostrar uma opção que o servidor recusaria.
 */
export const PARCELA_MINIMA = 10;

/** valor de cada parcela, em reais: o do servidor ou a divisão para baixo ao centavo */
export const valorDaParcela = (total: number, parcelas: number, parcela?: number) =>
  parcelas <= 1 ? total : parcela ?? Math.floor((total * 100) / parcelas) / 100;

/** a opção Nx (N > 1) só passa com parcela de pelo menos PARCELA_MINIMA; o 1x sempre passa */
export const cabeNaParcelaMinima = (o: { parcelas: number; total: number; parcela?: number }, minima = PARCELA_MINIMA) =>
  o.parcelas <= 1 || valorDaParcela(o.total, o.parcelas, o.parcela) >= minima;
