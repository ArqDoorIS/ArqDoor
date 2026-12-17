// UTF-8
/**
 * Validação da loja do profissional e ponte com a IA de Proposta.
 *
 * O formato (schema/loja.schema.json) é o contrato que a IA vai preencher, item por item.
 * As regras de negócio ficam aqui, no código, e não no schema: o modo estrito da API da
 * Anthropic ignora limites de texto, número e padrão (ver paraEstrito no back-end), então
 * quem garante o mínimo é esta conferência.
 *
 * Espírito do "Falta / a confirmar" (decisão de 08/12/2026, item 6):
 *   - falta        o campo não veio. Aparece como "Falta: preço". Nunca se inventa valor.
 *   - a_confirmar  veio da IA e o profissional ainda não conferiu. Não publica até conferir.
 *   - invalido     veio errado (unidade que não existe, preço negativo, taxa nos dados...).
 *                  Na conversa, volta para a IA corrigir.
 * Preço nunca é sugestão da IA: ou o profissional disse, ou fica "Falta: preço".
 * A taxa e as contas saem do código (plataforma.js, contas.js), nunca dos dados nem da IA.
 *
 * Puro, sem DOM e sem dependência: roda no navegador e no node (node --test).
 */
import { UNIDADES } from './formato.js';
import { CHAVES_DA_PLATAFORMA } from './plataforma.js';

/**
 * @typedef {'servico'|'produto'} TipoDoItem
 * @typedef {'por_unidade'|'por_pedido'} Cobranca
 * @typedef {'profissional'|'ia'} OrigemDoItem
 *
 * @typedef {object} Opcional
 * @property {string} id
 * @property {string} nome
 * @property {string|null} [obs]       texto miúdo, ex.: "(chuveiro, forno)"
 * @property {number} preco            reais, maior que zero
 * @property {Cobranca} cobranca
 *
 * @typedef {object} Conferencia
 * @property {OrigemDoItem} origem     quem montou o item
 * @property {boolean} conferido        o profissional tocou "Conferi" depois da IA
 * @property {string[]} camposSugeridos campos que a IA escreveu sem ele dizer (nunca "preco")
 *
 * @typedef {object} Item
 * @property {string} id
 * @property {TipoDoItem} tipo
 * @property {string} categoria
 * @property {string} nome
 * @property {string} descricaoCurta
 * @property {string|null} [descricaoLonga]
 * @property {number|null} preco
 * @property {keyof typeof UNIDADES} unidade
 * @property {string} [icone]
 * @property {Opcional[]} opcionais
 * @property {Conferencia} conferencia
 *
 * @typedef {object} Pendencia
 * @property {string} caminho          ex.: "itens[2].preco"
 * @property {'falta'|'a_confirmar'|'invalido'} tipo
 * @property {string} mensagem         pronta para a tela: "Falta: preço"
 *
 * @typedef {object} Resultado
 * @property {boolean} ok              sem nada inválido (pode seguir como rascunho)
 * @property {boolean} podePublicar    sem pendência nenhuma
 * @property {Pendencia[]} pendencias
 */

export const TIPOS = Object.freeze(['servico', 'produto']);
export const COBRANCAS = Object.freeze(['por_unidade', 'por_pedido']);
export const ORIGENS = Object.freeze(['profissional', 'ia']);
export const ICONES = Object.freeze(['tomada', 'luz', 'lustre', 'quadro', 'chuveiro', 'caixa', 'fio', 'ferramenta']);
/** Campos do item que a IA pode sugerir (e que então pedem conferência). Preço não entra. */
export const CAMPOS_SUGERIVEIS = Object.freeze(['categoria', 'nome', 'descricaoCurta', 'descricaoLonga', 'unidade', 'icone', 'opcionais']);

export const LIMITES = Object.freeze({
  nome: 80, categoria: 40, descricaoCurta: 120, descricaoLonga: 1200, obs: 60,
  opcionais: 10, itens: 200, preco: 100000, perfilNome: 60, profissao: 40, especialidade: 60,
});

