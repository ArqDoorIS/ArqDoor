/**
 * Título do cartão de pagamento: "Pagamento 1 · Casa". Quando o nome já é "Pagamento 1" (o
 * padrão), sai só ele; antes saía "Pagamento 1 · Pagamento 1" (QA, 01/12/2026).
 */
export function tituloDoPagamento(indice: number, nome?: string | null): string {
  const base = `Pagamento ${indice + 1}`;
  const n = String(nome ?? "").trim();
  if (!n) return base;
  if (/^pagamento(\s+\d+)?$/i.test(n)) return n.toLowerCase() === "pagamento" ? base : n;
  return `${base} · ${n}`;
}
