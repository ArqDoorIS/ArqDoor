// UTF-8
/**
 * Página da loja: lê o arquivo de dados, confere com validarLoja e desenha o protótipo
 * aprovado em 17/12/2026 (prints v3). Visual e textos iguais ao protótipo; o que era fixo
 * do Adilson agora vem dos dados. Nenhum pagamento é feito.
 */
import { brl, textoServicoEmCasa, textoEntrega, textoUnidade, primeiroNome, listaEmTexto } from './formato.js';
import { validarLoja, versaoPublica } from './validar.js';
import { valorDaLinha, totais } from './contas.js';
import { TAXA_DO_PEDIDO_ILUSTRATIVA, MODO_DEMONSTRACAO } from './plataforma.js';
import { CHAVE_DA_PREVIA } from './chave-da-previa.js';

const ICON = {
  tomada: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 9v3M14 9v3M12 15v1"/>',
  luz: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  lustre: '<path d="M12 3v5M6 8h12l-2 6H8z"/><path d="M10 18h4"/>',
  quadro: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  chuveiro: '<path d="M4 4h6a4 4 0 0 1 4 4v1"/><path d="M10 9h8l-1 3h-6z"/><path d="M12 15v1M15 15v2M18 15v1"/>',
  caixa: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  fio: '<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="1.5"/><circle cx="20" cy="18" r="1.5"/>',
  ferramenta: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
};
const ESCUDO = '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>';
const MARCA = '<span class="marca-ad"><i class="simb" aria-hidden="true"></i>ArqDoor</span>';

const $ = (id) => document.getElementById(id);
const svg = (p, s = 22, w = 1.8) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icone = (it) => ICON[it.icone] || (it.tipo === 'produto' ? ICON.caixa : ICON.ferramenta);
const temPreco = (it) => typeof it.preco === 'number' && it.preco > 0;

let L = null; // a loja carregada
let NOME = '';
let O = 'O', DO = 'do'; // artigo do perfil: "O Adilson", "A Carla"
const st = { qtd: {}, opt: {}, draft: null, cat: { servico: 'Todos', produto: 'Todos' }, dia: 'Amanhã', periodo: 'Manhã', end: '', pag: 'pix', tela: 'carrinho' };

const itens = () => L.itens || [];
const opcionaisMarcados = (id) => Object.keys(st.opt).filter((k) => k.startsWith(id + '.') && st.opt[k]).map((k) => k.slice(id.length + 1));
function carrinho() {
  const c = {};
  for (const it of itens()) if (st.qtd[it.id]) c[it.id] = { qtd: st.qtd[it.id], opcionais: opcionaisMarcados(it.id) };
  return c;
}
function linha(it) {
  const q = st.qtd[it.id] || 0;
  if (!q) return null;
  const os = (it.opcionais || []).filter((o) => st.opt[it.id + '.' + o.id]);
  return { it, q, os, valor: valorDaLinha(it, q, os.map((o) => o.id)) };
}
const linhas = () => itens().map(linha).filter(Boolean);

function card(it) {
  if (!temPreco(it)) {
    return `<div class="card pendente"><div class="row"><span class="ico">${svg(icone(it))}</span>
      <div class="info"><p class="name">${esc(it.nome || 'Item sem nome')}</p><p class="desc short">${esc(it.descricaoCurta)}</p><span class="falta">Falta: preço</span></div></div></div>`;
  }
  const l = linha(it);
  const ops = it.opcionais || [];
  const ctrl = l ? `<span class="badge">${l.q}×</span>` : `<span class="add">Adicionar</span>`;
  const hint = !l && ops.length ? `<p class="desc" style="color:var(--deep);font-weight:500">${ops.length} ${ops.length > 1 ? 'opcionais' : 'opcional'}</p>` : '';
  const chosen = l ? `<p class="chosen"><span>${l.os.length ? l.os.map((o) => esc(o.nome)).join(', ') : 'Sem opcionais'} · tocar para editar</span><b>${brl(l.valor)}</b></p>` : '';
  return `<button type="button" class="card ${l ? 'sel' : ''}" data-open="${esc(it.id)}" aria-label="${esc(it.nome)}, ${brl(it.preco)} ${textoUnidade(it.unidade)}"><div class="row"><span class="ico">${svg(icone(it))}</span>
    <div class="info"><p class="name">${esc(it.nome)}</p><p class="desc short">${esc(it.descricaoCurta)}</p><p class="price">${brl(it.preco)} <small>${textoUnidade(it.unidade)}</small></p>${hint}</div>${ctrl}</div>${chosen}</button>`;
}

