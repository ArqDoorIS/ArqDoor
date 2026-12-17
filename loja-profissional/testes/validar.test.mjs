// Rodar: node --test loja-profissional/testes/   (node 20 ou mais, sem dependência)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validarItem, validarLoja, conferirRespostaDaIA, aplicarItemDaIA, aplicarRespostaDaIA, marcarConferido, pendenciasPorItem, versaoPublica, mudarEstado, editarItem } from '../js/validar.js';
import { valorDaLinha, totais } from '../js/contas.js';
import { brl, textoServicoEmCasa, textoEntrega, listaEmTexto, contaDeExemplo } from '../js/formato.js';
import { TAXA_DO_PEDIDO_ILUSTRATIVA } from '../js/plataforma.js';
import { DEMONSTRACAO, lojaVazia } from '../js/roteiro-da-demo.js';

const aqui = (p) => fileURLToPath(new URL(p, import.meta.url));
const exemplo = () => JSON.parse(readFileSync(aqui('../exemplo/adilson.json'), 'utf8'));
const msgs = (r) => r.pendencias.map((p) => p.mensagem);
const tipos = (r) => r.pendencias.map((p) => p.tipo);

test('o exemplo do Adilson está completo e pode ser publicado', () => {
  const r = validarLoja(exemplo());
  assert.deepEqual(r.pendencias, []);
  assert.equal(r.ok, true);
  assert.equal(r.podePublicar, true);
});

test('item sem preço: "Falta: preço", nunca valor inventado', () => {
  const it = { ...exemplo().itens[0], preco: null };
  const r = validarItem(it);
  assert.equal(r.ok, true);
  assert.equal(r.podePublicar, false);
  assert.ok(msgs(r).includes('Falta: preço'));
});

test('preço zero conta como falta, negativo e com 3 casas são inválidos', () => {
  const base = exemplo().itens[0];
  assert.ok(msgs(validarItem({ ...base, preco: 0 })).includes('Falta: preço'));
  assert.equal(validarItem({ ...base, preco: -5 }).ok, false);
  assert.equal(validarItem({ ...base, preco: 10.555 }).ok, false);
  assert.equal(validarItem({ ...base, preco: '30' }).ok, false);
  assert.equal(validarItem({ ...base, preco: 29.9 }).ok, true);
});

test('campos obrigatórios que faltam aparecem um a um, com nome claro', () => {
  const r = validarItem({ id: 'x', opcionais: [], conferencia: { origem: 'profissional', conferido: true, camposSugeridos: [] } });
  assert.deepEqual(new Set(tipos(r)), new Set(['falta']));
  for (const m of ['Falta: tipo (serviço ou produto)', 'Falta: nome', 'Falta: categoria', 'Falta: descrição curta', 'Falta: preço', 'Falta: unidade (por unidade, por metro...)']) {
    assert.ok(msgs(r).includes(m), m);
  }
});

test('unidade, tipo, ícone e id fora da lista são inválidos', () => {
  const base = exemplo().itens[0];
  assert.equal(validarItem({ ...base, unidade: 'kg' }).ok, false);
  assert.equal(validarItem({ ...base, tipo: 'pacote' }).ok, false);
  assert.equal(validarItem({ ...base, icone: 'foguete' }).ok, false);
  assert.equal(validarItem({ ...base, id: 'Com Espaço' }).ok, false);
});

test('opcional sem preço ou sem cobrança fica "Falta", com o nome do opcional', () => {
  const base = exemplo().itens[0];
  const r = validarItem({ ...base, opcionais: [{ id: 'a', nome: 'Caixinha', preco: null, cobranca: null }] });
  assert.ok(msgs(r).includes('Falta: preço do opcional "Caixinha"'));
  assert.ok(msgs(r).includes('Falta: se o opcional "Caixinha" é por unidade ou por pedido'));
});

