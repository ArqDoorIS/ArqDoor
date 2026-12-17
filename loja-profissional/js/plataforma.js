// UTF-8
/**
 * Valores da plataforma: saem do código da ArqDoor, nunca dos dados da loja e nunca da IA.
 *
 * A taxa abaixo é só ilustrativa (a mesma R$ 3 do protótipo aprovado em 17/12/2026). O valor
 * real virá do cálculo que já existe no back-end (Pagar.me), como a proposta faz hoje
 * (decisão de 08/12/2026, itens 6 e 8: "a taxa e as contas sempre saem do código").
 */
export const TAXA_DO_PEDIDO_ILUSTRATIVA = 3;

/** Esta versão não cobra ninguém: os textos de demonstração aparecem na página. */
export const MODO_DEMONSTRACAO = true;

/** Chaves que nunca podem aparecer nos dados da loja (o validador recusa). */
export const CHAVES_DA_PLATAFORMA = Object.freeze(['taxa', 'taxaDoPedido', 'taxaArqdoor', 'total', 'comissao']);