function abrirItem(id) {
  const bar = $('bar');
  document.documentElement.style.setProperty('--barh', bar.classList.contains('show') ? bar.offsetHeight + 'px' : '0px');
  const it = itens().find((i) => i.id === id);
  if (!it || !temPreco(it)) return;
  const q = st.qtd[id] || 0, opt = {};
  (it.opcionais || []).forEach((o) => { opt[o.id] = !!st.opt[id + '.' + o.id]; });
  st.draft = { id, q: q || 1, opt, editando: q > 0 };
  $('itemSheet').classList.add('show');
  document.body.style.overflow = 'hidden';
  renderItem();
  document.querySelector('#itemPanel .round').focus();
}
function fecharItem() {
  st.draft = null;
  $('itemSheet').classList.remove('show');
  if (!$('sheet').classList.contains('show')) document.body.style.overflow = '';
}
function renderItem() {
  const d = st.draft;
  if (!d) return;
  const it = itens().find((i) => i.id === d.id);
  const ops = it.opcionais || [];
  const valor = valorDaLinha(it, d.q, Object.keys(d.opt).filter((k) => d.opt[k]));
  $('itemPanel').innerHTML = `
    <div class="head"><button type="button" class="round" data-act="fecharItem" aria-label="Fechar">${svg('<path d="M6 6l12 12M18 6L6 18"/>', 18, 2)}</button>
      <p class="eyebrow" style="margin:0">${it.tipo === 'servico' ? 'Serviço' : 'Produto'} · ${esc(it.categoria)}</p></div>
    <div class="hero">${svg(icone(it), 64, 1.4)}</div>
    <div class="body" style="padding-top:18px">
      <div style="display:flex;flex-direction:column;gap:4px">
        <h2 style="margin:0;font-size:21px;font-weight:500;letter-spacing:-.02em">${esc(it.nome)}</h2>
        <p class="price" style="margin:0">${brl(it.preco)} <small>${textoUnidade(it.unidade)}</small></p></div>
      <p class="long">${esc(it.descricaoLonga || it.descricaoCurta)}</p>
      ${ops.length ? `<div class="opts" style="border-top:1px solid var(--line2)"><p class="eyebrow">Opcionais ${DO} ${esc(NOME)}</p>${ops.map((o) => `
        <label class="opt"><input type="checkbox" data-dopt="${esc(o.id)}" ${d.opt[o.id] ? 'checked' : ''}>
        <span class="t">${esc(o.nome)} ${o.obs ? `<em>${esc(o.obs)}</em>` : ''}</span><span class="v">+ ${brl(o.preco)}${o.cobranca === 'por_unidade' ? ' / un.' : ''}</span></label>`).join('')}</div>` : ''}
      ${d.editando ? `<button type="button" class="remove" data-act="tirarItem">Tirar do pedido</button>` : ''}
    </div>
    <div class="foot">
      <div class="step"><button type="button" data-act="dmenos" aria-label="Menos um" ${d.q <= 1 ? 'disabled style="opacity:.4"' : ''}>−</button><span>${d.q}</span><button type="button" class="plus" data-act="dmais" aria-label="Mais um">+</button></div>
      <button type="button" class="cta" data-act="salvarItem" style="flex:1;padding:0 14px">${d.editando ? 'Atualizar' : 'Adicionar'} · ${brl(valor)}</button>
    </div>`;
}

function cats(tipo) {
  const all = ['Todos', ...new Set(itens().filter((i) => i.tipo === tipo).map((i) => i.categoria))];
  return all.map((c) => `<button type="button" class="${st.cat[tipo] === c ? 'on' : ''}" data-cat="${tipo}|${esc(c)}">${esc(c)}</button>`).join('');
}

