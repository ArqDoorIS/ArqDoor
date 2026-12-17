// UTF-8
/**
 * Demonstração do fluxo "profissional pede à IA, IA pergunta e monta item por item,
 * profissional confere cada item, publica". As falas da IA vêm do roteiro fixo; o que o
 * app faria de verdade está em docs/ia-monta-a-loja.md.
 */
import { DEMONSTRACAO, lojaVazia } from './roteiro-da-demo.js';
import { aplicarRespostaDaIA, conferirRespostaDaIA, validarLoja, pendenciasPorItem, marcarConferido, mudarEstado } from './validar.js';
import { brl, textoUnidade, contaDeExemplo, listaEmTexto } from './formato.js';
import { CHAVE_DA_PREVIA } from './chave-da-previa.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let loja = lojaVazia();
let passo = 0;

function falar(de, html) {
  const d = document.createElement('div');
  d.className = `bal ${de}`;
  d.innerHTML = html;
  $('chat').appendChild(d);
}

function avancar() {
  const p = DEMONSTRACAO.passos[passo];
  if (!p) return;
  falar('eu', esc(p.profissional));
  // No back-end, conferirRespostaDaIA é o gancho `validar` do pedirEstruturado: se devolver
  // texto, a IA refaz a resposta antes de o app ver qualquer coisa.
  const recusa = conferirRespostaDaIA(p.ia);
  if (recusa) { falar('ia', `<i>Resposta devolvida para a IA corrigir: ${esc(recusa)}</i>`); return; }
  loja = aplicarRespostaDaIA(loja, p.ia).loja;
  falar('ia', `${esc(p.ia.fala)}<details><summary>o que a IA devolveu</summary><pre>${esc(JSON.stringify(p.ia, null, 2))}</pre></details>`);
  passo++;
  desenhar();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function desenhar() {
  const res = validarLoja(loja);
  const porItem = pendenciasPorItem(loja, res);
  const gerais = res.pendenciasDaLoja;
  const link = `arqdoor.com/loja/${loja.apelido}`;
  const est = { rascunho: 'Rascunho', publicada: 'Publicada', pausada: 'Pausada' }[loja.estado];
  $('status').innerHTML = `<b>${est}</b> · link para os clientes: ${esc(link)} (endereço proposto)<br>` + (loja.estado !== 'rascunho'
    ? (loja.estado === 'publicada' ? `No link: ${res.itensAprovados.length} ${res.itensAprovados.length === 1 ? 'item' : 'itens'}${res.itensEmRascunho.length ? `; ${res.itensEmRascunho.length} em rascunho` : ''}. Demonstração: nada foi enviado.` : 'O cliente vê o perfil, o aviso de loja pausada e o "Pedir orçamento".')
    : res.podePublicar
      ? `Pode publicar: ${res.itensAprovados.length} ${res.itensAprovados.length === 1 ? 'item aprovado vai' : 'itens aprovados vão'} para o link${res.itensEmRascunho.length ? `; ${res.itensEmRascunho.length} fica${res.itensEmRascunho.length > 1 ? 'm' : ''} em rascunho` : ''}.`
      : `Antes de publicar: ${gerais.map((x) => esc(x.mensagem)).join(' · ')}`);
  const sv = loja.servicoMaior?.servicos || [];
  $('rasc').innerHTML = (loja.itens || []).map((it) => {
    const ps = porItem[it.id] || [];
    const soAprovar = ps.length > 0 && ps.every((x) => x.tipo === 'a_confirmar');
    const conta = contaDeExemplo(it);
    return `<div class="it ${ps.length ? '' : 'ok'}">
      <b>${esc(it.nome)}</b>
      <span class="lin">${esc(it.categoria || '')} · ${it.preco ? `${brl(it.preco)} ${textoUnidade(it.unidade)}` : 'sem preço'}${(it.opcionais || []).length ? ` · ${it.opcionais.length} opcional` + (it.opcionais.length > 1 ? 'is' : '') : ''}</span>
      <span class="lin">${esc(it.descricaoCurta || '')}</span>
      ${conta ? `<span class="lin">Conta de exemplo: ${esc(conta)}</span>` : ''}
      <div class="chips2">${ps.length ? ps.map((x) => `<span class="chip-f ${x.tipo}">${esc(x.mensagem)}</span>`).join('') : '<span class="chip-f pronto">Aprovado</span>'}</div>
      ${soAprovar ? `<button type="button" class="btn" data-conferir="${esc(it.id)}">Aprovar como o cliente vai ver</button>` : ''}
    </div>`;
  }).join('') + (sv.length ? `<div class="it"><b>Pedir orçamento</b><span class="lin">${esc(listaEmTexto(sv))}: sem preço fechado, o cliente pede e você avalia no local.</span></div>` : '');
  const b = $('publicar');
  b.textContent = loja.estado === 'publicada' ? 'Pausar' : loja.estado === 'pausada' ? 'Reativar' : 'Publicar';
  b.disabled = loja.estado === 'rascunho' ? !res.podePublicar : false;
  $('proximo').disabled = passo >= DEMONSTRACAO.passos.length;
  localStorage.setItem(CHAVE_DA_PREVIA, JSON.stringify(loja));
}

$('proximo').addEventListener('click', avancar);
$('previa').addEventListener('click', () => { localStorage.setItem(CHAVE_DA_PREVIA, JSON.stringify(loja)); location.href = 'index.html?previa=1'; });
$('publicar').addEventListener('click', () => {
  const para = loja.estado === 'publicada' ? 'pausada' : 'publicada';
  const r = mudarEstado(loja, para);
  if (r.erro) { $('status').textContent = r.erro; return; }
  loja = r.loja;
  desenhar();
});
$('rasc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-conferir]');
  if (!b) return;
  loja = marcarConferido(loja, b.dataset.conferir);
  desenhar();
});

falar('ia', 'Oi, Carla. Posso montar sua loja com você: um serviço de cada vez, e você confere tudo antes de publicar.');
desenhar();
if (new URLSearchParams(location.search).get('auto') === '1') { while (passo < DEMONSTRACAO.passos.length) avancar(); }