const NOMES = {
  tipo: 'tipo (serviço ou produto)', categoria: 'categoria', nome: 'nome', descricaoCurta: 'descrição curta',
  descricaoLonga: 'descrição completa', preco: 'preço', unidade: 'unidade', icone: 'ícone', opcionais: 'opcionais',
};
const nomeDoCampo = (c) => NOMES[c] || c;

const vazio = (v) => v === undefined || v === null || (typeof v === 'string' && !v.trim());
const ehTexto = (v) => typeof v === 'string';
/** Valor que conta: número finito maior que zero, com no máximo 2 casas. */
const valorPositivo = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const duasCasas = (v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6;
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
const CAMINHO_DE_IMAGEM = /^(https:\/\/[^\s"'<>]+|(?!\/\/)[A-Za-z0-9._\-/]+\.(png|jpe?g|webp|svg))$/;

function chavesProibidas(obj, caminho, saida) {
  if (!obj || typeof obj !== 'object') return;
  for (const [k, v] of Object.entries(obj)) {
    const aqui = Array.isArray(obj) ? `${caminho}[${k}]` : caminho ? `${caminho}.${k}` : k;
    if (!Array.isArray(obj) && CHAVES_DA_PLATAFORMA.includes(k)) {
      saida.push({ caminho: aqui, tipo: 'invalido', mensagem: `Inválido: "${k}" não pode vir nos dados da loja. A taxa e o total saem do código da ArqDoor.` });
    }
    chavesProibidas(v, aqui, saida);
  }
}

function texto(p, caminho, campo, valor, max, obrigatorio = true) {
  if (vazio(valor)) {
    if (obrigatorio) p.push({ caminho, tipo: 'falta', mensagem: `Falta: ${nomeDoCampo(campo)}` });
    return;
  }
  if (!ehTexto(valor)) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${nomeDoCampo(campo)} precisa ser texto` });
  else if (valor.trim().length > max) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${nomeDoCampo(campo)} passa de ${max} letras` });
}

function preco(p, caminho, valor, rotulo = 'preço') {
  if (valor === undefined || valor === null || valor === '' || valor === 0) {
    p.push({ caminho, tipo: 'falta', mensagem: `Falta: ${rotulo}` });
    return;
  }
  if (typeof valor !== 'number' || !Number.isFinite(valor)) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${rotulo} precisa ser um número em reais` });
  else if (valor < 0) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${rotulo} negativo` });
  else if (!duasCasas(valor)) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${rotulo} com mais de dois dígitos de centavos` });
  else if (valor > LIMITES.preco) p.push({ caminho, tipo: 'invalido', mensagem: `Inválido: ${rotulo} acima de R$ ${LIMITES.preco.toLocaleString('pt-BR')} (para serviço grande, use "Pedir orçamento")` });
}

function resultado(pendencias) {
  return { ok: !pendencias.some((x) => x.tipo === 'invalido'), podePublicar: pendencias.length === 0, pendencias };
}

/**
 * Confere um item. `base` prefixa os caminhos (ex.: "itens[3]").
 * @param {Item} item
 * @returns {Resultado}
 */
export function validarItem(item, base = '') {
  const p = [];
  const c = (campo) => (base ? `${base}.${campo}` : campo);
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return resultado([{ caminho: base || 'item', tipo: 'invalido', mensagem: 'Inválido: o item precisa ser um objeto' }]);
  }
  chavesProibidas(item, base, p);

  if (vazio(item.id)) p.push({ caminho: c('id'), tipo: 'falta', mensagem: 'Falta: identificador do item' });
  else if (!ehTexto(item.id) || !ID.test(item.id)) p.push({ caminho: c('id'), tipo: 'invalido', mensagem: 'Inválido: identificador só com letras minúsculas, números e hífen (até 40)' });

  if (vazio(item.tipo)) p.push({ caminho: c('tipo'), tipo: 'falta', mensagem: 'Falta: tipo (serviço ou produto)' });
  else if (!TIPOS.includes(item.tipo)) p.push({ caminho: c('tipo'), tipo: 'invalido', mensagem: 'Inválido: tipo precisa ser "servico" ou "produto"' });

  texto(p, c('nome'), 'nome', item.nome, LIMITES.nome);
  texto(p, c('categoria'), 'categoria', item.categoria, LIMITES.categoria);
  texto(p, c('descricaoCurta'), 'descricaoCurta', item.descricaoCurta, LIMITES.descricaoCurta);
  texto(p, c('descricaoLonga'), 'descricaoLonga', item.descricaoLonga, LIMITES.descricaoLonga, false);
  preco(p, c('preco'), item.preco);

  if (vazio(item.unidade)) p.push({ caminho: c('unidade'), tipo: 'falta', mensagem: 'Falta: unidade (por unidade, por metro...)' });
  else if (!Object.hasOwn(UNIDADES, item.unidade)) p.push({ caminho: c('unidade'), tipo: 'invalido', mensagem: `Inválido: unidade "${item.unidade}" não existe. Use: ${Object.keys(UNIDADES).join(', ')}` });

  if (!vazio(item.icone) && !ICONES.includes(item.icone)) p.push({ caminho: c('icone'), tipo: 'invalido', mensagem: `Inválido: ícone "${item.icone}" não existe. Use: ${ICONES.join(', ')}` });

  const ops = item.opcionais ?? [];
  if (!Array.isArray(ops)) p.push({ caminho: c('opcionais'), tipo: 'invalido', mensagem: 'Inválido: opcionais precisa ser uma lista' });
  else {
    if (ops.length > LIMITES.opcionais) p.push({ caminho: c('opcionais'), tipo: 'invalido', mensagem: `Inválido: mais de ${LIMITES.opcionais} opcionais` });
    const vistos = new Set();
    ops.forEach((o, i) => {
      const oc = (campo) => c(`opcionais[${i}].${campo}`);
      if (!o || typeof o !== 'object') { p.push({ caminho: c(`opcionais[${i}]`), tipo: 'invalido', mensagem: 'Inválido: opcional precisa ser um objeto' }); return; }
      if (vazio(o.id)) p.push({ caminho: oc('id'), tipo: 'falta', mensagem: 'Falta: identificador do opcional' });
      else if (!ehTexto(o.id) || !ID.test(o.id)) p.push({ caminho: oc('id'), tipo: 'invalido', mensagem: 'Inválido: identificador do opcional' });
      else if (vistos.has(o.id)) p.push({ caminho: oc('id'), tipo: 'invalido', mensagem: `Inválido: opcional "${o.id}" repetido` });
      else vistos.add(o.id);
      const rotulo = vazio(o.nome) ? 'opcional' : `"${String(o.nome).trim()}"`;
      if (vazio(o.nome)) p.push({ caminho: oc('nome'), tipo: 'falta', mensagem: 'Falta: nome do opcional' });
      else texto(p, oc('nome'), 'nome', o.nome, LIMITES.nome);
      texto(p, oc('obs'), 'obs', o.obs, LIMITES.obs, false);
      preco(p, oc('preco'), o.preco, `preço do opcional ${rotulo}`);
      if (vazio(o.cobranca)) p.push({ caminho: oc('cobranca'), tipo: 'falta', mensagem: `Falta: se o opcional ${rotulo} é por unidade ou por pedido` });
      else if (!COBRANCAS.includes(o.cobranca)) p.push({ caminho: oc('cobranca'), tipo: 'invalido', mensagem: 'Inválido: cobrança do opcional precisa ser "por_unidade" ou "por_pedido"' });
    });
  }

  const conf = item.conferencia;
  if (!conf || typeof conf !== 'object') {
    p.push({ caminho: c('conferencia'), tipo: 'falta', mensagem: 'Falta: de onde veio o item (profissional ou IA)' });
  } else {
    if (!ORIGENS.includes(conf.origem)) p.push({ caminho: c('conferencia.origem'), tipo: 'invalido', mensagem: 'Inválido: origem precisa ser "profissional" ou "ia"' });
    const sug = Array.isArray(conf.camposSugeridos) ? conf.camposSugeridos : [];
    if (conf.camposSugeridos !== undefined && !Array.isArray(conf.camposSugeridos)) p.push({ caminho: c('conferencia.camposSugeridos'), tipo: 'invalido', mensagem: 'Inválido: camposSugeridos precisa ser uma lista' });
    if (sug.includes('preco')) p.push({ caminho: c('preco'), tipo: 'invalido', mensagem: 'Inválido: preço não pode ser sugestão da IA. Só o profissional informa o preço.' });
    const outros = sug.filter((s) => s !== 'preco' && !CAMPOS_SUGERIVEIS.includes(s));
    if (outros.length) p.push({ caminho: c('conferencia.camposSugeridos'), tipo: 'invalido', mensagem: `Inválido: campo sugerido desconhecido (${outros.join(', ')})` });
    if (conf.origem === 'ia' && conf.conferido !== true) {
      const quais = sug.filter((s) => CAMPOS_SUGERIVEIS.includes(s)).map(nomeDoCampo);
      p.push({ caminho: c('conferencia'), tipo: 'a_confirmar', mensagem: quais.length ? `A confirmar: ${quais.join(', ')} sugerido pela IA` : 'A confirmar: item montado com a IA' });
    }
  }
  return resultado(p);
}

function perfil(p, pf) {
  if (!pf || typeof pf !== 'object') { p.push({ caminho: 'perfil', tipo: 'falta', mensagem: 'Falta: perfil do profissional' }); return; }
  texto(p, 'perfil.nome', 'nome', pf.nome, LIMITES.perfilNome);
  texto(p, 'perfil.profissao', 'profissão', pf.profissao, LIMITES.profissao);
  texto(p, 'perfil.especialidade', 'especialidade', pf.especialidade, LIMITES.especialidade, false);
  if (vazio(pf.artigo)) p.push({ caminho: 'perfil.artigo', tipo: 'falta', mensagem: 'Falta: "o" ou "a" antes do nome ("O Adilson", "A Carla")' });
  else if (!['o', 'a'].includes(pf.artigo)) p.push({ caminho: 'perfil.artigo', tipo: 'invalido', mensagem: 'Inválido: artigo precisa ser "o" ou "a"' });
  for (const k of ['foto', 'banner']) {
    if (!vazio(pf[k]) && (!ehTexto(pf[k]) || !CAMINHO_DE_IMAGEM.test(pf[k]))) {
      p.push({ caminho: `perfil.${k}`, tipo: 'invalido', mensagem: `Inválido: ${k} precisa ser um endereço https ou um arquivo de imagem` });
    }
  }
}

function atendimento(p, at, temServico, temProduto) {
  const a = at && typeof at === 'object' ? at : {};
  const casa = a.servicoEmCasa, ent = a.entregaDeProdutos;
  const raio = (v, caminho) => {
    if (v !== undefined && v !== null && !(typeof v === 'number' && v > 0 && v <= 500)) p.push({ caminho, tipo: 'invalido', mensagem: 'Inválido: raio em km entre 0 e 500' });
  };
  if (temServico || casa) {
    if (!casa || typeof casa !== 'object') p.push({ caminho: 'atendimento.servicoEmCasa', tipo: 'falta', mensagem: 'Falta: onde atende o serviço em casa (bairros e raio)' });
    else {
      const temBairros = Array.isArray(casa.bairros) && casa.bairros.some((b) => ehTexto(b) && b.trim());
      if (!temBairros && vazio(casa.area)) p.push({ caminho: 'atendimento.servicoEmCasa.bairros', tipo: 'falta', mensagem: 'Falta: bairros ou área do serviço em casa' });
      raio(casa.raioKm, 'atendimento.servicoEmCasa.raioKm');
      texto(p, 'atendimento.servicoEmCasa.horario', 'horário', casa.horario, 60);
    }
  }
  if (temProduto || ent) {
    if (!ent || typeof ent !== 'object') p.push({ caminho: 'atendimento.entregaDeProdutos', tipo: 'falta', mensagem: 'Falta: área e prazo de entrega dos produtos' });
    else {
      texto(p, 'atendimento.entregaDeProdutos.area', 'área de entrega', ent.area, 60);
      raio(ent.raioKm, 'atendimento.entregaDeProdutos.raioKm');
      texto(p, 'atendimento.entregaDeProdutos.prazo', 'prazo de entrega', ent.prazo, 80);
    }
  }
}

function regras(p, r) {
  const g = r && typeof r === 'object' ? r : {};
  for (const [k, rot] of [['pedidoMinimo', 'pedido mínimo (pode ser 0)'], ['visita', 'visita e deslocamento (pode ser 0)']]) {
    const v = g[k];
    if (v === undefined || v === null || v === '') p.push({ caminho: `regras.${k}`, tipo: 'falta', mensagem: `Falta: ${rot}` });
    else if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || !duasCasas(v) || v > LIMITES.preco) p.push({ caminho: `regras.${k}`, tipo: 'invalido', mensagem: `Inválido: ${rot.replace(/ \(pode ser 0\)/, '')} precisa ser um valor em reais, zero ou mais` });
  }
}

/**
 * Confere a loja inteira: perfil, atendimento, regras e cada item.
 * `podePublicar` só é true sem pendência nenhuma (nada faltando, nada a conferir).
 * @returns {Resultado}
 */
export function validarLoja(loja) {
  const p = [];
  if (!loja || typeof loja !== 'object' || Array.isArray(loja)) return resultado([{ caminho: '', tipo: 'invalido', mensagem: 'Inválido: a loja precisa ser um objeto' }]);
  if (loja.versao !== 1) p.push({ caminho: 'versao', tipo: 'invalido', mensagem: 'Inválido: versão do formato precisa ser 1' });
  // taxa e total nunca nos dados: confere tudo fora dos itens (os itens conferem a si mesmos)
  const { itens: _itens, ...semItens } = loja;
  chavesProibidas(semItens, '', p);

  perfil(p, loja.perfil);
  const itens = Array.isArray(loja.itens) ? loja.itens : [];
  if (!Array.isArray(loja.itens) || !itens.length) p.push({ caminho: 'itens', tipo: 'falta', mensagem: 'Falta: pelo menos um serviço ou produto' });
  if (itens.length > LIMITES.itens) p.push({ caminho: 'itens', tipo: 'invalido', mensagem: `Inválido: mais de ${LIMITES.itens} itens` });
  atendimento(p, loja.atendimento, itens.some((i) => i?.tipo === 'servico'), itens.some((i) => i?.tipo === 'produto'));
  regras(p, loja.regras);
  if (loja.servicoMaior !== undefined && loja.servicoMaior !== null) {
    texto(p, 'servicoMaior.exemplos', 'exemplos do serviço maior', loja.servicoMaior?.exemplos, 160, false);
  }

  const ids = new Set();
  itens.forEach((it, i) => {
    p.push(...validarItem(it, `itens[${i}]`).pendencias);
    if (it && ehTexto(it.id) && it.id) {
      if (ids.has(it.id)) p.push({ caminho: `itens[${i}].id`, tipo: 'invalido', mensagem: `Inválido: item "${it.id}" repetido` });
      ids.add(it.id);
    }
  });
  return resultado(p);
}

/** Pendências agrupadas por item, para a tela de conferência: { [id]: Pendencia[] }. */
export function pendenciasPorItem(loja, res = validarLoja(loja)) {
  const saida = {};
  for (const x of res.pendencias) {
    const m = /^itens\[(\d+)\]/.exec(x.caminho);
    if (!m) continue;
    const id = loja.itens?.[Number(m[1])]?.id || `#${m[1]}`;
    (saida[id] ||= []).push(x);
  }
  return saida;
}