function render() {
  for (const tipo of ['servico', 'produto']) {
    $('cats-' + tipo).innerHTML = cats(tipo);
    $('list-' + tipo).innerHTML = itens().filter((i) => i.tipo === tipo && (st.cat[tipo] === 'Todos' || i.categoria === st.cat[tipo])).map(card).join('');
  }
  const t = totais(L, carrinho(), TAXA_DO_PEDIDO_ILUSTRATIVA);
  $('bar').classList.toggle('show', t.quantidade > 0);
  $('count').textContent = t.quantidade + (t.quantidade === 1 ? ' item' : ' itens');
  $('total').textContent = brl(t.subtotal);
  const min = $('min');
  min.className = 'min' + (t.faltaMinimo <= 0 ? ' ok' : '');
  min.innerHTML = t.faltaMinimo <= 0 ? svg('<path d="M5 12l5 5L20 7"/>', 14, 2.4) + 'Pedido mínimo atingido' : `Falta ${brl(t.faltaMinimo)} para o pedido mínimo`;
  $('open').disabled = t.faltaMinimo > 0;
  if ($('sheet').classList.contains('show')) renderSheet();
}

/** O que não muda com o carrinho: perfil, zonas, textos com o nome. */
function renderFixo() {
  const pf = L.perfil || {};
  NOME = primeiroNome(pf);
  O = pf.artigo === 'a' ? 'A' : 'O';
  DO = pf.artigo === 'a' ? 'da' : 'do';
  document.title = `${pf.nome} · ${pf.profissao} · ArqDoor`;
  if (pf.banner) $('banner').style.backgroundImage = `url("${encodeURI(pf.banner)}")`;
  $('foto').outerHTML = pf.foto
    ? `<img src="${esc(pf.foto)}" alt="Foto ${DO} ${esc(NOME)}">`
    : `<span class="inicial" aria-hidden="true">${esc(NOME.slice(0, 1).toUpperCase())}</span>`;
  $('nome').textContent = pf.nome;
  $('profissao').textContent = [pf.profissao, pf.especialidade].filter(Boolean).join(' · ');

  const casa = L.atendimento?.servicoEmCasa, ent = L.atendimento?.entregaDeProdutos;
  $('zona-casa').hidden = !casa;
  $('zona-ent').hidden = !ent;
  $('zonas').hidden = !casa && !ent;
  if (casa) { $('zona-servico').textContent = textoServicoEmCasa(casa); $('zona-horario').textContent = casa.horario || ''; }
  if (ent) { $('zona-entrega').textContent = textoEntrega(ent); $('zona-prazo').textContent = ent.prazo || ''; }

  const temServ = itens().some((i) => i.tipo === 'servico'), temProd = itens().some((i) => i.tipo === 'produto');
  $('produtos').hidden = !temProd;
  $('divider').hidden = !temProd;
  document.querySelector('.switch').hidden = !(temServ && temProd);
  $('sub-servicos').textContent = `Escolha, pague na hora e marque o dia. ${O} ${NOME} só recebe depois que você confirmar o serviço feito.`;
  $('sub-produtos').textContent = `Material que ${O.toLowerCase()} ${NOME} leva no dia. Você não precisa ir à loja.`;
  const sv = Array.isArray(L.servicoMaior?.servicos) ? L.servicoMaior.servicos : [];
  const ex = (L.servicoMaior?.exemplos || (sv.length ? listaEmTexto(sv) + '.' : '')).trim();
  $('servico-maior').textContent = `${ex ? ex + ' ' : ''}${O} ${NOME} avalia no local e manda uma proposta com fases, e você paga cada fase com proteção.`;
  $('regras').textContent = `Pedido mínimo ${brl(L.regras.pedidoMinimo)}. Visita e deslocamento (${brl(L.regras.visita)}) entram no total.`;
  $('proto').textContent = MODO_DEMONSTRACAO ? 'Demonstração · valores ilustrativos · nenhum pagamento é feito' : '';
}