test('item da IA não conferido fica "a confirmar" e não publica; conferido publica', () => {
  const base = exemplo().itens[0];
  const it = { ...base, conferencia: { origem: 'ia', conferido: false, camposSugeridos: ['descricaoCurta', 'icone'] } };
  const r = validarItem(it);
  assert.equal(r.ok, true);
  assert.equal(r.podePublicar, false);
  assert.deepEqual(msgs(r), ['A confirmar: descrição curta, ícone sugerido pela IA']);
  assert.equal(validarItem({ ...it, conferencia: { ...it.conferencia, conferido: true } }).podePublicar, true);
});

test('preço marcado como sugestão da IA é inválido', () => {
  const base = exemplo().itens[0];
  const r = validarItem({ ...base, conferencia: { origem: 'ia', conferido: true, camposSugeridos: ['preco'] } });
  assert.equal(r.ok, false);
  assert.match(msgs(r).join(' '), /preço não pode ser sugestão da IA/);
});

test('taxa ou total nos dados da loja é recusado, em qualquer lugar', () => {
  const l1 = { ...exemplo(), taxa: 3 };
  assert.equal(validarLoja(l1).ok, false);
  const l2 = exemplo();
  l2.regras.total = 100;
  assert.equal(validarLoja(l2).ok, false);
  const l3 = exemplo();
  l3.itens[0].taxaDoPedido = 3;
  const r3 = validarLoja(l3);
  assert.equal(r3.ok, false);
  assert.equal(r3.pendencias.filter((p) => p.caminho === 'itens[0].taxaDoPedido').length, 1, 'aponta uma vez só');
});

test('loja: perfil, zonas e regras que faltam', () => {
  const l = exemplo();
  delete l.perfil.profissao;
  delete l.atendimento.entregaDeProdutos;
  delete l.regras.visita;
  const r = validarLoja(l);
  assert.equal(r.podePublicar, false);
  assert.ok(msgs(r).includes('Falta: profissão'));
  assert.ok(msgs(r).includes('Falta: zona "Entrega de produtos" (área e prazo) para este produto'));
  assert.ok(msgs(r).includes('Falta: visita e deslocamento (pode ser 0)'));
});

test('loja sem produtos não exige zona de entrega; pedido mínimo zero vale', () => {
  const l = exemplo();
  l.itens = l.itens.filter((i) => i.tipo === 'servico');
  delete l.atendimento.entregaDeProdutos;
  l.regras.pedidoMinimo = 0;
  assert.equal(validarLoja(l).podePublicar, true);
});

test('loja sem itens, id repetido e versão errada', () => {
  assert.ok(msgs(validarLoja({ ...exemplo(), itens: [] })).includes('Falta: pelo menos um item aprovado'));
  const l = exemplo();
  l.itens[1].id = l.itens[0].id;
  assert.equal(validarLoja(l).ok, false);
  assert.equal(validarLoja({ ...exemplo(), versao: 2 }).ok, false);
});

test('foto só aceita https ou arquivo de imagem (nada de javascript:)', () => {
  const l = exemplo();
  l.perfil.foto = 'javascript:alert(1)';
  assert.equal(validarLoja(l).ok, false);
  l.perfil.foto = 'https://exemplo.com/a.jpg';
  assert.equal(validarLoja(l).ok, true);
});

test('pendenciasPorItem agrupa pelo id', () => {
  const l = exemplo();
  l.itens[2].preco = null;
  const g = pendenciasPorItem(l);
  assert.deepEqual(Object.keys(g), [l.itens[2].id]);
});

// ---- ponte com a IA ----

test('conferirRespostaDaIA devolve a IA quando ela põe preço que ele não disse', () => {
  const r = { fala: 'ok', pergunta: null, item: { id: null, tipo: 'servico', nome: 'Trocar tomada', preco: 30, ditoPeloProfissional: ['nome'], opcionais: [] } };
  assert.match(conferirRespostaDaIA(r), /Preço só entra se o profissional disse/);
  assert.equal(conferirRespostaDaIA({ ...r, item: { ...r.item, ditoPeloProfissional: ['nome', 'preco'] } }), null);
});

