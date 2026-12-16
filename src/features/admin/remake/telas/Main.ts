// @ts-nocheck
/* Lógica da tela Main, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Main.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { painel, fmt, comExemplo } from '../ponte';
import * as V from '../dados/visao';
import { situacaoDaVisita } from '../dados/negocios';
import * as EQ from '../dados/equipe';
import { chaveDaUrgencia } from '../dados/marcaDaUrgencia';
import { contaNova, hora, linhaDaPresenca, presencaAoVivo } from '../dados/presenca';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1660}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { funilAberto: false, pf: 'prestador', mes: 0, dia: null, pessoa: null, sessao: 0 }; }
  renderVals() {
    const st = this.state;
    const nada = () => {};
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    // Cores por área: o mesmo ícone e a mesma cor em todo o painel.
    const C = { pessoas: '#7AA7FF', ia: '#C4A7FF', fin: '#7EE0B0', neg: '#F07A3A', prazo: '#F5B84B', sis: '#F5B84B' };
    const P = {
      escudo: 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM8.8 12.2l2.2 2.2 4.3-4.4',
      ia: 'M12 3l2 6.5L20.5 12 14 14.5 12 21l-2-6.5L3.5 12 10 9.5z',
      seta: 'M4 12h14M12 6l6 6-6 6',
      sino: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
      loop: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
      anexo: 'M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3',
      codigo: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14',
      play: 'M8 5.5v13l10-6.5z',
      bandeira: 'M5 21V4h11l-2 4 2 4H5',
      caneta: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
      pino: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2',
      cartao: 'M3 6h18v12H3zM3 10h18M7 15h4',
      relogio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2',
      doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
      msg: 'M4 5h16v11H9l-5 4z',
      porta: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
    };
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const ic = (nome, cor, t = 30) => ({ d: P[nome], cor, chip: chip(cor, t) });
    const ponto = (cor) => cor ? 'width: 6px; height: 6px; border-radius: 3px; background: ' + cor : 'display: none';
    const navBtn = (ok, largo) => 'height: ' + (largo ? 34 : 30) + 'px; ' + (largo ? 'padding: 0 14px; ' : 'width: 30px; ') + 'border-radius: ' + (largo ? 10 : 8) + 'px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); font-family: inherit; font-size: ' + (largo ? 12.5 : 15) + 'px; font-weight: 600; ' + (ok ? 'color: #EDEBE7; cursor: pointer' : 'color: #55524E; cursor: default; opacity: 0.6');


    // A bolinha só aparece quando há algo para resolver naquela ação.
    const bolinha = (n) => n ? 'min-width: 20px; height: 20px; box-sizing: border-box; padding: 0 6px; border-radius: 10px; background: #E8611A; color: #FFFFFF; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex: none' : 'display: none';
    // ---------- dados reais (07/12/2026) ----------
    const dono = !painel.revisor;
    const docs = V.documentosEmAnalise(this);
    const iaErr = dono ? V.conversasDeIAComErro(this) : null;
    const fila = dono ? V.repassesNaFila(this) : null;
    const den = dono ? V.denunciasAbertas(this) : null;
    const err = dono ? V.erros(this) : null;
    const vis = dono ? V.visitas(this) : null;
    const nDocs = docs.valor ? docs.valor.pessoas : 0;
    const nIa = iaErr && iaErr.valor ? iaErr.valor.total : 0;
    // fila de repasses: fases e serviços extras pagos, no mesmo aviso (Rafael, 07/12/2026)
    const nRepF = fila && fila.valor ? fila.valor.fases : 0, nRepX = fila && fila.valor ? fila.valor.extras || 0 : 0, nRep = nRepF + nRepX;
    const repTxt = [nRepF ? nRepF + (nRepF === 1 ? ' fase' : ' fases') : '', nRepX ? nRepX + (nRepX === 1 ? ' serviço extra' : ' serviços extras') : ''].filter(Boolean).join(' e ') + ' esperando repasse';
    const acoes = [
      { titulo: 'Verificar perfis', qtd: docs.erro ? '?' : nDocs, aviso: docs.erro ? 'Não deu para ler os documentos' : nDocs + ' perfis para verificar', link: 'Pessoas.dc.html#aba=verificacao', ...ic('escudo', C.pessoas) },
      { titulo: 'Conversas com IA', qtd: iaErr && iaErr.erro ? '?' : nIa, aviso: iaErr && iaErr.erro ? 'Não deu para ler as conversas com IA' : nIa + ' conversas com erro', link: 'IA.dc.html#aba=conversas', ...ic('ia', C.ia) },
      { titulo: 'Registrar repasse', qtd: fila && fila.erro ? '?' : nRep, aviso: fila && fila.erro ? 'Não deu para ler a fila de repasses' : repTxt, link: 'Negocios.dc.html#aba=repasses', ...ic('seta', C.fin) },
      // abre o quadro de Notificações (a aba de Pessoas era do protótipo e caía no Quadro), lote 2, E7
      { titulo: 'Mandar aviso', qtd: 0, aviso: '', link: '#', clicar: (e) => { if (e && e.preventDefault) e.preventDefault(); painel.abrirAntigo({ tipo: 'notificacoes' }); }, ...ic('sino', C.sis) },
    ].filter((x) => dono || x.titulo === 'Verificar perfis').map((x) => ({ ...x, bolinha: bolinha(x.qtd) }));

    const sev = { 3: ['Urgente', '#F87171'], 2: ['Alta', '#F5B84B'], 1: ['Média', '#7AA7FF'] };
    // ---------- Urgências (modal) ----------
    const UG_AREA = { 'Negócios': C.neg, Conversas: C.pessoas, Pessoas: C.pessoas, IA: C.ia, Sistema: C.sis, Financeiro: C.fin };
    const UG_QUEM = { sistema: ['Sistema', 'SI', '#F5B84B'], ia: ['IA', 'IA', '#A57CF0'], equipe: ['Equipe', 'EQ', '#2D6E62'], Rafael: ['Rafael', 'RA', '#2D6E62'], Vitor: ['Vitor', 'VI', '#3D5A80'] };
    // Urgências (07/12/2026): as do sistema são calculadas aqui; as à mão e as resolvidas ficam no
    // servidor (/admin/urgencias). A do sistema resolvida volta se mudar o que está aberto: a chave é
    // tipo:qtd:marca dos itens (dados/marcaDaUrgencia.ts, lote 2 da validação do admin, E6).
    const URG = dono ? EQ.urgencias(this) : null;
    const URGV = (URG && URG.valor) || [];
    const msgErro = (er) => String((er && er.message) || er || 'erro').replace(/^Error:\s*/, '').slice(0, 200);
    const arqTxt = (u) => (u.resolvida_em ? fmt.dataHora(u.resolvida_em) + ' por ' + (u.resolvida_por || 'Equipe') : '');
    const resolvidasSis = new Map(URGV.filter((u) => u.origem === 'sistema' && u.chave).map((u) => [u.chave, u]));
    const UG_BASE = [];
    if (nDocs) UG_BASE.push({ id: 'docs', n: 2, titulo: nDocs + (nDocs === 1 ? ' perfil esperando verificação' : ' perfis esperando verificação'), texto: docs.valor.total + ' documentos em análise na fila.', area: 'Pessoas', quem: 'sistema', via: 'Fila de documentos', quando: 'agora', onde: 'Pessoas · Verificação', link: 'Pessoas.dc.html#aba=verificacao', itens: docs.valor.ids });
    if (den && den.valor && den.valor.total) UG_BASE.push({ id: 'den', n: 2, itens: den.valor.ids, titulo: den.valor.total + (den.valor.total === 1 ? ' denúncia aberta' : ' denúncias abertas'), texto: 'Denúncias de perfil esperando decisão da equipe.', area: 'Pessoas', quem: 'sistema', via: 'Denúncias de perfil', quando: 'agora', onde: 'Pessoas · Problemas', link: 'Pessoas.dc.html#aba=problemas' });
    if (vis && vis.valor && vis.valor.contestadas) UG_BASE.push({ id: 'vis', n: 3, itens: vis.valor.idsContestadas, titulo: vis.valor.contestadas + (vis.valor.contestadas === 1 ? ' visita contestada' : ' visitas contestadas'), texto: 'Cliente ou profissional contestou a visita técnica.', area: 'Negócios', quem: 'sistema', via: 'Contestação de visita', quando: 'agora', onde: 'Negócios · Disputas', link: 'Negocios.dc.html#aba=disputas' });
    if (nRep) UG_BASE.push({ id: 'rep', n: 2, itens: ((fila.valor && fila.valor.contratos) || []).map((c) => c.ticket_id + '.' + (c.ready_steps_count || 0) + '.' + (c.ready_extras_count || 0)), titulo: repTxt, texto: (nRepX ? 'Cliente pagou (e aprovou a fase, ou pagou o serviço extra).' : 'Cliente pagou e aprovou.') + ' Faça na Pagar.me e registre aqui.', area: 'Financeiro', quem: 'sistema', via: 'Fila de repasses', quando: 'agora', onde: 'Negócios · Repasses', link: 'Negocios.dc.html#aba=repasses' });
    // Pendências de dinheiro (Rafael, 07/12/2026): o painel avisa toda solicitação ligada a pagamento;
    // a equipe faz o repasse ou o estorno no painel da Pagar.me e registra aqui. Fonte: /admin/pendencias-de-dinheiro.
    // repasse_fase, servico_extra e visita_contestada já entram acima (fila de repasses, que inclui o
    // serviço extra pago, e contestação de visita).
    const PD = dono ? EQ.pendenciasDeDinheiro(this) : null;
    const PD_URG = { repasse_visita: ['repvis', 'Financeiro', 'repasse de visita a fazer', 'repasses de visita a fazer'], estorno_visita: ['estvis', 'Financeiro', 'estorno de visita a fazer', 'estornos de visita a fazer'],
      estorno_fase: ['estfase', 'Financeiro', 'reembolso de reclamação a fazer', 'reembolsos de reclamação a fazer'], repasse_reclamacao: ['repfase', 'Financeiro', 'repasse de reclamação a fazer', 'repasses de reclamação a fazer'],
      reclamacao: ['recl', 'Negócios', 'reclamação para a ArqDoor decidir', 'reclamações para a ArqDoor decidir'], revertido: ['revert', 'Financeiro', 'pagamento revertido na Pagar.me', 'pagamentos revertidos na Pagar.me'] };
    ((PD && PD.valor && PD.valor.grupos) || []).forEach((g) => { const m = PD_URG[g.tipo]; if (!m || !g.qtd) return;
      UG_BASE.push({ id: m[0], n: g.nivel || 2, itens: (g.itens || []).map((i) => i.chave), titulo: g.qtd + ' ' + (g.qtd === 1 ? m[2] : m[3]), texto: String((g.itens[0] && g.itens[0].texto) || '').slice(0, 160) + (g.qtd > 1 ? ' E mais ' + (g.qtd - 1) + '.' : ''), area: m[1], quem: 'sistema', via: 'Pendências de dinheiro', quando: 'agora', onde: g.titulo, link: g.onde || '' }); });
    if (err && err.valor && err.valor.novos) { const e0 = err.valor.itens[0]; UG_BASE.push({ id: 'err', n: err.valor.novos >= 10 ? 2 : 1, itens: (err.valor.itens || []).map((e) => e.id), titulo: err.valor.novos + (err.valor.novos === 1 ? ' erro novo' : ' erros novos'), texto: e0 ? String(e0.mensagem || '').slice(0, 140) : 'Erros da plataforma sem análise.', area: 'Sistema', quem: 'sistema', via: 'Monitor de erros', quando: e0 ? fmt.relativo(e0.ultima_em) : 'agora', onde: 'Sistema · Erros', link: 'Sistema.dc.html#sec=erros' }); }
    if (nIa) UG_BASE.push({ id: 'ia', n: 1, itens: ((iaErr && iaErr.valor && iaErr.valor.itens) || []).map((c) => c.id), titulo: nIa + (nIa === 1 ? ' conversa com IA teve erro' : ' conversas com IA tiveram erro'), texto: 'Conversas em que a IA falhou em algum turno.', area: 'IA', quem: 'sistema', via: 'Conversas com IA', quando: 'agora', onde: 'IA e regras · Conversas', link: 'IA.dc.html#aba=conversas' });
    // fontes das urgências que não responderam: a lista não pode parecer completa (lote 2, E1)
    const FALHAS_URG = [[docs, 'documentos'], [iaErr, 'conversas com IA'], [fila, 'fila de repasses'], [den, 'denúncias'], [err, 'erros'], [vis, 'visitas'], [PD, 'pendências de dinheiro'], [URG, 'urgências da equipe']]
      .filter(([l]) => l && l.erro).map(([, n]) => n)
      .concat(PD && PD.valor && PD.valor.falhas && PD.valor.falhas.length ? ['parte das pendências de dinheiro (' + PD.valor.falhas.join(', ') + ')'] : []);
    UG_BASE.forEach((u) => { u.chave = chaveDaUrgencia(u.id, u.id === 'rep' ? nRep : Number((String(u.titulo).match(/^\d+/) || ['0'])[0]), u.itens); });
    const chavesAgora = new Set(UG_BASE.map((u) => u.chave));
    const UG_SIS_VELHAS = [...resolvidasSis.values()].filter((u) => !chavesAgora.has(u.chave)).map((u) => ({ id: 's' + u.id, chave: u.chave, n: u.nivel, titulo: u.titulo, texto: u.texto, area: u.area, quem: 'sistema', via: 'Calculada pelo painel', quando: fmt.dataHora(u.criada_em), onde: 'Visão geral', link: u.link || '', arq: arqTxt(u) }));
    const UG_MAN = URGV.filter((u) => u.origem === 'manual').map((u) => ({ id: 'm' + u.id, srvId: u.id, n: u.nivel, titulo: u.titulo, texto: u.texto, area: u.area, quem: 'equipe', autorNome: u.autor, via: 'Adicionada à mão', quando: fmt.relativo ? fmt.relativo(u.criada_em) : fmt.dataHora(u.criada_em), onde: 'Adicionada pela Visão geral', link: u.link || '', arq: arqTxt(u) }));
    const UG = UG_BASE.map((u) => { const r = resolvidasSis.get(u.chave); return { ...u, arq: r ? arqTxt(r) : '' }; }).concat(UG_MAN, UG_SIS_VELHAS);
    const ugAbertas = UG.filter((u) => !u.arq).sort((a, b) => b.n - a.n);
    const ugArq = UG.filter((u) => u.arq);
    const alertas = ugAbertas.map((u) => {
      const [nivel, cor] = sev[u.n], ac = UG_AREA[u.area] || C.sis;
      return { ...u, nivel, abrir: () => this.setState({ ugAberto: true, ugAba: 'abertas', ugSel: u.id, ugNova: false }),
        faixa: 'width: 4px; flex: none; border-radius: 2px; background: ' + cor + '; box-shadow: 0 0 0 3px ' + rgba(cor, 0.08),
        areaEstilo: 'padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: ' + ac + '; background: ' + rgba(ac, 0.1) };
    });
    const ug = (() => {
      const aba = st.ugAba || 'abertas', vis = aba === 'abertas' ? ugAbertas : ugArq;
      const chip = (q, tam) => { const [, , cor] = UG_QUEM[q] || UG_QUEM.Rafael; return 'width: ' + tam + 'px; height: ' + tam + 'px; flex: none; border-radius: ' + tam / 2 + 'px; display: inline-flex; align-items: center; justify-content: center; font-size: ' + (tam > 20 ? 11 : 8.5) + 'px; font-weight: 800; color: #F4F2EE; background: ' + cor; };
      const areaEstilo = (a) => { const c = UG_AREA[a] || C.sis; return 'padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: ' + c + '; background: ' + rgba(c, 0.1); };
      const statusEstilo = (u) => 'font-size: 11.5px; font-weight: 700; color: ' + (u.arq ? '#7EE0B0' : '#F5B84B');
      const selId = vis.some((u) => u.id === st.ugSel) ? st.ugSel : (vis[0] || {}).id;
      const lista = vis.map((u) => ({ ...u, faixa: 'width: 4px; align-self: stretch; min-height: 18px; flex: none; border-radius: 2px; background: ' + sev[u.n][1],
        areaEstilo: areaEstilo(u.area), status: u.arq ? 'Resolvida' : 'Aberta', statusEstilo: statusEstilo(u),
        quemNome: u.autorNome || (UG_QUEM[u.quem] || UG_QUEM.Rafael)[0], quemSigla: u.autorNome ? fmt.sigla(u.autorNome) : (UG_QUEM[u.quem] || UG_QUEM.Rafael)[1], quemChip: chip(u.quem, 16),
        pick: () => this.setState({ ugSel: u.id, ugNova: false }),
        estilo: 'width: calc(100% + 20px); margin: 0 -10px; display: flex; gap: 12px; align-items: stretch; padding: 12px 10px; border-radius: 12px; border: 0; font-family: inherit; text-align: left; color: inherit; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.04); background: ' + (u.id === selId && !st.ugNova ? 'rgba(255,255,255,0.06)' : 'transparent') }));
      const d = vis.find((u) => u.id === selId);
      const cartao = 'padding: 20px; border-radius: 18px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); flex-direction: column; gap: 14px; ';
      const det = d ? { ...d, nivel: sev[d.n][0], faixa: 'width: 4px; height: 18px; border-radius: 2px; background: ' + sev[d.n][1], nivelEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + sev[d.n][1], areaEstilo: areaEstilo(d.area),
        status: d.arq ? 'Resolvida' : 'Aberta', statusEstilo: statusEstilo(d),
        quemNome: d.autorNome || (UG_QUEM[d.quem] || UG_QUEM.Rafael)[0], quemSigla: d.autorNome ? fmt.sigla(d.autorNome) : (UG_QUEM[d.quem] || UG_QUEM.Rafael)[1], quemChipG: chip(d.quem, 30),
        arquivada: d.arq ? 'Resolvida em ' + d.arq : '', arqEstilo: d.arq ? 'color: #7EE0B0' : 'display: none', arqRotEstilo: d.arq ? 'color: #8F8B85' : 'display: none',
        link: d.link || '#', irEstilo: (d.link ? 'display: flex; ' : 'display: none; ') + 'align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); font-size: 12.5px; font-weight: 600',
        resolver: d.arq || st.ugSalvando || !dono ? nada : () => {
          this.setState({ ugSalvando: true, ugAviso: '' });
          (d.srvId ? EQ.resolverUrgencia(d.srvId) : EQ.resolverUrgenciaDoSistema({ chave: d.chave, titulo: d.titulo, texto: d.texto, nivel: d.n, area: d.area, link: d.link }))
            .then(() => this.setState({ ugSalvando: false, ugAviso: 'Marcada como resolvida. Ela fica em Arquivadas.' }), (er) => this.setState({ ugSalvando: false, ugAviso: 'Não deu para salvar: ' + msgErro(er) })); },
        resolverTxt: st.ugSalvando ? 'Salvando…' : 'Marcar como resolvida', resolverDica: d.srvId ? 'Grava no servidor' : 'Grava no servidor; volta se mudar o que está aberto',
        resolverEstilo: (d.arq || !dono ? 'display: none; ' : '') + 'height: 36px; padding: 0 14px; border-radius: 10px; border: 0; background: #F3EFD9; color: #141413; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: ' + (st.ugSalvando ? 'wait' : 'pointer') }
        : { titulo: '', texto: '', nivel: '', area: '', status: '', link: '#', irEstilo: 'display: none', resolverEstilo: 'display: none', arqEstilo: 'display: none', arqRotEstilo: 'display: none', resolver: () => {} };
      const fN = st.ugNivel || 1, fA = st.ugArea || 'Sistema', fT = st.ugTitulo || '', ok = fT.trim().length > 2;
      const pilula = (on, cor) => 'height: 32px; padding: 0 12px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; border: 1px solid ' + (on ? cor : 'rgba(255,255,255,0.1)') + '; color: ' + (on ? cor : '#B5B1AA') + '; background: ' + (on ? rgba(cor, 0.12) : 'transparent');
      return {
        aberto: !!st.ugAberto, fechar: () => this.setState({ ugAberto: false, ugNova: false }),
        abas: [['abertas', 'Abertas · ' + ugAbertas.length, 'M12 3l9 16H3zM12 10v4M12 17h.01'], ['arquivadas', 'Arquivadas · ' + ugArq.length, 'M3 7h18v4H3zM5 11v9h14v-9M10 15h4']].map(([id, label, dd]) => { const on = id === aba; return { label, d: dd, on: String(on), pick: () => this.setState({ ugAba: id, ugSel: null, ugNova: false }), tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA') }; }),
        lista, det, vazio: aba === 'abertas' ? (FALHAS_URG.length ? 'Nenhuma urgência aberta nas partes que responderam. Não deu para ler: ' + FALHAS_URG.join(', ') + '.' : 'Nenhuma urgência aberta.') : 'Nada arquivado ainda.', vazioEstilo: vis.length ? 'display: none' : 'margin: 14px 0; font-size: 13px; color: #8F8B85',
        detEstilo: cartao + (st.ugNova || !d ? 'display: none' : 'display: flex'), formEstilo: cartao + (st.ugNova ? 'display: flex' : 'display: none'),
        novaAbrir: dono ? () => this.setState({ ugNova: true, ugAviso: '', ugTitulo: '', ugTexto: '' }) : nada, novaTxt: '+ Adicionar urgência', novaDica: dono ? '' : 'Só o dono adiciona urgência', novaEstiloExtra: dono ? '' : 'display: none', novaCancelar: () => this.setState({ ugNova: false }),
        euChip: chip('equipe', 22), euNome: (painel.membro && (painel.membro.nome || painel.membro.email)) || 'Equipe', euSigla: fmt.sigla((painel.membro && (painel.membro.nome || painel.membro.email)) || 'EQ'),
        aviso: st.ugAviso || '', avisoEstilo: st.ugAviso ? 'font-size: 12px; color: ' + (/^Não deu/.test(st.ugAviso) ? '#F87171' : '#7EE0B0') : 'display: none', fTitulo: fT, fTexto: st.ugTexto || '', parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); },
        setTitulo: (e) => this.setState({ ugTitulo: e.target.value }), setTexto: (e) => this.setState({ ugTexto: e.target.value }),
        niveis: [1, 2, 3].map((n) => ({ label: sev[n][0], pick: () => this.setState({ ugNivel: n }), estilo: pilula(n === fN, sev[n][1]) })),
        areas: ['Negócios', 'Pessoas', 'Conversas', 'IA', 'Financeiro', 'Sistema'].map((a) => ({ label: a, pick: () => this.setState({ ugArea: a }), estilo: pilula(a === fA, UG_AREA[a]) })),
        salvarEstilo: 'height: 38px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: ' + (ok ? 'pointer; background: #F3EFD9; color: #141413' : 'not-allowed; background: rgba(255,255,255,0.08); color: #6F6C67'),
        novaSalvar: () => { if (!ok || st.ugSalvando) return; this.setState({ ugSalvando: true, ugAviso: '' });
          EQ.criarUrgencia({ titulo: fT.trim(), texto: (st.ugTexto || '').trim(), nivel: fN, area: fA })
            .then((r) => this.setState({ ugSalvando: false, ugNova: false, ugAba: 'abertas', ugSel: r && r.urgencia ? 'm' + r.urgencia.id : null, ugTitulo: '', ugTexto: '', ugAviso: 'Urgência adicionada.' }), (er) => this.setState({ ugSalvando: false, ugAviso: 'Não deu para salvar: ' + msgErro(er) })); },
      };
    })();

    // ---------- Calendário ----------
    const T = {
      inicio: ['Início de fase', 'play', C.neg], fim: ['Fim de fase', 'bandeira', C.neg], aceite: ['Aceite da proposta', 'caneta', C.neg], visita: ['Visita', 'pino', C.neg],
      pagamento: ['Pagamento', 'cartao', C.fin], repasse: ['Repasse', 'seta', C.fin], prazo: ['Prazo', 'relogio', C.prazo],
    };
    // Eventos reais: pagamentos (pago e vencimento), contratos (aceite) e visitas.
    // Início e fim de fase pedem a rota de calendário no backend (falta backend).
    const pad0 = (n) => String(n).padStart(2, '0');
    const kData = (v) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.getFullYear() + '-' + pad0(d.getMonth() + 1) + '-' + pad0(d.getDate()); };
    const kHora = (v) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? '' : pad0(d.getHours()) + ':' + pad0(d.getMinutes()); };
    const nome = (u) => (u && (u.name || u.nome)) || '';
    // Calendário por mês (lote 2 da validação do admin, E5): cada mês mostrado busca os próprios
    // pagamentos, contratos e visitas (dados/visao.ts calendarioDoMes), não os 50 mais recentes.
    const eventosDoMes = (CM) => {
      const E = [];
      CM.pagamentos.forEach((x) => {
        const dupla = [nome(x.contractor), nome(x.provider)].filter(Boolean).join(' → ');
        if (x.paid_at && kData(x.paid_at)) E.push({ contratoHref: 'Negocios.dc.html#aba=propostas&aberto=ct' + x.ticket_id, perfilId: x.provider && x.provider.id, data: kData(x.paid_at), tipo: 'pagamento', hora: kHora(x.paid_at), titulo: 'Pagamento #' + x.id, pessoa: dupla, contrato: 'Contrato #' + x.ticket_id, valor: fmt.reais(x.amount), situacao: x.status_bucket === 'paid' ? 'Aprovado' : String(x.status || '') });
        else if (x.status_bucket === 'running' && x.due_date && kData(x.due_date)) E.push({ contratoHref: 'Negocios.dc.html#aba=propostas&aberto=ct' + x.ticket_id, perfilId: x.provider && x.provider.id, data: kData(x.due_date), tipo: 'prazo', hora: kHora(x.due_date), titulo: 'Vencimento do pagamento #' + x.id, pessoa: dupla, contrato: 'Contrato #' + x.ticket_id, valor: fmt.reais(x.amount), situacao: 'Aguardando pagamento' });
      });
      CM.contratos.forEach((x) => {
        if (x.created_at && kData(x.created_at)) E.push({ contratoHref: 'Negocios.dc.html#aba=propostas&aberto=ct' + x.id, perfilId: x.provider && x.provider.id, data: kData(x.created_at), tipo: 'aceite', hora: kHora(x.created_at), titulo: 'Contrato #' + x.id + ' formado', pessoa: [nome(x.contractor), nome(x.provider)].filter(Boolean).join(' e '), contrato: 'Contrato #' + x.id, valor: fmt.reais(x.total_price), situacao: String(x.status || '') });
      });
      CM.visitas.forEach((x) => {
        if (x.scheduled_start && kData(x.scheduled_start)) E.push({ contratoHref: 'Negocios.dc.html#aba=visitas&aberto=vs' + x.id, perfilId: x.profissional && x.profissional.id, data: kData(x.scheduled_start), tipo: 'visita', hora: kHora(x.scheduled_start), titulo: 'Visita técnica #' + x.id, pessoa: [nome(x.cliente), nome(x.profissional)].filter(Boolean).join(' e '), contrato: 'Visita #' + x.id, valor: fmt.reais(x.total_price), situacao: situacaoDaVisita(x.status) });
        if (x.completion_confirmation_due_at && kData(x.completion_confirmation_due_at)) E.push({ contratoHref: 'Negocios.dc.html#aba=visitas&aberto=vs' + x.id, perfilId: x.profissional && x.profissional.id, data: kData(x.completion_confirmation_due_at), tipo: 'prazo', hora: kHora(x.completion_confirmation_due_at), titulo: 'Prazo para confirmar a visita #' + x.id, pessoa: nome(x.cliente), contrato: 'Visita #' + x.id, valor: fmt.reais(x.total_price), situacao: 'Confirma sozinha se ninguém contestar' });
      });
      // "Abrir contrato" e "Abrir perfil" do calendário abrem o item certo (lote 2, E7); sem id, o botão some
      E.forEach((ev) => {
        ev.contratoHref = ev.contratoHref || 'Negocios.dc.html';
        ev.perfilHref = ev.perfilId ? 'Perfil.dc.html?id=' + ev.perfilId : '';
        ev.perfilEstilo = ev.perfilId ? '' : 'display: none';
      });
      return E;
    };
    const vazioDoMes = { pagamentos: [], contratos: [], visitas: [], carregando: false, falhas: [], cortado: false };
    const CAL = dono ? V.calendarioDoMes(this, st.mes) : vazioDoMes;
    const E = eventosDoMes(CAL);
    // "Próximos" olham este mês e o seguinte, em qualquer mês que esteja na tela
    const CAL0 = !dono ? vazioDoMes : st.mes === 0 ? CAL : V.calendarioDoMes(this, 0);
    const CAL1 = !dono ? vazioDoMes : st.mes === 1 ? CAL : V.calendarioDoMes(this, 1);
    const E01 = eventosDoMes(CAL0).concat(eventosDoMes(CAL1));
    const calNota = !dono ? ''
      : CAL.falhas.length ? 'Não deu para ler ' + CAL.falhas.join(', ') + ' deste mês.'
      : CAL.carregando ? 'Carregando o mês…'
      : CAL.cortado ? 'Mês com muitos eventos: mostrando os primeiros 200 pagamentos, 200 contratos e 100 visitas.'
      : '';
    const porDia = {};
    E.forEach((e) => { (porDia[e.data] = porDia[e.data] || []).push(e); });
    Object.values(porDia).forEach((l) => l.sort((a, b) => a.hora.localeCompare(b.hora)));
    const dias = Object.keys(porDia).sort();
    const HOJE = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
    const pad = (n) => String(n).padStart(2, '0');
    const chave = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const ddmm = (k) => k.slice(8, 10) + '/' + k.slice(5, 7);
    const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const dow = (k) => SEM[new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)).getDay()];
    const qtd = (n) => n + (n === 1 ? ' evento' : ' eventos');
    const cores = (l) => [...new Set(l.map((e) => T[e.tipo][2]))];
    const abrirDia = (k) => () => this.setState({ dia: k, pessoa: null });

    const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const agora = new Date();
    const base = new Date(agora.getFullYear(), agora.getMonth() + st.mes, 1);
    const m = base.getMonth();
    const ultimo = new Date(base.getFullYear(), m + 1, 0).getDate();
    const linhas = Math.ceil((base.getDay() + ultimo) / 7);
    const celulas = [];
    for (let i = 0; i < linhas * 7; i++) {
      const d = new Date(base.getFullYear(), m, 1 - base.getDay() + i);
      const k = chave(d);
      const doMes = d.getMonth() === m;
      const l = porDia[k] || [];
      const cs = cores(l);
      const hoje = k === HOJE;
      const passado = k < HOJE;
      celulas.push({
        num: d.getDate(),
        rotulo: l.length ? qtd(l.length) + ' em ' + ddmm(k) : ddmm(k),
        resumo: l.length === 1 ? T[l[0].tipo][0] : (l.length ? qtd(l.length) : ''),
        p1: ponto(cs[0]), p2: ponto(cs[1]), p3: ponto(cs[2]),
        abrir: l.length ? abrirDia(k) : nada,
        estilo: 'height: 68px; min-width: 0; box-sizing: border-box; padding: 7px 8px; border-radius: 10px; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; text-align: left; font-family: inherit; color: inherit; '
          + (l.length ? 'cursor: pointer; background: rgba(255,255,255,0.04); ' : 'cursor: default; background: rgba(255,255,255,0.012); ')
          + 'border: 1px solid ' + (hoje ? 'rgba(243,239,217,0.55)' : 'rgba(255,255,255,0.05)') + '; opacity: ' + (doMes ? (passado ? 0.62 : 1) : 0.28),
        numEstilo: hoje
          ? 'align-self: flex-start; min-width: 20px; height: 20px; padding: 0 5px; box-sizing: border-box; border-radius: 10px; background: #F3EFD9; color: #141413; font-size: 11.5px; font-weight: 800; display: flex; align-items: center; justify-content: center'
          : 'font-size: 12px; font-weight: 600; color: ' + (l.length ? '#F4F2EE' : '#8F8B85'),
      });
    }
    const porDia01 = {};
    E01.forEach((e) => { (porDia01[e.data] = porDia01[e.data] || []).push(e); });
    const mesDe = (k) => (k.slice(0, 7) === V.limitesDoMes(0).de.slice(0, 7) ? 0 : 1);
    const proximos = Object.keys(porDia01).sort().filter((k) => k > HOJE).slice(0, 3).map((k) => {
      const l = porDia01[k]; const cs = cores(l);
      return { titulo: qtd(l.length) + ' em ' + ddmm(k), sub: dow(k) + ' · ' + [...new Set(l.map((e) => T[e.tipo][0]))].join(', '), p1: ponto(cs[0]), p2: ponto(cs[1]), p3: ponto(cs[2]), abrir: () => this.setState({ dia: k, pessoa: null, mes: mesDe(k) }) };
    });

    let modalDia = { titulo: '', sub: '', eventos: [], anterior: nada, seguinte: nada, antEstilo: '', segEstilo: '' };
    if (st.dia && porDia[st.dia]) {
      const i = dias.indexOf(st.dia);
      const l = porDia[st.dia];
      modalDia = {
        titulo: qtd(l.length) + ' em ' + ddmm(st.dia),
        sub: dow(st.dia) + (st.dia === HOJE ? ' · hoje' : st.dia < HOJE ? ' · já aconteceu' : ' · previsto'),
        eventos: l.map((e) => ({ ...e, ...ic(T[e.tipo][1], T[e.tipo][2], 34), tipo: T[e.tipo][0], tipoEstilo: 'font-size: 11.5px; font-weight: 600; color: ' + T[e.tipo][2] })),
        anterior: i > 0 ? abrirDia(dias[i - 1]) : nada,
        seguinte: i < dias.length - 1 ? abrirDia(dias[i + 1]) : nada,
        antEstilo: navBtn(i > 0), segEstilo: navBtn(i < dias.length - 1),
      };
    }

    // ---------- Perfis online ----------
    const A = (hora, texto, icone, area) => ({ hora, texto, ...ic(icone, C[area], 26) });
    // Presença ao vivo (dados/presenca.ts): só o dono vê; o modal de sessões fica sem dados ainda.
    const pessoas = [];
    const PR = presencaAoVivo(this);
    const online = PR.online.map(linhaDaPresenca).map((l) => ({
      nome: l.nome, sigla: l.sigla, ph: l.ph, papel: l.papel, tela: 'app ou site', desde: l.inicio, dur: l.dur, abrir: () => this.ir(l.href),
    }));
    const onlineAviso = !PR.disponivel ? 'Presença ao vivo só para o dono do painel.'
      : PR.erro && !PR.carregou ? 'Não deu para ler a presença agora: ' + PR.erro
      : !PR.carregou ? 'Carregando quem está online...'
      : 'Ninguém online agora.';

    // ---------- Acessaram nas últimas 24 horas (Rafael, 08/12/2026) ----------
    // Mesma presença: quem está online agora, quem saiu nas últimas 24 h (users.last_seen_at,
    // gravado no máximo a cada 5 min) e as contas criadas nas últimas 24 h, com o selo "conta nova".
    // Do acesso mais recente para o mais antigo; tocar abre o perfil, como em Perfis online.
    const agoraMs = Date.now();
    const msDe = (v) => { const t = new Date(String(v || '')).getTime(); return Number.isFinite(t) ? t : 0; };
    const acessos24 = [
      ...PR.online.map((p) => ({ p, quando: agoraMs })),
      ...PR.recentes.map((p) => ({ p, quando: Math.max(msDe(p.visto_em), msDe(p.criado_em)) })),
    ].filter((x) => x.quando > agoraMs - 24 * 3600e3).sort((a, b) => b.quando - a.quando).map(({ p }) => {
      const l = linhaDaPresenca(p);
      const quando = p.online ? 'online agora'
        : p.visto_em ? 'acessou ' + fmt.relativo(p.visto_em) + ' · ' + hora(p.visto_em)
        : 'criou a conta ' + fmt.relativo(p.criado_em) + ' · ' + hora(p.criado_em);
      return { nome: l.nome, sigla: l.sigla, ph: l.ph, papel: l.papel, novo: contaNova(p, agoraMs), quando,
        quandoEstilo: 'font-size: 12px; white-space: nowrap; color: ' + (p.online ? '#F87171' : '#A9A59F'), abrir: () => this.ir(l.href) };
    });
    const acessosAviso = !PR.disponivel ? 'Acessos só para o dono do painel.'
      : PR.erro && !PR.carregou ? 'Não deu para ler os acessos agora: ' + PR.erro
      : !PR.carregou ? 'Carregando quem acessou...'
      : 'Ninguém acessou nas últimas 24 horas.';

    let modalSessao = { nome: '', sigla: '', ph: '', papel: '', rotulo: '', horario: '', n: 0, total: 0, acoes: [], dados: [], anterior: nada, seguinte: nada, antEstilo: '', segEstilo: '', classe: '', corSinal: '#6F6C67' };
    if (st.pessoa !== null && pessoas[st.pessoa]) {
      const p = pessoas[st.pessoa];
      const j = Math.min(st.sessao, p.sessoes.length - 1);
      const s = p.sessoes[j];
      const aoVivo = !s.fim;
      modalSessao = {
        nome: p.nome, sigla: p.sigla, ph: p.ph, papel: p.papel,
        rotulo: aoVivo ? 'Sessão atual · ao vivo' : 'Sessão de ' + s.dia,
        horario: aoVivo ? 'Início às ' + s.inicio + ' · há ' + s.dur : 'Início ' + s.inicio + ' · fim ' + s.fim + ' · ' + s.dur,
        n: j + 1, total: p.sessoes.length, acoes: s.acoes,
        classe: aoVivo ? 'vivo' : '', corSinal: aoVivo ? '#F87171' : '#6F6C67',
        dados: [{ k: 'Dia', v: aoVivo ? 'Hoje' : s.dia }, { k: 'Duração', v: s.dur }, { k: 'Ações', v: String(s.acoes.length) }, { k: 'Aparelho', v: p.aparelho }],
        anterior: j > 0 ? () => this.setState({ sessao: j - 1 }) : nada,
        seguinte: j < p.sessoes.length - 1 ? () => this.setState({ sessao: j + 1 }) : nada,
        antEstilo: navBtn(j > 0), segEstilo: navBtn(j < p.sessoes.length - 1),
      };
    }

    // ---------- Funil: uma barra, cada pessoa no ponto mais longe que chegou ----------
    const CORES_F = { prestador: ['#3A2A22', '#6B3B22', '#A34E22', '#E8611A', '#F5A36E', '#FFE2C8', '#FFF1E4', '#FFF8F1'], cliente: ['#1E2A3E', '#27406B', '#355FA8', '#5B8CFF', '#9DBBFF', '#7EE0B0', '#B5F0D3', '#DDF8EA'] };
    const fr = dono ? V.funil(this, st.pf === 'cliente' ? 'cliente' : 'profissional') : null;
    const passosF = V.etapasDoFunil(fr && fr.valor && fr.valor.passos);
    const MODOS = { [st.pf]: {
      etapas: passosF.map((x) => x.nome),
      cores: passosF.map((_, i) => CORES_F[st.pf][Math.min(i, 7)]),
      n: passosF.map((x) => Number(x.n || 0)),
      det: passosF.map((x) => (x.detalhes || []).slice(0, 3)),
      teste: [0, 0, 0], contas: ['', 0, '', 0] } };
    const ETAPAS = MODOS[st.pf].etapas;
    const CORES = MODOS[st.pf].cores;
    const DADOS = MODOS;
    const D = DADOS[st.pf];
    const pctTexto = (p) => (p == null ? '-' : p + '%'); // % da etapa anterior (V.pctDaAnterior)
    const segs = D.n.map((v, i) => {
      const so = v - (D.n[i + 1] || 0);
      const det = [{ k: 'Chegaram nesta etapa', v: v }, { k: 'Pararam aqui', v: so }].concat((D.det[i] || []).map((t) => ({ k: String(t), v: '' })));
      return { titulo: ETAPAS[i], det, estilo: so > 0
        ? 'flex: ' + so + ' 1 0; min-width: 6px; height: 100%; border-radius: 4px; background: ' + CORES[i]
        : 'display: none' };
    });
    const etapas = D.n.map((v, i) => ({
      nome: ETAPAS[i], valor: v,
      taxa: i ? pctTexto(V.pctDaAnterior(v, D.n[i - 1])) : '',
      ponto: 'width: 7px; height: 7px; flex: none; border-radius: 2px; background: ' + CORES[i],
      numEstilo: 'font-size: 16px; font-weight: 800; color: ' + (v ? '#F4F2EE' : '#F87171'),
    }));
    const travada = D.n.length ? (ETAPAS[D.n.findIndex((v) => v === 0)] || '') : '';
    const funil = { segs, etapas, nota: '',
      linhas: D.n.map((v, i) => ({
        nome: ETAPAS[i], valor: v,
        det: segs[i].det.filter((x) => !/Chegaram/.test(x.k)).map((x) => x.v === '' ? x.k : x.k.toLowerCase() + ': ' + x.v).join(' · '),
        ponto: 'width: 8px; height: 8px; flex: none; border-radius: 2px; background: ' + CORES[i],
        barra: 'display: block; height: 100%; border-radius: 5px; width: ' + Math.max(v ? 2 : 0, Math.round(V.larguraDaBase(v, D.n[0]))) + '%; background: ' + CORES[i],
        passagem: i ? (V.pctDaAnterior(v, D.n[i - 1]) == null ? '-' : V.pctDaAnterior(v, D.n[i - 1]) + '% passou') : 'entrada',
        passEstilo: 'font-size: 12px; font-weight: 600; text-align: right; color: ' + (i && v === 0 ? '#F87171' : '#A9A59F'),
      })) };
    funil.nota = !dono ? 'Só o dono vê o funil.' : fr && fr.carregando ? 'Carregando o funil…' : fr && fr.erro ? 'Não foi possível ler o funil: ' + fr.erro : !D.n.length ? 'Sem dados no período.' : travada ? 'Etapa travada: ' + travada.toLowerCase() + '. Passe o mouse na barra para ver o detalhe de cada parte. O % é sobre a etapa anterior.' : 'Passe o mouse na barra para ver o detalhe de cada parte. O % é sobre a etapa anterior.';
    const periodosFunil = [['prestador', 'Prestador'], ['cliente', 'Cliente']].map(([id, label]) => ({
      label, pick: () => this.setState({ pf: id }),
      estilo: 'border: 0; cursor: pointer; padding: 5px 10px; border-radius: 7px; font-family: inherit; font-size: 12px; font-weight: 600; ' + (id === st.pf ? 'background: ' + (id === 'cliente' ? 'rgba(91,140,255,0.2); color: #CFDDFF' : 'rgba(232,97,26,0.2); color: #FFD9C2') : 'background: transparent; color: #8F8B85'),
    }));


    const cm = (() => {
      const CAM = {
        cliente: ['Cliente', '#7AA7FF', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'],
        profissional: ['Profissional', '#E8611A', 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-2.4z'],
        pos: ['Pós-fechamento', '#7EE0B0', 'M20 6L9 17l-5-5'] };
      const cam = CAM[st.cmCam] ? st.cmCam : 'profissional';
      const lc = dono ? V.caminhos(this, cam) : null;
      const { etapas: E, paradosApos } = V.etapasDosCaminhos(lc && lc.valor);
      const abas = Object.entries(CAM).map(([k, [l, cor, d]]) => ({ label: l, on: k === cam, cor: k === cam ? cor : '#8F8B85', d, pick: () => this.setState({ cmCam: k, cmSel: null }),
        estilo: 'display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; background: ' + (k === cam ? 'rgba(255,255,255,0.1)' : 'transparent') + '; color: ' + (k === cam ? '#F4F2EE' : '#8F8B85') }));
      const notaCm = !dono ? 'Só o dono vê os caminhos.' : lc && lc.carregando ? 'Carregando…' : lc && lc.erro ? 'Não foi possível ler os caminhos: ' + lc.erro : 'Últimos 90 dias, da Análise (mapa de caminhos). Marcar como chamado grava quem chamou e quando.';
      if (E.length < 2) return { abas, etapas: [], gradeEstilo: 'display: none', listaTitulo: E.length ? '' : 'Sem dados no período', listaSub: '', pessoas: [], nota: notaCm };
      const sel = Number.isInteger(st.cmSel) && st.cmSel < E.length - 1 ? st.cmSel : (() => { let b = 0, bp = -1; E.slice(0, -1).forEach((e, i) => { const pr = e[1] - E[i + 1][1]; if (pr > bp) { bp = pr; b = i; } }); return b; })();
      const base0 = E[0][1] || 1;
      const etapas = E.map(([l, n], i) => { const prox = E[i + 1], par = prox ? Math.max(0, n - prox[1]) : 0, on = i === sel, ult = !prox;
        return { label: l, n: String(n), on, parados: ult ? 'chegaram ao fim' : par + ' pararam aqui', paradosCor: ult ? '#7EE0B0' : par >= n * 0.4 ? '#F87171' : '#F5B84B',
          barra: 'width: ' + Math.round(V.larguraDaBase(n, base0)) + '%; background: ' + CAM[cam][1],
          pick: ult ? nada : () => this.setState({ cmSel: i }),
          estilo: 'display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 14px; border: 0; font-family: inherit; cursor: ' + (ult ? 'default' : 'pointer') + '; background: ' + (on ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)') + '; box-shadow: inset 0 0 0 1px ' + (on ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.06)') }; });
      const [lab, n] = E[sel], prox = E[sel + 1], qtd = Math.max(0, n - prox[1]);
      const lista = paradosApos[sel] || [];
      const cinco = lista.slice(0, 5);
      const CH = cinco.length ? EQ.chamados(this, cinco.map((p) => p.id)) : null;
      const CHV = (CH && CH.valor) || {};
      const pessoas = cinco.map((p) => { const c = CHV[p.id]; const salvando = (st.cmSalvando || {})[p.id];
        return { nome: p.nome, dias: 0, linha: p.situacao, st: c ? 'Chamado ' + fmt.dataHora(c.em) + ' por ' + c.por : (st.cmErro || {})[p.id] || '', stCor: c ? '#7EE0B0' : '#F87171',
          wa: (cam === 'profissional' ? 'Perfil.dc.html?id=' : 'Cliente.dc.html?id=') + p.id, waTxt: 'Abrir perfil',
          marcarTxt: salvando ? 'Salvando…' : c ? 'Chamar de novo' : 'Marcar como chamado',
          marcar: salvando ? nada : () => { this.setState({ cmSalvando: { ...(this.state.cmSalvando || {}), [p.id]: true }, cmErro: { ...(this.state.cmErro || {}), [p.id]: '' } });
            EQ.marcarChamado(p.id, lab).then(() => this.setState({ cmSalvando: { ...(this.state.cmSalvando || {}), [p.id]: false } }),
              (er) => this.setState({ cmSalvando: { ...(this.state.cmSalvando || {}), [p.id]: false }, cmErro: { ...(this.state.cmErro || {}), [p.id]: 'Não deu: ' + msgErro(er) } })); } }; });
      return { abas, etapas, nota: notaCm, gradeEstilo: 'display: grid; grid-template-columns: repeat(' + E.length + ', minmax(0, 1fr)); gap: 8px',
        listaTitulo: 'Quem chamar: pararam em "' + lab + '"', listaSub: qtd + (qtd === 1 ? ' pessoa' : ' pessoas') + (lista.length > 5 ? ' · mostrando 5' : ''), pessoas };
    })();
    // leituras que falharam: aviso no topo, para nenhum zero ou vazio parecer dado real (lote 2, E1)
    const FALHAS_TELA = FALHAS_URG.concat(CAL.falhas.map((n) => n + ' do calendário'));
    const faixaErro = FALHAS_TELA.length ? 'Não deu para ler: ' + FALHAS_TELA.join(', ') + '. Os números dessas partes podem estar incompletos; troque de tela e volte para tentar de novo.' : '';
    return {
      calNota, calNotaEstilo: calNota ? 'margin: 0 0 10px; font-size: 12px; color: ' + (CAL.falhas.length ? '#F87171' : '#F5B84B') : 'display: none',
      faixaErro, faixaErroEstilo: faixaErro ? 'margin: 8px 0 0; padding: 8px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600; color: #F87171; background: rgba(248,113,113,0.08)' : 'display: none',
      hojeTexto: (() => { const t = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); })(),
      funilFonte: dono ? 'Últimos 30 dias, da Análise (funil).' : '',
      // lote 4: o revisor não vê os quadros que para ele só diziam "só o dono" (presença, acessos, calendário,
      // funil e caminhos); o mapa, sem API (Rafael, 07/12), só aparece no exemplo
      ehDono: dono, verMapa: comExemplo(),
      cm, acoes, alertas, totalAlertas: alertas.length, ug, abrirUrgencias: () => this.setState({ ugAberto: true, ugAba: 'abertas', ugSel: null, ugNova: false }),
      semana: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], celulas, proximos,
      tituloMes: MESES[m] + ' ' + base.getFullYear(),
      mesAnterior: st.mes > -6 ? () => this.setState({ mes: st.mes - 1 }) : nada,
      mesSeguinte: st.mes < 6 ? () => this.setState({ mes: st.mes + 1 }) : nada,
      diaAberto: !!(st.dia && porDia[st.dia]), modalDia,
      sessaoAberta: st.pessoa !== null, modalSessao,
      online: online.slice(0, 6), totalOnline: online.length, totalGeral: online.length, onlineVazio: !online.length, onlineAviso,
      acessos24, totalAcessos24: acessos24.length, contasNovas24: ((n) => (n === 1 ? '1 conta nova' : n + ' contas novas'))(acessos24.filter((a) => a.novo).length), acessos24Vazio: !acessos24.length, acessosAviso,
      fechar: () => this.setState({ dia: null, pessoa: null, funilAberto: false }),
      funil, periodosFunil, funilAberto: st.funilAberto, abrirFunil: () => this.setState({ funilAberto: true, dia: null, pessoa: null }),
    };
  }
}