function renderSheet() {
  const p = $('panel');
  if (st.tela === 'feito') {
    p.innerHTML = `<div class="done"><span class="marca-ad grande"><i class="simb" aria-hidden="true"></i>ArqDoor</span><span class="big">${svg('<path d="M5 12l5 5L20 7"/>', 36, 2.4)}</span><h2>Pedido enviado</h2>
      <p>${O} ${esc(NOME)} recebeu o pedido e confirma o horário pelo chat.</p>
      <div class="guarda"><span style="color:var(--deep)">${svg(ESCUDO)}</span><span><b>Seu pagamento fica protegido pela ArqDoor</b> até você confirmar o serviço.</span></div>
      ${MODO_DEMONSTRACAO ? '<p style="font-size:12px">Demonstração: nenhum pagamento foi feito.</p>' : ''}
      <button type="button" class="cta" data-act="reset" style="margin-top:8px">Voltar ao cardápio</button></div>`;
    return;
  }
  const ls = linhas();
  const t = totais(L, carrinho(), TAXA_DO_PEDIDO_ILUSTRATIVA);
  const pf = L.perfil;
  const grupo = (tipo, titulo) => {
    const g = ls.filter((l) => l.it.tipo === tipo);
    if (!g.length) return '';
    return `<p class="eyebrow" style="margin-top:4px">${titulo}</p><div class="box">${g.map((l) => `<div class="line"><span class="q">${l.q}×</span>
      <div class="n"><b>${esc(l.it.nome)}</b>${l.os.map((o) => `<span>+ ${esc(o.nome)} (${o.cobranca === 'por_unidade' ? l.q + ' × ' : ''}${brl(o.preco)})</span>`).join('')}</div>
      <span class="val">${brl(l.valor)}</span></div>`).join('')}</div>`;
  };
  const ch = (k, v) => `<button type="button" class="choice ${st[k] === v ? 'on' : ''}" data-set="${k}|${v}">${v}</button>`;
  const casa = L.atendimento?.servicoEmCasa, ent = L.atendimento?.entregaDeProdutos;
  p.innerHTML = `
    <div class="head"><button type="button" class="round" data-act="close" aria-label="Voltar ao cardápio">${svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 18, 2)}</button>
      <div><h2 style="margin:0;font-size:19px;font-weight:500">Seu pedido</h2><p style="margin:0;font-size:12px;color:var(--ink3)">com ${esc(pf.nome)} · ${esc(String(pf.profissao).toLowerCase())}</p></div></div>
    <div class="body">
      <div>${grupo('servico', 'Serviços')}${grupo('produto', 'Produtos')}</div>
      <div style="display:flex;flex-direction:column;gap:10px"><h3 class="h3">Quando?</h3>
        <div class="opts-row">${ch('dia', 'Hoje')}${ch('dia', 'Amanhã')}${ch('dia', 'Outro dia')}</div>
        <div class="opts-row">${ch('periodo', 'Manhã')}${ch('periodo', 'Tarde')}</div>
        <p style="margin:0;font-size:12px;color:var(--ink3)">${O} ${esc(NOME)} confirma o horário pelo chat.</p></div>
      <div style="display:flex;flex-direction:column;gap:10px"><label class="h3" for="end">Onde?</label>
        <input class="field" id="end" placeholder="Rua, número e bairro" value="${esc(st.end)}" autocomplete="off">
        ${t.servicos && casa ? `<p class="aviso-zona">Serviço em casa: ${esc(textoServicoEmCasa(casa))}.</p>` : ''}${t.produtos && ent ? `<p class="aviso-zona">Entrega de produtos: ${esc(textoEntrega(ent))}.</p>` : ''}</div>
      <div class="totals">
        ${t.servicos ? `<div><span>Serviços</span><span>${brl(t.servicos)}</span></div>` : ''}
        ${t.produtos ? `<div><span>Produtos</span><span>${brl(t.produtos)}</span></div>` : ''}
        <div><span>Visita e deslocamento</span><span>${brl(t.visita)}</span></div>
        ${t.taxaNoTotalDoCliente ? `<div><span>Taxa do pedido <span style="color:var(--ink3)">(ArqDoor)</span></span><span>${brl(t.taxa)}</span></div>` : ''}
        <div class="tot"><span>Total</span><span>${brl(t.total)}</span></div></div>
      <div style="display:flex;flex-direction:column;gap:10px"><h3 class="h3">Pagamento</h3>
        <label class="pay ${st.pag === 'pix' ? 'on' : ''}"><input type="radio" name="pag" value="pix" ${st.pag === 'pix' ? 'checked' : ''}><span><b>Pix</b><span>Aprovado na hora</span></span></label>
        <label class="pay ${st.pag === 'cartao' ? 'on' : ''}"><input type="radio" name="pag" value="cartao" ${st.pag === 'cartao' ? 'checked' : ''}><span><b>Cartão de crédito</b><span>À vista</span></span></label></div>
      <div class="protect"><span style="color:var(--deep)">${svg(ESCUDO)}</span>
        <span><b style="font-weight:500;color:var(--ink)">Pagamento protegido pela ArqDoor.</b> ${O} ${esc(NOME)} só recebe depois que você confirmar o serviço feito.</span></div>
    </div>
    <div class="foot"><button type="button" class="cta" data-act="pagar" style="width:100%" ${st.end.trim() ? '' : 'disabled'}>
      ${svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 18, 2)}${st.end.trim() ? `Pagar ${brl(t.total)} com ${st.pag === 'pix' ? 'Pix' : 'cartão'}` : 'Informe o endereço'}</button>
      <p class="powered">${svg(ESCUDO, 13, 2)}Pagamento protegido pela ${MARCA}</p></div>`;
}