test('conferirRespostaDaIA recusa taxa e unidade desconhecida; "falta" não volta', () => {
  assert.match(conferirRespostaDaIA({ fala: 'x', item: null, taxa: 3 }), /taxa/);
  assert.match(conferirRespostaDaIA({ fala: 'x', item: { unidade: 'kg', opcionais: [] } }), /unidade/);
  assert.equal(conferirRespostaDaIA({ fala: 'Qual o preço?', item: { nome: 'Chuveiro', preco: null, opcionais: [], ditoPeloProfissional: ['nome'] } }), null);
});

test('dados da loja só entram ditos: visita não dita é recusada e ignorada', () => {
  const r = { fala: 'x', item: null, dadosDaLoja: { servicoEmCasa: null, entregaDeProdutos: null, pedidoMinimo: null, visita: 30, ditoPeloProfissional: [] } };
  assert.match(conferirRespostaDaIA(r), /visita só entra/);
  assert.equal(aplicarRespostaDaIA(lojaVazia(), r).loja.regras.visita, undefined);
});

test('aplicarItemDaIA: id do código, preço não dito descartado, campos sugeridos marcados', () => {
  const vazia = lojaVazia();
  const { loja, id } = aplicarItemDaIA(vazia, { item: { id: null, tipo: 'servico', categoria: 'Chuveiro', nome: 'Instalar chuveiro', descricaoCurta: 'Com a fiação no lugar', descricaoLonga: null, preco: 80, unidade: 'unidade', icone: 'chuveiro', opcionais: [], ditoPeloProfissional: ['nome', 'categoria'] } });
  assert.equal(id, 'instalar-chuveiro');
  const it = loja.itens[0];
  assert.equal(it.preco, null);
  assert.deepEqual(new Set(it.conferencia.camposSugeridos), new Set(['descricaoCurta', 'unidade', 'icone', 'opcionais']));
  assert.equal(it.conferencia.origem, 'ia');
  assert.equal(it.conferencia.conferido, false);
  assert.equal(vazia.itens.length, 0, 'não muda o objeto recebido');
  const m = msgs(validarItem(it));
  assert.ok(m.includes('Falta: preço'));
  assert.ok(m.some((x) => x.startsWith('A confirmar:')));
});

test('aplicarItemDaIA atualiza o mesmo item quando ele diz o preço depois', () => {
  let { loja, id } = aplicarItemDaIA(lojaVazia(), { item: { id: null, tipo: 'servico', categoria: 'Chuveiro', nome: 'Instalar chuveiro', descricaoCurta: 'x', preco: null, unidade: 'unidade', opcionais: [], ditoPeloProfissional: ['nome', 'categoria', 'descricaoCurta', 'unidade', 'opcionais'] } });
  ({ loja } = aplicarItemDaIA(loja, { item: { id, preco: 60, opcionais: null, ditoPeloProfissional: ['preco'] } }));
  assert.equal(loja.itens.length, 1);
  assert.equal(loja.itens[0].preco, 60);
  assert.deepEqual(loja.itens[0].conferencia.camposSugeridos, []);
  loja = marcarConferido(loja, id);
  assert.equal(validarItem(loja.itens[0]).podePublicar, true);
});

test('opcional com preço não dito fica sem preço', () => {
  const { loja } = aplicarItemDaIA(lojaVazia(), { item: { nome: 'Tomada', tipo: 'servico', opcionais: [{ id: null, nome: 'Tomada 20A', obs: null, preco: 10, precoDito: false, cobranca: 'por_unidade' }], ditoPeloProfissional: [] } });
  assert.equal(loja.itens[0].opcionais[0].preco, null);
});

test('o roteiro da demonstração termina numa loja que pode ser publicada', () => {
  let loja = lojaVazia();
  for (const passo of DEMONSTRACAO.passos) {
    if (passo.ia) {
      assert.equal(conferirRespostaDaIA(passo.ia), null, `passo ${passo.ia.fala}`);
      ({ loja } = aplicarRespostaDaIA(loja, passo.ia));
    }
  }
  assert.equal(loja.regras.visita, 25);
  assert.equal(validarLoja(loja).ok, true);
  for (const it of loja.itens) loja = marcarConferido(loja, it.id);
  const r = validarLoja(loja);
  assert.deepEqual(r.pendencias, []);
});