/* ------------------------------------------------------------------------------------------
 * Ponte com a IA de Proposta (sem chamar IA nenhuma aqui).
 *
 * A IA responde no formato de schema/item-da-ia.schema.json (compatível com o modo estrito):
 *   { fala, item: { ...campos ou null, ditoPeloProfissional: [campos] } | null, pergunta }
 * O código, e não a IA, decide o que vira "sugerido" e o que vira "Falta".
 * ---------------------------------------------------------------------------------------- */

const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';

function idLivre(base, usados) {
  let id = slug(base), n = 2;
  while (usados.has(id)) id = `${slug(base).slice(0, 36)}-${n++}`;
  return id;
}

/**
 * Para o gancho `validar` do pedirEstruturado no back-end: devolve um texto para a IA
 * corrigir a resposta, ou null se está boa. Só o que é inválido volta; "falta" é normal no
 * meio da conversa (a IA pergunta na próxima fala).
 */
export function conferirRespostaDaIA(resposta) {
  if (!resposta || typeof resposta !== 'object') return 'Responda no formato combinado (fala, item, pergunta).';
  const erros = [];
  const chaves = [];
  chavesProibidas(resposta, '', chaves);
  if (chaves.length) erros.push('Não informe taxa, total nem comissão: o código da ArqDoor calcula.');
  const it = resposta.item;
  if (it) {
    const dito = Array.isArray(it.ditoPeloProfissional) ? it.ditoPeloProfissional : [];
    if (it.preco !== null && it.preco !== undefined && !dito.includes('preco')) erros.push('Preço só entra se o profissional disse o valor. Deixe "preco" null e pergunte.');
    (it.opcionais || []).forEach((o, i) => {
      if (o && o.preco !== null && o.preco !== undefined && o.precoDito !== true) erros.push(`Preço do opcional ${i + 1} só entra se o profissional disse. Deixe null e pergunte.`);
    });
    if (it.tipo && !TIPOS.includes(it.tipo)) erros.push('tipo precisa ser "servico" ou "produto".');
    if (it.unidade && !Object.hasOwn(UNIDADES, it.unidade)) erros.push(`unidade precisa ser uma de: ${Object.keys(UNIDADES).join(', ')}.`);
    if (it.icone && !ICONES.includes(it.icone)) erros.push(`icone precisa ser um de: ${ICONES.join(', ')}.`);
    if (typeof it.preco === 'number' && (it.preco <= 0 || !duasCasas(it.preco))) erros.push('preco precisa ser maior que zero, em reais, com até 2 casas.');
  }
  const d = resposta.dadosDaLoja;
  if (d) {
    const dito = Array.isArray(d.ditoPeloProfissional) ? d.ditoPeloProfissional : [];
    for (const k of ['pedidoMinimo', 'visita']) {
      if (d[k] !== null && d[k] !== undefined && !dito.includes(k)) erros.push(`${k} só entra se o profissional disse o valor. Deixe null e pergunte.`);
    }
  }
  return erros.length ? erros.join(' ') : null;
}

