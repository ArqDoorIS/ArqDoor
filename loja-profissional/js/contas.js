// UTF-8
/**
 * Contas do carrinho. Feitas em centavos inteiros para não errar com vírgula flutuante.
 * Puro, sem DOM: roda no node. A taxa entra como parâmetro, vinda de plataforma.js.
 */
const cent = (v) => Math.round(Number(v || 0) * 100);
const reais = (c) => c / 100;

/**
 * Valor de uma linha: preço x quantidade, mais cada opcional marcado
 * (por unidade multiplica pela quantidade; por pedido entra uma vez).
 * @param {object} item  item da loja
 * @param {number} qtd
 * @param {string[]} opcionaisMarcados ids dos opcionais marcados
 */
export function valorDaLinha(item, qtd, opcionaisMarcados = []) {
  const q = Math.max(0, Math.floor(Number(qtd) || 0));
  if (!q) return 0;
  const marcados = (item.opcionais || []).filter((o) => opcionaisMarcados.includes(o.id));
  const extra = marcados.reduce((s, o) => s + cent(o.preco) * (o.cobranca === 'por_unidade' ? q : 1), 0);
  return reais(cent(item.preco) * q + extra);
}

/**
 * Totais do pedido. carrinho = { [itemId]: { qtd, opcionais: [ids] } }.
 * Visita entra uma vez quando há qualquer item; a taxa vem do código da plataforma.
 */
export function totais(loja, carrinho, taxa) {
  let servicos = 0, produtos = 0, quantidade = 0;
  for (const it of loja.itens || []) {
    const c = carrinho[it.id];
    if (!c || !c.qtd) continue;
    const v = cent(valorDaLinha(it, c.qtd, c.opcionais || []));
    if (it.tipo === 'servico') servicos += v; else produtos += v;
    quantidade += c.qtd;
  }
  const subtotal = servicos + produtos;
  const visita = quantidade ? cent(loja.regras?.visita) : 0;
  // Quem paga a taxa é escolha do profissional (regras.taxaPagaPor, padrão "cliente"), como
  // no taxa_paga_por da proposta: com "profissional", o cliente não vê a linha e a taxa sai
  // do que ele recebe. O valor da taxa vem de fora (código da plataforma), nunca dos dados.
  const taxaC = quantidade ? cent(taxa) : 0;
  const clientePaga = (loja.regras?.taxaPagaPor || 'cliente') === 'cliente';
  const faltaMinimo = Math.max(0, cent(loja.regras?.pedidoMinimo) - subtotal);
  return {
    quantidade,
    servicos: reais(servicos),
    produtos: reais(produtos),
    subtotal: reais(subtotal),
    visita: reais(visita),
    taxa: reais(taxaC),
    taxaNoTotalDoCliente: clientePaga,
    total: reais(subtotal + visita + (clientePaga ? taxaC : 0)),
    profissionalRecebe: reais(subtotal + visita - (clientePaga ? 0 : taxaC)),
    faltaMinimo: reais(faltaMinimo),
  };
}