// ---- contas e textos ----

test('contas iguais ao protótipo: 3 tomadas = R$ 90, total R$ 113 com visita e taxa do código', () => {
  const l = exemplo();
  const t = totais(l, { tomada: { qtd: 3, opcionais: [] } }, TAXA_DO_PEDIDO_ILUSTRATIVA);
  assert.equal(t.servicos, 90);
  assert.equal(t.total, 113);
  assert.equal(t.faltaMinimo, 0);
});

test('opcional por unidade multiplica, por pedido entra uma vez; centavos sem erro', () => {
  const it = exemplo().itens.find((i) => i.id === 'ponto-de-luz');
  assert.equal(valorDaLinha(it, 3, ['ponto-novo', 'teto-alto']), 3 * 25 + 3 * 40 + 20);
  assert.equal(valorDaLinha({ preco: 0.1, opcionais: [] }, 3), 0.3);
  const t = totais(exemplo(), {}, 3);
  assert.equal(t.total, 0, 'carrinho vazio não cobra visita nem taxa');
});

test('textos das zonas e do preço', () => {
  const l = exemplo();
  assert.equal(textoServicoEmCasa(l.atendimento.servicoEmCasa), 'Centro, Jardim América e Vila Nova · até 8 km');
  assert.equal(textoEntrega(l.atendimento.entregaDeProdutos), 'Toda a cidade · até 20 km');
  assert.equal(listaEmTexto(['A']), 'A');
  assert.equal(brl(30), 'R$ 30');
  assert.equal(brl(29.9), 'R$ 29,90');
  assert.equal(brl(1500), 'R$ 1.500');
});

// ---- schemas ----
import { conferir, problemasDoEstrito } from './mini-schema.mjs';
const schema = (n) => JSON.parse(readFileSync(aqui(`../schema/${n}`), 'utf8'));

test('o exemplo do Adilson segue o loja.schema.json', () => {
  assert.deepEqual(conferir(schema('loja.schema.json'), exemplo()), []);
});

test('loja.schema.json recusa taxa e item sem conferência', () => {
  assert.ok(conferir(schema('loja.schema.json'), { ...exemplo(), taxa: 3 }).length > 0);
  const l = exemplo();
  delete l.itens[0].conferencia;
  assert.ok(conferir(schema('loja.schema.json'), l).length > 0);
});

test('item-da-ia.schema.json serve para o modo estrito e cada fala do roteiro segue ele', () => {
  const s = schema('item-da-ia.schema.json');
  assert.deepEqual(problemasDoEstrito(s), []);
  for (const passo of DEMONSTRACAO.passos) assert.deepEqual(conferir(s, passo.ia), [], passo.ia.fala);
  assert.ok(conferir(s, { ...DEMONSTRACAO.passos[0].ia, taxa: 3 }).length > 0, 'taxa é campo a mais');
});

// ---- segunda rodada: disponibilizar, parecer do CPO, pagamento ----

test('publicar libera só os itens aprovados; o resto fica em rascunho e fora do link', () => {
  const l = exemplo();
  l.itens[0].preco = null;
  l.itens[1].conferencia = { origem: 'ia', conferido: false, camposSugeridos: ['descricaoCurta'] };
  const r = validarLoja(l);
  assert.equal(r.podePublicar, true);
  assert.deepEqual(r.itensEmRascunho, [l.itens[0].id, l.itens[1].id]);
  const pub = versaoPublica(l, r);
  assert.equal(pub.itens.length, l.itens.length - 2);
  assert.ok(pub.itens.every((i) => !('conferencia' in i)), 'o cliente não recebe as marcas de conferência');
});

