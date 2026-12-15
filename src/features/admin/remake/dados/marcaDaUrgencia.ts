/**
 * Chave das urgências calculadas pelo painel (Visão geral), lote 2 da validação do admin, E6
 * (15/12/2026).
 *
 * Antes a chave era "tipo:quantidade": "1 denúncia aberta" resolvida no dia 1 fazia uma denúncia
 * nova no dia 20 (de novo 1) nascer resolvida. Agora a chave leva também uma marca dos itens
 * abertos (ids ou chaves que a API manda). Muda qualquer item, muda a chave, e a urgência volta
 * aberta, como já voltava quando a contagem mudava.
 *
 * Sem itens (API antiga, que ainda não manda os ids), a chave fica "tipo:quantidade", igual à de
 * antes: as já resolvidas continuam resolvidas.
 */
export function marcaDosItens(itens?: ReadonlyArray<string | number | null | undefined> | null): string {
  const lista = Array.from(new Set((itens ?? []).filter((x) => x !== null && x !== undefined && x !== "").map(String))).sort();
  if (!lista.length) return "";
  let h = 5381;
  const texto = lista.join(",");
  for (let i = 0; i < texto.length; i += 1) h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function chaveDaUrgencia(tipo: string, qtd: number, itens?: ReadonlyArray<string | number | null | undefined> | null): string {
  const marca = marcaDosItens(itens);
  return tipo + ":" + qtd + (marca ? ":" + marca : "");
}
