// @ts-nocheck
/* Lógica da tela Perfil, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Perfil.dc.html, versão 1796621586-3a5e). */
import { mensagensDaConversa, contratoParaModal, situacaoDoExtra, mudarFase, textoSemMatch } from '../dados/detalhes';
import { DCLogic } from '../dc/runtime';
import { notasDaEquipe, salvarNota, acoesDoImpulso, contratosReais, impulsoReal, perfilReal, acoesDaConta, corpoDoCadastro, conversasReais, matchsDaPessoa, recebimentoReal } from '../dados/perfil';
import { painel, fmt, comExemplo, ler, api, esquecer } from '../ponte';
import { formatoDoDocumento, visualizadorDoDocumento, soltarArquivos } from '../dados/arquivosDoDocumento';
import { reaisComCentavos } from '../../utils';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1100}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'resumo', tempAberto: false }; }
  renderVals() {
    const aba = this.state.aba;
    // Dados reais (dados/perfil.ts): cadastro, ficha, documentos, punições e denúncias. Sem id: estado vazio.
    this.__revisor = painel.revisor;
    const R = perfilReal(this, this.props.id, 'profissional');
    const AC = acoesDaConta(this.props.id);
    const RO = painel.revisor; // revisor: só leitura
    const cab = R.semId ? { nome: 'Escolha uma pessoa em Pessoas', sigla: '?', ph: '', cidade: '', l1: 'Abra um perfil pela lista de Pessoas', l2: '', l3: '', l4: '', selo: '', seloEstilo: 'display: none', erro: '' } : R.cab;
    const IC = {
      resumo: 'M3 3v18h18M7 15l4-4 3 3 6-6',
      habilitacao: 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM9 12l2 2 4-4',
      negocios: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4',
      pagamentos: 'M3 6h18v12H3zM3 10h18M7 15h3',
      conversas: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z',
      impulso: 'M13 2 4 14h7l-1 8 9-12h-7z',
      moderacao: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
      historico: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    };
    const def = [['resumo', 'Resumo'], ['habilitacao', 'Habilitação'], ['negocios', 'Pedidos e contratos'], ['pagamentos', 'Repasses'], ['conversas', 'Conversas'], ['impulso', 'Impulsionamento'], ['moderacao', 'Denúncias e punições'], ['historico', 'Dados e Histórico']];
    const em = {}; def.forEach(([id]) => { em[id] = id === aba; });
    const st = this.state;
    const selo = (c) => 'flex: none; padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; white-space: nowrap; background: rgba(255,255,255,0.06); color: ' + c;
    const rgb = (h, al) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + al + ')'; };
    // Documentos: tipos do backend (documentosDeVerificacao.js). Comprovantes de endereço e bancário estão fora de uso.
    const CNPJ = !!(R.a && R.a.cnpj);
    const ultimoDe = (tipos) => (R.docs || []).filter((d) => tipos.includes(d.type)).sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)))[0];
    const sitDe = (d) => (!d ? 'nao_enviado' : d.status === 'em_analise' ? 'em_analise' : d.status === 'aprovado' ? 'aprovado' : 'recusado');
    const DOCR = { identidade: ultimoDe(['rg', 'cnh']), contrato_social: ultimoDe(['contrato_social']), situacao_cadastral: ultimoDe(['situacao_cadastral']), carteira_profissional: ultimoDe(['carteira_profissional']) };
    const DOC0 = {
      identidade: ['Documento de identificação (RG / CIN ou CNH)', 'fixo', sitDe(DOCR.identidade), DOCR.identidade ? fmt.dataHora(DOCR.identidade.created_at) : '', DOCR.identidade ? DOCR.identidade.label : ''],
      contrato_social: ['Contrato social', 'cnpj', sitDe(DOCR.contrato_social), DOCR.contrato_social ? fmt.dataHora(DOCR.contrato_social.created_at) : '', 'Contrato social'],
      situacao_cadastral: ['Situação cadastral (CNPJ)', 'livre', sitDe(DOCR.situacao_cadastral), DOCR.situacao_cadastral ? fmt.dataHora(DOCR.situacao_cadastral.created_at) : '', 'Situação cadastral'],
      carteira_profissional: ['Carteira profissional (CAU/CREA)', 'livre', sitDe(DOCR.carteira_profissional), DOCR.carteira_profissional ? fmt.dataHora(DOCR.carteira_profissional.created_at) : '', 'Carteira profissional'],
    };
    const sitDoc = (id) => DOC0[id][2];
    // frente e verso (16/12/2026): o envio antigo do RG/CIN ou da CNH em foto tem só a frente
    const soFrenteDe = (id) => !!(DOCR[id] && formatoDoDocumento(DOCR[id]).soFrente);
    const obrig = (id) => { const r = DOC0[id][1]; if (r === 'fixo') return true; if (r === 'cnpj' && CNPJ) return true; return !!(st.obrig || {})[id]; };
    const DSIT = { em_analise: ['Enviado em ' + DOC0.identidade[3] + ' · aguardando análise', '#F5B84B'], aprovado: ['Enviado · aprovado', '#7EE0B0'], recusado: ['Recusado · aguardando novo envio', '#F87171'], outro: ['Pedimos outro · espaço livre para novo envio', '#9CC7F0'], nao_enviado: ['Não enviado', '#8F8B85'] };
    // leitura dos documentos que falhou não vira "Não enviado" (lote 2, E1)
    const docsErro = R.docsErro ? 'Não deu para ler: ' + R.docsErro : '';
    // recusado mostra o motivo que a pessoa lê no app (GET /admin/documents, rejection_reason; lote 3, B2)
    const sitTxt = (id) => { const d = DOCR[id]; return sitDoc(id) === 'recusado' && d && d.rejection_reason ? 'Recusado: "' + d.rejection_reason + '" · aguardando novo envio' : DSIT[sitDoc(id)][0] + (sitDoc(id) !== 'recusado' && soFrenteDe(id) ? ' · Só frente' : ''); };
    const docs = Object.keys(DOC0).map((id) => {
      const [nome, regra] = DOC0[id];
      const sit = sitDoc(id), on = obrig(id);
      const trava = regra === 'fixo' || (regra === 'cnpj' && CNPJ);
      return {
        nome, status: (on ? 'Obrigatório · ' : 'Opcional · ') + (docsErro || sitTxt(id)), statusEstilo: 'font-size: 12px; color: ' + (docsErro ? '#F87171' : DSIT[sit][1]),
        chip: 'width: 36px; height: 36px; flex: none; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: ' + rgb(DSIT[sit][1], 0.12),
        cor: DSIT[sit][1], trava: true, travaTexto: trava ? (regra === 'cnpj' ? 'Obrigatório · informou CNPJ' : 'Obrigatório') : 'Opcional', livre: false,
        on: String(on), alternar: () => this.setState({ obrig: { ...(st.obrig || {}), [id]: !on } }),
        trilho: 'width: 34px; height: 20px; border-radius: 10px; position: relative; display: inline-block; background: ' + (on ? '#E8611A' : 'rgba(255,255,255,0.12)'),
        bola: 'position: absolute; top: 2px; left: ' + (on ? '16px' : '2px') + '; width: 16px; height: 16px; border-radius: 8px; background: #FFFFFF',
        // em análise: aprovar, recusar ou pedir outro. Antigo "Só frente" já aprovado: abre para pedir o verso (16/12/2026).
        ver: (sit === 'em_analise' || (sit === 'aprovado' && soFrenteDe(id))) && !RO && !docsErro,
        abrir: () => this.setState({ docAberto: id, docModo: 'ver', docMotivo: '', docZoom: null, docZoomMaior: false }),
      };
    });
    // Itens que validam o perfil: nivelDeConfiancaService.js (perfil de demanda não entra: ele só alimenta o match).
    const idSit = sitDoc('identidade');
    const porDoc = idSit === 'aprovado' ? 'ok' : idSit === 'em_analise' ? 'analise' : 'falta';
    const ITENS = [
      ['CPF ou CNPJ', R.a && (R.a.cpf || R.a.cnpj) ? (R.a.cnpj ? 'CNPJ informado' : 'CPF informado') : 'Não informado', R.a && (R.a.cpf || R.a.cnpj) ? 'ok' : 'falta'],
      ['Nome completo', R.a && R.a.name ? 'Informado' : 'Não informado', R.a && R.a.name ? 'ok' : 'falta'],
      ['Documento de identificação', docsErro || sitTxt('identidade'), docsErro ? 'erro' : porDoc],
      ['Data de nascimento', R.a && R.a.birth ? 'Informada' : 'Não informada', R.a && R.a.birth ? 'ok' : 'falta'],
      ['Localização', R.lo && R.lo.city ? R.lo.city + (R.lo.state ? ', ' + R.lo.state : '') : 'Não informada', R.lo && R.lo.city ? 'ok' : 'falta'],
      // O selo de verificado (is_verified) é o que diz que ele está habilitado (Rafael, 07/12/2026). perfil_completo não entra:
      // só o onboarding do site grava esse campo; o app só lê. Ele fica em Dados e Histórico como dado técnico.
      ['Selo de verificado da ArqDoor', R.a && R.a.is_verified ? 'Verificado' : 'Ainda sem o selo', R.a && R.a.is_verified ? 'ok' : 'falta'],
    ];
    const IS = { ok: ['✓', 'Enviado', '#7EE0B0'], analise: ['!', 'Em análise', '#F5B84B'], falta: ['×', 'Falta', '#F87171'], depois: ['-', 'Pode ser depois', '#8F8B85'], carregando: ['…', 'Carregando', '#8F8B85'], erro: ['?', 'Não deu para ler', '#F87171'] };
    // Conta de recebimento (GET /admin/users/:id/contas-de-recebimento): aparece na lista, mas não conta na validação
    const REC = recebimentoReal(this, this.props.id);
    const itemRec = ['Conta de recebimento', REC.carregando ? 'Carregando…' : REC.erro ? 'Não carregou: ' + REC.erro : REC.ativa ? REC.texto + ' · ' + REC.situacao : 'Não cadastrada (só precisa para receber os repasses)', REC.carregando ? 'carregando' : REC.ativa ? 'ok' : 'depois'];

    const marca = (c) => 'width: 28px; height: 28px; flex: none; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; background: ' + rgb(c, 0.14) + '; color: ' + c;
    const okN = ITENS.filter((i) => i[2] === 'ok').length, anN = ITENS.filter((i) => i[2] === 'analise').length;
    const hab = {
      aviso: st.habAviso || '',
      conta: docsErro ? '? de ' + ITENS.length : okN + ' de ' + ITENS.length + (anN ? ' · ' + anN + ' em análise' : ''),
      itens: ITENS.concat([itemRec]).map(([item, detalhe, k]) => ({ item, detalhe, icone: IS[k][0], marca: marca(IS[k][2]), selo: IS[k][1], seloEstilo: selo(IS[k][2]), seg: 'flex: 1; border-radius: 4px; background: ' + (k === 'ok' ? '#7EE0B0' : k === 'analise' ? 'rgba(245,184,75,0.55)' : 'rgba(255,255,255,0.08)') })),
      docs, docConta: docs.filter((d) => d.on === 'true').length + ' obrigatórios',
    };
    const DA = st.docAberto;
    const modo = st.docModo || 'ver';
    const motivoOk = (st.docMotivo || '').trim().length >= 5;
    const fecha = (sit, aviso) => async () => { const d = DOCR[DA]; if (!d || RO) return;
      const mot = sit === 'outro' ? 'Pedimos outro documento: ' + (st.docMotivo || '').trim() : (st.docMotivo || '').trim();
      try { await AC.decidirDocumento(d.id, sit === 'aprovado', sit === 'aprovado' ? '' : mot); } catch (e) { this.setState({ habAviso: 'Não salvou: ' + ((e && e.message) || e) }); return; }
      soltarArquivos();
      this.setState({ docAberto: null, docModo: 'ver', docMotivo: '', docZoom: null, habAviso: aviso }); };
    // O arquivo dentro do modal: frente e verso lado a lado, ou o PDF (16/12/2026, documento-frente-e-verso).
    const VZ = DA && DOCR[DA] ? visualizadorDoDocumento(this, DOCR[DA], { lado: st.docZoom || null, maior: !!st.docZoomMaior, mudar: (z) => this.setState({ docZoom: z.lado, docZoomMaior: z.maior }) }) : null;
    const emAnalise = DA ? sitDoc(DA) === 'em_analise' : false;
    const dm = DA ? {
      aberto: true, tipo: DOC0[DA][0], quando: DOC0[DA][3] || '', arquivo: DOC0[DA][4] || '',
      fechar: () => { soltarArquivos(); this.setState({ docAberto: null, docModo: 'ver', docMotivo: '', docZoom: null }); },
      situacao: emAnalise ? 'Em análise' : 'Aprovado',
      situacaoEstilo: 'padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; ' + (emAnalise ? 'color: #F5B84B; background: rgba(245,184,75,0.12)' : 'color: #7EE0B0; background: rgba(126,224,176,0.12)'),
      ...(VZ || { como: '', soFrente: false, soFrenteTxt: '', semArquivo: true, lados: [], grade: '', zoomAberto: false }),
      botoes: modo === 'ver', modoMotivo: modo !== 'ver',
      // aprovado (antigo só com a frente): só dá para pedir outro
      decideTudo: emAnalise,
      aprovar: fecha('aprovado', 'Documento aprovado.'),
      recusar: () => this.setState({ docModo: 'recusa' }),
      pedirOutro: () => this.setState({ docModo: 'outro', docMotivo: st.docMotivo || (VZ && VZ.soFrente ? 'envie a frente e o verso do documento.' : '') }),
      titulo: modo === 'recusa' ? 'Recusar o documento?' : 'Pedir outro documento?',
      explica: modo === 'recusa' ? 'Ele recebe o motivo e precisa enviar de novo.' : 'O espaço fica livre para ele enviar outro. O atual fica guardado no histórico.',
      caixa: 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; ' + (modo === 'recusa' ? 'background: rgba(248,113,113,0.05); box-shadow: inset 0 0 0 1px rgba(248,113,113,0.25)' : 'background: rgba(156,199,240,0.05); box-shadow: inset 0 0 0 1px rgba(156,199,240,0.25)'),
      motivo: st.docMotivo || '', digita: (e) => this.setState({ docMotivo: e.target.value }),
      falta: motivoOk ? '' : 'Escreva o motivo para liberar',
      voltar: () => this.setState({ docModo: 'ver' }),
      confirmarTexto: modo === 'recusa' ? 'Sim, recusar' : 'Sim, pedir outro',
      confirmar: () => { if (motivoOk) fecha(modo === 'recusa' ? 'recusado' : 'outro', modo === 'recusa' ? 'Documento recusado. Ele recebe o motivo no app.' : 'Pedimos outro documento. O espaço ficou livre para o novo envio.')(); },
      confirmarEstilo: 'height: 38px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (motivoOk ? 'cursor: pointer; background: ' + (modo === 'recusa' ? '#E5484D' : '#F3EFD9') + '; color: ' + (modo === 'recusa' ? '#FFFFFF' : '#141413') : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
    } : { aberto: false };
    const rgba = (h, al) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + al + ')'; };
    const mm = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') : Math.round(m) + ' min');
    // Sessões reais: ficha.uso_do_app.lista_de_sessoes (PostHog ou eventos do app). Sem rota da média da
    // plataforma, a cor de cada sessão compara com a média dele (tempo médio por sessão da ficha).
    const UZ0 = (R.ficha && R.ficha.uso_do_app) || null;
    const fichaCarregando = !!R.fichaCarregando;
    const LS = UZ0 && Array.isArray(UZ0.lista_de_sessoes) ? UZ0.lista_de_sessoes : [];
    const MEDIA = { minSessao: UZ0 && UZ0.tempo_medio_seg ? UZ0.tempo_medio_seg / 60 : 0 };
    const hojeTxt = new Date().toDateString();
    const hm = (iso) => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    // [dia, hora, minutos, ao vivo (último evento há menos de 3 min), o que fez (telas), a sessão crua]
    const SESS = LS.map((x) => { const d = new Date(x.inicio); return [d.toDateString() === hojeTxt ? 'hoje' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'), hm(x.inicio), Math.max(1, Math.round((Number(x.duracao_seg) || 0) / 60)), Date.now() - new Date(x.fim).getTime() < 3 * 60000, (x.telas || []).map((t) => t.tela).slice(0, 4).join(' → ') || ((x.eventos || 0) + ' eventos'), x]; });
    const sessVazio = SESS.length ? { estilo: 'display: none', txt: '' } : { estilo: 'padding: 14px 4px; font-size: 12.5px; color: #8F8B85', txt: fichaCarregando ? 'Carregando as sessões…' : 'Sem dados ainda: nenhuma sessão registrada no PostHog nem nos eventos do app.' };
    const FX = [[1.75, 'Bem acima da média', '#B48CFF'], [1.15, 'Acima da média', '#7EE0B0'], [0.85, 'Na média', '#F5D04B'], [0.5, 'Abaixo da média', '#9CC7F0'], [0, 'Bem abaixo da média', '#8A8784']];
    const faixa = (min) => (MEDIA.minSessao ? FX.find((f) => min / MEDIA.minSessao >= f[0]) : FX[2]);
    const maxMin = Math.max(1, ...SESS.map((x) => x[2]));
    const sessoes = SESS.map(([dia, hora, min, vivo, fez], si) => {
      const f = faixa(min);
      return { abrir: () => this.setState({ ssAberta: si }),
        vivo, parada: !vivo, cor: f[2], faixa: f[1],
        chip: 'width: 34px; height: 34px; flex: none; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: ' + rgba(f[2], 0.13),
        titulo: vivo ? 'Ao vivo · começou ' + hora : (dia === 'hoje' ? 'Hoje' : dia) + ' · ' + hora,
        sub: fez, media: MEDIA.minSessao ? mm(MEDIA.minSessao) : 'sem média',
        dur: vivo ? 'há ' + min + ' min' : min + ' min',
        barra: 'display: block; height: 100%; border-radius: 3px; background: ' + (vivo ? '#F87171' : f[2]) + '; width: ' + Math.round((min / maxMin) * 100) + '%',
      };
    });
    const legenda = FX.map((f) => ({ t: f[1].replace(' da média', ''), ponto: 'width: 8px; height: 8px; border-radius: 4px; background: ' + f[2] }));
    const UZ = (R.ficha && R.ficha.uso_do_app) || null;
    const nIA = R.ficha && R.ficha.conversas_ia ? R.ficha.conversas_ia.length : 0;
    const kpis = [
      { label: 'Sessões', valor: UZ ? String(UZ.sessoes) : '0', sub: UZ ? 'fonte: ' + (UZ.fonte === 'posthog' ? 'PostHog' : 'eventos do app') : 'sem dado de uso', barras: [] },
      { label: 'Tempo por sessão', valor: UZ && UZ.tempo_medio_seg ? mm(UZ.tempo_medio_seg / 60) : 'sem dado', sub: UZ && UZ.ultimo_evento ? 'último evento ' + fmt.relativo(UZ.ultimo_evento) : '', barras: [] },
      { label: 'Conversas com IA', valor: String(nIA), sub: nIA ? 'perfil e proposta' : 'nenhuma ainda', barras: [] },
      { label: 'Fatos que a IA lê', valor: String(R.dossie && R.dossie.fatos ? R.dossie.fatos.length : 0), sub: 'base da leitura da IA', barras: [] },
    ];
    if (fichaCarregando) kpis.forEach((k) => { k.valor = '…'; k.sub = 'carregando'; });
    // Temperatura: a do código (dossiê) e, se houver, a chance da última análise da IA.
    const FT = [[80, 'Muito quente', '#B48CFF'], [60, 'Quente', '#2E9E6B'], [40, 'Morno', '#F5D04B'], [20, 'Frio', '#A9CBEB'], [0, 'Gelado', '#8A8784']];
    const fT = (v) => FT.find((f) => v >= f[0]) || FT[FT.length - 1];
    const TC = (R.dossie && R.dossie.temperatura_por_codigo) || { nivel: null, motivos: [] };
    const ultA = R.ficha ? null : null;
    const valorT = TC.nivel === 'quente' ? 70 : TC.nivel === 'morno' ? 50 : TC.nivel === 'frio' ? 25 : 0;
    const cx = 140, cy = 142, rr = 112;
    const pt = (t, r) => { const th = Math.PI * (1 - t); return [(cx + r * Math.cos(th)).toFixed(1), (cy - r * Math.sin(th)).toFixed(1)]; };
    const arco = (t0, t1) => { const a = pt(t0, rr), b = pt(t1, rr); return 'M ' + a[0] + ' ' + a[1] + ' A ' + rr + ' ' + rr + ' 0 0 1 ' + b[0] + ' ' + b[1]; };
    const fAt = fT(valorT);
    const temp = {
      valor: TC.nivel ? TC.nivel.charAt(0).toUpperCase() + TC.nivel.slice(1) : fichaCarregando ? '…' : '?', faixa: TC.nivel ? 'nível pela regra do código' : fichaCarregando ? 'Carregando' : 'Sem leitura', aria: 'Temperatura ' + (TC.nivel || 'sem leitura'),
      faixaEstilo: 'padding: 3px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ' + rgba(fAt[2], 0.14) + '; color: ' + fAt[2],
      trilho: arco(0, 1), cheio: arco(0, Math.max(0.01, valorT / 100)), cor: fAt[2],
      partes: (TC.motivos || []).map((m) => ({ nome: m, peso: '', det: 'regra do código', nota: '', barra: 'display: none' })),
    };
    const mediaSessao = MEDIA.minSessao ? 'média dele: ' + mm(MEDIA.minSessao) + ' por sessão' : fichaCarregando ? 'carregando a média…' : 'sem média ainda';
    const sel = (c) => 'align-self: flex-start; padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; background: rgba(255,255,255,0.06); color: ' + c;
    const chipN = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const seloN = (cor) => 'flex: none; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const brl = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    const num = (v) => (Math.round(v * 10) / 10).toLocaleString('pt-BR');
    const agora = () => { const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); return 'hoje ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
    const linhaTempo = (evs, cor) => evs.map(([quando, texto], i, arr) => ({ quando, texto, ponto: 'width: 9px; height: 9px; flex: none; margin-top: 4px; border-radius: 99px; background: ' + (i === arr.length - 1 ? cor : 'rgba(255,255,255,0.2)') }));
    const botaoOk = (ok, perigo) => 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: ' + (perigo ? '#E5484D' : '#F3EFD9') + '; color: ' + (perigo ? '#FFFFFF' : '#141413') : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67');

    // ---------- Modal da proposta: igual ao app (components/contrato: HeroContrato, PagamentosDaProposta, AndamentoDoCliente) ----------
    const montaPM = (P, ctx) => {
      if (!P) return { aberto: false, abas: [], passos: [], pagamentos: [], taxaLinhas: [], eventos: [], conversas: [], convite: [], pedidoInfos: [], match: [] };
      const st = ctx.st, set = ctx.set;
      const rgbaP = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
      const brl0 = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
      const brlC = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const seloP = (cor) => 'flex: none; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgbaP(cor, 0.12);
      const hora = () => { const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); return 'hoje ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
      const botao = (ok, perigo) => 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: ' + (perigo ? '#E5484D' : '#F3EFD9') + '; color: ' + (perigo ? '#FFFFFF' : '#141413') : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67');
      const over = (st.pmOver || {})[P.id] || {};
      const salvaOver = (patch, aviso) => set({ pmOver: { ...(st.pmOver || {}), [P.id]: { ...over, ...patch, log: (over.log || []).concat(patch.novoLog ? [patch.novoLog] : []) } }, pmAviso: aviso });
      const fases = P.fases.map(([n, v]) => [n, v]);
      const total = fases.reduce((t, f) => t + f[1], 0);
      const taxaDe = (v) => Math.min(1500, Math.max(25, v * 0.05));
      // contrato real: a taxa gravada nas fases (fee_amount) e o que o profissional recebe (original_price); sem a tarifa de saque, que não é do cliente
      const real$ = P.recebeReal != null || !!P.real || !!P.ticketId;
      const recebe = P.recebeReal != null ? P.recebeReal : total;
      const taxa = P.taxaReal != null ? P.taxaReal : taxaDe(recebe), TARIFA = real$ ? 0 : 3.67;
      const cliPagaV = real$ ? (P.taxaReal != null ? total : total + taxa) : total + taxa + TARIFA;
      // fases em grupos de pagamento, na ordem (soma das fases fecha o valor do grupo)
      let gi = 0, acc = 0; const grupoDa = fases.map((f) => { const g = P.grupos[gi]; const idx = gi; acc += f[1]; if (g && acc >= g[1] - 0.5 && gi < P.grupos.length - 1) { gi++; acc = 0; } return idx; });
      // o passo a passo do convite (link, cadastro...) só com os dados dele; contrato real que veio de
      // convite mostra os passos do contrato e a origem no texto do match (lote 2, E8)
      const convite = P.via === 'Convite' && !!P.convite;
      const ORD = { gerada: -1, enviada: 0, assinada: 1, paga: 2, finalizada: 3 };
      const o = ORD[P.st];
      const IC = { link: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z', cadastro: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', enviada: 'M22 2 11 13M22 2l-7 20-4-9-9-4z', assinada: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', paga: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 14h.01', aberto: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' };
      const cv = P.convite || {};
      const passoBase = convite ? [['Link', 'link', cv.link], ['Cadastro', 'cadastro', cv.cadastro], ['Assinada', 'assinada', cv.assinada], ['Paga', 'paga', cv.paga]] : [['Enviada', 'enviada', P.enviadaEm], ['Assinada', 'assinada', P.assinadaEm], ['Paga', 'paga', P.pagaEm]];
      const feitoAte = convite ? (o >= 2 ? 3 : o === 1 ? 2 : o === 0 ? (cv.cadastro ? 1 : 0) : -1) : Math.min(o, 2);
      const fazPassos = (lista, ate) => lista.map(([nome, ic, quando], i) => { const feito = i <= ate, vez = i === ate + 1;
        return { nome, d: IC[ic], quando: quando || '', tinta: feito ? '#FFFFFF' : vez ? '#E8611A' : '#6F6C67',
          bola: 'position: relative; z-index: 1; width: 32px; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center; ' + (feito ? 'background: #E8611A' : vez ? 'background: #141617; box-shadow: inset 0 0 0 2px #E8611A' : 'background: #1E2123; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)'),
          linha: i === 0 ? 'display: none' : 'position: absolute; top: 15px; left: -50%; right: 50%; height: 2px; background: ' + (feito ? '#E8611A' : 'rgba(255,255,255,0.1)'),
          nomeEstilo: 'font-size: 12px; font-weight: ' + (feito || vez ? '700; color: #F4F2EE' : '500; color: #8F8B85') }; });
      const rotulo = P.st === 'gerada' ? 'Rascunho' : P.st === 'enviada' ? (convite && !cv.cadastro ? 'Aguardando cadastro' : 'Aguardando assinatura') : P.st === 'assinada' ? 'Aguardando pagamento' : P.st === 'paga' ? 'Em andamento' : 'Concluído';
      // estados da fase iguais ao app (ContractModal: Não iniciada, Em execução, Em revisão, Concluída, reclamação)
      const FASE = {
        concluida: ['Concluída · liberada ao profissional', '#7EE0B0', 'M5 12.5l4.5 4.5L19 7'],
        // payout_status do servidor (validação do admin, 15/12/2026): não é "liberada ao profissional"
        reembolsada: ['Reembolsada ao cliente · fora do repasse', '#C4A7FF', 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
        ajuste: ['Concluída · repasse parcial a fazer na Pagar.me', '#F5B84B', 'M3 6h18v12H3zM12 9v6M9.5 10.5h3.5a1.5 1.5 0 0 1 0 3H11'],
        revisao: ['Em revisão · aguardando o cliente confirmar', '#F5B84B', 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
        execucao: ['Em execução', '#E8611A', 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z'],
        naoiniciada: ['Não iniciada · valor protegido', '#7AA7FF', 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4'],
        disputa: ['Em disputa · valor retido', '#F87171', 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'],
        espera: ['Aguardando pagamento do grupo', '#8F8B85', 'M3 6h18v12H3zM3 10h18'],
        nada: ['Não iniciada', '#8F8B85', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2'],
      };
      const ORDEM_F = ['naoiniciada', 'execucao', 'revisao', 'concluida'];
      const ANTIGO = { liberada: 'concluida', protegida: 'naoiniciada' };
      const estadoBase = (gIdx, fi) => { if (P.faseSt && P.faseSt[fi]) return ANTIGO[P.faseSt[fi]] || P.faseSt[fi]; const pago = P.grupos[gIdx] && P.grupos[gIdx][2]; if (P.st === 'finalizada') return 'concluida'; if (pago) return 'naoiniciada'; return P.st === 'assinada' || P.st === 'paga' ? 'espera' : 'nada'; };
      const estadoFase = (gIdx, fi) => (over.faseSt && over.faseSt[fi]) || estadoBase(gIdx, fi);
      const pausada = (fi) => !!(over.pausa && over.pausa[fi]);
      const pend = st.pmAcao && st.pmAcao.prop === P.id ? st.pmAcao : null;
      const btnF = (cor, on) => 'display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font-family: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; color: ' + (on ? '#141413' : cor) + '; background: ' + (on ? cor : rgbaP(cor, 0.12));
      // toda fase tem "Tomar ação": abre embaixo dela as ações possíveis; as que quebrariam o fluxo aparecem travadas com o motivo
      const aberta = st.pmFase;
      const CONSEQ = { naoiniciada: 'Volta a não iniciada; o valor segue protegido.', execucao: 'Fica com o profissional trabalhando; o prazo do cliente para.', revisao: 'Conta como fim declarado: o prazo do cliente confirmar começa agora.', concluida: 'Libera o repasse desta fase ao profissional.' };
      const opcoes = (fi, e) => {
        const travaPag = e === 'espera' ? 'Bloqueado: o grupo desta fase ainda não foi pago' : e === 'nada' ? 'Bloqueado: a proposta ainda não foi assinada e paga'
          : e === 'reembolsada' ? 'Bloqueado: a fase foi reembolsada ao cliente' : e === 'ajuste' ? 'Bloqueado: falta registrar o repasse parcial em Repasses' : '';
        const sel = (tipo, para) => !!(pend && pend.fi === fi && pend.tipo === tipo && pend.para === para);
        // contrato real: só os estados que o servidor aceita (STATUS_DA_FASE) e sem pausa de prazo, que não tem rota
        const lista = ORDEM_F.filter((x) => x !== e && (!ctx.mudarFase || x !== 'revisao')).map((x) => { const ok = !travaPag, on = sel('estado', x);
          return { label: 'Mudar para ' + FASE[x][0].split(' · ')[0], desc: travaPag || CONSEQ[x], d: FASE[x][2], tinta: ok ? FASE[x][1] : '#55524E', on,
            estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: 0; border-radius: 11px; text-align: left; font-family: inherit; ' + (ok ? 'cursor: pointer; ' : 'cursor: not-allowed; opacity: 0.55; ') + 'background: ' + (on ? rgbaP(FASE[x][1], 0.16) + '; box-shadow: inset 0 0 0 1px ' + rgbaP(FASE[x][1], 0.5) : 'rgba(255,255,255,0.03)'),
            trava: String(!ok), acao: () => { if (ok) set({ pmAcao: { prop: P.id, fi, tipo: 'estado', de: e, para: x }, pmMot: '' }); } }; });
        const pzOk = e === 'revisao' || e === 'disputa', pz = pausada(fi), onP = sel('pausa', !pz);
        if (!ctx.mudarFase) lista.push({ label: pz ? 'Retomar prazo do cliente' : 'Pausar prazo do cliente', desc: pzOk ? (pz ? 'O prazo volta a contar de onde parou.' : 'O prazo de confirmação para até alguém da equipe retomar.') : 'Só quando a fase está em revisão ou em disputa', d: pz ? 'M7 5l12 7-12 7z' : 'M8 5v14M16 5v14', tinta: pzOk ? '#A57CF0' : '#55524E', on: onP,
          estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: 0; border-radius: 11px; text-align: left; font-family: inherit; ' + (pzOk ? 'cursor: pointer; ' : 'cursor: not-allowed; opacity: 0.55; ') + 'background: ' + (onP ? 'rgba(165,124,240,0.16); box-shadow: inset 0 0 0 1px rgba(165,124,240,0.5)' : 'rgba(255,255,255,0.03)'),
          trava: String(!pzOk), acao: () => { if (pzOk) set({ pmAcao: { prop: P.id, fi, tipo: 'pausa', para: !pz }, pmMot: '' }); } });
        return lista; };
      let resto = taxa; const taxaFase = P.taxasFase && P.taxaReal != null ? P.taxasFase : fases.map((f, i) => { if (i === fases.length - 1) return resto; const t = Math.round(taxa * f[1] / total * 100) / 100; resto -= t; return t; });
      const pagamentos = P.grupos.map(([nome, , pago], g) => { const fs = fases.map((f, i) => [f, i]).filter(([, i]) => grupoDa[i] === g); const vg = fs.reduce((t, [f]) => t + f[1], 0);
        const gst = pago ? ['Pago', '#7EE0B0'] : P.st === 'assinada' || P.st === 'paga' ? ['Aguardando pagamento', '#F5B84B'] : ['Pagar antes de começar', '#8F8B85'];
        return { nome: P.grupos.length === 1 ? 'Pagamento único' : 'Pagamento ' + (g + 1) + ' · ' + nome, valor: brl0(vg), st: gst[0], stEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + gst[1],
          icone: 'width: 44px; height: 44px; flex: none; border-radius: 22px; display: flex; align-items: center; justify-content: center; background: ' + (pago ? '#2E9E6B' : '#3B82F6'),
          iconeP: 'width: 32px; height: 32px; flex: none; border-radius: 16px; display: flex; align-items: center; justify-content: center; background: ' + (pago ? '#2E9E6B' : '#3B82F6'),
          fases: fs.map(([f, i], k) => { const ek = estadoFase(g, i), e = FASE[ek]; const ult = k === fs.length - 1; const ab = aberta === i;
            return { nome: f[0], num: 'Fase ' + (i + 1), valor: brl0(f[1]), taxa: brlC(taxaFase[i]), st: e[0] + (pausada(i) ? ' · prazo pausado' : ''), aberta: ab, opcoes: ab ? opcoes(i, ek) : [], pendente: !!(pend && pend.fi === i),
              alternar: () => set({ pmFase: ab ? null : i, pmAcao: null, pmMot: '' }), botaoTxt: ab ? 'Fechar' : 'Tomar ação', botaoSeta: ab ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6',
              botaoEstilo: 'flex: none; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; color: ' + (ab ? '#141413' : '#F4F2EE') + '; background: ' + (ab ? '#F3EFD9' : 'rgba(255,255,255,0.07); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)'), stEstilo: 'font-size: 12px; color: ' + e[1], d: e[2], tinta: e[1],
              bola: 'width: 36px; height: 36px; flex: none; border-radius: 18px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(e[1], 0.14),
              linha: ult ? 'display: none' : 'flex: 1; width: 2px; min-height: 18px; background: ' + rgbaP(e[1], 0.3),
              corpo: 'flex: 1; min-width: 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding-bottom: ' + (ult ? 0 : 16) + 'px',
              corpoAc: 'flex: 1; min-width: 0; display: flex; flex-direction: column; padding-bottom: ' + (ult ? 0 : 18) + 'px' }; }) }; });
      const eventos = P.ev.map(([q, t]) => [q, t, '']).concat((over.log || []).map(([q, t]) => [q, t, 'Equipe']));
      const conversas = ctx.conversas || [];
      const KCP = { ia: ['#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z'], normal: ['#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'] };
      const aba = st.pmAba || 'geral';
      const ABAS = [['geral', 'Geral', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', 0], ['tempo', 'Linha do tempo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', eventos.length], ['conversas', 'Conversas', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z', conversas.length], ['match', convite ? 'Convite' : 'Match', convite ? IC.link : 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', ctx.match ? ctx.match.length : 0], ['acoes', 'Ações', 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6', 0]];
      // ações: mexer no estado da fase (o valor não muda pelo painel)
      const fasePend = pend ? fases[pend.fi] : null;
      const acOk = !!pend && (st.pmMot || '').trim().length >= 5;
      const acTexto = !pend ? '' : pend.tipo === 'pausa' ? (pend.para ? 'Pausar o prazo do cliente na Fase ' + (pend.fi + 1) + ' · ' + fasePend[0] : 'Retomar o prazo do cliente na Fase ' + (pend.fi + 1) + ' · ' + fasePend[0])
        : 'Fase ' + (pend.fi + 1) + ' · ' + fasePend[0] + ': ' + FASE[pend.de][0].split(' · ')[0] + ' → ' + FASE[pend.para][0].split(' · ')[0];
      const acNota = !pend ? '' : pend.tipo === 'pausa' ? (pend.para ? 'O prazo de confirmação para de contar até alguém da equipe retomar. O app mostra a fase como pausada.' : 'O prazo volta a contar de onde parou.')
        : pend.de === 'concluida' && pend.para !== 'concluida' ? 'A fase deixa de estar concluída. Se o repasse já saiu, o estorno é feito à parte, fora do painel.'
        : pend.para === 'concluida' ? 'Concluir libera o repasse desta fase ao profissional, como se o cliente tivesse confirmado.'
        : pend.de === 'concluida' ? 'A fase volta a aguardar o cliente. Se o repasse já saiu, o estorno é feito à parte, fora do painel.'
        : pend.para === 'revisao' ? 'Conta como se o profissional tivesse declarado o fim: o prazo do cliente confirmar começa agora.'
        : pend.para === 'execucao' ? 'A fase volta para o profissional trabalhar; o prazo do cliente para.' : 'A fase volta a não iniciada; o valor segue protegido.';
      const oculta = !!over.oculta, ocPed = st.pmOc;
      const ocOk = (st.pmOcMot || '').trim().length >= 5;
      return {
        antPode: /^c\d+$/.test(String(P.id)) && !painel.revisor, antAbrir: () => painel.abrirAntigo({ tipo: 'contrato', donoId: Number(this.props.id), contratoId: Number(String(P.id).slice(1)) }),
        antTexto: !/^c\d+$/.test(String(P.id)) ? 'Esta proposta ainda não virou contrato gravado: não há ação a fazer.' : painel.revisor ? 'Só o dono mexe no contrato; o revisor só lê.' : 'Abre as ações do contrato: mudar a fase, decidir reclamação, registrar reembolso feito, registrar repasse e encerrar contrato, com as mesmas confirmações de sempre. O repasse em si é feito no painel da Pagar.me; aqui fica só o registro.',
        aberto: true, fechar: ctx.fechar, titulo: P.titulo, sub: P.pro + ' → ' + P.cli + ' · ' + (P.via === 'Não enviada' ? 'não enviada' : 'via ' + P.via) + ' · ' + P.quando,
        ocultaEstilo: oculta ? seloP('#F87171') : 'display: none', aviso: st.pmAviso || '',
        abas: ABAS.map(([id, label, d, n]) => { const on = id === aba; return { label, d, on: String(on), pick: () => set({ pmAba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #EDEBE7') : 'display: none' }; }),
        emGeral: aba === 'geral', emTempo: aba === 'tempo', emConversas: aba === 'conversas', emMatch: aba === 'match', emAcoes: aba === 'acoes',
        rotulo, valor: brl0(recebe), contagem: P.grupos.length + (P.grupos.length === 1 ? ' pagamento · ' : ' pagamentos · ') + fases.length + (fases.length === 1 ? ' fase' : ' fases'),
        passos: fazPassos(passoBase, feitoAte),
        taxa: brlC(taxa),
        cliPaga: brlC(cliPagaV), recebe: brlC(recebe), cliPagaSub: real$ ? 'valor + taxa da ArqDoor, antes do meio de pagamento' : 'valor + taxa + R$ 3,67, antes do meio de pagamento',
        taxaRegra: real$ && P.taxaReal != null ? 'gravada nas fases do contrato' : taxa === 25 ? '5% · vale o piso de R$ 25' : taxa === 1500 ? '5% · vale o teto de R$ 1.500' : '5% de ' + brl0(recebe) + (real$ ? ' (estimativa)' : ''),
        rotuloEstilo: 'font-size: 16px; font-weight: 800; color: ' + ({ Rascunho: '#B5B1AA', 'Aguardando cadastro': '#7AA7FF', 'Aguardando assinatura': '#7AA7FF', 'Aguardando pagamento': '#F5B84B', 'Em andamento': '#FF8A4C', 'Concluído': '#7EE0B0' }[rotulo] || '#F4F2EE'),
        taxaLinhas: (real$ ? [
          [P.taxaReal != null ? 'Taxa da ArqDoor gravada nas fases' : 'Taxa da ArqDoor (estimativa: 5%, piso R$ 25, teto R$ 1.500)', brlC(taxa), '#F4F2EE'],
          ['Cliente paga (antes do meio de pagamento)', brlC(cliPagaV), '#F4F2EE'],
          ['Profissional recebe', brlC(recebe), '#7EE0B0'],
        ] : [
          ['5% de ' + brl0(total) + (taxa === 25 ? ' · vale o piso de R$ 25' : taxa === 1500 ? ' · vale o teto de R$ 1.500' : ''), brlC(taxa), '#F4F2EE'],
          ['Tarifa de transferência (1 vez por contrato)', brlC(TARIFA), '#F4F2EE'],
          ['Cliente paga (antes do meio de pagamento)', brlC(total + taxa + TARIFA), '#F4F2EE'],
          ['Profissional recebe', brlC(total), '#7EE0B0'],
        ]).map(([l, v, c]) => ({ l, v, estilo: 'flex: none; white-space: nowrap; font-weight: 700; color: ' + c })),
        pagamentos,
        temExtras: !!(P.extras || []).length, extras: (P.extras || []).map((x) => { const S = situacaoDoExtra(x); return { nome: x[0], sub: S.sub, st: S.st, stEstilo: S.stEstilo, valor: brl0(x[1]) }; }),
        eventos: eventos.map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? seloP('#F5B84B') : 'display: none', linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
        conversas: conversas.map(([tipo, titulo, sub, msgs, esquerda], i) => { const ab = st.pmConv === i; return { titulo, sub, cor: KCP[tipo][0], d: KCP[tipo][1],
          chip: 'width: 34px; height: 34px; flex: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(KCP[tipo][0], 0.12),
          aberta: ab, alternar: () => set({ pmConv: ab ? null : i }), seta: 'font-size: 18px; color: #8F8B85; transition: transform .2s; transform: rotate(' + (ab ? 90 : 0) + 'deg)',
          msgs: msgs.map(([autor, h, texto]) => { const meu = autor === esquerda; const c = autor === 'IA' ? '#A57CF0' : meu ? '#F3EFD9' : '#7EE0B0';
            return { autor, hora: h, texto, linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 80%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
              bolha: 'padding: 9px 12px; border-radius: 13px; font-size: 13px; line-height: 1.45; color: #EDEBE7; background: ' + rgbaP(c, meu ? 0.06 : 0.12) }; }) }; }),
        semConversaEstilo: conversas.length ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        temConvite: convite, convite: convite ? fazPassos([['Link gerado', 'link', cv.link], ['Aberto', 'aberto', cv.aberto], ['Cadastro', 'cadastro', cv.cadastro], ['Assinada', 'assinada', cv.assinada], ['Paga', 'paga', cv.paga]], [cv.link, cv.aberto, cv.cadastro, cv.assinada, cv.paga].filter(Boolean).length - 1) : [],
        conviteNota: cv.nota || '',
        temPedido: !!ctx.pedido, pedidoInfos: ctx.pedido ? [{ l: 'Pedido', v: ctx.pedido.titulo }, { l: 'Cliente', v: ctx.pedido.cliente + ' · ' + ctx.pedido.cidade }, { l: 'Sugeridos pelo match', v: String(ctx.pedido.sug) }, { l: 'Propostas no pedido', v: String((ctx.match || []).filter((m) => m.propId).length) }] : [],
        acessos: [['Perfil do cliente', 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', ctx.clienteHref || '', ctx.verCliente || null], ['Pedido do cliente', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', ctx.pedidoHref || '', ctx.verPedido || null]]
          .filter(([, , href, fn]) => ctx.pedido && (href || fn)).map(([label, d, href, fn]) => ({ label, d, ehLink: !fn, ehBotao: !!fn, href: href || '#', acao: fn || (() => {}),
            estilo: 'display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; border: 0; border-radius: 12px; font-family: inherit; font-size: 13px; font-weight: 700; color: #F4F2EE; text-decoration: none; cursor: pointer; background: rgba(255,255,255,0.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)' })),
        matchResumo: (() => { const m = ctx.match || []; const esc = m.filter((x) => x.escolhido).length, env = m.filter((x) => x.propId && x.enviada !== false).length; return m.length + ' sugeridos · ' + esc + (esc === 1 ? ' escolhido' : ' escolhidos') + ' pela cliente · ' + env + (env === 1 ? ' enviou' : ' enviaram') + ' proposta'; })(),
        match: (ctx.match || []).slice().sort((a, b) => (b.escolhido ? 2 : 0) + (b.propId ? 1 : 0) - (a.escolhido ? 2 : 0) - (a.propId ? 1 : 0)).map((m) => {
          const esta = m.propId && m.propId === P.id;
          return { nome: m.nome, ...((o, ab) => ({ temOferta: !!o, ofertaAberta: !!o && ab, ofertaBotao: ab ? 'Fechar oferta' : 'Ver oferta', alternarOferta: () => set({ pmOferta: ab ? null : m.nome }), ofertaTexto: o ? o[0] : '', ofertaInfo: o ? 'Enviada ' + o[1] + ' · ' + o[0].length + ' de 1.000 caracteres · o cliente vê como "Mensagem de ' + m.nome.split(' ')[0] + '"' : '' }))(m.oferta, st.pmOferta === m.nome), sigla: m.nome.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
            sub: m.sub || (m.escolhido ? 'Sugerido pelo match · a cliente escolheu chamar' : 'Sugerido pelo match · a cliente não chamou'),
            nomeEstilo: 'font-size: 13.5px; font-weight: 700; color: ' + (esta ? '#F4B48F' : m.escolhido ? '#F4F2EE' : '#A9A59F'),
            foto: 'width: 34px; height: 34px; flex: none; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #F4F2EE; background: ' + (esta ? 'rgba(232,97,26,0.4)' : m.escolhido ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)'),
            esc: m.escolhido ? 'Escolhido pela cliente' : 'Não chamado', escEstilo: m.escolhido ? seloP('#7EE0B0') : seloP('#6F6C67'),
            prop: m.propId ? (m.enviada === false ? 'Proposta não enviada' : 'Enviou proposta') : m.escolhido ? 'Sem proposta' : '', propEstilo: m.propId ? seloP(m.enviada === false ? '#F5B84B' : '#7AA7FF') : m.escolhido ? seloP('#8F8B85') : 'display: none',
            valor: m.propId ? m.valor : '-', valorEstilo: 'flex: none; min-width: 78px; text-align: right; font-size: 14px; font-weight: 800; color: ' + (m.propId ? '#F4F2EE' : '#55524E'),
            stProp: m.propId ? m.st : '', stPropEstilo: m.propId ? 'font-size: 11px; font-weight: 600; color: ' + m.cor : 'display: none',
            temBotao: !!(m.propId && !esta && ctx.abrirProposta), ehEsta: !!esta, ver: () => ctx.abrirProposta && ctx.abrirProposta(m.propId),
            linha: 'display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px; ' + (esta ? 'background: rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.35)' : 'background: transparent') }; }),
        cliNome: ctx.pedido ? ctx.pedido.cliente : '', cliSigla: ctx.pedido ? ctx.pedido.cliente.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '', cliSub: ctx.pedido ? 'Cliente · ' + ctx.pedido.cidade + ' · toque na foto para abrir o perfil' : '', cliHref: ctx.clienteHref || '#',
        pedEhBotao: !!ctx.verPedido, pedEhLink: !ctx.verPedido, pedAcao: ctx.verPedido || (() => {}), pedHref: ctx.pedidoHref || '#',
        pedEstilo: 'flex: none; display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 16px; border: 0; border-radius: 11px; font-family: inherit; font-size: 13px; font-weight: 700; text-decoration: none; cursor: pointer; color: #141413; background: #F3EFD9',
        temResumo: !!(ctx.pedido && (ctx.pedido.resumo || []).length), resumo: ctx.pedido ? (ctx.pedido.resumo || []).map(([rotulo, texto]) => ({ rotulo, texto })) : [],
        resumoPerfil: ctx.pedido && ctx.pedido.paraOMatch ? ctx.pedido.paraOMatch : '', resumoPerfilEstilo: ctx.pedido && ctx.pedido.paraOMatch ? 'display: flex; flex-direction: column; gap: 4px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07)' : 'display: none',
        semMatch: textoSemMatch(P.via),
        semMatchEstilo: convite || ctx.pedido ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        temAcao: !!pend, acTexto, acNota, acMot: st.pmMot || '', acMotDigita: (e) => set({ pmMot: e.target.value }),
        acFalta: acOk ? '' : 'Escreva o motivo interno', acTrava: String(!acOk), acConfirmarEstilo: botao(acOk), acCancelar: () => set({ pmAcao: null, pmMot: '' }),
        acConfirmar: () => { if (!acOk) return; const m = st.pmMot.trim();
          // Contrato real: a fase muda no servidor (POST /admin/steps/:id/status, auditado). Pausar o prazo não tem rota: não finge que pausou.
          if (ctx.mudarFase) {
            if (pend.tipo === 'pausa') return set({ pmAcao: null, pmMot: '', pmFase: null, pmAviso: 'Pausar o prazo do cliente ainda não existe no servidor. Nada foi mudado.' });
            const stepId = (P.stepIds || [])[pend.fi];
            if (!stepId) return set({ pmAviso: 'Esta fase ainda não carregou do servidor. Tente de novo em alguns segundos.' });
            set({ pmAcao: null, pmMot: '', pmFase: null, pmAviso: 'Salvando…' });
            return ctx.mudarFase(stepId, pend.para, m).then(() => set({ pmAviso: 'Estado da fase alterado e registrado na auditoria.' }), (e) => set({ pmAviso: 'Não deu para mudar a fase: ' + ((e && e.message) || 'erro no servidor') + '. Nada foi mudado.' }));
          }
          if (pend.tipo === 'pausa') { const pz = { ...(over.pausa || {}), [pend.fi]: pend.para }; set({ pmAcao: null, pmMot: '', pmFase: null }); return salvaOver({ pausa: pz, novoLog: [hora(), (pend.para ? 'Prazo do cliente pausado' : 'Prazo do cliente retomado') + ' na Fase ' + (pend.fi + 1) + ' · ' + fasePend[0] + '. Motivo: ' + m] }, pend.para ? 'Prazo pausado.' : 'Prazo retomado.'); }
          const fst = { ...(over.faseSt || {}), [pend.fi]: pend.para }; const pz = { ...(over.pausa || {}) }; if (pend.para !== 'revisao' && pend.para !== 'disputa') delete pz[pend.fi];
          set({ pmAcao: null, pmMot: '', pmFase: null }); salvaOver({ faseSt: fst, pausa: pz, novoLog: [hora(), acTexto + '. Motivo: ' + m] }, 'Estado da fase alterado.'); },
        ocOn: String(oculta), ocTexto: oculta ? 'Oculta desde ' + over.ocultaEm + '. Só aparece aqui no painel.' : 'Some do app para o cliente e o profissional. Continua aqui no painel.',
        ocTrilho: 'width: 40px; height: 24px; border-radius: 12px; position: relative; display: inline-block; background: ' + (oculta || ocPed === 'ocultar' ? '#E8611A' : 'rgba(255,255,255,0.12)'),
        ocBola: 'position: absolute; top: 3px; left: ' + (oculta || ocPed === 'ocultar' ? '19px' : '3px') + '; width: 18px; height: 18px; border-radius: 9px; background: #FFFFFF',
        ocAlternar: () => set({ pmOc: ocPed ? null : oculta ? 'mostrar' : 'ocultar', pmOcMot: '', pmOcConf: false }),
        ocPedindo: !!ocPed, ocMot: st.pmOcMot || '', ocMotDigita: (e) => set({ pmOcMot: e.target.value, pmOcConf: false }),
        ocFalta: ocOk ? '' : 'Escreva o motivo interno', ocCancelar: () => set({ pmOc: null, pmOcConf: false }),
        ocTrava: String(!ocOk), ocConfirmarEstilo: botao(ocOk, ocPed === 'ocultar'), ocConfirmarTxt: st.pmOcConf ? 'Tem certeza? Sim' : ocPed === 'mostrar' ? 'Mostrar de novo' : 'Ocultar',
        ocConfirmar: () => { if (!ocOk) return; if (ctx.mudarFase) return set({ pmOc: null, pmOcMot: '', pmOcConf: false, pmAviso: 'Ocultar uma proposta ainda não existe no servidor. Nada foi mudado.' }); if (!st.pmOcConf) return set({ pmOcConf: true }); const q = hora(); const ocultar = ocPed === 'ocultar';
          set({ pmOc: null, pmOcMot: '', pmOcConf: false }); salvaOver({ oculta: ocultar, ocultaEm: q, novoLog: [q, (ocultar ? 'Proposta ocultada. Motivo: ' : 'Proposta voltou a aparecer. Motivo: ') + st.pmOcMot.trim()] }, ocultar ? 'Proposta ocultada.' : 'Proposta visível de novo.'); },
      };
    };

    // ---------- Pedidos e contratos: o mesmo quadro de Negócios › Propostas, só com as propostas dele ----------
    const KST = {
      gerada: ['Gerada', '#8F8B85', 'M6 3h8l4 4v14H6zM14 3v4h4', 'Criada, ainda não foi para ninguém'],
      enviada: ['Enviada', '#7AA7FF', 'M22 2 11 13M22 2l-7 20-4-9-9-4z', 'Mandada por convite, chat ou link'],
      assinada: ['Assinada', '#F5B84B', 'M3 17l4 4L21 7', 'Cliente aceitou; falta pagar'],
      paga: ['Paga', '#E8611A', 'M3 6h18v12H3zM3 10h18', 'Todos os pagamentos feitos; obra em andamento'],
      finalizada: ['Finalizada', '#7EE0B0', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', 'Todas as fases liberadas'],
    };
    const VIA_D = { Convite: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z', Chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', 'Pedido (match)': 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' };
    // Contratos reais (GET /admin/users/:id/operations): só o que está gravado no nosso banco.
    const KR = contratosReais(this, this.props.id);
    // leitura que falhou não vira "nenhum contrato" (lote 2, E1)
    const erroKR = KR.erro ? 'Não deu para ler: ' + KR.erro : '';
    // "Gerada": propostas começadas com a IA ou por link e não enviadas (ficha.guardados.rascunhos, sem valor ainda)
    const GERADAS = (((R.ficha && R.ficha.guardados && R.ficha.guardados.rascunhos) || []).filter((g) => /^Proposta/.test(g.titulo || ''))).map((g, i) => ({
      id: 'g' + i, titulo: String(g.titulo).replace(/^[^:]*:\s*/, '') === g.titulo ? 'Proposta não enviada' : String(g.titulo).replace(/^[^:]*:\s*/, ''),
      pro: cab.nome, cli: '-', valor: 0, st: 'gerada', via: '', quando: g.sub || '', grupos: [], fases: [], ev: [[g.sub || '', g.titulo]] }));
    const PROPS = KR.props.concat(GERADAS);
    const OUTRAS = [];
    const KP = contratoParaModal(this, this.props.id, PROPS.find((k) => k.id === st.pcAberto) || OUTRAS.find((k) => k.id === st.pcAberto) || null);
    const pc = {
      resumo: erroKR ? erroKR + ' · ? propostas' : PROPS.length + (PROPS.length === 1 ? ' proposta · ' : ' propostas · ') + brl(PROPS.filter((k) => k.st === 'enviada' || k.st === 'assinada').reduce((t, k) => t + k.valor, 0)) + ' esperando o cliente',
      colunas: Object.keys(KST).map((id) => { const [titulo, cor, d, sub] = KST[id]; const cs = PROPS.filter((k) => k.st === id);
        // "Gerada" vem da ficha, não das operações: o "?" fica só nas colunas dos contratos
        const semLer = !!erroKR && id !== 'gerada';
        return { titulo, cor, d, sub, chip: chipN(cor, 30), total: semLer ? '?' : String(cs.length), vazioTxt: semLer ? erroKR : 'Nenhuma proposta aqui.', vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: ' + (semLer ? '#F87171' : '#6F6C67') + '; text-align: center',
          cards: cs.map((k) => { const pago = k.grupos.filter((g) => g[2]).reduce((t, g) => t + g[1], 0);
            return { titulo: k.titulo, valor: brl(k.valor), partes: k.pro + ' → ' + k.cli, via: k.via, viaD: VIA_D[k.via] || '', quando: k.quando, abrir: () => this.setState({ pcAberto: k.id }),
              viaEstilo: !VIA_D[k.via] ? 'display: none' : 'flex: none; width: 30px; height: 26px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; ' + (k.via === 'Chat' ? 'background: rgba(126,224,176,0.16); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.3); color: #8FE8BC' : 'background: rgba(122,167,255,0.16); box-shadow: inset 0 0 0 1px rgba(122,167,255,0.3); color: #9DBEFF'),
              pagoLinhaEstilo: id === 'assinada' ? 'display: flex; align-items: center; gap: 8px' : 'display: none', pagoBarra: 'display: block; height: 100%; width: ' + Math.round(pago / k.valor * 100) + '%; background: #F5B84B', pagoTxt: k.grupos.filter((g) => g[2]).length + ' de ' + k.grupos.length + ' pagos' }; }) }; }),
      aberto: !!KP, fechar: () => this.setState({ pcAberto: null }),
      md: KP ? (() => { const cor = KST[KP.st][1]; return {
        titulo: KP.titulo, sub: KP.pro + ' → ' + KP.cli + ' · ' + KP.via, st: KST[KP.st][0], stEstilo: seloN(cor), chip: chipN(cor, 42), cor, d: KST[KP.st][2],
        infos: [{ l: 'Valor', v: brl(KP.valor) }, { l: 'Taxa ArqDoor (5%, piso R$ 25)', v: brl(Math.max(25, KP.valor * 0.05)) }, { l: 'Grupos de pagamento', v: KP.grupos.filter((g) => g[2]).length + ' de ' + KP.grupos.length + ' pagos' }],
        lista: KP.grupos.map(([g, v, pago]) => ({ nome: 'Grupo · ' + g, sub: 'pagamento de uma vez', valor: brl(v), st: pago ? 'Pago' : 'Não pago', stEstilo: seloN(pago ? '#7EE0B0' : '#8F8B85') }))
          .concat(KP.fases.map(([f, v], i) => ({ nome: 'Fase ' + (i + 1) + ' · ' + f, sub: KP.st === 'finalizada' ? 'liberada' : KP.st === 'paga' ? 'em execução' : 'ainda não começou', valor: brl(v), st: KP.st === 'finalizada' ? 'Liberada' : KP.st === 'paga' ? 'Protegida' : '-', stEstilo: KP.st === 'finalizada' ? seloN('#7EE0B0') : KP.st === 'paga' ? seloN('#7AA7FF') : 'display: none' }))),
        eventos: linhaTempo(KP.ev, cor) }; })() : { infos: [], lista: [], eventos: [] },
    };

    const limpaPM = { pmAba: null, pmAcao: null, pmFase: null, pmMot: '', pmConf: false, pmOc: null, pmOcMot: '', pmOcConf: false, pmAviso: '', pmConv: null };
    const pm = montaPM(KP ? { ...KP, enviadaEm: KP.quando } : null, { st, set: (x) => this.setState(x),
      fechar: () => this.setState({ pcAberto: null, ...limpaPM }),
      conversas: [], pedido: null, match: [],
      abrirProposta: (pid) => this.setState({ pcAberto: pid, ...limpaPM }), clienteHref: 'Cliente.dc.html', pedidoHref: 'Negocios.dc.html',
      ...(comExemplo() ? {} : { mudarFase: (stepId, para, motivo) => mudarFase(stepId, para, motivo, this.props.id) }) });

    // ---------- Repasses: o mesmo funcionamento de Negócios › Repasses, só os dele ----------
    const REPS = KR.reps; // fases com repasse a fazer ou já registrado (nosso banco; nada chama a Pagar.me)
    // dinheiro do profissional com centavos (validação do admin, 15/12/2026)
    const repFmt = (r) => ({ valor: reaisComCentavos(r.valor), contrato: r.contrato, fase: r.fase, st: r.feito ? 'Repassado · ' + r.feito : r.st, stEstilo: 'font-size: 12px; font-weight: 700; color: ' + (r.feito ? '#7EE0B0' : '#F5B84B'), valorEstilo: 'font-size: 24px; font-weight: 700; color: #F4F2EE', cardEstilo: 'display: flex; flex-direction: column; gap: 8px; padding: 16px; border-radius: 18px; background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08)' });
    const repAb = REPS.filter((r) => !r.feito), repFt = REPS.filter((r) => r.feito);
    // Parcelamento liberado por conta (10/12/2026): padrão à vista; o dono libera aqui (PUT /admin/users/:id/parcelamento)
    const PCL = comExemplo() ? null : ler(this, '/admin/users/' + this.props.id + '/parcelamento', (j) => (j && j.data) || null);
    const pcl = PCL && PCL.valor ? PCL.valor : null;
    const pclLigado = !!(pcl && pcl.liberado);
    const pclMudar = async () => {
      if (!pcl || this.state.pclSalvando) return;
      this.setState({ pclSalvando: true, pclAviso: '' });
      try { await api('PUT', '/admin/users/' + this.props.id + '/parcelamento', { liberado: !pclLigado }); esquecer('/admin/users/' + this.props.id + '/parcelamento'); this.setState({ pclSalvando: false, pclAviso: !pclLigado ? 'Parcelado liberado para esta conta.' : 'Esta conta voltou para à vista.' }); }
      catch (e) { this.setState({ pclSalvando: false, pclAviso: 'Não deu para salvar: ' + (e && e.message ? e.message : 'erro') }); }
    };
    const pc2 = {
      estilo: comExemplo() ? 'display: none' : 'display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08); font-size: 13px; color: #D9D5CE',
      texto: !PCL ? '' : PCL.carregando ? 'Carregando o parcelamento…' : PCL.erro ? 'Não deu para ler o parcelamento: ' + PCL.erro : pclLigado ? 'Parcelamento liberado: as propostas novas desta conta podem oferecer cartão em até ' + (pcl.limite || 12) + 'x.' : 'À vista (padrão): as propostas novas desta conta saem em 1 pagamento, no Pix ou no cartão.',
      botao: pclLigado ? 'Voltar para à vista' : 'Liberar parcelamento', mudar: pclMudar,
      botaoEstilo: pcl && !painel.revisor ? 'flex: none; height: 32px; padding: 0 14px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.12); background: ' + (pclLigado ? 'rgba(255,255,255,0.05)' : '#E8611A') + '; color: #F4F2EE; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer' + (this.state.pclSalvando ? '; opacity: 0.6' : '') : 'display: none',
      aviso: this.state.pclAviso || '', avisoEstilo: this.state.pclAviso ? 'font-size: 12px; color: #8F8B85' : 'display: none',
      rascunhos: 'Negocios.dc.html#aba=rascunhos&pessoa=' + this.props.id, links: 'Negocios.dc.html#aba=links&pessoa=' + this.props.id,
    };
    const rp = {
      recTem: !!REC.ativa, recCarregando: !!REC.carregando, recTexto: REC.ativa ? REC.texto : '', recSituacao: REC.ativa ? REC.situacao + (REC.desde ? ' · cadastrada em ' + REC.desde : '') : '', recErro: REC.erro || '',
      recSemEstilo: REC.ativa || REC.carregando || REC.erro ? 'display: none' : 'display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: rgba(248,113,113,0.06); box-shadow: inset 0 0 0 1px rgba(248,113,113,0.2); font-size: 13px; color: #D9D5CE',
      recComEstilo: REC.ativa ? 'display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: rgba(126,224,176,0.06); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.2); font-size: 13px; color: #D9D5CE' : 'display: none',
      recCarEstilo: REC.carregando || REC.erro ? 'padding: 12px 14px; font-size: 13px; color: ' + (REC.erro ? '#F87171' : '#8F8B85') : 'display: none', recCarTxt: REC.erro ? 'Não deu para ler a conta de recebimento: ' + REC.erro : 'Carregando a conta de recebimento…',
      abertos: repAb.map(repFmt), feitos: repFt.map(repFmt),
      semTxt: erroKR || 'Nada esperando repasse.', semFeitoTxt: erroKR || 'Nenhum repasse feito ainda.',
      semEstilo: repAb.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: ' + (erroKR ? '#F87171' : '#8F8B85'),
      semFeitoEstilo: repFt.length ? 'display: none' : 'grid-column: 1 / -1; padding: 6px 8px; font-size: 12.5px; color: ' + (erroKR ? '#F87171' : '#6F6C67'),
      feitosTitulo: 'Já repassados (' + (erroKR ? '?' : repFt.length) + ')',
      seta: 'display: inline-block; font-size: 16px; transition: transform .2s; transform: rotate(' + (st.repVer ? '90' : '0') + 'deg)',
      feitosEstilo: st.repVer ? 'display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px' : 'display: none',
      alternar: () => this.setState({ repVer: !st.repVer }),
    };

    // ---------- Conversas: o mesmo padrão de Pessoas › Conversas, só as dele ----------
    const KC = {
      ia: ['IA', '#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'],
      normal: ['Normal', '#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'],
      admin: ['Admin', '#F5B84B', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z'],
    };
    const RC = conversasReais(this, this.props.id);
    const PAPEL = RC.papel;
    const CONV = RC.conv; // conversas reais; o texto inteiro de cada uma não vem nesta rota
    const titConv = (t, part, rot) => t === 'ia' ? (rot || 'IA') + ' · ' + part[0] : t === 'admin' ? part[0] + ' e a equipe' : part.join(' e ');
    const cvTipo = st.cvTipo || 'todas';
    // Conversa aberta: as mensagens inteiras vêm de GET /admin/conversations/:id/messages (dados/detalhes.ts).
    const CA = (() => { const c = CONV[st.cvAberta]; if (!c || !c[7]) return c;
      const M = mensagensDaConversa(this, c[7]);
      const msgs = M.carregando ? [['Carregando as mensagens', '', '']] : M.erro ? [['Não deu para ler as mensagens', '', M.erro]] : M.msgs.length ? M.msgs : [['Sem mensagens', '', '']];
      return [c[0], c[1], c[2], c[3], msgs, c[5], M.msgs.length || c[6], c[7]]; })();
    const cv = {
      tipos: [['todas', 'Todas'], ['normal', 'Normais'], ['admin', 'Admin'], ['ia', 'IA']].map(([id, label]) => ({ label, conta: RC.erro ? '?' : String(CONV.filter(([t]) => id === 'todas' || t === id).length), pick: () => this.setState({ cvTipo: id }), estilo: seg(id === cvTipo), contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === cvTipo ? '#B5B1AA' : '#6F6C67') })),
      lista: CONV.map((c, i) => [c, i]).filter(([[t]]) => cvTipo === 'todas' || t === cvTipo).map(([[t, part, quando, [status, cor], msgs, rot], i]) => ({
        titulo: titConv(t, part, rot), cor: KC[t][1], d: KC[t][2], chip: chipN(KC[t][1], 34),
        previa: msgs[msgs.length - 1][0].replace('Equipe ArqDoor', 'Equipe') + ': ' + msgs[msgs.length - 1][2], quando, nTxt: (CONV[i] && CONV[i][6] != null ? CONV[i][6] : msgs.length) + ' mensagens',
        status, statusEstilo: 'font-size: 11.5px; font-weight: 700; color: ' + cor, abrir: () => this.setState({ cvAberta: i }) })),
      aberta: !!CA, fechar: () => this.setState({ cvAberta: null, convFoco: null, notaFoco: null }),
      conv: CA ? (() => { const [t, part, quando, [status, cor], msgs, rot] = CA; const esquerda = part[0];
        const ATEN = { 1: ['Média', '#7AA7FF'], 2: ['Alta', '#F5B84B'], 3: ['Urgente', '#F87171'] };
        const key = 'cv' + st.cvAberta, nv = (st.aten || {})[key] || 0, notas = (st.notas || {})[key] || [];
        const R = st.rasc && st.rasc.k === key ? st.rasc : { k: key, texto: '', refs: [] };
        const setR = (p2) => this.setState({ rasc: { ...R, ...p2 } });
        const refTxt = (i) => { const m = msgs[i]; return m[0].split(' ')[0] + ' ' + m[1] + ': ' + (m[2].length > 32 ? m[2].slice(0, 32) + '…' : m[2]); };
        const foco = st.convFoco, notaFoco = st.notaFoco, pode = R.texto.trim().length > 0;
        return {
        titulo: titConv(t, part, rot), cor: KC[t][1], d: KC[t][2], chip: chipN(KC[t][1], 40),
        linha: quando + ' · ' + msgs.length + ' mensagens · ' + part.map((n) => n + ' (' + (PAPEL[n] || 'equipe') + ')').join(', '),
        status, statusEstilo: 'font-size: 12px; font-weight: 700; color: ' + cor,
        niveis: [[0, 'Nenhuma', '#8F8B85'], [1, ...ATEN[1]], [2, ...ATEN[2]], [3, ...ATEN[3]]].map(([g, label, c2]) => { const on = g === nv;
          return { label, on: String(on), pick: () => this.setState({ aten: { ...(st.aten || {}), [key]: g } }), ponto: g ? 'width: 7px; height: 7px; border-radius: 99px; background: ' + c2 : 'display: none',
            estilo: 'display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (on ? 'background: ' + (g ? rgba(c2, 0.18) : 'rgba(255,255,255,0.1)') + '; color: ' + (g ? c2 : '#F4F2EE') : 'background: transparent; color: #8F8B85') }; }),
        atenNota: nv ? 'Atenção ' + ATEN[nv][0].toLowerCase() + ': entra na Fila de prioridade da visão geral' : 'Nível de atenção da conversa',
        atenNotaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (nv ? ATEN[nv][1] : '#6F6C67'),
        notasConta: notas.length ? notas.length + (notas.length === 1 ? ' anotação' : ' anotações') : '',
        semNotas: notas.length ? 'display: none' : 'padding: 14px 6px; font-size: 12.5px; line-height: 1.5; color: #8F8B85',
        notas: notas.map((a, j) => ({ autor: a.autor, sigla: ((a.autor.includes(' ') ? a.autor.split(' ').map((w) => w[0]).join('') : a.autor).slice(0, 2).toUpperCase()), quando: a.quando, texto: a.texto, num: 'Nota ' + (j + 1),
          cartao: 'display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 14px; background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px ' + (notaFoco === j ? 'rgba(232,97,26,0.6)' : 'rgba(255,255,255,0.07)'),
          refsEstilo: a.refs.length ? 'display: flex; flex-wrap: wrap; gap: 5px' : 'display: none',
          refs: a.refs.filter((i) => msgs[i]).map((i) => ({ t: refTxt(i), ver: () => this.setState({ convFoco: i, notaFoco: j }),
            estilo: 'display: inline-flex; align-items: center; gap: 5px; max-width: 100%; height: 24px; padding: 0 9px; border: 0; border-radius: 12px; font-family: inherit; font-size: 11px; font-weight: 600; cursor: pointer; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; ' + (foco === i ? 'color: #141413; background: #F4B48F' : 'color: #F4B48F; background: rgba(232,97,26,0.12)') })) })),
        rascunho: R.texto, digita: (e) => setR({ texto: e && e.target ? e.target.value : '' }),
        citas: R.refs.map((i) => ({ t: refTxt(i), tirar: () => setR({ refs: R.refs.filter((x) => x !== i) }) })),
        citasEstilo: R.refs.length ? 'display: flex; flex-wrap: wrap; gap: 5px' : 'display: none',
        dicaCita: R.refs.length ? R.refs.length + (R.refs.length === 1 ? ' trecho citado' : ' trechos citados') : 'Use o lápis ao lado da mensagem para citar um trecho',
        salvar: () => { if (!pode) return; this.setState({ notas: { ...(st.notas || {}), [key]: notas.concat([{ autor: 'Rafael', quando: 'agora', texto: R.texto.trim(), refs: R.refs.slice().sort((x, y) => x - y) }]) }, rasc: { k: key, texto: '', refs: [] }, notaFoco: notas.length }); },
        salvarEstilo: 'flex: none; height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (pode ? 'cursor: pointer; color: #141413; background: #F3EFD9' : 'cursor: default; color: #6F6C67; background: rgba(255,255,255,0.06)'),
        msgs: msgs.map(([autor, hora, texto], i) => { const meu = autor === esquerda; const corB = autor === 'IA' ? KC.ia[1] : autor === 'Equipe ArqDoor' ? KC.admin[1] : meu ? '#F3EFD9' : KC.normal[1];
          const citado = R.refs.includes(i); const marcas = notas.map((a, j) => a.refs.includes(i) ? j : -1).filter((j) => j >= 0);
          return { autor, hora, texto, linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 78%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
            fileira: 'display: flex; align-items: center; gap: 8px; flex-direction: ' + (meu ? 'row' : 'row-reverse'),
            bolha: 'padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.45; color: #EDEBE7; white-space: pre-wrap; background: ' + rgba(corB, meu ? 0.06 : 0.12) + '; ' + (meu ? 'border-top-left-radius: 4px' : 'border-top-right-radius: 4px') + (foco === i ? '; box-shadow: 0 0 0 2px #E8611A' : ''),
            citar: () => setR({ refs: citado ? R.refs.filter((x) => x !== i) : R.refs.concat([i]) }),
            citarDica: citado ? 'Tirar da anotação' : 'Citar na anotação',
            citarEstilo: 'width: 28px; height: 28px; flex: none; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 14px; cursor: pointer; ' + (citado ? 'color: #141413; background: #E8611A' : 'color: #8F8B85; background: rgba(255,255,255,0.05)'),
            marcasEstilo: marcas.length ? 'display: flex; gap: 4px' : 'display: none',
            marcas: marcas.map((j) => ({ t: 'Nota ' + (j + 1), ver: () => this.setState({ notaFoco: j, convFoco: i }) })) }; }) }; })() : { msgs: [], niveis: [], notas: [], citas: [] },
    };
    cv.vazioTxt = RC.erro ? 'Não deu para ler: ' + RC.erro : 'Nenhuma conversa com esse filtro.';
    cv.vazioEstilo = cv.lista.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: ' + (RC.erro ? '#F87171' : '#8F8B85');

    // ---------- Impulsionamento: regras do backend (services/impulsionamento/regras.js, PADRAO) ----------
    // O padrão vem de Sistema › Impulsionamento. Faixa: [limite em R$ (null = acima da anterior), pontos].
    // Regras ativas (GET /admin/impulsionamento/config) e a conta dele (GET /admin/impulsionamento/profissionais/:id).
    const IMR = impulsoReal(this, this.props.id), IMC = IMR.cfg, IMPC = (IMR.p && IMR.p.conta) || null, IMA = acoesDoImpulso(this.props.id);
    const IMP = IMC ? { base: IMC.base.inicial, teto: IMC.base.teto, faixas: IMC.faixas.map((f) => [f.ate, f.pontos]), porReclamacao: IMC.punicoes.por_reclamacao, porReembolso: IMC.punicoes.por_reembolso, lanc: { ate: fmt.data(IMC.lancamento.previsto_para), porCliente: IMC.lancamento.bonus_por_cliente, max: IMC.lancamento.bonus_maximo } }
      // sem as regras do servidor (carregando ou erro): nada inventado, tudo zerado e o aviso diz por quê
      : { base: 0, teto: 100, faixas: [], porReclamacao: 0, porReembolso: 0, lanc: { ate: '-', porCliente: 0, max: 0 } };
    const imCarga = IMC ? '' : IMR.carregando ? 'Carregando as regras do impulsionamento…' : 'Sem dados: as regras do impulsionamento não carregaram' + (IMR.erro ? ' (' + String(IMR.erro.message || IMR.erro) + ')' : '') + '.';
    const proprio = false; // faixas próprias por profissional: falta backend (o backend tem o multiplicador individual)
    const fxAtual = proprio && st.imFx ? st.imFx : IMP.faixas;
    const lerNum = (s) => { const t = String(s == null ? '' : s).trim().replace(/\./g, '').replace(',', '.'); return t === '' ? NaN : Number(t); };
    // sem faixas (impulsionamento ainda carregando ou sem configuração) a conta dá 0, sem derrubar a tela
    const ptsDe = (fx, v) => { const f = (fx || []).find((x) => x[0] == null || v <= x[0]); return f ? f[1] : 0; };
    const rotFx = (fx, i) => fx[i][0] == null ? 'acima de ' + brl(fx[i - 1][0]) : i ? brl(fx[i - 1][0] + 1) + ' a ' + brl(fx[i][0]) : 'até ' + brl(fx[i][0]);
    const ed = st.imFxEd || fxAtual.map(([l, p]) => [l == null ? '' : String(l), num(p)]);
    const edFx = ed.map(([l, p], i) => [i === ed.length - 1 ? null : lerNum(l), lerNum(p)]);
    const edValido = edFx.every(([l, p], i) => !isNaN(p) && p >= 0 && p <= 100 && (l == null || (l > 0 && Number.isInteger(l) && (i === 0 || l > edFx[i - 1][0]))));
    const edMudou = JSON.stringify(edFx) !== JSON.stringify(fxAtual);
    const fxOk = edValido && edMudou && (st.imFxMot || '').trim().length >= 5;
    const PT = (IMPC && IMPC.partes) || null;
    const clientes = PT ? PT.lancamento.clientes : 0, reclam = PT ? PT.punicoes.reclamacoes : 0, reemb = PT ? PT.punicoes.reembolsos : 0, fasesPts = PT ? PT.fases.total : 0;
    const bonusLanc = Math.min(IMP.lanc.max, clientes * IMP.lanc.porCliente);
    const ajustes = []; // extra por contrato: falta backend
    // Extra por contrato: soma (ou tira) a cada contrato fechado enquanto estiver ativo
    const porContrato = ajustes.filter((a) => !a.revogado).reduce((t, a) => t + (a.tipo === 'bonus' ? 1 : -1) * a.pontos, 0);
    const somaAj = clientes * porContrato;
    // Pontos diretos: bônus ou punição aplicados uma vez no total
    const diretos = ((IMR.p && IMR.p.ajustes) || []).map((a) => ({ id: a.id, tipo: a.tipo, pontos: Number(a.pontos) || 0, motivo: a.motivo || '', quando: fmt.dataHora(a.created_at), revogado: a.revogado_em ? fmt.data(a.revogado_em) : null, val: a.valido_ate ? fmt.data(a.valido_ate) : '' }));
    const somaDir = diretos.filter((a) => !a.revogado).reduce((t, a) => t + (a.tipo === 'bonus' ? 1 : -1) * a.pontos, 0);
    const drPts = parseInt(st.imDrPts || '', 10); const drTipo = st.imDrTipo || 'bonus';
    const drOk = drPts >= 1 && drPts <= 50 && (st.imDrMot || '').trim().length >= 5;
    const punAuto = reclam * IMP.porReclamacao + reemb * IMP.porReembolso;
    const pontos = IMPC ? Number(IMPC.valor) || 0 : Math.max(0, Math.min(IMP.teto, IMP.base + fasesPts + bonusLanc + somaAj + somaDir - punAuto));
    const sinal = (n) => (n > 0 ? '+' : n < 0 ? '-' : '') + num(Math.abs(n));
    const corSinal = (n) => 'flex: none; font-size: 14px; font-weight: 700; color: ' + (n > 0 ? '#7EE0B0' : n < 0 ? '#F87171' : '#D9D5CE');
    const proj = PROPS[0] ? PROPS[0].fases.reduce((t, f) => t + ptsDe(fxAtual, f[1]), 0) : 0;
    const ajPts = parseInt(st.imAjPts || '', 10);
    const ajOk = ajPts >= 1 && ajPts <= 50 && (st.imAjMot || '').trim().length >= 5;
    const ajTipo = st.imAjTipo || 'bonus', ajVal = st.imAjVal || '';
    const VALS = [['', 'Até revogar'], ['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias']];
    const log = (q, texto, p) => (st.imLog || []).concat([[q, texto, p]]);
    const extrato = [['', 'Base inicial de quem entra', IMP.base]].concat(diretos.slice().reverse().map((a) => [a.quando, (a.tipo === 'bonus' ? 'Bônus: ' : 'Punição: ') + a.motivo + (a.revogado ? ' (revogado ' + a.revogado + ')' : ''), a.revogado ? 0 : (a.tipo === 'bonus' ? 1 : -1) * a.pontos])).reverse();
    const inBase = 'height: 32px; box-sizing: border-box; padding: 0 10px; border: 0; outline: 0; border-radius: 9px; background: rgba(255,255,255,0.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12); color: #F4F2EE; font-family: inherit; font-size: 13px; font-weight: 700';
    const setEd = (i, k) => (e) => { const n = ed.map((r) => r.slice()); n[i][k] = e.target.value; this.setState({ imFxEd: n, imFxConf: false }); };
    const barraO = (pct, cor) => 'display: block; height: 100%; border-radius: 3px; background: ' + cor + '; width: ' + Math.max(0, Math.min(100, pct)) + '%';
    const trilhoO = (on) => on ? 'display: flex; height: 6px; border-radius: 3px; background: rgba(255,255,255,0.07); overflow: hidden' : 'display: none';
    const im = {
      aviso: st.imAviso || imCarga, pontos: num(pontos), teto: String(IMP.teto), aria: 'Impulsionamento ' + num(pontos) + ' de ' + IMP.teto,
      trilho: arco(0, 1), cheio: arco(0, Math.max(0.01, pontos / IMP.teto)),
      origem: [
        ['Base inicial', 'Todo profissional começa com ' + IMP.base, IMP.base, null],
        ['Fases aprovadas', 'Pela tabela ao lado', fasesPts, null],
        ['Bônus de lançamento', clientes + ' clientes fechados · +' + IMP.lanc.porCliente + ' por cliente, até +' + IMP.lanc.max + ', até ' + IMP.lanc.ate, bonusLanc, [IMP.lanc.max ? bonusLanc / IMP.lanc.max * 100 : 0, '#E8611A']],
        ['Reclamações', reclam + ' · -' + IMP.porReclamacao + ' por reclamação', -reclam * IMP.porReclamacao, null],
        ['Reembolsos', reemb + ' · -' + IMP.porReembolso + ' por reembolso', -reemb * IMP.porReembolso, null],
        ['Pontos diretos', diretos.filter((a) => !a.revogado).length + ' ativos · lançados pela equipe', somaDir, null],
      ].map(([nome, regra, v, b], i) => ({ nome, regra, valor: i ? sinal(v) : String(v), valorEstilo: i ? corSinal(v) : 'flex: none; font-size: 14px; font-weight: 700; color: #F4F2EE', barraTrilho: trilhoO(!!b), barra: b ? barraO(b[0], b[1]) : '' })),
      // lote 4: "faixas próprias" e "extra por contrato" não têm rota (o interruptor e o botão só diziam
      // "falta backend"); ficam escondidos até existir a rota, e a linha do extra sai da conta.
      faixasProprias: false, semFaixasProprias: true, extraPorContrato: false,
      padraoOn: String(!proprio),
      swTrilho: 'width: 40px; height: 24px; border-radius: 12px; position: relative; display: inline-block; background: ' + (!proprio ? '#E8611A' : 'rgba(255,255,255,0.12)'),
      swBola: 'position: absolute; top: 3px; left: ' + (!proprio ? '19px' : '3px') + '; width: 18px; height: 18px; border-radius: 9px; background: #FFFFFF',
      alternarPadrao: () => {},
      editando: proprio, colAcao: proprio ? 'width: 30px; flex: none; display: flex; justify-content: flex-end' : 'display: none',
      faixas: (proprio ? ed : fxAtual).map((r, i, arr) => { const ult = i === arr.length - 1;
        if (!proprio) return { prefixo: '', editaLimite: false, texto: rotFx(fxAtual, i), textoEstilo: 'color: #D9D5CE', editaPts: false, lePts: true, pts: num(r[1]), tirarEstilo: 'display: none' };
        const ant = i ? lerNum(ed[i - 1][0]) : NaN;
        return { prefixo: ult ? 'acima de' : 'até R$', editaLimite: !ult, limite: r[0], digitaLimite: setEd(i, 0), inLimite: inBase + '; width: 110px',
          texto: ult ? (isNaN(ant) ? '-' : brl(ant)) : (i && !isNaN(ant) ? 'a partir de ' + brl(ant + 1) : ''), textoEstilo: ult ? 'color: #D9D5CE' : 'font-size: 11.5px; color: #77736E',
          editaPts: true, lePts: false, pts: r[1], digitaPts: setEd(i, 1), inPts: inBase + '; width: 90px; text-align: right',
          tirarEstilo: ult || arr.length <= 2 ? 'display: none' : 'width: 26px; height: 26px; border-radius: 7px; border: 0; background: rgba(255,255,255,0.05); color: #8F8B85; font-size: 12px; cursor: pointer',
          tirar: () => this.setState({ imFxEd: ed.filter((x, j) => j !== i), imFxConf: false }) }; }),
      addFaixa: () => { const n = ed.map((r) => r.slice()); const penult = n.length > 1 ? lerNum(n[n.length - 2][0]) : 0; n.splice(n.length - 1, 0, [String((isNaN(penult) ? 0 : penult) + 10000), '']); this.setState({ imFxEd: n, imFxConf: false }); },
      fxMot: st.imFxMot || '', fxMotDigita: (e) => this.setState({ imFxMot: e.target.value, imFxConf: false }),
      fxFalta: !edValido ? 'Limites em ordem crescente e pontos de 0 a 100' : !edMudou ? 'Mude alguma faixa para salvar' : fxOk ? (st.imFxConf ? 'Vale para as próximas fases aprovadas dele.' : '') : 'Escreva o motivo',
      fxTrava: String(!fxOk), fxSalvarEstilo: botaoOk(fxOk), fxSalvarTxt: st.imFxConf ? 'Tem certeza? Sim, salvar' : 'Salvar faixas dele',
      fxSalvar: () => { if (!fxOk) return; if (!st.imFxConf) return this.setState({ imFxConf: true });
        this.setState({ imFx: edFx, imFxEd: null, imFxMot: '', imFxConf: false, imAviso: 'Faixas dele salvas.', imLog: log(agora(), 'Faixas próprias: ' + st.imFxMot.trim(), 0) }); },
      projecao: PROPS[0] ? 'Se a "' + PROPS[0].titulo + '" fechar e as ' + PROPS[0].fases.length + ' fases forem aprovadas: ' + PROPS[0].fases.map((f) => brl(f[1]) + ' = ' + sinal(ptsDe(fxAtual, f[1]))).join(' · ') + ' → ' + sinal(proj) + ' pontos.' : 'Nenhuma proposta para projetar.',
      ajFechado: !st.imAjAberto, ajAberto: !!st.imAjAberto,
      ajAbrir: () => {},
      ajCancelar: () => this.setState({ imAjAberto: false, imAjConf: false }),
      ajTipos: [['bonus', 'Bônus'], ['punicao', 'Punição']].map(([id, label]) => ({ label, pick: () => this.setState({ imAjTipo: id, imAjConf: false }), estilo: seg(id === ajTipo) })),
      ajVals: VALS.map(([id, label]) => ({ label, pick: () => this.setState({ imAjVal: id, imAjConf: false }), estilo: seg(id === ajVal) })),
      ajPts: st.imAjPts || '', ajMot: st.imAjMot || '',
      ajPtsDigita: (e) => this.setState({ imAjPts: e.target.value, imAjConf: false }), ajMotDigita: (e) => this.setState({ imAjMot: e.target.value, imAjConf: false }),
      ajFalta: ajOk ? (st.imAjConf ? (ajTipo === 'bonus' ? '+' : '-') + ajPts + ' pontos a cada contrato fechado, ' + (ajVal ? 'por ' + ajVal + ' dias' : 'até revogar') : '') : 'Pontos por contrato de 1 a 50 e o motivo',
      ajTrava: String(!ajOk), ajSalvarEstilo: botaoOk(ajOk, ajTipo === 'punicao' && st.imAjConf), ajSalvarTxt: st.imAjConf ? 'Tem certeza? Sim, aplicar' : 'Aplicar',
      ajSalvar: () => { if (!ajOk) return; if (!st.imAjConf) return this.setState({ imAjConf: true }); const q = agora();
        this.setState({ imAjAberto: false, imAjConf: false, imAviso: 'Extra por contrato de ' + (ajTipo === 'bonus' ? '+' : '-') + ajPts + ' ativado.',
          imAjustes: [{ tipo: ajTipo, pontos: ajPts, motivo: st.imAjMot.trim(), val: ajVal, quando: q }].concat(ajustes),
          imLog: log(q, 'Extra por contrato ' + (ajTipo === 'bonus' ? '+' : '-') + ajPts + ': ' + st.imAjMot.trim(), 0) }); },
      ajustes: ajustes.map((a, i) => ({ pts: (a.tipo === 'bonus' ? '+' : '-') + a.pontos, motivo: a.motivo, ativo: !a.revogado,
        sub: 'por contrato · ' + a.quando + ' · ' + (a.val ? 'vale ' + a.val + ' dias' : 'até revogar') + (a.revogado ? ' · revogado ' + a.revogado : ''),
        ptsEstilo: 'width: 44px; flex: none; text-align: center; padding: 4px 0; border-radius: 8px; font-size: 13px; font-weight: 800; ' + (a.revogado ? 'color: #6F6C67; background: rgba(255,255,255,0.04); text-decoration: line-through' : a.tipo === 'bonus' ? 'color: #7EE0B0; background: rgba(126,224,176,0.12)' : 'color: #F87171; background: rgba(248,113,113,0.12)'),
        revogar: () => { const q = agora(); this.setState({ imAjustes: ajustes.map((x, j) => (j === i ? { ...x, revogado: q } : x)), imAviso: 'Extra por contrato revogado.', imLog: log(q, 'Revogou extra por contrato: ' + a.motivo, 0) }); } })),
      drFechado: !st.imDrAberto, drAberto: !!st.imDrAberto,
      drAbrir: () => this.setState({ imDrAberto: true, imDrTipo: 'bonus', imDrPts: '', imDrMot: '', imDrConf: false }),
      drCancelar: () => this.setState({ imDrAberto: false, imDrConf: false }),
      drTipos: [['bonus', 'Bônus'], ['punicao', 'Punição']].map(([id, label]) => ({ label, pick: () => this.setState({ imDrTipo: id, imDrConf: false }), estilo: seg(id === drTipo) })),
      drPts: st.imDrPts || '', drMot: st.imDrMot || '',
      drPtsDigita: (e) => this.setState({ imDrPts: e.target.value, imDrConf: false }), drMotDigita: (e) => this.setState({ imDrMot: e.target.value, imDrConf: false }),
      drFalta: drOk ? (st.imDrConf ? (drTipo === 'bonus' ? '+' : '-') + drPts + ' pontos agora: vai de ' + num(pontos) + ' para ' + num(Math.max(0, Math.min(IMP.teto, pontos + (drTipo === 'bonus' ? 1 : -1) * drPts))) : '') : 'Pontos de 1 a 50 e o motivo',
      drTrava: String(!drOk), drSalvarEstilo: botaoOk(drOk, drTipo === 'punicao' && st.imDrConf), drSalvarTxt: st.imDrConf ? 'Tem certeza? Sim, aplicar' : 'Aplicar',
      drSalvar: () => { if (!drOk) return; if (!st.imDrConf) return this.setState({ imDrConf: true });
        IMA.lancar(drTipo, drPts, st.imDrMot.trim(), null)
          .then(() => this.setState({ imDrAberto: false, imDrConf: false, imAviso: drTipo === 'bonus' ? 'Bônus de ' + drPts + ' pontos aplicado.' : 'Punição de ' + drPts + ' pontos aplicada.' }))
          .catch((e) => this.setState({ imDrConf: false, imAviso: 'Não deu certo: ' + e.message })); },
      diretos: diretos.map((a, i) => { const conf = st.imDrRev === i; return { pts: (a.tipo === 'bonus' ? '+' : '-') + a.pontos, motivo: a.motivo, ativo: !a.revogado,
        sub: a.quando + (a.revogado ? ' · revogado ' + a.revogado : ''),
        ptsEstilo: 'width: 44px; flex: none; text-align: center; padding: 4px 0; border-radius: 8px; font-size: 13px; font-weight: 800; ' + (a.revogado ? 'color: #6F6C67; background: rgba(255,255,255,0.04); text-decoration: line-through' : a.tipo === 'bonus' ? 'color: #7EE0B0; background: rgba(126,224,176,0.12)' : 'color: #F87171; background: rgba(248,113,113,0.12)'),
        revTxt: conf ? 'Tem certeza? Sim, revogar' : 'Revogar',
        revEstilo: 'height: 30px; padding: 0 12px; border-radius: 8px; border: 0; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (conf ? 'background: rgba(248,113,113,0.16); color: #F87171' : 'background: rgba(255,255,255,0.06); color: #D9D5CE'),
        revogar: a.revogado ? () => {} : conf ? () => { IMA.revogar(a.id).then(() => this.setState({ imDrRev: null, imAviso: 'Pontos diretos revogados.' })).catch((e) => this.setState({ imDrRev: null, imAviso: 'Não deu certo: ' + e.message })); } : () => this.setState({ imDrRev: i }) }; }),
      semDrEstilo: diretos.length ? 'display: none' : 'display: block; padding: 6px 2px; font-size: 13px; color: #8F8B85',
      semAjEstilo: ajustes.length ? 'display: none' : 'display: block; padding: 6px 2px; font-size: 13px; color: #8F8B85',
      extrato: extrato.map(([quando, texto, p]) => ({ quando, texto, pts: p ? sinal(p) : '·', ptsEstilo: 'width: 54px; flex: none; text-align: right; font-weight: 700; color: ' + (p > 0 ? '#7EE0B0' : p < 0 ? '#F87171' : '#8F8B85') })),
    };

    // ---------- Denúncias e punições: constants/denuncias.js e PunicaoDaConta ----------
    const DSITU = [['aberta', 'Abertas', '#F5B84B'], ['em_analise', 'Em análise', '#7AA7FF'], ['resolvida', 'Resolvidas', '#7EE0B0'], ['descartada', 'Descartadas', '#8F8B85']];
    const DENUNCIAS = R.den || [];
    const NIV = {
      aviso: ['Aviso', '#F5D04B', 'M12 9v4M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'Aparece um aviso no app até ele confirmar que leu.'],
      fora_do_algoritmo: ['Fora do algoritmo', '#9CC7F0', 'M3 3l18 18M10.6 5.1A9 9 0 0 1 21 12M5.1 7.6A9 9 0 0 0 16.4 18.9', 'Para de ser sugerido a clientes. O resto do app funciona.'],
      congelada: ['Conta congelada', '#E8611A', 'M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9', 'Sem convite, pedido, proposta ou contrato novo. Só conversa para terminar os contratos que já tem.'],
      banida: ['Banida', '#F87171', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8', 'Não entra mais no app. Sem prazo.'],
    };
    const pnLista = R.pun || [];
    // punição vencida não está ativa (validação do admin, 15/12/2026)
    const ativa = pnLista.find((p) => !p.revogada && !p.vencida);
    // leitura que falhou não vira "Conta normal" nem "nenhuma denúncia"; sem ler as punições,
    // Aplicar punição fica travado (lote 2, E1)
    const punErro = R.punErro ? 'Não deu para ler as punições: ' + R.punErro : '';
    const denErro = R.denErro ? 'Não deu para ler as denúncias: ' + R.denErro : '';
    const nDen = denErro ? '?' : String(DENUNCIAS.length);
    const pnNivel = st.pnNivel || 'aviso';
    const semPrazo = pnNivel === 'banida' || pnNivel === 'aviso';
    const pnVal = semPrazo ? '' : (st.pnVal || '');
    const duracao = (nivel, val) => nivel === 'aviso' ? 'até confirmar que leu' : val ? (String(val).includes('/') ? 'até ' + val : 'por ' + val + ' dias') : 'até revogar';
    const pnOk = (st.pnMotivo || '').trim().length >= 5;
    const pn = {
      aviso: st.pnAviso || '',
      atual: punErro ? 'Situação da conta: ?' : ativa ? NIV[ativa.nivel][0] : 'Conta normal', atualCor: punErro ? '#F87171' : ativa ? NIV[ativa.nivel][1] : '#7EE0B0',
      atualD: punErro ? 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' : ativa ? NIV[ativa.nivel][2] : 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM9 12l2 2 4-4',
      atualChip: chipN(punErro ? '#F87171' : ativa ? NIV[ativa.nivel][1] : '#7EE0B0', 46),
      atualSub: punErro ? punErro + '. Aplicar punição fica travado até a leitura voltar.' : ativa ? NIV[ativa.nivel][3] + (ativa.nivel === 'aviso' ? '' : ' Vale ' + duracao(ativa.nivel, ativa.val) + '.') : 'Sem punição ativa · ' + nDen + ' denúncias',
      situacoes: DSITU.map(([id, l, cor]) => ({ l, n: denErro ? '?' : String(DENUNCIAS.filter((d) => d.situacao === id).length), rotEstilo: 'font-size: 11px; font-weight: 700; color: ' + cor })),
      denVazioTxt: denErro || 'Nenhuma denúncia contra ele.',
      denVazioEstilo: !denErro && DENUNCIAS.length ? 'display: none' : 'font-size: 13px; padding: 6px 2px; color: ' + (denErro ? '#F87171' : '#8F8B85'),
      lista: pnLista.map((p, i) => ({ nivel: NIV[p.nivel][0], cor: NIV[p.nivel][1], d: NIV[p.nivel][2], chip: chipN(NIV[p.nivel][1], 36), motivo: p.motivo, ativa: !p.revogada && !p.vencida,
        st: p.revogada ? 'revogada' : 'ativa', stEstilo: seloN(p.revogada ? '#8F8B85' : NIV[p.nivel][1]) + '; margin-left: 6px',
        sub: 'Aplicada ' + p.quando + ' · ' + duracao(p.nivel, p.val) + (p.nota ? ' · nota interna: ' + p.nota : '') + (p.revogada ? ' · revogada ' + p.revogada : p.vencida ? ' · venceu' : p.visto ? ' · já viu' : ' · ainda não viu'),
        revogar: RO ? () => {} : async () => { try { await AC.revogarPunicao(p.id); this.setState({ pnAviso: 'Punição revogada. O registro fica no histórico.' }); } catch (e) { this.setState({ pnAviso: 'Não revogou: ' + ((e && e.message) || e) }); } } })),
      semTxt: punErro || 'Nenhuma punição aplicada.',
      semEstilo: pnLista.length ? 'display: none' : 'display: block; padding: 6px 2px; font-size: 13px; color: ' + (punErro ? '#F87171' : '#8F8B85'),
      abrirTrava: String(!!punErro),
      abrirEstilo: 'height: 40px; padding: 0 16px; border-radius: 999px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (punErro ? 'border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #6F6C67; cursor: not-allowed' : 'border: 1px solid rgba(248,113,113,0.4); background: rgba(248,113,113,0.08); color: #FCA5A5; cursor: pointer'),
      abrir: () => RO ? null : punErro ? this.setState({ pnAviso: 'Aplicar punição está travado: ' + punErro + '. Sem saber as punições que já existem, não dá para aplicar outra.' }) : this.setState({ pnAberto: true, pnNivel: 'aviso', pnMotivo: '', pnNota: '', pnVal: '', pnConf: false }),
      modal: !!st.pnAberto, fechar: () => this.setState({ pnAberto: false, pnConf: false }),
      niveis: Object.keys(NIV).map((id) => { const on = id === pnNivel; const [nome, cor, d, texto] = NIV[id]; return { nome, cor, d, texto, on: String(on), pick: () => this.setState({ pnNivel: id, pnConf: false }),
        estilo: 'display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 14px; border: 0; font-family: inherit; text-align: left; cursor: pointer; ' + (on ? 'background: ' + rgba(cor, 0.1) + '; box-shadow: inset 0 0 0 1.5px ' + cor : 'background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)') }; }),
      motivo: st.pnMotivo || '', nota: st.pnNota || '',
      motivoDigita: (e) => this.setState({ pnMotivo: e.target.value, pnConf: false }), notaDigita: (e) => this.setState({ pnNota: e.target.value }),
      temValidade: !semPrazo, semValidade: semPrazo, semValidadeTxt: pnNivel === 'aviso' ? 'Fica na tela até ele confirmar que leu' : 'Sem prazo: vale até revogar', semValidadeEstilo: 'font-size: 12.5px; color: ' + (pnNivel === 'aviso' ? '#D9D5CE' : '#F87171'),
      vals: VALS.map(([id, label]) => ({ label, pick: () => this.setState({ pnVal: id, pnConf: false }), estilo: seg(id === pnVal) })),
      confirmando: !!st.pnConf, pergunta: 'Tem certeza? ' + NIV[pnNivel][0] + ' para ' + cab.nome + ', ' + duracao(pnNivel, pnVal) + '. Ele vê o motivo.',
      falta: pnOk ? '' : 'Escreva o motivo que ele vai ver',
      voltarTxt: st.pnConf ? 'Voltar' : 'Cancelar', voltar: () => (st.pnConf ? this.setState({ pnConf: false }) : this.setState({ pnAberto: false })),
      trava: String(!pnOk), confirmarEstilo: botaoOk(pnOk, true), confirmarTxt: st.pnConf ? 'Sim, aplicar' : 'Aplicar',
      confirmar: async () => { if (!pnOk || RO) return; if (punErro) return this.setState({ pnAberto: false, pnConf: false, pnAviso: 'Aplicar punição está travado: ' + punErro + '.' }); if (!st.pnConf) return this.setState({ pnConf: true });
        try { await AC.aplicarPunicao({ nivel: pnNivel, motivo: st.pnMotivo.trim(), nota: (st.pnNota || '').trim(), dias: pnVal }); }
        catch (e) { this.setState({ pnConf: false, pnAviso: 'Não aplicou: ' + ((e && e.message) || e) }); return; }
        this.setState({ pnAberto: false, pnConf: false, pnAviso: NIV[pnNivel][0] + ' aplicado. A pessoa vê o motivo ao abrir o app.' }); },
    };

    // ---------- Mapa: área de atendimento (perfil de demanda) e obras feitas ----------
    // Área real: provider.area_de_atendimento (perfil de demanda, sem coordenada). O mapa de fundo é ilustrativo:
    // o círculo mostra o tamanho do raio, não o lugar exato. Obras feitas = contratos finalizados.
    const AR = (R.pr && R.pr.area_de_atendimento) || null;
    const AR_C = (AR && Array.isArray(AR.cidades)) ? AR.cidades : [], AR_S = (AR && Array.isArray(AR.servicos)) ? AR.servicos : [];
    const AREA = AR ? {
      tipo: AR.raio_km && AR_C.length ? 'os dois' : AR.raio_km ? 'raio' : 'cidades', km: AR.raio_km || 0,
      centro: AR.base ? [AR.base.bairro, AR.base.cidade].filter(Boolean).join(', ') + (AR.base.uf ? ', ' + AR.base.uf : '') : (R.lo && R.lo.city ? R.lo.city : 'cidade do cadastro'),
      cidades: AR_C.length ? AR_C.join(', ') : (AR.regiao || '-'), servicos: AR_S.join(', ') || '-', fonte: 'Perfil de demanda (o que ele declarou)',
    } : null;
    const OBRAS = PROPS.filter((k) => k.st === 'finalizada');
    const modoMapa = st.mapaModo || 'area';
    const pxKm = 10, d = Math.min(300, ((AREA && AREA.km) || 0) * pxKm * 2);
    // lote 4: sem API de mapa (Rafael, 07/12) a caixa só dizia "sem API"; no uso real fica só o texto
    const mapa = {
      verMapa: comExemplo(),
      modos: [['area', 'Área de atendimento', ''], ['obras', 'Obras feitas', erroKR ? '?' : String(OBRAS.length)]].map(([id, label, n]) => ({ label, conta: n, pick: () => this.setState({ mapaModo: id }), estilo: seg(id === modoMapa), contaEstilo: n ? 'font-size: 11px; font-weight: 600; color: ' + (id === modoMapa ? '#B5B1AA' : '#6F6C67') : 'display: none' })),
      infos: modoMapa === 'area'
        ? (AREA ? [{ l: 'Como definiu', v: AREA.tipo === 'raio' ? 'Raio a partir de um ponto' : AREA.tipo === 'cidades' ? 'Por cidade' : 'Raio e cidades' }, { l: 'Ponto e raio', v: AREA.km ? AREA.centro + ' · ' + AREA.km + ' km' : '-' }, { l: 'Cidades', v: AREA.cidades }, { l: 'Serviços', v: AREA.servicos }, { l: 'Fonte', v: AREA.fonte }]
          : [{ l: 'Área de atendimento', v: R.carregando ? 'Carregando…' : 'Sem dados ainda: ele não declarou a área no perfil de demanda' }])
        : [{ l: 'Obras feitas', v: erroKR ? '? · ' + erroKR : String(OBRAS.length) }, { l: 'Valor somado', v: erroKR ? '?' : OBRAS.length ? brl(OBRAS.reduce((t, k) => t + (Number(k.valor) || 0), 0)) : '-' }, { l: 'Endereço das obras', v: 'o mapa ainda não marca o endereço de cada obra' }],
      verArea: modoMapa === 'area' && !!(AREA && AREA.km), verObras: modoMapa === 'obras', siglaCentro: cab.sigla, obrasTxt: OBRAS.length ? OBRAS.length + (OBRAS.length === 1 ? ' obra feita' : ' obras feitas') + ' (contratos finalizados). O endereço de cada obra ainda não aparece no mapa.' : 'Nenhuma obra ainda. Cada contrato finalizado conta aqui.',
      circulo: 'position: absolute; left: 36%; top: 41%; width: ' + d + 'px; height: ' + d + 'px; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 2px rgba(232,97,26,0.7); pointer-events: none',
      centro: 'position: absolute; left: 36%; top: 41%; transform: translate(-50%, -50%); width: 28px; height: 28px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: #E8611A; color: #FFFFFF; font-size: 10px; font-weight: 800; box-shadow: 0 0 0 4px rgba(232,97,26,0.25)',
      rotuloRaio: 'position: absolute; left: 36%; top: calc(41% - ' + (d / 2 + 14) + 'px); transform: translateX(-50%); padding: 3px 9px; border-radius: 999px; background: rgba(20,22,23,0.9); border: 1px solid rgba(232,97,26,0.5); font-size: 11.5px; font-weight: 700; color: #F4B48F; white-space: nowrap',
      raioTxt: AREA && AREA.km ? AREA.km + ' km de ' + AREA.centro.split(',')[0] : '',
    };

    // ---------- Abas: switch grande, igual ao da IA ----------
    const CONTA = { negocios: erroKR ? '?' : PROPS.length, pagamentos: erroKR ? '?' : repAb.length, conversas: RC.erro ? '?' : CONV.length, moderacao: R.denErro ? '?' : DENUNCIAS.filter((d) => d.situacao === 'aberta').length };
    const abas = def.map(([id, label]) => { const on = id === aba; const n = CONTA[id] || 0; return {
      label, d: IC[id], on: String(on), pick: () => this.setState({ aba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
      estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; min-width: 0; padding: 11px 6px 10px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; transition: background .2s ease; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
      textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: 12.5px; white-space: nowrap; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
      contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #EDEBE7') : 'display: none',
    }; });
    const tipo = (c) => 'width: 70px; flex: none; font-size: 11.5px; font-weight: 700; color: ' + c;
    const historico = ((R.ficha && R.ficha.trajetoria) || []).filter((x) => x.titulo).slice().reverse().map((x) => [x.em ? fmt.dataHora(x.em) : '', x.tipo === 'ruim' ? 'Alerta' : x.tipo === 'marco' ? 'Marco' : 'App', x.titulo + (x.detalhe ? ': ' + x.detalhe : ''), x.tipo === 'ruim' ? '#F87171' : x.tipo === 'marco' ? '#7EE0B0' : '#7AA7FF']).map(([quando, t, texto, c]) => ({ quando, tipo: t, texto, tipoEstilo: tipo(c) }));
    const NT = notasDaEquipe(this, this.props.id); // GET /admin/users/:id/notas
    const NOTA0 = NT.notas;
    // ---------- Notas da equipe sobre o perfil: botão abre modal; cada nota mostra quem escreveu ----------
    const EQUIPE = { Rafael: '#2D6E62', Vitor: '#5B6FD8' };
    const notasEq = NOTA0.map(([autor, quando, texto]) => ({ autor, quando, texto, sigla: ((autor.includes(' ') ? autor.split(' ').map((w) => w[0]).join('') : autor).slice(0, 2).toUpperCase()),
      avatar: 'width: 30px; height: 30px; flex: none; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #E8F2EE; background: ' + (EQUIPE[autor] || '#5B5753') }));
    const nnTexto = st.nnTexto || '', nnPode = nnTexto.trim().length >= 3 && !!this.props.id;
    const nn = { notas: notasEq, abrir: () => this.setState({ nnAberto: true, nnTexto: '' }), aberto: !!st.nnAberto, fechar: () => this.setState({ nnAberto: false }),
      texto: nnTexto, digita: (e) => this.setState({ nnTexto: e && e.target ? e.target.value : '' }),
      salvarEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (nnPode ? 'background: #F3EFD9; color: #141413; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default'),
      salvar: () => { if (!nnPode || st.nnSalvando) return; this.setState({ nnSalvando: true, nnErro: '' }); salvarNota(this.props.id, nnTexto.trim()).then(() => this.setState({ nnAberto: false, nnTexto: '', nnSalvando: false }), (e) => this.setState({ nnSalvando: false, nnErro: String((e && e.message) || e) })); },
      semEstilo: notasEq.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85', erro: st.nnErro ? 'Não salvou: ' + st.nnErro : (NT.erro ? 'Notas: ' + NT.erro : '') };
    // ---------- Histórico inteiro em modal ----------
    const hsTipo = st.hsTipo || 'todos';
    const histTodo = historico;
    const hs = { curto: historico.slice(0, 5), total: histTodo.length + ' registros', abrir: () => this.setState({ hsAberto: true, hsTipo: 'todos' }), aberto: !!st.hsAberto, fechar: () => this.setState({ hsAberto: false }),
      tipos: [['todos', 'Todos']].concat([...new Set(histTodo.map((h) => h.tipo))].map((t) => [t, t])).map(([id, label]) => ({ label, pick: () => this.setState({ hsTipo: id }), estilo: seg(id === hsTipo) })),
      lista: histTodo.filter((h) => hsTipo === 'todos' || h.tipo === hsTipo) };
    // Dados e Histórico: campos do cadastro (User, LocationUser, ServiceProvider, UserCompany, conta de recebimento)
    // [bloco, [[chave, rótulo, valor, editável, cor]]]
    const DD_BASE = R.dd || [];
    // campos de escolha: o admin troca por uma lista, não digita
    const DD_OPC = { emailv: ['Sim', 'Não'], tipo: ['Profissional (prestador)', 'Cliente (contratante)'], completo: ['Sim', 'Não'], ativa: ['Sim', 'Não'], oculta: ['Não', 'Sim'], senha: ['Definida', 'Mandar link para criar nova senha'] };
    const ddAlt = st.ddAlt || {}, ddRasc = st.ddRasc || null, editandoDD = !!ddRasc;
    const ddVal = (k, v) => editandoDD && k in ddRasc ? ddRasc[k] : k in ddAlt ? ddAlt[k] : v;
    const ddTodos = Object.fromEntries(DD_BASE.flatMap(([, cs]) => cs.map(([k, , v]) => [k, ddVal(k, v)])));
    const ddMotivo = st.ddMotivo || '';
    const ddMudou = editandoDD && Object.keys(ddRasc).some((k) => ddRasc[k] !== (k in ddAlt ? ddAlt[k] : (DD_BASE.flatMap(([, cs]) => cs).find((c) => c[0] === k) || [])[2]));
    const ddPode = ddMudou && ddMotivo.trim().length > 0;
    const dd = {
      waTxt: ddTodos.whats, waLink: fmt.whats(ddTodos.whats), email: ddTodos.email, cpf: ddTodos.cpf,
      lendo: !editandoDD, editando: editandoDD,
      editar: () => RO ? null : this.setState({ ddRasc: {}, ddMotivo: '', ddAviso: '' }),
      cancelar: () => this.setState({ ddRasc: null, ddMotivo: '' }),
      motivo: ddMotivo, digitaMotivo: (e) => this.setState({ ddMotivo: e && e.target ? e.target.value : '' }),
      salvarTxt: 'Salvar alterações', salvarEstilo: 'height: 38px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ddPode ? 'background: #F3EFD9; color: #141413; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default'),
      salvar: async () => { if (!ddPode || RO) return; const n = Object.keys(ddRasc).length; try { await AC.salvarCadastro(corpoDoCadastro(ddRasc, ddMotivo)); } catch (e) { this.setState({ ddAviso: 'Não salvou: ' + ((e && e.message) || e) }); return; } this.setState({ ddRasc: null, ddMotivo: '', ddAviso: n + (n === 1 ? ' campo alterado' : ' campos alterados') }); },
      aviso: editandoDD ? 'Os campos com caixa podem ser alterados (os de lista trocam a situação da conta); o resto vem do app e do sistema.' : (st.ddAviso || ''),
      avisoEstilo: editandoDD || st.ddAviso ? 'font-size: 12px; font-weight: 600; color: ' + (editandoDD ? '#B5B1AA' : '#7EE0B0') : 'display: none',
      blocos: DD_BASE.map(([titulo, cs], bi) => { const largo = DD_BASE.length % 2 === 1 && bi === DD_BASE.length - 1; return { titulo,
        estilo: 'padding: 18px; border-radius: 24px; background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.07); display: flex; flex-direction: column; box-sizing: border-box' + (largo ? '; grid-column: 1 / -1' : ''),
        grade: 'display: grid; grid-template-columns: repeat(' + (largo ? 3 : 2) + ', minmax(0, 1fr)); column-gap: 18px; align-content: start', campos: cs.map(([k, l, v, ed, cor]) => { const val = ddVal(k, v); const ed2 = editandoDD && ed === 1; const esc = editandoDD && ed === 2;
        return { l, v: val, mostra: !ed2 && !esc, edita: ed2, escolhe: esc, opcoes: (DD_OPC[k] || []).map((o) => ({ v: o, label: o })), digita: (e) => this.setState({ ddRasc: { ...(this.state.ddRasc || {}), [k]: e && e.target ? e.target.value : '' } }),
          estilo: 'font-size: 13.5px; font-weight: 600; color: ' + (cor || '#F4F2EE') + (k in ddAlt ? '; text-decoration: underline dotted rgba(126,224,176,0.7); text-underline-offset: 3px' : ''),
          caixa: 'height: 34px; min-width: 0; padding: 0 10px; border-radius: 9px; border: 1px solid rgba(245,184,75,0.35); background: rgba(0,0,0,0.25); color: #F4F2EE; font-family: inherit; font-size: 13px; font-weight: 600' }; }) }; }),
    };
    const JM_CFG = { nome: 'Diego Ramos', pron: 'dele',
      cols: [{ t: 'De onde veio', nos: [['ins', 'Instagram'], ['ind', 'Indicação de profissional'], ['goo', 'Google'], ['sem', 'Sem indicação']] }, { t: 'Cadastro', nos: [['comp', 'Completou o perfil'], ['parou', 'Parou no cadastro']] },
        { t: 'Verificação', nos: [['ver', 'Verificado'], ['nver', 'Sem verificação']] }, { t: 'Pedidos', nos: [['lista', 'Entrou em listas'], ['nlista', 'Não entrou']] },
        { t: 'Conversa', nos: [['conv', 'Conversou com cliente'], ['nr', 'Não respondeu']] }, { t: 'Proposta', nos: [['mand', 'Mandou proposta'], ['semp', 'Sem proposta']] },
        { t: 'Resultado', nos: [['fec', 'Fechou contrato'], ['recu', 'Recusada'], ['ab', 'Em aberto']] }],
      fluxos: [['ins', 'comp', 22], ['ins', 'parou', 12], ['ind', 'comp', 20], ['ind', 'parou', 6], ['goo', 'comp', 6], ['goo', 'parou', 6], ['sem', 'comp', 4], ['sem', 'parou', 4],
        ['comp', 'ver', 38], ['comp', 'nver', 14], ['ver', 'lista', 36], ['ver', 'nlista', 2], ['nver', 'lista', 8], ['nver', 'nlista', 6],
        ['lista', 'conv', 34], ['lista', 'nr', 10], ['conv', 'mand', 30], ['conv', 'semp', 4], ['mand', 'fec', 16], ['mand', 'recu', 8], ['mand', 'ab', 6]],
      caminho: ['ind', 'comp', 'ver', 'lista', 'conv', 'mand', 'fec'],
      quando: { ind: '02/09', comp: '02/09 21:10', ver: '04/09 10:22', lista: '05/09 08:40', conv: '05/09 12:58', mand: '05/09 13:20', fec: '06/09 09:15' } };
    // ---------- Mapa do caminho (sankey) ----------
    const jm = (() => {
      const CFG = JM_CFG;
      const W = 1000, H = 400, GAP = 14, BW = 14, step = (W - 150) / (CFG.cols.length - 1);
      const nodes = {}; CFG.cols.forEach((c, i) => c.nos.forEach(([id, label]) => { nodes[id] = { id, label, col: i, ent: 0, sai: 0 }; }));
      CFG.fluxos.forEach(([a, b, n]) => { nodes[a].sai += n; nodes[b].ent += n; });
      Object.values(nodes).forEach((x) => { x.n = Math.max(x.ent, x.sai); });
      const tot0 = CFG.cols[0].nos.reduce((s, [id]) => s + nodes[id].n, 0);
      const maxCol = Math.max(...CFG.cols.map((c) => c.nos.reduce((s, [id]) => s + nodes[id].n, 0) + (c.nos.length - 1) * GAP / 3));
      const sc = (H - 20 - 4 * GAP) / maxCol;
      CFG.cols.forEach((c, i) => { let y = 4; c.nos.forEach(([id]) => { const x = nodes[id]; x.x = 8 + i * step; x.y = y; x.h = Math.max(6, x.n * sc); x.oo = 0; x.io = 0; y += x.h + GAP; }); });
      const caminho = new Set(CFG.caminho);
      const naRota = (a, b) => { const i = CFG.caminho.indexOf(a); return i >= 0 && CFG.caminho[i + 1] === b; };
      const ordem = CFG.fluxos.slice().sort((p, q) => nodes[p[1]].col - nodes[q[1]].col || nodes[p[1]].y - nodes[q[1]].y);
      const banda = {}; ordem.forEach((f) => { const [a, b, n] = f, A = nodes[a], h = n * sc; banda[a + '>' + b] = { y1: A.y + A.oo, h }; A.oo += h; });
      CFG.fluxos.slice().sort((p, q) => nodes[p[0]].col - nodes[q[0]].col || nodes[p[0]].y - nodes[q[0]].y).forEach(([a, b, n]) => { const B = nodes[b], k = banda[a + '>' + b]; k.y2 = B.y + B.io; B.io += k.h; });
      const r = (v) => Math.round(v * 10) / 10;
      let dFundo = '', dRota = '', dLinha = '';
      CFG.fluxos.forEach(([a, b]) => { const A = nodes[a], B = nodes[b], k = banda[a + '>' + b]; const x1 = A.x + BW, x2 = B.x, xm = (x1 + x2) / 2;
        const d = 'M' + r(x1) + ' ' + r(k.y1) + 'C' + r(xm) + ' ' + r(k.y1) + ' ' + r(xm) + ' ' + r(k.y2) + ' ' + r(x2) + ' ' + r(k.y2) + 'L' + r(x2) + ' ' + r(k.y2 + k.h) + 'C' + r(xm) + ' ' + r(k.y2 + k.h) + ' ' + r(xm) + ' ' + r(k.y1 + k.h) + ' ' + r(x1) + ' ' + r(k.y1 + k.h) + 'Z';
        if (naRota(a, b)) { dRota += d; const c1 = k.y1 + k.h / 2, c2 = k.y2 + k.h / 2; dLinha += 'M' + r(x1) + ' ' + r(c1) + 'C' + r(xm) + ' ' + r(c1) + ' ' + r(xm) + ' ' + r(c2) + ' ' + r(x2) + ' ' + r(c2); } else dFundo += d; });
      const nos = Object.values(nodes).map((x) => { const on = caminho.has(x.id), sel = st.jmSel === x.id;
        return { label: x.label, num: x.n + ' · ' + Math.round(x.n / tot0 * 100) + '%',
          barra: 'position: absolute; left: ' + (x.x / 10) + '%; top: ' + r(x.y) + 'px; width: ' + (BW / 10) + '%; height: ' + r(x.h) + 'px; border-radius: 4px; background: ' + (on ? '#E8611A' : 'rgba(255,255,255,0.16)') + (sel ? '; box-shadow: 0 0 0 2px #F3EFD9' : ''),
          botao: 'position: absolute; left: ' + (x.x / 10) + '%; top: ' + r(x.y) + 'px; width: ' + (step / 10 - 1.5) + '%; min-height: ' + r(Math.max(x.h, 34)) + 'px; padding: 0 0 0 ' + (BW / 10 + 0.8) + '%; box-sizing: border-box; border: 0; background: transparent; cursor: pointer; font-family: inherit; text-align: left; display: flex; flex-direction: column; justify-content: flex-start',
          nomeEstilo: 'font-size: 12.5px; font-weight: ' + (on ? '700; color: #F4F2EE' : '500; color: #8F8B85') + '; line-height: 1.25',
          numEstilo: 'font-size: 11.5px; font-weight: 600; color: ' + (on ? '#F4B48F' : '#6F6C67'),
          pick: () => this.setState({ jmSel: sel ? null : x.id }) }; });
      const S = st.jmSel && nodes[st.jmSel];
      const det = S ? (() => { const sai = CFG.fluxos.filter((f) => f[0] === S.id), ent = CFG.fluxos.filter((f) => f[1] === S.id);
        return { titulo: S.label + ' · ' + CFG.cols[S.col].t, linha1: S.n + ' de ' + tot0 + ' contas (' + Math.round(S.n / tot0 * 100) + '%) passaram por aqui nos últimos 90 dias.',
          linha2: caminho.has(S.id) ? CFG.nome + ' passou por aqui' + (CFG.quando[S.id] ? ' em ' + CFG.quando[S.id] : '') + '.' : CFG.nome + ' não passou por aqui.',
          vieram: ent.length ? 'Vieram de: ' + ent.map(([a, , n]) => nodes[a].label + ' ' + n).join(', ') + '.' : '',
          foram: sai.length ? 'Daqui foram para: ' + sai.map(([, b, n]) => nodes[b].label + ' ' + n).join(', ') + '.' : 'Aqui o caminho termina.' }; })() : null;
      return { titulo: 'Caminho de ' + CFG.nome, sub: 'O caminho ' + CFG.pron + ' acende sobre o de todo mundo (últimos 90 dias). Toque nos blocos para ver detalhes.',
        cols: CFG.cols.map((c, i) => ({ t: c.t, estilo: 'position: absolute; left: ' + ((8 + i * step) / 10) + '%; top: 0; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; color: #77736E; text-transform: uppercase; white-space: nowrap' })),
        dFundo, dRota, dLinha, nos, temDet: !!det, det: det || { titulo: '', linha1: '', linha2: '', vieram: '', foram: '' }, fecharDet: () => this.setState({ jmSel: null }) };
    })();

    // ---------- Modal da sessão: só o que a ficha traz (início, fim, telas em ordem, eventos) ----------
    const ss = (() => {
      const i = st.ssAberta; if (i == null || !SESS[i]) return { aberto: false, infos: [], telas: [] };
      const [dia, hora, min, vivo, fez, x] = SESS[i];
      const tl = x.telas || [];
      return { aberto: true, fechar: () => this.setState({ ssAberta: null }),
        titulo: vivo ? 'Sessão ao vivo' : 'Sessão de ' + dia, sub: fez,
        infos: [['Início', dia + ' ' + hora], ['Fim', vivo ? 'ainda no app' : hm(x.fim)], ['Duração', min + ' min'], ['Eventos registrados', String(x.eventos || 0)]].map(([l, v]) => ({ l, v })),
        telas: tl.map((t, k) => ({ t: t.tela, quando: hm(t.em), dur: k < tl.length - 1 ? Math.max(1, Math.round((new Date(tl[k + 1].em).getTime() - new Date(t.em).getTime()) / 60000)) + ' min' : (vivo ? 'agora' : '-') })),
        toques: (x.eventos || 0) + ' eventos', fonte: UZ0 && UZ0.fonte === 'posthog' ? 'PostHog' : 'eventos do app' };
    })();

    const UA_D = R.ua || { ph: '', sessoes: '0', tempo: '', ultimo: '', telas: [['sem dado', 0]], botoes: [], horas: new Array(24).fill(0), atividade: [], sinais: [], nFatos: 0, fatos: [] };
    // ---------- Dados: uso do app, atividade, sinais e fatos ----------
    const ua = (() => {
      const D = UA_D, mxT = Math.max(...D.telas.map((t) => t[1])), mxH = Math.max(...D.horas, 1);
      const stc = (s) => 'flex: none; font-size: 12px; font-weight: 700; color: ' + (/Fechad|Pago|Aceit|Conclu|Liberad/.test(s) ? '#7EE0B0' : /Recus|Cancel|Inativ/.test(s) ? '#F87171' : /Aguard|Em an|Negoc|Aberto|Retid/.test(s) ? '#F5B84B' : '#A9A59F');
      const SC = { 'Quer fechar logo': '#7EE0B0', 'Sensível a preço': '#F5B84B', 'Tem urgência': '#F87171', 'Compara propostas': '#7AA7FF', 'Desconfia do pagamento': '#F5B84B', 'Responde rápido': '#7EE0B0', 'Pede para pagar por fora': '#F87171' };
      return { ph: D.ph,
        stats: [['Sessões (30 dias)', D.sessoes], ['Tempo médio por sessão', D.tempo], ['Último evento', D.ultimo]].map(([l, v]) => ({ l, v })),
        telas: D.telas.map(([t, n]) => ({ t, n: n + '×', barra: 'display: block; height: 100%; border-radius: 3px; background: #E8611A; width: ' + Math.round(n / mxT * 100) + '%' })),
        botoes: D.botoes.map(([t, n]) => ({ t, n: n + '×' })),
        horas: D.horas.map((n, h) => ({ dica: h + 'h: ' + n + (n === 1 ? ' sessão' : ' sessões'), estilo: 'flex: 1; border-radius: 3px 3px 0 0; background: ' + (n ? 'rgba(232,97,26,0.75)' : 'rgba(255,255,255,0.05)') + '; height: ' + (n ? Math.max(6, Math.round(n / mxH * 60)) : 3) + 'px' })),
        atividade: D.atividade.map(([titulo, itens]) => ({ titulo, n: String(itens.length), itens: itens.map(([t, s]) => ({ t, st: s, stEstilo: stc(s) })), vazioEstilo: itens.length ? 'display: none' : 'font-size: 12.5px; color: #6F6C67' })),
        sinais: D.sinais.map(([sinal, frase, onde]) => ({ sinal, frase, onde, estilo: 'width: 170px; flex: none; font-size: 12.5px; font-weight: 700; color: ' + (SC[sinal] || '#A9A59F') })),
        nFatos: D.nFatos, fatos: D.fatos.map(([k, v]) => ({ k, v })), fatosAbertos: !!st.uaFatos, alternarFatos: () => this.setState({ uaFatos: !st.uaFatos }),
        setaEstilo: 'display: inline-block; font-size: 18px; color: #8F8B85; transition: transform .2s; transform: rotate(' + (st.uaFatos ? 90 : 0) + 'deg)' };
    })();


    const mx = (() => {
      // motivo e data da suspensão vêm do cadastro (suspended_reason, suspended_at; lote 3, B4)
      const ab = !!st.mxAb && !RO, aba = st.mxAba || 'susp', susp = R.a && R.a.suspended ? { motivo: R.a.suspended_reason || 'sem motivo registrado', data: R.a.suspended_at ? fmt.dataHora(R.a.suspended_at) : '' } : null, mot = st.mxMot || '', pend = st.mxPend || null, excl = !!st.mxExcl;
      const ok = mot.trim().length >= 5;
      // banimento em vigor (dados/perfil.ts: punição "banida" não revogada)
      const banida = pnLista.find((p) => p.nivel === 'banida' && !p.revogada && !p.vencida) || null;
      const btE = (on, perigo) => 'height: 36px; padding: 0 16px; border-radius: 999px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: ' + (on ? 'pointer' : 'default') + '; background: ' + (on ? (perigo ? '#FF8A80' : '#F3EFD9') : 'rgba(255,255,255,0.06)') + '; color: ' + (on ? '#141413' : '#6F6C67');
      const abas = [['susp', susp ? 'Reativar' : 'Suspender'], ['excl', 'Excluir conta']].map(([k, l]) => ({ label: l, pick: () => this.setState({ mxAba: k, mxPend: null }), estilo: 'height: 32px; padding: 0 12px; border-radius: 999px; border: 0; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; background: ' + (aba === k ? '#F3EFD9' : 'rgba(255,255,255,0.05)') + '; color: ' + (aba === k ? '#141413' : '#D9D5CE') }));
      let suspBt, suspAcao, suspEstilo, suspFalta, suspDica;
      if (!susp) {
        suspDica = (st.mxAvisoErro ? 'Não salvou: ' + st.mxAvisoErro + '. ' : '') + 'A pessoa não entra no app enquanto estiver suspensa e vê o motivo na tela de entrada. Contratos em andamento continuam correndo.';
        suspFalta = ok ? (pend === 'susp' ? 'Confirme para suspender agora.' : '') : 'Escreva o motivo (mínimo 5 letras).';
        suspBt = pend === 'susp' ? 'Tem certeza? Sim, suspender' : 'Suspender conta';
        suspEstilo = btE(ok, true);
        suspAcao = () => { if (!ok) return; if (pend !== 'susp') { this.setState({ mxPend: 'susp' }); return; } AC.suspender(true, mot.trim()).then(() => this.setState({ mxPend: null, mxMot: '' }), (e) => this.setState({ mxPend: null, mxAvisoErro: String((e && e.message) || e) })); };
      } else if (banida) {
        // banimento em vigor: o servidor recusa reativar por aqui (409); quem tira é a revogação na aba de punições (lote 2, E8)
        suspDica = 'Esta conta está banida (punição aplicada ' + banida.quando + ': "' + banida.motivo + '"). Reativar por aqui não funciona: para devolver o acesso, revogue o banimento em Denúncias e punições.';
        suspFalta = '';
        suspBt = 'Ir para Denúncias e punições';
        suspEstilo = btE(true, false);
        suspAcao = () => this.setState({ aba: 'moderacao', mxAb: false, mxPend: null });
      } else {
        suspDica = (st.mxAvisoErro ? 'Não reativou: ' + st.mxAvisoErro + '. ' : '') + (susp.data ? 'Suspensa em ' + susp.data + '. ' : '') + 'Motivo mostrado à pessoa: "' + susp.motivo + '".';
        suspFalta = pend === 'reat' ? 'Confirme para devolver o acesso.' : '';
        suspBt = pend === 'reat' ? 'Tem certeza? Sim, reativar' : 'Reativar conta';
        suspEstilo = btE(true, false);
        suspAcao = () => { if (pend !== 'reat') { this.setState({ mxPend: 'reat', mxAvisoErro: null }); return; } AC.suspender(false, '').then(() => this.setState({ mxPend: null, mxAvisoErro: null }), (e) => this.setState({ mxPend: null, mxAvisoErro: String((e && e.message) || e) })); };
      }
      // Travas reais: contrato que não terminou. O backend ainda confere visita ativa e histórico financeiro.
      const travas = PROPS.filter((k) => k.st !== 'finalizada').map((k) => ({ st: KST[k.st][0], cor: KST[k.st][1], txt: k.titulo + ' ainda não terminou.' }))
        .concat(erroKR ? [{ st: '?', cor: '#F87171', txt: 'Contratos: ' + erroKR + '. Sem ler, não dá para saber se algum está aberto.' }] : []);
      const livre = travas.length === 0;
      return { aberto: ab, alternar: () => this.setState({ mxAb: !ab, mxPend: null }), abas, emSusp: aba === 'susp', emExcl: aba === 'excl',
        suspensa: !!susp, suspTxt: susp ? (susp.data ? 'desde ' + susp.data + ' · ' : '') + 'motivo: ' + susp.motivo : '', podeSuspender: !susp, motivo: mot,
        digMotivo: (e) => this.setState({ mxMot: e.target.value, mxPend: null }), suspDica, suspFalta, suspBt, suspEstilo, suspAcao,
        travas, exclFalta: (st.mxAvisoErro && aba === 'excl' ? 'Não excluiu: ' + st.mxAvisoErro + ' ' : '') + (livre ? (pend === 'excl' ? 'Isto não tem volta. O servidor ainda confere visitas e pagamentos.' : '') : 'Só dá para excluir depois que o contrato terminar e a visita passar.'),
        exclBt: excl ? 'Conta excluída' : (pend === 'excl' ? 'Tem certeza? Sim, excluir' : 'Excluir conta'), exclEstilo: btE(livre && !excl, true),
        exclAcao: () => { if (!livre || excl) return; if (pend !== 'excl') { this.setState({ mxPend: 'excl' }); return; } AC.excluir().then(() => { this.setState({ mxExcl: true, mxPend: null }); this.ir('Pessoas.dc.html'); }, (e) => this.setState({ mxPend: null, mxAvisoErro: String((e && e.message) || e) })); } };
    })();
    const mp = (() => {
      // GET /admin/algoritmo/pessoa/:id: listas em que ele apareceu (posição, chamado, fechou, % mostrada)
      const L = matchsDaPessoa(this, this.props.id);
      const M = L.linhas;
      const todos = !!st.mpTodos, lista = todos ? M : M.slice(0, 4);
      const ch = M.filter((m) => m.chamado).length, fe = M.filter((m) => m.fechou).length;
      const pos = M.filter((m) => m.posicao != null);
      const mediaPos = pos.length ? (pos.reduce((a, m) => a + Number(m.posicao), 0) / pos.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : null;
      return { resumo: L.carregando ? 'Carregando os matchs…' : L.erro ? 'Não deu para ler os matchs: ' + L.erro : !M.length ? 'Sem dados ainda: ele não apareceu em nenhum match.'
          : 'Apareceu em ' + M.length + (M.length === 1 ? ' match' : ' matchs') + ' · chamado em ' + ch + ' · fechou ' + fe + (mediaPos ? ' · média de posição ' + mediaPos : ''),
        btTxt: todos ? 'Ver menos' : 'Ver todos (' + M.length + ')', alternar: () => this.setState({ mpTodos: !todos }), btOculto: M.length > 4 ? '' : '; display: none',
        cabOculto: M.length ? '' : '; display: none',
        linhas: lista.map((m) => ({ pedido: m.titulo, data: m.quando ? fmt.data(m.quando) : '-', pos: m.posicao != null ? m.posicao + 'º' : '-', ch: m.chamado ? 'Sim' : 'Não', chCor: m.chamado ? '#7EE0B0' : '#8F8B85', fe: m.fechou ? 'Fechou' : (m.chamado ? 'Não fechou' : 'Não'), feCor: m.fechou ? '#7EE0B0' : (m.chamado ? '#F5C26B' : '#8F8B85'), preco: m.mostrado != null ? m.mostrado + '% mostrada' + (m.respondeu ? ' · respondeu' : '') : (m.respondeu ? 'respondeu' : '-') })) };
    })();
    // Botões do topo do perfil: "Tirar dos dados" (PUT fora-dos-dados) e "Verificar perfil" (POST verify), em dois passos.
    const cabPend = st.cabPend || null;
    const cabFaz = (k, fn, ok) => async () => { if (RO || R.semId) return; if (cabPend !== k) { this.setState({ cabPend: k }); return; }
      try { await fn(); this.setState({ cabPend: null, habAviso: ok }); } catch (e) { this.setState({ cabPend: null, habAviso: 'Não salvou: ' + ((e && e.message) || e) }); } };
    const carga = R.semId ? '' : R.carregando ? 'Carregando o cadastro…' : fichaCarregando ? 'Carregando o uso do app, a temperatura e a leitura da IA. Pode levar alguns segundos; os números aparecem sozinhos.' : R.fichaErro ? 'Não carregou o uso do app e a leitura da IA: ' + R.fichaErro : '';
    const cabAcoes = { ...cab, aviso: cab.erro ? 'Não carregou: ' + cab.erro : (st.habAviso || carga), temAviso: !!(cab.erro || st.habAviso || carga),
      // lote 4: abre o Atendimento (a conversa da ArqDoor com a pessoa: histórico e enviar), que já existia na barra
      mensagem: () => (/^\d+$/.test(String(this.props.id)) ? painel.abrirAntigo({ tipo: 'atendimento', userId: Number(this.props.id) }) : this.setState({ habAviso: 'Pessoa de exemplo: não há conversa.' })),
      mensagemDica: 'Abre a conversa da ArqDoor com a pessoa',
      foraTxt: cabPend === 'fora' ? 'Tem certeza? Sim, tirar' : 'Tirar dos dados', fora: cabFaz('fora', () => AC.foraDosDados(true), 'Conta tirada dos dados do painel. Nada foi apagado.'),
      verificarTxt: R.a && R.a.is_verified ? 'Verificado' : cabPend === 'verif' ? 'Tem certeza? Sim, verificar' : 'Verificar perfil',
      verificar: R.a && R.a.is_verified ? () => {} : cabFaz('verif', () => AC.verificar(), 'Perfil verificado.') };
    return { pc2, conversaAberta: cv.aberta, sessVazio, jmOculto: comExemplo() ? '' : '; display: none', cab: cabAcoes, mx, mp, ua, jm, ss, hs, nn, dd, pm, mapa, pc, rp, cv, im, pn, hab, dm, parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, tempAberto: this.state.tempAberto, abrirTemp: () => this.setState({ tempAberto: true }), fecharTemp: () => this.setState({ tempAberto: false }), abas, em, kpis, sessoes, legenda, mediaSessao, temp, historico };
  }
}
