// UTF-8
/**
 * Demonstração do fluxo "profissional pede à IA, IA pergunta e monta item por item,
 * profissional confere cada item, publica". As falas da IA vêm do roteiro fixo; o que o
 * app faria de verdade está em docs/ia-monta-a-loja.md.
 */
import { DEMONSTRACAO, lojaVazia } from './roteiro-da-demo.js';
import { aplicarRespostaDaIA, conferirRespostaDaIA, validarLoja, pendenciasPorItem, marcarConferido } from './validar.js';
import { brl, textoUnidade } from './formato.js';
import { CHAVE_DA_PREVIA } from './chave-da-previa.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let loja = lojaVazia();
let passo = 0;
let publicado = false;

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
  const gerais = res.pendencias.filter((x) => !x.caminho.startsWith('itens['));
  $('status').textContent = res.podePublicar
    ? (publicado ? 'Publicada (demonstração): nada foi enviado.' : 'Tudo conferido. Pode publicar.')
    : `${res.pendencias.length} ${res.pendencias.length === 1 ? 'ponto' : 'pontos'} antes de publicar${gerais.length ? `: ${gerais.map((x) => x.mensagem).join(' · ')}` : ''}`;
  $('rasc').innerHTML = (loja.itens || []).map((it) => {
    const ps = porItem[it.id] || [];
    const soConferir = ps.length > 0 && ps.every((x) => x.tipo === 'a_confirmar');
    return `<div class="it ${ps.length ? '' : 'ok'}">
      <b>${esc(it.nome)}</b>
      <span class="lin">${esc(it.categoria || '')} · ${it.preco ? `${brl(it.preco)} ${textoUnidade(it.unidade)}` : 'sem preço'}${(it.opcionais || []).length ? ` · ${it.opcionais.length} opcional` + (it.opcionais.length > 1 ? 'is' : '') : ''}</span>
      <span class="lin">${esc(it.descricaoCurta || '')}</span>
      <div class="chips2">${ps.length ? ps.map((x) => `<span class="chip-f ${x.tipo}">${esc(x.mensagem)}</span>`).join('') : '<span class="chip-f pronto">Conferido</span>'}</div>
      ${soConferir ? `<button type="button" class="btn" data-conferir="${esc(it.id)}">Conferi, está certo</button>` : ''}
    </div>`;
  }).join('');
  $('publicar').disabled = !res.podePublicar || publicado;
  $('proximo').disabled = passo >= DEMONSTRACAO.passos.length;
  localStorage.setItem(CHAVE_DA_PREVIA, JSON.stringify(loja));
}

$('proximo').addEventListener('click', avancar);
$('previa').addEventListener('click', () => { localStorage.setItem(CHAVE_DA_PREVIA, JSON.stringify(loja)); location.href = 'index.html?previa=1'; });
$('publicar').addEventListener('click', () => { publicado = true; desenhar(); });
$('rasc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-conferir]');
  if (!b) return;
  loja = marcarConferido(loja, b.dataset.conferir);
  desenhar();
});

falar('ia', 'Oi, Carla. Posso montar sua loja com você: um serviço de cada vez, e você confere tudo antes de publicar.');
desenhar();
if (new URLSearchParams(location.search).get('auto') === '1') { while (passo < DEMONSTRACAO.passos.length) avancar(); }