function ligarEventos() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open],[data-cat],[data-go],[data-set],[data-act],#open,#orcamento');
    if (!b) return;
    const d = st.draft;
    if (b.dataset.open) abrirItem(b.dataset.open);
    else if (b.dataset.act === 'fecharItem') fecharItem();
    else if (b.dataset.act === 'dmais') { d.q++; renderItem(); }
    else if (b.dataset.act === 'dmenos') { d.q = Math.max(1, d.q - 1); renderItem(); }
    else if (b.dataset.act === 'salvarItem' || b.dataset.act === 'tirarItem') {
      const tirar = b.dataset.act === 'tirarItem';
      st.qtd[d.id] = tirar ? 0 : d.q;
      Object.keys(d.opt).forEach((k) => { if (!tirar && d.opt[k]) st.opt[d.id + '.' + k] = true; else delete st.opt[d.id + '.' + k]; });
      fecharItem(); render();
    } else if (b.dataset.cat) { const i = b.dataset.cat.indexOf('|'); st.cat[b.dataset.cat.slice(0, i)] = b.textContent; render(); }
    else if (b.dataset.go) $(b.dataset.go === 'servicos' ? 'servicos' : 'produtos').scrollIntoView({ behavior: 'smooth' });
    else if (b.dataset.set) { const [k, v] = b.dataset.set.split('|'); st[k] = v; renderSheet(); }
    else if (b.id === 'open') { st.tela = 'carrinho'; $('sheet').classList.add('show'); document.body.style.overflow = 'hidden'; renderSheet(); }
    else if (b.id === 'orcamento') alert(`Aqui entra o fluxo de proposta por link que já existe: ${O.toLowerCase()} ${NOME} avalia no local e manda a proposta com fases.`);
    else if (b.dataset.act === 'close') { $('sheet').classList.remove('show'); document.body.style.overflow = ''; }
    else if (b.dataset.act === 'pagar') { st.tela = 'feito'; renderSheet(); }
    else if (b.dataset.act === 'reset') { st.qtd = {}; st.opt = {}; st.end = ''; st.tela = 'carrinho'; $('sheet').classList.remove('show'); document.body.style.overflow = ''; render(); window.scrollTo({ top: 0 }); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.dopt) { st.draft.opt[t.dataset.dopt] = t.checked; renderItem(); }
    else if (t.name === 'pag') { st.pag = t.value; renderSheet(); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'end') {
      st.end = e.target.value;
      const pos = e.target.selectionStart;
      renderSheet();
      const f = $('end'); f.focus(); f.setSelectionRange(pos, pos);
    }
  });
  $('itemSheet').addEventListener('click', (e) => { if (e.target.id === 'itemSheet') fecharItem(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.draft) fecharItem(); });
  $('sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') { $('sheet').classList.remove('show'); document.body.style.overflow = ''; } });
  const secs = ['servicos', 'produtos'].map((id) => $(id));
  const obs = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) document.querySelectorAll('.switch button').forEach((b) => b.classList.toggle('on', b.dataset.go === en.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach((s) => obs.observe(s));
}

/** Só caminhos relativos simples para .json (sem "..", sem outro site). */
const CAMINHO_OK = /^(?!.*\.\.)[A-Za-z0-9_\-/]+\.json$/;

async function carregar() {
  const q = new URLSearchParams(location.search);
  if (q.get('previa') === '1') {
    const bruto = localStorage.getItem(CHAVE_DA_PREVIA);
    if (!bruto) throw new Error('Nenhum rascunho para pré-visualizar. Monte a loja na demonstração da IA.');
    return { loja: JSON.parse(bruto), previa: true };
  }
  const caminho = q.get('loja') || 'exemplo/adilson.json';
  if (!CAMINHO_OK.test(caminho)) throw new Error('Endereço de dados inválido.');
  const r = await fetch(caminho, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`Não achei os dados da loja (${r.status}).`);
  return { loja: await r.json(), previa: false };
}

/** Loja pausada: o cliente vê o perfil e o aviso; sem itens nem carrinho. Orçamento continua. */
function mostrarPausada() {
  ligarEventos();
  for (const id of ['servicos', 'produtos', 'divider', 'regras']) { const el = $(id); if (el) el.hidden = true; }
  document.querySelector('.switch').hidden = true;
  const aviso = document.createElement('div');
  aviso.className = 'aviso-previa';
  aviso.innerHTML = `<b>Loja pausada.</b> ${O} ${esc(NOME)} não está recebendo pedidos pela loja agora. Você ainda pode pedir um orçamento.`;
  const quote = document.querySelector('.quote');
  $('zonas').after(aviso);
  aviso.after(quote);
  quote.style.margin = '16px';
}

function mostrarErro(titulo, itensDaLista = []) {
  $('app').innerHTML = `<div class="erro-dados"><h2>${esc(titulo)}</h2>${itensDaLista.length ? `<ul>${itensDaLista.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
}

async function iniciar() {
  let dados;
  try { dados = await carregar(); } catch (e) { mostrarErro(e.message); return; }
  const res = validarLoja(dados.loja);
  const invalidosDaLoja = res.pendenciasDaLoja.filter((x) => x.tipo === 'invalido');
  if (invalidosDaLoja.length) { mostrarErro('Os dados desta loja têm erros', invalidosDaLoja.map((x) => `${x.caminho}: ${x.mensagem}`)); return; }
  if (!dados.previa) {
    // O cliente só vê a loja publicada, e dela só os itens aprovados.
    if (dados.loja.estado === 'rascunho' || !res.podePublicar) { mostrarErro('Esta loja ainda não foi publicada'); return; }
    L = versaoPublica(dados.loja, res);
  } else {
    L = dados.loja;
    if (res.pendencias.length) {
      const r = res.itensEmRascunho.length;
      $('aviso-previa').innerHTML = `<div class="aviso-previa"><b>Prévia do rascunho.</b> ${res.pendencias.length} ${res.pendencias.length === 1 ? 'ponto' : 'pontos'} para resolver${r ? `; ${r} ${r === 1 ? 'item fica' : 'itens ficam'} fora do link até a aprovação` : ''}. O cliente não vê esta faixa.</div>`;
    }
  }
  if (L.estado === 'pausada') { renderFixo(); mostrarPausada(); return; }
  renderFixo();
  ligarEventos();
  render();
  // Estados prontos para as fotos de conferência (?demo=item | ?demo=carrinho | ?demo=lista)
  const demo = q('demo');
  if (demo && itens().length >= 3) {
    const s = itens().filter((i) => i.tipo === 'servico' && temPreco(i)), pr = itens().filter((i) => i.tipo === 'produto' && temPreco(i));
    if (s[0]) { st.qtd[s[0].id] = 2; if (s[0].opcionais?.[0]) st.opt[s[0].id + '.' + s[0].opcionais[0].id] = true; }
    if (s[2]) st.qtd[s[2].id] = 1;
    if (pr[0]) st.qtd[pr[0].id] = 2;
    render();
    if (demo === 'item' && s[0]) abrirItem(s[0].id);
    if (demo === 'carrinho') { st.end = 'Rua Exemplo, 100'; $('sheet').classList.add('show'); renderSheet(); }
  }
}
const q = (k) => new URLSearchParams(location.search).get(k);

iniciar();
