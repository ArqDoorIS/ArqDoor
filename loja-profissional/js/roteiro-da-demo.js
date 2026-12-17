// UTF-8
/**
 * Roteiro fixo da demonstração "montar a loja com a IA". Nenhuma IA é chamada: cada fala da
 * IA abaixo está no formato de schema/item-da-ia.schema.json, como a IA de Proposta
 * devolveria. Serve para ver o fluxo e para o teste provar que o roteiro fecha numa loja
 * publicável depois da conferência. Profissional fictício.
 */

/** O que vem da conta do profissional (não da IA): nome, profissão, foto. */
export function lojaVazia() {
  return {
    versao: 1,
    perfil: { nome: 'Carla M.', primeiroNome: 'Carla', artigo: 'a', profissao: 'Encanadora', especialidade: 'vazamentos e instalações', foto: null, banner: 'exemplo/banner-exemplo.svg' },
    atendimento: {},
    regras: {},
    servicoMaior: { exemplos: 'Troca de encanamento, reforma de banheiro, caixa-d\'água nova.' },
    itens: [],
  };
}

const item = (campos) => ({
  id: null, tipo: null, categoria: null, nome: null, descricaoCurta: null, descricaoLonga: null,
  preco: null, unidade: null, icone: null, opcionais: null, ditoPeloProfissional: [], ...campos,
});

export const DEMONSTRACAO = Object.freeze({
  passos: [
    { profissional: 'Quero montar minha loja na ArqDoor.',
      ia: { fala: 'Vamos montar item por item, e você confere cada um antes de publicar. Primeiro: em que bairros você atende em casa, até quantos km e em que horário?', pergunta: 'Bairros, raio e horário do serviço em casa', item: null, dadosDaLoja: null } },
    { profissional: 'Centro e Bela Vista, até 10 km, de segunda a sexta, 8h às 17h. Produto eu não vendo. Pedido mínimo 60 e visita 25.',
      ia: { fala: 'Anotado. Agora o primeiro serviço: qual é e quanto você cobra?', pergunta: 'Primeiro serviço e preço', item: null,
        dadosDaLoja: { servicoEmCasa: { bairros: ['Centro', 'Bela Vista'], area: null, raioKm: 10, horario: 'Seg a sex, 8h às 17h' }, entregaDeProdutos: null, pedidoMinimo: 60, visita: 25, ditoPeloProfissional: ['servicoEmCasa', 'pedidoMinimo', 'visita'] } } },
    { profissional: 'Desentupir pia, cobro 90.',
      ia: { fala: 'Montei "Desentupir pia" por R$ 90 o serviço. Escrevi a descrição e a categoria para você conferir. Tem algum adicional, como o ralo do banheiro junto?', pergunta: 'Adicionais do desentupimento', dadosDaLoja: null,
        item: item({ tipo: 'servico', categoria: 'Desentupimento', nome: 'Desentupir pia', descricaoCurta: 'Pia da cozinha ou do banheiro', descricaoLonga: 'Desentupo a pia com equipamento próprio, sem quebrar nada.\n\nIncluído: desmontar o sifão, desentupir, montar de novo e testar.', preco: 90, unidade: 'servico', icone: 'ferramenta', opcionais: [], ditoPeloProfissional: ['nome', 'preco'] }) } },
    { profissional: 'Ralo junto é mais 40 cada.',
      ia: { fala: 'Pus o opcional "Ralo do banheiro junto", + R$ 40 por unidade. Próximo serviço?', pergunta: 'Próximo serviço', dadosDaLoja: null,
        item: item({ id: 'desentupir-pia', opcionais: [{ id: null, nome: 'Ralo do banheiro junto', obs: null, preco: 40, precoDito: true, cobranca: 'por_unidade' }], ditoPeloProfissional: ['opcionais'] }) } },
    { profissional: 'Trocar torneira.',
      ia: { fala: 'Montei "Trocar torneira". Quanto você cobra por torneira?', pergunta: 'Preço da troca de torneira', dadosDaLoja: null,
        item: item({ tipo: 'servico', categoria: 'Torneiras', nome: 'Trocar torneira', descricaoCurta: 'Torneira de pia ou de tanque', preco: null, unidade: 'unidade', icone: 'ferramenta', opcionais: [], ditoPeloProfissional: ['nome'] }) } },
    { profissional: '50 cada.',
      ia: { fala: 'Pronto, R$ 50 por torneira. Mais algum?', pergunta: 'Mais um serviço?', dadosDaLoja: null,
        item: item({ id: 'trocar-torneira', preco: 50, ditoPeloProfissional: ['preco', 'unidade'] }) } },
    { profissional: 'Instalar chuveiro, 70. É isso por enquanto.',
      ia: { fala: 'Montei "Instalar chuveiro" por R$ 70. São 3 serviços. Confira cada um (o que eu escrevi está marcado) e toque em Publicar quando estiver tudo certo.', pergunta: null, dadosDaLoja: null,
        item: item({ tipo: 'servico', categoria: 'Chuveiro', nome: 'Instalar chuveiro', descricaoCurta: 'Chuveiro elétrico, com a fiação no lugar', preco: 70, unidade: 'unidade', icone: 'chuveiro', opcionais: [], ditoPeloProfissional: ['nome', 'preco'] }) } },
  ],
});