/**
 * Junta a sugestão da IA no rascunho da loja (não muda o objeto recebido).
 * - Item novo ganha id do código; item existente (mesmo id) é atualizado no lugar.
 * - O que a IA escreveu sem o profissional dizer vira `camposSugeridos` e o item volta a
 *   "a confirmar" (conferido false).
 * - Preço que o profissional não disse é descartado e fica "Falta: preço". Nunca valor errado.
 * @returns {{ loja: object, id: string|null }}
 */
export function aplicarItemDaIA(loja, resposta) {
  const it = resposta?.item;
  if (!it) return { loja, id: null };
  const itens = Array.isArray(loja.itens) ? loja.itens : [];
  const usados = new Set(itens.map((x) => x.id));
  const atual = it.id ? itens.find((x) => x.id === it.id) : null;
  const dito = new Set(Array.isArray(it.ditoPeloProfissional) ? it.ditoPeloProfissional : []);
  const usadosOp = new Set((atual?.opcionais || []).map((o) => o.id));

  const novo = { ...(atual || {}) };
  novo.id = atual ? atual.id : idLivre(it.nome || 'item', usados);
  const sugeridos = new Set(atual?.conferencia?.camposSugeridos || []);
  for (const campo of ['tipo', 'categoria', 'nome', 'descricaoCurta', 'descricaoLonga', 'unidade', 'icone']) {
    if (it[campo] === undefined || it[campo] === null || it[campo] === '') continue;
    novo[campo] = it[campo];
    if (campo === 'tipo') continue;
    if (dito.has(campo)) sugeridos.delete(campo); else sugeridos.add(campo);
  }
  if (dito.has('preco') && valorPositivo(it.preco) && duasCasas(it.preco)) novo.preco = it.preco;
  else if (!atual || !valorPositivo(atual.preco)) novo.preco = null;

  if (Array.isArray(it.opcionais)) {
    novo.opcionais = it.opcionais.map((o) => {
      const id = o.id && usadosOp.has(o.id) ? o.id : idLivre(o.nome || 'opcional', usadosOp);
      usadosOp.add(id);
      return { id, nome: o.nome ?? null, obs: o.obs ?? null, preco: o.precoDito === true && valorPositivo(o.preco) ? o.preco : null, cobranca: o.cobranca ?? null };
    });
    if (dito.has('opcionais')) sugeridos.delete('opcionais'); else sugeridos.add('opcionais');
  } else if (!novo.opcionais) novo.opcionais = [];

  novo.conferencia = { origem: 'ia', conferido: false, camposSugeridos: [...sugeridos].filter((s) => CAMPOS_SUGERIVEIS.includes(s)) };
  const lista = atual ? itens.map((x) => (x.id === atual.id ? novo : x)) : [...itens, novo];
  return { loja: { ...loja, itens: lista }, id: novo.id };
}