test('sem nenhum item aprovado não publica', () => {
  const l = exemplo();
  l.itens = l.itens.map((i) => ({ ...i, conferencia: { ...i.conferencia, conferido: false } }));
  const r = validarLoja(l);
  assert.equal(r.podePublicar, false);
  assert.ok(r.pendenciasDaLoja.some((x) => x.mensagem === 'Falta: pelo menos um item aprovado'));
});

test('item do próprio profissional também precisa ser aprovado', () => {
  const it = { ...exemplo().itens[0], conferencia: { origem: 'profissional', conferido: false, camposSugeridos: [] } };
  assert.deepEqual(msgs(validarItem(it)), ['A confirmar: aprove o item como o cliente vai ver']);
});

test('produto sem zona de entrega fica em rascunho; serviço sem "Serviço em casa" também', () => {
  const l = exemplo();
  delete l.atendimento.entregaDeProdutos;
  const r = validarLoja(l);
  assert.equal(r.podePublicar, true, 'os serviços publicam');
  const produtos = l.itens.filter((i) => i.tipo === 'produto').map((i) => i.id);
  assert.deepEqual(r.itensEmRascunho, produtos);
  const l2 = exemplo();
  delete l2.atendimento.servicoEmCasa;
  const r2 = validarLoja(l2);
  assert.deepEqual(r2.itensAprovados, produtos);
  assert.ok(msgs(r2).includes('Falta: zona "Serviço em casa" (bairros, raio e horário) para este serviço'));
});

test('editar o preço de item publicado devolve o item para conferência e o tira do link', () => {
  let l = exemplo();
  l = editarItem(l, 'tomada', { preco: 35 });
  assert.equal(l.itens[0].preco, 35);
  assert.equal(l.itens[0].conferencia.conferido, false);
  assert.ok(!versaoPublica(l).itens.some((i) => i.id === 'tomada'));
  l = marcarConferido(l, 'tomada');
  assert.ok(versaoPublica(l).itens.some((i) => i.id === 'tomada'));
});

test('editar opcional ou unidade também volta para conferência; editar texto não', () => {
  const base = exemplo();
  assert.equal(editarItem(base, 'tomada', { unidade: 'ponto' }).itens[0].conferencia.conferido, false);
  const op = structuredClone(base.itens[0].opcionais); op[0].preco = 12;
  assert.equal(editarItem(base, 'tomada', { opcionais: op }).itens[0].conferencia.conferido, false);
  const l = { ...base, itens: [{ ...base.itens[0], conferencia: { origem: 'ia', conferido: true, camposSugeridos: ['descricaoCurta'] } }] };
  const e = editarItem(l, 'tomada', { descricaoCurta: 'Do jeito que eu falo' });
  assert.equal(e.itens[0].conferencia.conferido, true);
  assert.deepEqual(e.itens[0].conferencia.camposSugeridos, [], 'o que ele escreveu deixa de ser sugestão');
  assert.equal(editarItem(base, 'tomada', { preco: 30 }).itens[0].conferencia.conferido, true, 'mesmo preço não conta como mudança');
});

test('estados: rascunho → publicada ↔ pausada; publicar exige podePublicar', () => {
  const agora = '2026-12-17T15:00:00.000Z';
  const rasc = { ...exemplo(), estado: 'rascunho', publicadaEm: null };
  let r = mudarEstado(rasc, 'publicada', agora);
  assert.equal(r.erro, null);
  assert.equal(r.loja.estado, 'publicada');
  assert.equal(r.loja.publicadaEm, agora);
  r = mudarEstado(r.loja, 'pausada', '2026-12-18T10:00:00.000Z');
  assert.equal(r.loja.estado, 'pausada');
  r = mudarEstado(r.loja, 'publicada', '2026-12-19T10:00:00.000Z');
  assert.equal(r.loja.estado, 'publicada');
  assert.equal(r.loja.publicadaEm, agora, 'a primeira publicação fica');
  assert.match(mudarEstado(rasc, 'pausada').erro, /Não dá para ir/);
  const semItem = { ...rasc, itens: [] };
  assert.match(mudarEstado(semItem, 'publicada').erro, /pelo menos um item aprovado/);
  const pausadaQuebrada = { ...exemplo(), estado: 'pausada', apelido: null };
  assert.ok(mudarEstado(pausadaQuebrada, 'publicada').erro, 'voltar de pausada confere de novo');
});

