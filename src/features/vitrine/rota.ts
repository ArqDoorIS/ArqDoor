/**
 * Endereços da Vitrine no site (17/12/2026):
 *   /<nome>-<código>         a Vitrine do profissional (ex.: /adilson-7k2m9x)
 *   /vitrine/pedido/<código> o acompanhamento do pedido pelo cliente (e /pedido-da-vitrine/<código>)
 *
 * O código tem 6 caracteres do alfabeto sem 0, o, 1, l e i, com pelo menos um número e uma
 * letra (backend: services/vitrine/linkDaVitrine.js). Nenhuma rota do site tem esse formato;
 * o teste src/tests/vitrineRota.test.ts falha se uma rota nova casar com ele.
 */
// o nome é o do perfil inteiro, até 6 palavras (ajuste 7 do Rafael, 18/12/2026); o código decide
const RE_ENDERECO = /^\/([a-z]{2,20}(?:-[a-z]{1,20}){0,5})-([2-9a-hjkmnp-z]{6})\/?$/;

/** O endereço da Vitrine ("adilson-7k2m9x") se o caminho for de uma, senão null. */
export function enderecoDaVitrine(caminho: string): string | null {
  const m = caminho.toLowerCase().match(RE_ENDERECO);
  if (!m) return null;
  const codigo = m[2];
  if (!/[2-9]/.test(codigo) || !/[a-z]/.test(codigo)) return null;
  return `${m[1]}-${codigo}`;
}

// /pedido-da-vitrine/<código> é o endereço das notificações (o mesmo do app)
export const ehPedidoDaVitrine = (caminho: string) => /^\/(vitrine\/pedido|pedido-da-vitrine)\/[a-z0-9]{6,24}\/?$/i.test(caminho);

/** Páginas da Vitrine: públicas, sem a navbar do site e sem as janelas de completar perfil. */
export const ehPaginaDaVitrine = (caminho: string) => enderecoDaVitrine(caminho) != null || ehPedidoDaVitrine(caminho);