/**
 * Dados da loja que a IA anotou da conversa (zonas e regras). Só entra o que o profissional
 * disse (`dadosDaLoja.ditoPeloProfissional`): zona, pedido mínimo e visita não são sugestão.
 */
export function aplicarDadosDaLojaDaIA(loja, resposta) {
  const d = resposta?.dadosDaLoja;
  if (!d) return loja;
  const dito = new Set(Array.isArray(d.ditoPeloProfissional) ? d.ditoPeloProfissional : []);
  const limpo = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined && v !== ''));
  const atendimento = { ...(loja.atendimento || {}) };
  const regras = { ...(loja.regras || {}) };
  if (dito.has('servicoEmCasa') && d.servicoEmCasa) atendimento.servicoEmCasa = limpo(d.servicoEmCasa);
  if (dito.has('entregaDeProdutos') && d.entregaDeProdutos) atendimento.entregaDeProdutos = limpo(d.entregaDeProdutos);
  for (const k of ['pedidoMinimo', 'visita']) {
    if (dito.has(k) && typeof d[k] === 'number' && Number.isFinite(d[k]) && d[k] >= 0 && duasCasas(d[k])) regras[k] = d[k];
  }
  return { ...loja, atendimento, regras };
}

/** A resposta inteira da IA aplicada: dados da loja e depois o item. */
export function aplicarRespostaDaIA(loja, resposta) {
  return aplicarItemDaIA(aplicarDadosDaLojaDaIA(loja, resposta), resposta);
}

/** O profissional tocou "Conferi, está certo" no item: some o "a confirmar". */
export function marcarConferido(loja, id) {
  return { ...loja, itens: (loja.itens || []).map((x) => (x.id === id ? { ...x, conferencia: { ...x.conferencia, conferido: true } } : x)) };
}