test('estado e link: obrigatórios e no formato', () => {
  assert.ok(msgs(validarLoja({ ...exemplo(), estado: undefined })).some((m) => m.startsWith('Falta: estado')));
  assert.equal(validarLoja({ ...exemplo(), estado: 'apagada' }).ok, false);
  assert.ok(msgs(validarLoja({ ...exemplo(), apelido: '' })).some((m) => m.startsWith('Falta: endereço da loja')));
  assert.equal(validarLoja({ ...exemplo(), apelido: 'Com Espaço' }).ok, false);
});

test('"depende": o serviço vai para Pedir orçamento, sem preço', () => {
  const r = { fala: 'Fica em Pedir orçamento.', pergunta: null, item: null, dadosDaLoja: null, orcamento: { servico: 'Troca de encanamento' } };
  assert.equal(conferirRespostaDaIA(r), null);
  let { loja } = aplicarRespostaDaIA(lojaVazia(), r);
  ({ loja } = aplicarRespostaDaIA(loja, { ...r, orcamento: { servico: 'troca de encanamento' } }));
  assert.deepEqual(loja.servicoMaior.servicos, ['Troca de encanamento'], 'sem repetir');
  assert.equal(loja.itens.length, 0);
  const comPreco = { ...r, item: { nome: 'Troca de encanamento', preco: 500, opcionais: [], ditoPeloProfissional: ['preco'] } };
  assert.match(conferirRespostaDaIA(comPreco), /Pedir orçamento/);
});

test('a IA não fala da taxa nem chama a loja de catálogo', () => {
  const base = { pergunta: null, item: null, dadosDaLoja: null, orcamento: null };
  assert.match(conferirRespostaDaIA({ ...base, fala: 'A taxa da ArqDoor é pequena.' }), /taxa/);
  assert.match(conferirRespostaDaIA({ ...base, fala: 'Vou pôr no seu catálogo.' }), /loja/);
  assert.equal(conferirRespostaDaIA({ ...base, fala: 'Vou pôr na sua loja.' }), null);
});

test('quem paga a taxa: profissional tira a linha do cliente e desconta do que ele recebe', () => {
  const l = exemplo();
  const c = { tomada: { qtd: 3, opcionais: [] } };
  const cli = totais(l, c, 3);
  assert.equal(cli.total, 113);
  assert.equal(cli.profissionalRecebe, 110);
  l.regras.taxaPagaPor = 'profissional';
  const pro = totais(l, c, 3);
  assert.equal(pro.taxaNoTotalDoCliente, false);
  assert.equal(pro.total, 110);
  assert.equal(pro.profissionalRecebe, 107);
  l.regras.taxaPagaPor = 'ninguem';
  assert.equal(validarLoja(l).ok, false);
});

test('conta de exemplo escrita para o profissional aprovar', () => {
  const l = exemplo();
  assert.equal(contaDeExemplo(l.itens[0]), '2 unidades = R$ 60; com Tomada de 20A, R$ 80');
  assert.equal(contaDeExemplo(l.itens.find((i) => i.id === 'fio-2-5')), '2 metros = R$ 8');
  assert.equal(contaDeExemplo({ ...l.itens[0], preco: null }), '');
});

test('o roteiro tem um serviço que depende e termina com Pedir orçamento', () => {
  let loja = lojaVazia();
  for (const passo of DEMONSTRACAO.passos) ({ loja } = aplicarRespostaDaIA(loja, passo.ia));
  assert.deepEqual(loja.servicoMaior.servicos, ['Troca de encanamento']);
  assert.equal(loja.estado, 'rascunho');
});
