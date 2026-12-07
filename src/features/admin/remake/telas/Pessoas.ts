// @ts-nocheck
/* Lógica da tela Pessoas, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Pessoas.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'quadro', tipo: 'Profissional', uf: 'BR', pizza: 'pronto', perfil: null, conv: 'todas', convPerfil: '', conversa: null, docTipo: 'todos', docSt: 'pendente', doc: null, docDecisao: {}, nCanal: 'push', nPublico: 'todos', nDestino: 'inicio', nQuando: 'agora', nAssunto: 'Seu perfil está quase pronto', nTitulo: 'Falta pouco para receber pedidos', nTexto: 'Cadastre sua conta de recebimento e comece a aparecer para clientes da sua região.', nEnviadas: [], nAba: 'auto', nModal: false, nAuto: {}, nMjml: {}, nNovos: [], nHist: null, nHistF: 'todas', nModelosC: [], nPerfis: [], nBusca: '', nData: '2026-12-07', nHora: '09:00', nMjmlNome: '', nMjmlTexto: '', nProprio: false, nPre: 'Veja o que mudou e o que fazer agora.', nSobre: false, nAvisoMjml: '', mm: {}, mNovos: [], mAberto: null, mAviso: '', mSobre: '', nModeloEmail: 'comunicado', maVista: 'quadro', mx: {}, maAberto: null, maRasc: null, maSobre: '', maAviso: '', probSt: 'abertos', probTipo: 'todos', prob: null, probAcao: null, probNota: '', probValor: '', probDec: {}, teste: { 'Profissional exemplo': true, 'Cliente exemplo': true } }; this.state = { ...this.state, ...(() => { const o = {}; try { new URLSearchParams(String(window.location.hash || '').slice(1)).forEach((v, k) => { if (['aba', 'conversa'].includes(k)) o[k] = v; }); } catch (e) { /* sem endereço */ } return o; })() }; }
  renderVals() {
    const st = this.state;
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const AZUL = '#7AA7FF';
    const av = (t = 32) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + t / 2 + 'px; background: rgba(122,167,255,0.12); box-shadow: inset 0 0 0 1px rgba(122,167,255,0.22); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #CFDDFF';
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    // Situação: mesma cor e ícone em todo o painel.
    const S = {
      // visitantes (antes da conta)
      semconta: ['Sem conta', 'Entraram sem criar conta', '#B5B1AA', 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
      naocriou: ['Não criou conta', '7 dias sem voltar', '#6F6C67', 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9'],
      // profissionais
      hab: ['Em habilitação', 'Perfil incompleto', '#F5B84B', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2'],
      pronto: ['Perfil pronto', 'Podem ser recomendados para clientes', '#7AA7FF', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM8.8 12.2l2.2 2.2 4.3-4.4'],
      primeiro: ['Primeiro contrato', 'Fecharam o primeiro contrato', '#7EE0B0', 'M5 21V4h11l-2 4 2 4H5'],
      recorrente: ['Recorrentes', 'Dois contratos ou mais', '#F07A3A', 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3'],
      abandono: ['Abandonaram', 'Não utilizam mais a plataforma', '#A9A59F', 'M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21c0-3.9 3.1-7 7-7 1.5 0 2.9.5 4 1.3M16 15l5 5M21 15l-5 5'],
      alerta: ['Em alerta', '', '#F87171', 'M12 4 2.5 20h19zM12 10v4M12 17v.01'],
      // clientes
      novo: ['Conta criada', 'Ainda não publicaram pedido', '#7AA7FF', 'M12 5v14M5 12h14'],
      ativo: ['Com pedido ou contrato', 'Pedido publicado ou contrato em andamento', '#7EE0B0', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4'],
      atencao: ['Precisam de atenção', 'Erro, loop ou denúncia', '#F87171', 'M12 4 2.5 20h19zM12 10v4M12 17v.01'],
    };
    const pessoas = [
      ['Camila Duarte', 'PH #78', 'Cliente', 'São Paulo', 'atencao', 1, '7 min', 'hoje 03:21', false, '41 pedidos iniciados em 7 minutos'],
      ['Ana Souza', 'PH #76', 'Profissional', 'Santo André', 'hab', 1, '1 min', 'agora', true, 'Acabou de se cadastrar: KYC em análise'],
      ['Carla Antunes', 'PH #77', 'Profissional', 'Campinas', 'hab', 2, '21 min', 'agora', true, 'Falta a verificação do documento'],
      ['Paulo Mendes', 'PH #74', 'Profissional', 'Mauá', 'hab', 1, '14 min', 'agora', true, 'Falta a conta de recebimento'],
      ['Heitor Campos', 'PH #81', 'Profissional', 'Osasco', 'pronto', 4, '38 min', 'hoje 06:55', false, ''],
      ['Júlia Serra', 'PH #85', 'Profissional', 'São Paulo', 'pronto', 2, '12 min', 'ontem 21:10', false, ''],
      ['Marcos Lima', 'PH #72', 'Profissional', 'São Paulo', 'primeiro', 3, '42 min', 'agora', true, ''],
      ['Diego Ramos', 'PH #75', 'Profissional', 'Jandira', 'recorrente', 11, '1 h 29', 'agora', true, ''],
      ['Bruno Teixeira', 'PH #83', 'Profissional', 'Guarulhos', 'recorrente', 19, '2 h 02', 'hoje 07:12', false, ''],
      ['Fábio Nunes', 'PH #84', 'Profissional', 'Santo André', 'abandono', 6, '3 h 40', 'há 41 dias', false, '3 contratos e sem entrar desde 25/10'],
      ['Profissional exemplo', 'PH #68', 'Profissional', 'Guarulhos', 'alerta', 5, '33 min', 'ontem 19:10', false, 'Marcou visita antes do pagamento (EX-0004)'],
      ['Rita Gomes', 'PH #73', 'Cliente', 'São Paulo', 'novo', 1, '28 min', 'hoje 07:40', false, ''],
      ['Cliente exemplo', 'PH #70', 'Cliente', 'Osasco', 'ativo', 9, '1 h 05', 'agora', true, ''],
      ['Ivone Rocha', 'PH #49', 'Cliente', 'Cotia', 'atencao', 7, '2 h 10', 'ontem 11:13', false, 'Denúncia aberta por um profissional'],
      // visitantes: o aparelho guarda um código anônimo, então as sessões do mesmo aparelho já se juntam
      ['Visitante a71c', 'sem conta', 'Profissional', 'Osasco', 'semconta', 1, '2 min', 'hoje 13:32', false, ''],
      ['Visitante 3e90', 'sem conta', 'Profissional', 'São Paulo', 'semconta', 2, '9 min', 'hoje 06:46', false, ''],
      ['Visitante c45b', 'sem conta', 'Profissional', 'Cotia', 'semconta', 1, '16 min', 'ontem 22:04', false, ''],
      ['Visitante 9d12', 'sem conta', 'Profissional', 'Itapevi', 'naocriou', 1, '3 min', 'há 8 dias', false, ''],
      ['Visitante 07fe', 'sem conta', 'Profissional', 'Guarulhos', 'naocriou', 3, '11 min', 'há 12 dias', false, ''],
      ['Visitante e2b8', 'sem conta', 'Cliente', 'Barueri', 'semconta', 1, '4 min', 'hoje 10:05', false, ''],
      ['Visitante 5a6d', 'sem conta', 'Cliente', 'Santo André', 'naocriou', 2, '6 min', 'há 9 dias', false, ''],
    ].map(([nome, ph, papel, cidade, est, sessoes, tempo, ultimo, online, falta]) => ({
      nome, ph, papel, cidade, est, sessoes, tempo, ultimo, falta, perfilHref: papel === 'Cliente' ? 'Cliente.dc.html' : 'Perfil.dc.html', linha: (ph === 'sem conta' ? 'Testou a IA de ' + (papel === 'Cliente' ? 'pedido' : 'proposta') : papel) + ' · ' + cidade, sessoesTxt: sessoes + (sessoes === 1 ? ' sessão' : ' sessões'),
      sigla: ph === 'sem conta' ? '?' : nome.split(' ').map((x) => x[0]).join('').slice(0, 2),
      avatar: av(32),
      sinalClasse: online ? 'vivo' : '', sinalCor: online ? '#F87171' : '#55524E', sinalTexto: online ? 'Online agora' : 'Desconectado',
      faltaEstilo: 'display: none',
      teste: !!(st.teste || {})[nome],
      tarjaEstilo: (st.teste || {})[nome] ? 'align-self: flex-start; display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 6px; background: repeating-linear-gradient(135deg, rgba(245,184,75,0.16) 0 6px, rgba(245,184,75,0.06) 6px 12px); border: 1px solid rgba(245,184,75,0.35); font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px; text-transform: uppercase; color: #F5B84B; flex: none' : 'display: none',
      cartaoOpac: (st.teste || {})[nome] ? 'opacity: 0.62' : 'opacity: 1',
      etapa: S[est][0],
      etapaEstilo: 'display: inline-flex; align-items: center; gap: 6px; padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 600; color: ' + S[est][2] + '; background: ' + rgba(S[est][2], 0.1),
      etapaPonto: 'width: 6px; height: 6px; border-radius: 3px; background: ' + S[est][2],
    }));
    const nTeste = (papel) => pessoas.filter((p) => p.teste && p.papel === papel).length;
    const total = pessoas.filter((p) => !p.teste).length;
    const doTipo = pessoas.filter((p) => p.papel === st.tipo);
    const colunas = (st.tipo === 'Profissional' ? ['semconta', 'naocriou', 'hab', 'pronto', 'primeiro', 'recorrente', 'abandono', 'alerta'] : ['semconta', 'naocriou', 'novo', 'ativo', 'atencao']).map((id) => {
      const cards = doTipo.filter((p) => p.est === id);
      return { titulo: S[id][0], sub: S[id][1], subEstilo: S[id][1] ? 'font-size: 11.5px; color: #8F8B85' : 'display: none', cor: S[id][2], d: S[id][3], chip: chip(S[id][2], 30), cards, total: cards.filter((p) => !p.teste).length };
    });

    const sev = { 3: '#F87171', 2: '#F5B84B', 1: AZUL };
    const fila = [
      { n: 3, nome: 'Camila Duarte', papel: 'Cliente', ph: 'PH #78', motivo: 'Comportamento anormal', detalhe: '41 pedidos iniciados em 7 minutos. Provável loop no app, não abuso.', docs: [], acao: 'Investigar', quando: 'hoje 03:21' },
      { n: 2, nome: 'Carla Antunes', papel: 'Profissional', ph: 'PH #77', motivo: 'Verificação de documento', detalhe: 'Documento de identificação e conta de recebimento enviados.', docs: ['CNH frente e verso', 'Conta de recebimento'], acao: 'Verificar', quando: 'ontem 21:20' },
      { n: 2, nome: 'Paulo Mendes', papel: 'Profissional', ph: 'PH #74', motivo: 'Verificação de documento', detalhe: 'Documento enviado; falta cadastrar a conta de recebimento.', docs: ['RG frente e verso', 'Foto de perfil'], acao: 'Verificar', quando: '04/12' },
      { n: 1, nome: 'Ivone Rocha', papel: 'Cliente', ph: 'PH #49', motivo: 'Denúncia', detalhe: 'Profissional relatou cancelamento de visita em cima da hora, duas vezes.', docs: [], acao: 'Analisar', quando: '03/12' },
    ].filter((f) => f.papel === st.tipo).map((f) => ({ ...f, perfilHref: f.papel === 'Cliente' ? 'Cliente.dc.html' : 'Perfil.dc.html', sigla: f.nome.split(' ').map((x) => x[0]).join('').slice(0, 2), avatar: av(36),
      faixa: 'width: 4px; flex: none; border-radius: 2px; background: ' + sev[f.n],
      motivoEstilo: 'padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: ' + sev[f.n] + '; background: ' + rgba(sev[f.n], 0.1) }));

    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const abas = [['quadro', 'Quadro', doTipo.filter((p) => !p.teste).length], ['lista', 'Lista', (st.tipo === 'Profissional' ? 48 : 29) - nTeste(st.tipo)]].map(([id, label, conta]) => ({
      label, conta, pick: () => this.setState({ aba: id }), estilo: seg(id === st.aba),
      contaEstilo: false ? 'min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px; border-radius: 9px; background: #E8611A; color: #FFFFFF; font-size: 10.5px; font-weight: 800; display: flex; align-items: center; justify-content: center' : 'font-size: 11.5px; font-weight: 600; color: #6F6C67',
    }));
    // Tipo de conta: só separa profissionais de clientes
    const TIPOS = [
      ['Profissional', 'Profissionais', 48, '#F07A3A', 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z'],
      ['Cliente', 'Clientes', 29, '#7AA7FF', 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6'],
    ];
    const tipos = TIPOS.map(([id, label, conta0, cor, d]) => {
      const on = id === st.tipo; const conta = conta0 - nTeste(id);
      return { label, conta, d, on: on ? 'true' : 'false', pick: () => this.setState({ tipo: id }),
        estilo: 'height: 34px; border: 0; cursor: pointer; padding: 0 14px; border-radius: 7px; font-family: inherit; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; transition: background .2s ease, color .2s ease; '
          + (on ? 'background: ' + rgba(cor, 0.16) + '; color: ' + cor : 'background: transparent; color: #8F8B85'),
        contaEstilo: 'font-size: 11.5px; font-weight: 600; color: ' + (on ? rgba(cor, 0.8) : '#6F6C67') };
    });
    const todos = doTipo;
    // ---------- Problemas ----------
    const PT = {
      disputa: ['Disputas', '#A57CF0', 'M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8'],
      suspeito: ['Comportamento suspeito', '#F5B84B', 'M12 3l9 16H3zM12 10v4M12 17h.01'],
      denuncia: ['Denúncias', '#F87171', 'M5 21V4M5 4h11l-2 4 2 4H5'],
      reclamacao: ['Reclamações de fase', '#F59B6A', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12zM12 8v4M12 15h.01'],
      pagamento: ['Erros de pagamento', '#7AA7FF', 'M3 6h18v12H3zM3 10h18M7 15h3'],
    };
    const GRAV = { critica: ['Crítica', '#F87171', 3], alta: ['Alta', '#F59B6A', 2], media: ['Média', '#B5B1AA', 1] };
    const PROBS = [
      { id: 'p1', tipo: 'disputa', grav: 'critica', titulo: 'Profissional não respondeu à reclamação', env: [['Rita Gomes', 'Cliente · reclamou'], ['Bruno Teixeira', 'Profissional · não respondeu']], origem: 'Prazo de resposta venceu', aberto: 'hoje 06:00', min: 420, valor: 1150, contrato: 'Pintura · fase 2 de 3',
        prazo: 'Decisão da ArqDoor', prazoTxt: 'vencido', prazoMin: -1,
        resumo: 'Rita recusou a fase Pintura dizendo que a tinta manchou o teto. Bruno não respondeu em 3 dias. Pelos termos, o valor da fase volta para a cliente, salvo decisão diferente da ArqDoor.',
        eventos: [['03/12 14:10', 'fase.fim_declarado · fase=Pintura · por=Bruno Teixeira'], ['03/12 20:42', 'fase.recusada · fase=Pintura · por=Rita Gomes · texto="a tinta manchou o teto e a parede ficou com falhas"'], ['06/12 06:00', 'reclamacao.prazo_vencido · prazo=3d · status=disputa']] },
      { id: 'p2', tipo: 'suspeito', grav: 'critica', titulo: 'Combinou pagamento por fora no chat', env: [['Profissional exemplo', 'Profissional'], ['Cliente exemplo', 'Cliente']], origem: 'Sistema · leitura do chat (EX-0004)', aberto: 'ontem 19:10', min: 1100, valor: 0,
        resumo: 'O profissional marcou visita e pediu Pix direto antes de qualquer pagamento pela plataforma. Fora da plataforma o cliente perde o pagamento protegido.',
        eventos: [['ontem 19:10', 'alerta.pagamento_fora · conversa=EX-0004 · gatilho=pix']] },
      { id: 'p3', tipo: 'suspeito', grav: 'alta', titulo: '41 pedidos iniciados em 7 minutos', env: [['Camila Duarte', 'Cliente']], origem: 'Sistema · volume fora do normal', aberto: 'hoje 03:21', min: 580, valor: 0,
        resumo: 'A conta abriu 41 pedidos em 7 minutos e não concluiu nenhum. Pode ser teste, robô ou erro no app.',
        eventos: [['hoje 03:21', 'alerta.volume_pedidos · conta=Camila Duarte · pedidos=41 · janela=7min']] },
      { id: 'p4', tipo: 'denuncia', grav: 'alta', titulo: 'Cliente denunciada por ofensa no chat', env: [['Ivone Rocha', 'Cliente · denunciada'], ['Diego Ramos', 'Profissional · denunciou']], origem: 'Denúncia de Diego Ramos', aberto: 'ontem 11:13', min: 1480, valor: 0,
        resumo: 'Diego diz que a cliente o ofendeu depois que ele recusou baixar o preço. A conversa está anexada à denúncia.',
        eventos: [['ontem 11:13', 'denuncia.criada · por=Diego Ramos · contra=Ivone Rocha · motivo=ofensa · texto="me xingou depois que recusei o desconto" · anexo=conversa']] },
      { id: 'p5', tipo: 'reclamacao', grav: 'media', titulo: 'Reclamação na fase Alvenaria', env: [['Cliente exemplo', 'Cliente · reclamou'], ['Diego Ramos', 'Profissional · precisa responder']], origem: 'Cliente recusou a entrega', aberto: 'hoje 08:40', min: 320, valor: 2400, contrato: 'Alvenaria · fase 1 de 4',
        prazo: 'Diego responde', prazoTxt: 'até 09/12 08:40', prazoMin: 4000,
        resumo: 'O cliente diz que a parede ficou fora do prumo. Diego tem 3 dias para propor uma solução; se não responder, vira disputa.',
        eventos: [['05/12 17:20', 'fase.fim_declarado · fase=Alvenaria · por=Diego Ramos'], ['hoje 08:40', 'fase.recusada · fase=Alvenaria · por=Cliente exemplo · texto="a parede da cozinha está torta"']] },
      { id: 'p6', tipo: 'pagamento', grav: 'media', titulo: 'Conta de recebimento recusada 4 vezes', env: [['PH #79', 'Profissional']], origem: 'Sistema · erro no cadastro de recebimento', aberto: '04/12 22:15', min: 2600, valor: 0,
        resumo: 'Quatro tentativas de cadastrar a conta de recebimento voltaram com erro. Enquanto isso o profissional não consegue receber.',
        eventos: [['04/12 22:31', 'alerta.recebimento_recusado · conta=PH #79 · tentativas=4']] },
      { id: 'p7', tipo: 'denuncia', grav: 'media', titulo: 'Perfil com fotos de outra empresa', env: [['Fábio Nunes', 'Profissional · denunciado']], origem: 'Denúncia de um cliente', aberto: '28/11 15:40', min: 11000, valor: 0,
        resumo: 'Um cliente reconheceu fotos do portfólio como de outra empresa.', eventos: [['28/11 15:40', 'denuncia.criada · contra=Fábio Nunes · motivo=fotos_de_terceiros']], res: ['Marcar como resolvido', 'Fotos trocadas pelo profissional depois do aviso.', '29/11 10:02'] },
      { id: 'p8', tipo: 'reclamacao', grav: 'media', titulo: 'Reclamação na fase Elétrica', env: [['Rita Gomes', 'Cliente'], ['Marcos Lima', 'Profissional']], origem: 'Cliente recusou a entrega', aberto: '30/11 09:10', min: 9200, valor: 900,
        resumo: 'Duas tomadas sem funcionar na entrega.', eventos: [['30/11 09:10', 'fase.recusada · fase=Elétrica · por=Rita Gomes'], ['30/11 15:00', 'reclamacao.proposta · tipo=desconto · valor=15%']], contrato: 'Elétrica · fase 3 de 3', res: ['Marcar como resolvido', 'Marcos ofereceu 15% de desconto e Rita aceitou.', '01/12 18:30'] },
    ].map((p) => { const dec = st.probDec[p.id]; return { ...p, res: dec || p.res || null }; });
    const probAbertosL = PROBS.filter((p) => !p.res);
    const ATALHOS = [
      ['lista', 'Lista', 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', 'Contas em quadro ou em lista'],
      ['funil', 'Funil', 'M4 5h16l-6 7v6l-4 2v-8z', 'Até onde cada conta chegou'],
      ['conversas', 'Conversas', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z', 'Todas as conversas da plataforma'],
      ['verificacao', 'Verificação', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM8.8 12.2l2.2 2.2 4.3-4.4', 'Documentos para verificar'],
      ['match', 'Match', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', 'Quem entra nas recomendações e o impulsionamento'],
      ['notificacoes', 'Notificações', 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 20a2 2 0 0 0 3.4 0', 'Push e e-mails para os usuários'],
      ['problemas', 'Problemas', 'M12 3l9 16H3zM12 10v4M12 17h.01', 'Denúncias, suspeitas, reclamações e disputas'],
    ];
    const atalhos = ATALHOS.map(([id, label, d, dica]) => {
      const on = id === 'lista' ? !['funil', 'conversas', 'verificacao', 'match', 'notificacoes', 'problemas'].includes(st.aba) : st.aba === id; const nb = id === 'problemas' ? probAbertosL.length : 0;
      return { label, d, dica, pick: () => this.setState({ aba: id === 'lista' ? (st.aba === 'lista' ? 'lista' : 'quadro') : id }),
        badge: String(nb), badgeDica: nb + ' problemas abertos', badgeEstilo: nb ? 'position: absolute; top: -7px; right: -7px; min-width: 24px; height: 24px; padding: 0 6px; box-sizing: border-box; border-radius: 999px; background: #F87171; color: #141413; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 3px #0F1112' : 'display: none',
        caixa: 'position: relative; width: 74px; height: 74px; border-radius: 20px; display: flex; align-items: center; justify-content: center; transition: background .2s ease; ' + (on ? 'background: #F3EFD9' : 'background: rgba(255,255,255,0.05)'),
        tinta: on ? '#141413' : '#B5B1AA',
        texto: 'font-size: 12.5px; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85') };
    });
    const FUNIL = {
      Profissional: [['Visitaram o teste da IA', 104], ['Criaram conta', 58], ['Montaram o perfil', 24], ['Cadastraram conta de recebimento', 11], ['Mandaram proposta', 4], ['Fecharam contrato', 2]],
      Cliente: [['Visitaram o teste da IA', 108], ['Criaram conta', 19], ['Descreveram a obra', 12], ['Publicaram o pedido', 7], ['Receberam proposta', 3], ['Pagaram o contrato', 0]],
    };

    // ---------- Painel de vendas (Funil) ----------
    const UF = { BR: ['Global', 1], SP: ['SP', 0.64], RJ: ['RJ', 0.15], MG: ['MG', 0.12], PR: ['PR', 0.09] };
    const fat = UF[st.uf][1];
    const esc = (n) => Math.round(n * fat);
    const brl = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    const regioes = Object.keys(UF).map((id) => ({ label: UF[id][0], pick: () => this.setState({ uf: id }),
      estilo: 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (id === st.uf ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85') }));
    const CAT = ['#E0672A', '#5B8CFF', '#2FA874', '#A57CF0', '#C2861C', '#D9568F'];
    const ehCli = st.tipo === 'Cliente';
    const pz = ehCli ? (['procuradas', 'contratadas'].includes(st.pizza) ? st.pizza : 'procuradas') : (['pronto', 'todos'].includes(st.pizza) ? st.pizza : 'pronto');
    const PROF = ehCli ? (pz === 'procuradas'
        ? [['Pedreiro', 41], ['Eletricista', 27], ['Pintor', 22], ['Encanador', 18], ['Arquiteto e engenheiro', 9], ['Outras', 12]]
        : [['Pedreiro', 9], ['Pintor', 5], ['Eletricista', 4], ['Encanador', 2], ['Arquiteto e engenheiro', 1], ['Outras', 1]])
      : pz === 'pronto'
      ? [['Pedreiro', 9], ['Pintor', 6], ['Eletricista', 5], ['Encanador', 3], ['Arquiteto e engenheiro', 2], ['Outras', 2]]
      : [['Pedreiro', 31], ['Pintor', 22], ['Eletricista', 18], ['Encanador', 11], ['Arquiteto e engenheiro', 6], ['Outras', 16]];
    const profs = PROF.map(([n, v]) => [n, esc(v)]);
    const totProf = profs.reduce((a, x) => a + x[1], 0) || 1;
    let ang = 0; const fatias = [];
    profs.forEach(([, v], i) => { const g = (v / totProf) * 360; if (v) { fatias.push(CAT[i] + ' ' + (ang + 0.8).toFixed(1) + 'deg ' + (ang + g - 0.8).toFixed(1) + 'deg', 'transparent ' + (ang + g - 0.8).toFixed(1) + 'deg ' + (ang + g + 0.8).toFixed(1) + 'deg'); } ang += g; });
    const rosca = { total: String(profs.reduce((a, x) => a + x[1], 0)), rotulo: { pronto: 'com perfil pronto', todos: 'cadastrados', procuradas: 'pedidos', contratadas: 'contratações' }[pz],
      estilo: 'display: block; width: 200px; height: 200px; border-radius: 50%; background: conic-gradient(' + (fatias.join(', ') || 'rgba(255,255,255,0.06) 0deg 360deg') + '); -webkit-mask: radial-gradient(circle, transparent 62px, #000 63px); mask: radial-gradient(circle, transparent 62px, #000 63px)',
      itens: profs.map(([nome, v], i) => ({ nome, valor: String(v), pct: Math.round((v / totProf) * 100) + '%', ponto: 'width: 10px; height: 10px; flex: none; border-radius: 3px; background: ' + CAT[i] })),
      botoes: (ehCli ? [['procuradas', 'Mais procuradas'], ['contratadas', 'Mais contratadas']] : [['pronto', 'Perfil pronto'], ['todos', 'Todos']]).map(([id, label]) => ({ label, pick: () => this.setState({ pizza: id }), estilo: 'border: 0; cursor: pointer; padding: 5px 10px; border-radius: 7px; font-family: inherit; font-size: 12px; font-weight: 600; ' + (id === pz ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85') })) };
    const abrirPerfil = (nome, aba) => () => this.setState({ perfil: nome, pfAba: aba || null, pfDe: null, pfRasc: '' });
    const RANK_ALL = [
      ['Bruno Teixeira', 'Eletricista', 'SP', 2290, 48100], ['Diego Ramos', 'Pedreiro', 'SP', 1840, 38650], ['Renato Alves', 'Pedreiro', 'RJ', 1215, 25500],
      ['Marcos Lima', 'Pintor', 'SP', 640, 13440], ['Luana Prado', 'Pintora', 'MG', 510, 10710], ['Heitor Campos', 'Pedreiro', 'SP', 395, 8300],
      ['Caio Mendes', 'Eletricista', 'PR', 300, 6300], ['Ana Souza', 'Pintora', 'SP', 130, 2730], ['Fábio Nunes', 'Pintor', 'SP', 210, 4410],
    ];
    const RANK_CLI = [
      ['Cliente exemplo', 'Osasco', 'SP', 980, 20580], ['Rita Gomes', 'São Paulo', 'SP', 610, 12810], ['Marina Lopes', 'Niterói', 'RJ', 455, 9555],
      ['Otávio Reis', 'Belo Horizonte', 'MG', 290, 6090], ['Ivone Rocha', 'Cotia', 'SP', 175, 3675], ['Sérgio Paiva', 'Curitiba', 'PR', 125, 2625], ['Camila Duarte', 'São Paulo', 'SP', 50, 1050],
    ];
    const RANK = (ehCli ? RANK_CLI : RANK_ALL).filter((x) => st.uf === 'BR' || x[2] === st.uf).slice(0, 6);
    const maxTaxa = RANK.length ? RANK[0][3] : 1;
    const ranking = RANK.map(([nome, esp, uf, taxa, total], i) => ({ abrir: abrirPerfil(nome), pos: String(i + 1), nome, sub: esp + ' · ' + uf, taxa: brl(taxa), total: brl(total),
      sigla: nome.split(' ').map((x) => x[0]).join('').slice(0, 2), avatar: av(30),
      barra: 'display: block; height: 100%; border-radius: 3px; width: ' + Math.round((taxa / maxTaxa) * 100) + '%; background: #E0672A' }));
    const somaTaxa = RANK.reduce((a, x) => a + x[3], 0), somaTotal = RANK.reduce((a, x) => a + x[4], 0);
    const cad = Math.max(1, esc(ehCli ? 19 : 58)), fech = esc(ehCli ? 7 : 9);
    const wr = fech / cad;
    const arco = 251.3;
    const winrate = { pct: Math.round(wr * 100) + '%', detalhe: fech + ' de ' + cad + (ehCli ? ' clientes cadastrados fecharam contrato' : ' cadastros fecharam o primeiro contrato'), traco: (arco * wr).toFixed(1) + ' ' + arco };
    const DADOS_PRO = {
      'Bruno Teixeira': ['PH #83', 'Eletricista', 'Guarulhos · SP', 'recorrente', 4.9, [9, 12, 11, 13, 12, 10]],
      'Diego Ramos': ['PH #75', 'Pedreiro', 'Jandira · SP', 'recorrente', 4.9, [21, 19, 22, 20, 18]],
      'Renato Alves': ['PH #87', 'Pedreiro', 'Niterói · RJ', 'recorrente', 4.7, [30, 27, 29]],
      'Marcos Lima': ['PH #72', 'Pintor', 'São Paulo · SP', 'primeiro', 4.6, [26, 24]],
      'Luana Prado': ['PH #88', 'Pintora', 'Belo Horizonte · MG', 'primeiro', 4.8, [40, 22]],
      'Heitor Campos': ['PH #81', 'Pedreiro', 'Osasco · SP', 'primeiro', 4.7, [19, 16]],
      'Caio Mendes': ['PH #89', 'Eletricista', 'Curitiba · PR', 'primeiro', 4.5, [33, 30]],
      'Ana Souza': ['PH #76', 'Pintora', 'Santo André · SP', 'primeiro', 4.8, [14, 9]],
      'Fábio Nunes': ['PH #84', 'Pintor', 'Santo André · SP', 'abandono', 4.5, [15, 18, 34, 62]],
    };
    const DADOS_CLI = {
      'Cliente exemplo': ['PH #70', 'Cliente', 'Osasco · SP', 'ativo', 9, [12, 31, 28, 30], ''],
      'Rita Gomes': ['PH #73', 'Cliente', 'São Paulo · SP', 'ativo', 4, [20, 45, 41], ''],
      'Marina Lopes': ['PH #90', 'Cliente', 'Niterói · RJ', 'ativo', 3, [8, 60, 22], ''],
      'Otávio Reis': ['PH #91', 'Cliente', 'Belo Horizonte · MG', 'ativo', 2, [17], '14/11/2026'],
      'Ivone Rocha': ['PH #49', 'Cliente', 'Cotia · SP', 'atencao', 7, [5], '02/10/2026'],
      'Sérgio Paiva': ['PH #92', 'Cliente', 'Curitiba · PR', 'ativo', 2, [26], '21/11/2026'],
      'Camila Duarte': ['PH #78', 'Cliente', 'São Paulo · SP', 'atencao', 1, [3], '03/12/2026'],
    };
    const GAP_CLI = Object.keys(DADOS_CLI).map((n) => [n, DADOS_CLI[n][2].slice(-2), DADOS_CLI[n][5], DADOS_CLI[n][6]]);
    const GAP = ehCli ? GAP_CLI.filter((x) => st.uf === 'BR' || x[1] === st.uf) : [
      ['Diego Ramos', 'SP', [21, 19, 22, 20, 18]], ['Bruno Teixeira', 'SP', [9, 12, 11, 13, 12, 10]], ['Renato Alves', 'RJ', [30, 27, 29]],
      ['Marcos Lima', 'SP', [26, 24]], ['Fábio Nunes', 'SP', [15, 18, 34, 62]], ['Luana Prado', 'MG', [40, 22]],
    ].filter((x) => st.uf === 'BR' || x[1] === st.uf);
    const media = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
    const medPrim = media(GAP.map((x) => x[2][0])) || 24;
    const gaps = GAP.map(([nome, uf, g, unico]) => {
      if (unico) return { nome, abrir: abrirPerfil(nome, 'contratos'), sub: 'fechado em ' + unico, ultimo: '', status: 'Contrato único', statusEstilo: 'flex: none; width: 118px; text-align: right; font-size: 11.5px; font-weight: 700; color: #8F8B85', barras: [] };
      const atual = g[g.length - 1];
      const ref = g.length > 1 ? media(g.slice(0, -1)) : medPrim; // média do próprio profissional; no 1º, a da plataforma
      const nivel = atual > ref * 1.3 ? 'acima' : atual < ref * 0.85 ? 'abaixo' : 'media';
      const COR = { acima: '#F87171', abaixo: '#7EE0B0', media: '#5B8CFF' };
      const mx = Math.max(...g, 30);
      return { nome, abrir: abrirPerfil(nome, 'contratos'), sub: (g.length === 1 ? 'esperando o 1º contrato' : (g.length - 1) + (g.length === 2 ? ' contrato' : ' contratos')) + ' · atual ' + atual + ' dias', ultimo: atual + ' dias',
        status: nivel === 'acima' ? 'Acima da média' : nivel === 'abaixo' ? 'Abaixo da média' : 'Na média',
        statusEstilo: 'flex: none; width: 118px; text-align: right; font-size: 11.5px; font-weight: 700; color: ' + COR[nivel],
        barras: g.map((d, k) => { const ult = k === g.length - 1; return { classe: ult ? 'atual' : '',
          dica: (ult ? 'Período atual: ' : k === 0 ? 'Cadastro → 1º contrato: ' : 'Entre contratos: ') + d + ' dias' + (ult ? (g.length > 1 ? ' (média dele: ' : ' (média da plataforma: ') + ref + ' dias)' : ''),
          estilo: 'width: 10px; border-radius: 3px 3px 0 0; height: ' + Math.max(3, Math.round((d / mx) * 30)) + 'px; background: ' + (ult ? COR[nivel] : 'rgba(243,239,217,0.28)') }; }) };
    });
    // Modal do perfil (versão nova): resumo rápido de uma pessoa, aberto de Problemas, Match e do quadro
    let perfil = {};
    const PP = st.perfil && pessoas.find((x) => x.nome === st.perfil);
    const PD = st.perfil && (DADOS_PRO[st.perfil] || DADOS_CLI[st.perfil] || (PP ? [PP.ph, PP.papel === 'Cliente' ? 'Cliente' : 'Profissional', PP.cidade, PP.est, PP.papel === 'Cliente' ? 0 : 0, [], ''] : null));
    if (PD) {
      const cliP = DADOS_CLI[st.perfil] ? true : DADOS_PRO[st.perfil] ? false : !!(PP && PP.papel === 'Cliente');
      const [ph, esp, onde, cat, nota, g, unico] = PD;
      const semDados = !g.length;
      const rk = RANK_ALL.concat(RANK_CLI).find((x) => x[0] === st.perfil) || [st.perfil, esp, '', 0, 0];
      const hs = [...st.perfil].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
      const rnd = (k, a, b) => a + ((hs * (k + 3) * 17) % (b - a + 1));
      const ele = cliP ? 'ela' : 'ele';
      const fem = cliP ? (/a$/.test(st.perfil.split(' ')[0]) || st.perfil === 'Cliente exemplo' ? false : false) : false;
      const COR_P = cliP ? '#7AA7FF' : '#E8611A';
      // gaps entre contratos (mesma regra do quadro)
      const atual = g.length ? g[g.length - 1] : 0;
      const ref = g.length > 1 ? media(g.slice(0, -1)) : (media(GAP.map((x) => x[2][0])) || 24);
      const nivel = atual > ref * 1.3 ? 'acima' : atual < ref * 0.85 ? 'abaixo' : 'media';
      const COR = { acima: '#F87171', abaixo: '#7EE0B0', media: '#5B8CFF' };
      const mx = Math.max(...(g.length ? g : [0]), ref, 30);
      const nC = semDados ? 0 : unico ? 1 : g.length - 1;
      const ord = (n) => n + 'º';
      // mini barras dos cartões, no molde do perfil completo
      const mini = (vals, rots, cor, fmt) => { const m = Math.max(...vals, 1); return vals.map((v, i) => ({ dica: rots[i] + ': ' + fmt(v), estilo: 'display: block; width: 7px; border-radius: 3px; height: ' + Math.max(4, Math.round((v / m) * 38)) + 'px; background: ' + (i === vals.length - 1 ? cor : rgba(cor, 0.35)) })); };
      const sess = PP ? PP.sessoes : rnd(1, 3, 12);
      const dias4 = [rnd(2, 0, 3), rnd(3, 0, 4), rnd(4, 1, 4), Math.max(1, Math.round(sess / 4))];
      const minTot = rnd(5, 25, 140);
      const iaRod = rnd(6, 1, 9);
      const taxa = rk[3] || 0;
      const mm = (m) => m >= 60 ? Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') : Math.round(m) + ' min';
      const kpis = [
        { label: 'Sessões', valor: String(sess), sub: PP && PP.ultimo === 'agora' ? 'online agora' : 'última ' + (PP ? PP.ultimo : 'há 2 dias'), barras: mini(dias4, ['seg', 'ter', 'qua', 'hoje'], '#7AA7FF', (v) => v + ' sessões') },
        { label: 'Tempo no app', valor: PP ? PP.tempo : mm(minTot), sub: 'média ' + mm(minTot / Math.max(1, sess)) + ' por sessão', barras: mini([rnd(7, 5, 40), rnd(8, 5, 40), rnd(9, 5, 40), rnd(10, 5, 40)], ['seg', 'ter', 'qua', 'hoje'], '#7EE0B0', (v) => v + ' min') },
        cliP ? { label: 'Pedidos com a IA', valor: String(nota || 0), sub: iaRod + ' rodadas com a IA', barras: mini([rnd(11, 0, 3), rnd(12, 0, 3), rnd(13, 0, 3), nota ? 1 : 0], ['set', 'out', 'nov', 'dez'], '#C4A7FF', (v) => v + ' pedidos') }
          : { label: 'Rodadas com IA', valor: String(iaRod), sub: 'perfil ' + Math.ceil(iaRod / 3) + ' · proposta ' + (iaRod - Math.ceil(iaRod / 3)), barras: mini([Math.ceil(iaRod / 3), iaRod - Math.ceil(iaRod / 3)], ['perfil', 'proposta'], '#C4A7FF', (v) => v + ' rodadas') },
        { label: cliP ? 'Gerou de taxa' : 'Arrecadado', valor: brl(taxa), sub: nC ? nC + (nC === 1 ? ' contrato' : ' contratos') + ' · ' + brl(rk[4]) + ' movimentado' : 'nenhum contrato ainda', barras: mini([Math.round(taxa * 0.2), Math.round(taxa * 0.3), Math.round(taxa * 0.1), Math.round(taxa * 0.4)], ['set', 'out', 'nov', 'dez'], '#E8611A', (v) => brl(v)) },
      ];
      // temperatura: mesma escala do perfil completo
      const FT = [[80, 'Muito quente', '#B48CFF'], [60, 'Quente', '#2E9E6B'], [40, 'Morno', '#F5D04B'], [20, 'Frio', '#A9CBEB'], [0, 'Gelado', '#8A8784']];
      const fT = (v) => FT.find((f) => v >= f[0]);
      const valorT = cat === 'abandono' ? 12 : cat === 'naocriou' ? 8 : cat === 'atencao' || cat === 'alerta' ? rnd(14, 30, 48) : cat === 'recorrente' ? rnd(15, 66, 84) : rnd(16, 42, 64);
      const fAt = fT(valorT);
      const cx = 110, cy = 112, rr = 88;
      const pt = (t) => { const th = Math.PI * (1 - t); return [(cx + rr * Math.cos(th)).toFixed(1), (cy - rr * Math.sin(th)).toFixed(1)]; };
      const arco = (t0, t1) => { const a = pt(t0), b = pt(t1); return 'M ' + a[0] + ' ' + a[1] + ' A ' + rr + ' ' + rr + ' 0 0 1 ' + b[0] + ' ' + b[1]; };
      const PARTES = [['Acessos', rnd(17, 25, 90)], ['Gap entre sessões', rnd(18, 25, 90)], [cliP ? 'Gap de contratação' : 'Gap de contrato', semDados ? 20 : nivel === 'acima' ? 28 : nivel === 'abaixo' ? 74 : 52], ['Tempo por sessão', rnd(19, 25, 90)], ['Uso da IA', rnd(20, 25, 90)]];
      // problemas em que a pessoa aparece
      const probs = PROBS.filter((p) => p.env.some((e) => e[0] === st.perfil)).map((p) => {
        const e = p.env.find((x) => x[0] === st.perfil);
        const GC = { critica: '#F87171', alta: '#F5B84B', media: '#7AA7FF' };
        return { titulo: p.titulo, papel: e[1], quando: p.aberto, grav: p.grav === 'critica' ? 'Crítica' : p.grav === 'alta' ? 'Alta' : 'Média', gravEstilo: 'flex: none; font-size: 11.5px; font-weight: 700; color: ' + (GC[p.grav] || '#B5B1AA'),
          abrir: () => this.setState({ perfil: null, prob: p.id, pfAba: null }) };
      });
      const PUN = { 'Ivone Rocha': [['Advertência', 'Linguagem ofensiva no chat', '02/12', 'Vigente até 02/01']], 'Fábio Nunes': [['Suspensão de 7 dias', 'Fotos de outra empresa no perfil', '29/11', 'Encerrada em 06/12']] };
      const puns = (PUN[st.perfil] || []).map(([nome, motivo, quando, sit]) => ({ nome, motivo, quando, sit }));
      // notas da equipe (ficam só nesta tela no protótipo)
      const NOTAS_BASE = { 'Diego Ramos': [['Rafael', '03/12 19:20', 'Travou no anexo da proposta. Já corrigido no backend; avisar quando a nova versão sair.']], 'Ivone Rocha': [['Rafael', '03/12 14:10', 'Não recebeu o motivo da denúncia. Responder com o motivo e o prazo de defesa.']], 'Camila Duarte': [['Equipe', 'hoje 03:40', '41 pedidos em 7 minutos: conferir se é teste ou robô antes de bloquear.']] };
      const notasP = (st.pfNotas || {})[st.perfil] || NOTAS_BASE[st.perfil] || [];
      const rasc = st.pfRasc || '';
      const aba = ['resumo', 'contratos', 'problemas', 'notas'].includes(st.pfAba) ? st.pfAba : 'resumo';
      const ABAS_PF = [['resumo', 'Resumo', 0, 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4'], ['contratos', cliP ? 'Contratações' : 'Contratos', nC, 'M4 7h13l-3-3M20 17H7l3 3'], ['problemas', 'Problemas e punições', probs.length + puns.length, 'M12 4 2.5 20h19zM12 10v4M12 17v.01'], ['notas', 'Notas da equipe', notasP.length, 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z']];
      const origem = st.pfDe ? PROBS.find((p) => p.id === st.pfDe) : null;
      const papelOrig = origem ? (origem.env.find((e) => e[0] === st.perfil) || [])[1] : '';
      perfil = {
        perfilHref: cliP ? 'Cliente.dc.html' : 'Perfil.dc.html', nome: st.perfil, ph, waTxt: '(11) 90000-' + String(ph).replace(/\D/g, '').padStart(4, '0'), waLink: 'https://wa.me/551190000' + String(ph).replace(/\D/g, '').padStart(4, '0'),
        dados: [{ l: 'E-mail', v: st.perfil.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '.') + '@exemplo.com' }, { l: 'CPF', v: '111.222.333-' + String(ph).replace(/\D/g, '').slice(-2) }, { l: 'Endereço', v: onde.replace(' · ', ', ') }, { l: 'Último acesso', v: PP ? PP.ultimo : 'há 2 dias' }], sigla: st.perfil.split(' ').map((x) => x[0]).join('').slice(0, 2),
        avatarEstilo: 'width: 58px; height: 58px; flex: none; border-radius: 29px; display: flex; align-items: center; justify-content: center; font-size: 19px; font-weight: 800; background: ' + rgba(COR_P, 0.22) + '; color: #FFF4EC; box-shadow: 0 0 0 4px ' + rgba(COR_P, 0.14),
        categoria: (S[cat] || ['', '', '#B5B1AA'])[0], catEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + (S[cat] || ['', '', '#B5B1AA'])[2],
        meta: [cliP ? 'Cliente' : 'Profissional · ' + esp, onde.replace(' · ', ', '), 'Conta desde ' + ['14/09', '02/10', '21/10', '03/11', '18/11'][hs % 5], 'App 2.0.0 (14)'].map((t) => ({ t })),
        origemTxt: origem ? 'Aberto de um problema: ' + origem.titulo + (papelOrig ? ' · ' + papelOrig : '') : '',
        origemEstilo: origem ? 'display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: rgba(245,184,75,0.08); border: 1px solid rgba(245,184,75,0.18); font-size: 12.5px; color: #E9DFC9' : 'display: none',
        voltarProb: () => this.setState({ perfil: null, prob: st.pfDe, pfAba: null, pfDe: null }),
        abas: ABAS_PF.map(([id, label, n, d]) => { const on = aba === id; return { label, d, conta: n ? String(n) : '', on: String(on), pick: () => this.setState({ pfAba: id }), tinta: on ? '#E8611A' : '#8F8B85',
          contaEstilo: n ? 'position: absolute; top: -7px; right: -12px; min-width: 16px; height: 16px; padding: 0 4px; box-sizing: border-box; border-radius: 8px; font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center; ' + (on ? 'background: #E8611A; color: #FFF4EC' : 'background: rgba(255,255,255,0.14); color: #F4F2EE') : 'display: none',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA') }; }),
        verResumo: aba === 'resumo', verContratos: aba === 'contratos', verProblemas: aba === 'problemas', verNotas: aba === 'notas',
        kpis,
        temp: { valor: String(valorT), faixa: fAt[1], aria: 'Temperatura ' + valorT + ' de 100, ' + fAt[1], cor: fAt[2], trilho: arco(0, 1), cheio: arco(0, Math.max(0.01, valorT / 100)),
          faixaEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + fAt[2],
          partes: PARTES.map(([nome, v]) => ({ nome, nota: String(v), barra: 'display: block; height: 100%; border-radius: 3px; background: ' + fT(v)[2] + '; width: ' + v + '%' })) },
        falta: PP && PP.falta ? PP.falta : '', faltaEstilo: PP && PP.falta ? 'font-size: 12.5px; line-height: 1.5; color: #E9DFC9' : 'display: none',
        status: semDados ? 'Sem contrato ainda' : unico ? 'Contrato único · ' + unico : nivel === 'acima' ? 'Acima da média' : nivel === 'abaixo' ? 'Abaixo da média' : 'Na média',
        statusEstilo: 'font-size: 12px; font-weight: 700; color: ' + (semDados || unico ? '#8F8B85' : COR[nivel]),
        temGap: !semDados, ref: ref + ' dias',
        linhaMedia: unico || semDados ? 'display: none' : 'position: absolute; left: 0; right: 0; bottom: ' + Math.round((ref / mx) * 118) + 'px; border-top: 1px dashed rgba(243,239,217,0.35); pointer-events: none',
        barras: g.map((d, k) => { const ult = k === g.length - 1; return { dias: d + 'd',
          rotulo: unico ? 'cadastro → contrato' : ult ? 'atual' : k === 0 ? 'cadastro → 1º' : ord(k) + ' → ' + ord(k + 1),
          estilo: 'display: block; width: 100%; border-radius: 6px 6px 0 0; height: ' + Math.max(4, Math.round((d / mx) * 118)) + 'px; background: ' + (ult && !unico ? COR[nivel] : 'rgba(243,239,217,0.18)') }; }),
        leitura: semDados ? 'Ainda não fechou contrato pela plataforma.' : unico ? 'Fechou um contrato só, em ' + unico + '. A barra mostra quantos dias levou do cadastro até ele.' : nivel === 'acima' ? 'O período atual está em ' + atual + ' dias, bem acima da média ' + (cliP ? 'dela' : 'dele') + ' (' + ref + ' dias). Vale um contato para entender se está parado ou com problema.'
          : nivel === 'abaixo' ? 'O período atual está em ' + atual + ' dias, abaixo da média ' + (cliP ? 'dela' : 'dele') + ' (' + ref + ' dias): está fechando mais rápido que o normal.'
          : 'O período atual está em ' + atual + ' dias, perto da média ' + (cliP ? 'dela' : 'dele') + ' (' + ref + ' dias): ritmo estável.',
        contratos: Array.from({ length: nC }, (_, k) => ({ titulo: ord(k + 1) + ' contrato', quando: g.slice(0, k + 1).reduce((a, b) => a + b, 0) + ' dias após o cadastro', valor: brl(rk[4] ? rk[4] / nC : 1800),
          sit: k === nC - 1 && cat !== 'abandono' ? 'Em andamento' : 'Concluído', sitEstilo: 'width: 110px; text-align: right; font-size: 12px; font-weight: 700; color: ' + (k === nC - 1 && cat !== 'abandono' ? '#7AA7FF' : '#2FA874') })),
        semContrato: nC ? 'display: none' : 'font-size: 12.5px; color: #8F8B85',
        probs, semProbs: probs.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85',
        puns, semPuns: puns.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85',
        notas: notasP.map(([autor, quando, texto]) => ({ autor, quando, texto })), semNotas: notasP.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85',
        rasc, digita: (e) => this.setState({ pfRasc: e.target.value }),
        salvarEstilo: 'align-self: flex-end; height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (rasc.trim() ? 'background: #F3EFD9; color: #141413; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default'),
        salvar: () => { if (!rasc.trim()) return; const tudo = Object.assign({}, st.pfNotas || {}); tudo[st.perfil] = notasP.concat([['Você', 'agora', rasc.trim()]]); this.setState({ pfNotas: tudo, pfRasc: '' }); },
      };
    }
    const gapPrimeiro = media(GAP.map((x) => x[2][0])), gapEntre = media(GAP.flatMap((x) => x[2].slice(1)));
    const corTipo = st.tipo === 'Profissional' ? '#F07A3A' : '#7AA7FF';
    const fz = FUNIL[st.tipo].map(([n, v]) => [n, esc(v)]);
    const funil = fz.map(([nome, v], i) => ({ nome, valor: String(v),
      taxa: i ? (fz[i - 1][1] ? Math.round((v / fz[i - 1][1]) * 100) + '% da etapa anterior' : '—') : 'entrada',
      barra: 'display: block; height: 100%; border-radius: 6px; width: ' + Math.max(v ? 1.5 : 0, (v / fz[0][1]) * 100) + '%; background: ' + rgba(corTipo, 0.35 + 0.6 * (1 - i / 6)),
      numEstilo: 'width: 48px; flex: none; text-align: right; font-size: 15px; font-weight: 800; color: ' + (v ? '#F4F2EE' : '#F87171') }));
    const arraste = {
      ini: (e) => { const el = e && e.currentTarget; if (!el) return; this.drag = { x: e.clientX, sl: el.scrollLeft, moveu: false }; el.style.cursor = 'grabbing'; },
      mov: (e) => { const d = this.drag; if (!d || !e || !e.currentTarget) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moveu = true; e.currentTarget.scrollLeft = d.sl - dx; },
      fim: (e) => { if (e && e.currentTarget) e.currentTarget.style.cursor = 'grab'; if (this.drag) { const m = this.drag.moveu; this.drag = null; this.soltouArrastando = m; } },
      clique: (e) => { if (this.soltouArrastando && e && e.preventDefault) { e.preventDefault(); e.stopPropagation && e.stopPropagation(); } this.soltouArrastando = false; },
    };

    // ---------- Verificação ----------
    const DT = [['rg', 'RG'], ['cnh', 'CNH'], ['selfie', 'Selfie com documento'], ['endereco', 'Comprovante de endereço'], ['social', 'Contrato social'], ['cnpj', 'Cartão CNPJ'], ['recebimento', 'Conta de recebimento']];
    const DTN = Object.fromEntries(DT);
    // [id, nome, ph, cidade, tipo, arquivo, quando, minutos atrás, situação, motivo]
    const DOCS = [
      ['d1', 'Paulo Mendes', 'PH #74', 'Mauá', 'rg', 'frente e verso, 2 fotos', 'ontem 18:20', 1150, 'pendente', ''],
      ['d2', 'Paulo Mendes', 'PH #74', 'Mauá', 'endereco', 'PDF, 1 página', 'ontem 18:21', 1149, 'recusado', 'Comprovante com mais de 90 dias'],
      ['d3', 'Carla Antunes', 'PH #77', 'Campinas', 'cnh', 'frente e verso, 2 fotos', 'hoje 09:42', 260, 'pendente', ''],
      ['d4', 'Carla Antunes', 'PH #77', 'Campinas', 'recebimento', 'conta corrente, Pix CPF', 'hoje 09:45', 257, 'pendente', ''],
      ['d5', 'Marcos Lima', 'PH #72', 'São Paulo', 'social', 'PDF, 6 páginas', 'hoje 11:05', 180, 'pendente', ''],
      ['d6', 'Marcos Lima', 'PH #72', 'São Paulo', 'cnpj', 'PDF, 1 página', 'hoje 11:06', 179, 'pendente', ''],
      ['d7', 'Ana Souza', 'PH #76', 'Santo André', 'rg', 'frente e verso, 2 fotos', 'hoje 13:10', 50, 'pendente', ''],
      ['d8', 'Ana Souza', 'PH #76', 'Santo André', 'selfie', '1 foto', 'hoje 13:11', 49, 'pendente', ''],
      ['d9', 'Heitor Campos', 'PH #81', 'Osasco', 'social', 'PDF, 4 páginas', '03/12 10:20', 3000, 'aprovado', ''],
      ['d10', 'Júlia Serra', 'PH #85', 'São Paulo', 'rg', 'frente e verso, 2 fotos', '02/12 16:02', 4300, 'aprovado', ''],
    ].map(([id, nome, ph, cidade, tipo, arquivo, quando, ts, sit, motivo]) => { const dd = st.docDecisao[id]; return { id, nome, ph, cidade, tipoId: tipo, tipo: DTN[tipo], arquivo, quando, ts, sit: dd ? dd[0] : sit, motivo: dd ? dd[1] : motivo }; });
    const DS = { pendente: ['Pendentes', 'Aguardando verificação', '#F5B84B'], aprovado: ['Aprovados', 'Aprovado', '#7EE0B0'], recusado: ['Recusados', 'Recusado', '#F87171'] };
    const docSt = DS[st.docSt] ? st.docSt : 'pendente';
    const docTipoId = DTN[st.docTipo] ? st.docTipo : 'todos';
    const docsSt = DOCS.filter((d) => d.sit === docSt);
    const docTipos = [['todos', 'Todos']].concat(DT).map(([id, label]) => ({ label, conta: String(docsSt.filter((d) => id === 'todos' || d.tipoId === id).length),
      pick: () => this.setState({ docTipo: id }), estilo: seg(id === docTipoId) + '; background: ' + (id === docTipoId ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)'),
      contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === docTipoId ? '#B5B1AA' : '#6F6C67') }));
    const docStatus = Object.keys(DS).map((id) => ({ label: DS[id][0], conta: String(DOCS.filter((d) => d.sit === id).length), pick: () => this.setState({ docSt: id }), estilo: seg(id === docSt),
      contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === docSt ? DS[id][2] : '#6F6C67') }));
    const stEstilo = (sit) => 'font-size: 11.5px; font-weight: 700; color: ' + DS[sit][2];
    const docs = docsSt.filter((d) => docTipoId === 'todos' || d.tipoId === docTipoId).sort((a, b) => b.ts - a.ts).map((d) => ({ ...d,
      status: d.sit === 'recusado' && d.motivo ? 'Recusado: ' + d.motivo : DS[d.sit][1], statusEstilo: stEstilo(d.sit), abrir: () => this.setState({ doc: d.id }) }));
    const DA = DOCS.find((d) => d.id === st.doc);
    const decide = (id, sit, motivo) => () => this.setState({ docDecisao: { ...st.docDecisao, [id]: [sit, motivo] }, doc: null, docRecusa: false, docMotivo: '', docAbriu: false });
    const slug = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const motivoOk = (st.docMotivo || '').trim().length >= 5;
    const doc = DA ? { ...DA, status: DS[DA.sit][1], statusEstilo: 'padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; color: ' + DS[DA.sit][2] + '; background: ' + rgba(DS[DA.sit][2], 0.12),
      motivoEstilo: DA.motivo ? 'font-size: 12.5px; color: #F87171' : 'display: none', motivo: DA.motivo ? 'Motivo da recusa: ' + DA.motivo : '',
      aprovar: decide(DA.id, 'aprovado', ''), recusar: () => this.setState({ docRecusa: true }),
      arquivoNome: slug(DA.tipo) + '-' + slug(DA.nome) + '.pdf', abrirPdf: () => this.setState({ docAbriu: true }),
      abriuEstilo: st.docAbriu ? 'font-size: 12px; color: #8F8B85' : 'display: none',
      botoesEstilo: st.docRecusa ? 'display: none' : 'display: flex; justify-content: flex-end; gap: 8px',
      recusaEstilo: st.docRecusa ? 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; background: rgba(248,113,113,0.05); box-shadow: inset 0 0 0 1px rgba(248,113,113,0.25)' : 'display: none' } : {};

    // ---------- Notificações ----------
    const pill = (on) => 'border: 0; cursor: pointer; padding: 7px 12px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (on ? 'background: rgba(232,97,26,0.16); color: #F59B6A' : 'background: rgba(255,255,255,0.05); color: #A9A59F');
    const CANAIS = [['push', 'Push'], ['email', 'E-mail'], ['ambos', 'Push e e-mail']];
    const PUBLICOS = [['todos', 'Todos', 77], ['profissionais', 'Profissionais', 48], ['clientes', 'Clientes', 29], ['hab', 'Em habilitação', 3], ['semrec', 'Sem conta de recebimento', 37], ['inativos', 'Sem entrar há 7 dias', 21], ['perfis', 'Escolher perfis', st.nPerfis.length]];
    const DESTINOS = [['inicio', 'Início', 'Abrir o app'], ['chat', 'Chat', 'Abrir o chat'], ['admin', 'Chat com o admin', 'Falar com a equipe'], ['ajustes', 'Ajustes', 'Abrir os ajustes'], ['perfil', 'Perfil', 'Ver o perfil'], ['propostas', 'Propostas', 'Ver propostas'], ['habilitacao', 'Habilitação para receber', 'Cadastrar agora'], ['pedidos', 'Pedidos', 'Ver pedidos'], ['ia', 'Assistente de IA', 'Falar com a IA']];
    const nCanal = st.nCanal, pub = PUBLICOS.find((x) => x[0] === st.nPublico) || PUBLICOS[0], dest = DESTINOS.find((x) => x[0] === st.nDestino) || DESTINOS[0];
    const nCanais = CANAIS.map(([id, label]) => ({ label, pick: () => this.setState({ nCanal: id }), estilo: seg(id === nCanal) }));
    const nPublicos = PUBLICOS.map(([id, label]) => ({ label, pick: () => this.setState({ nPublico: id }), estilo: pill(id === pub[0]) }));
    const nDestinos = DESTINOS.map(([id, label]) => ({ label, pick: () => this.setState({ nDestino: id }), estilo: pill(id === dest[0]) }));
    const nQuandos = [['agora', 'Agora'], ['agendar', 'Agendar']].map(([id, label]) => ({ label, pick: () => this.setState({ nQuando: id }), estilo: seg(id === st.nQuando) }));
    const temEmail = nCanal !== 'push', temPush = nCanal !== 'email';
    const CN = { push: ['Push', '#F59B6A', 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 20a2 2 0 0 0 3.4 0'], email: ['E-mail', '#7AA7FF', 'M3 6h18v12H3zM3 7l9 6 9-6'], ambos: ['Push e e-mail', '#A57CF0', 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 20a2 2 0 0 0 3.4 0'] };
    const CONTAS = pessoas.filter((p) => p.ph !== 'sem conta');
    const dataBR = (d) => (d || '').split('-').reverse().slice(0, 2).join('/');
    const quandoAg = dataBR(st.nData) + ' às ' + (st.nHora || '09:00');
    // Histórico: automáticos e customizados, do mais novo para o mais antigo
    const HIST = st.nEnviadas.concat([
      { o: 'custom', c: 'ambos', t: 'Pedidos novos na sua região', pub: 'Profissionais', n: 48, ag: true, q: '07/12 às 09:00' },
      { o: 'custom', c: 'push', t: 'Pedidos novos esta semana', pub: 'Profissionais', n: 48, q: 'hoje 11:30', r: 41, a: 19 },
      { o: 'auto', c: 'push', t: 'Nova mensagem de cliente', pub: 'Marcos Lima', n: 1, q: 'hoje 10:48', r: 1, a: 1, nomes: ['Marcos Lima'] },
      { o: 'auto', c: 'email', t: 'Boas-vindas', pub: 'Conta nova', n: 1, q: 'hoje 10:12', r: 1, a: 1, nomes: ['Rita Gomes'] },
      { o: 'custom', c: 'push', t: 'Falta pouco para receber pedidos', pub: 'Em habilitação', n: 3, q: 'hoje 09:00', r: 3, a: 2 },
      { o: 'auto', c: 'push', t: 'Nova demanda na região', pub: 'Profissionais em São Paulo', n: 2, q: 'hoje 08:20', r: 2, a: 1, nomes: ['Júlia Serra', 'Marcos Lima'] },
      { o: 'auto', c: 'ambos', t: 'Nova proposta recebida', pub: 'Camila Duarte', n: 1, q: 'hoje 07:55', r: 1, a: 0, nomes: ['Camila Duarte'] },
      { o: 'custom', c: 'push', t: 'Seu orçamento está pronto para enviar', pub: 'Profissionais', n: 5, q: '04/12 19:30', r: 4, a: 3 },
      { o: 'auto', c: 'ambos', t: 'Fase entregue, falta confirmar', pub: 'Cliente exemplo', n: 1, q: '04/12 16:02', r: 1, a: 1, nomes: ['Cliente exemplo'] },
      { o: 'custom', c: 'email', t: 'Como funciona o pagamento protegido', pub: 'Clientes', n: 29, q: '03/12 10:00', r: 27, a: 11 },
      { o: 'custom', c: 'push', t: 'Complete seu perfil', pub: 'Sem conta de recebimento', n: 37, q: '02/12 15:00', r: 30, a: 9 },
    ]);
    const pl = (n) => n + (n === 1 ? ' pessoa' : ' pessoas');
    const histFiltro = st.nHistF;
    const nHistFiltros = [['todas', 'Todas'], ['auto', 'Automáticas'], ['custom', 'Customizadas']].map(([id, label]) => ({ label, pick: () => this.setState({ nHistF: id }), estilo: seg(id === histFiltro) + '; flex: 1; justify-content: center' }));
    const nHistorico = HIST.map((h, i) => ({ h, i })).filter(({ h }) => histFiltro === 'todas' || h.o === histFiltro).slice(0, 10).map(({ h, i }) => ({
      titulo: h.t, linha: (h.o === 'auto' ? 'Automático' : 'Customizado') + ' · ' + CN[h.c][0] + ' · ' + h.pub, pessoas: h.ag ? pl(h.n) : h.r + ' de ' + h.n,
      quando: h.ag ? ((st.nCancel || {})[i] ? 'Cancelada · ' : 'Agendada · ') + h.q : h.q, statusEstilo: 'font-size: 11px; ' + (h.ag ? 'font-weight: 700; color: #F5B84B' : 'color: #6F6C67'),
      cor: CN[h.c][1], d: CN[h.c][2], chip: chip(CN[h.c][1], 30), abrir: () => this.setState({ nHist: i }) }));
    // Quem recebeu
    const HA = st.nHist !== null && st.nHist !== undefined ? HIST[st.nHist] : null;
    let nH = {};
    if (HA) {
      const alvo = HA.nomes ? HA.nomes.map((nm) => CONTAS.find((p) => p.nome === nm) || { nome: nm, ph: '', papel: '', cidade: '' })
        : CONTAS.filter((p) => HA.pub === 'Profissionais' || HA.pub === 'Sem conta de recebimento' ? p.papel === 'Profissional' : HA.pub === 'Clientes' ? p.papel === 'Cliente' : HA.pub === 'Em habilitação' ? p.est === 'hab' : true);
      const L = alvo.slice(0, HA.n), kA = HA.ag ? 0 : Math.round(L.length * HA.a / HA.n), kR = HA.ag ? 0 : Math.round(L.length * HA.r / HA.n);
      const ST = (j) => HA.ag ? ['Vai receber', '#F5B84B'] : j < kA ? ['Abriu', '#7EE0B0'] : j < kR ? ['Recebeu', '#CFCAC2'] : [HA.c === 'email' ? 'Não entregue' : 'Push desligado', '#F87171'];
      nH = { titulo: HA.t, linha: (HA.o === 'auto' ? 'Automático' : 'Customizado') + ' · ' + CN[HA.c][0] + ' · ' + HA.pub + ' · ' + (HA.ag ? 'agendada para ' : '') + HA.q,
        cor: CN[HA.c][1], d: CN[HA.c][2], chip: chip(CN[HA.c][1], 38),
        numeros: HA.ag ? [{ v: String(HA.n), l: 'no público' }, { v: '—', l: 'receberam' }, { v: '—', l: 'abriram' }] : [{ v: String(HA.n), l: 'no público' }, { v: String(HA.r), l: 'receberam' }, { v: String(HA.a), l: 'abriram' }],
        pessoas: L.map((p, j) => { const [stx, cor] = ST(j); return { nome: p.nome, sigla: p.nome.split(' ').map((x) => x[0]).join('').slice(0, 2), avatar: av(30), linha: [p.ph, p.papel, p.cidade].filter(Boolean).join(' · '),
          st: stx, stEstilo: 'flex: none; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12), abrir: () => this.setState({ nHist: null, perfil: p.nome }) }; }),
        rodape: L.length < HA.n ? 'Mostrando ' + L.length + ' de ' + HA.n + ' contas: o protótipo só tem as pessoas do quadro. No app, a lista traz todas.' : 'Toque numa pessoa para abrir o perfil.' };
    }
    const ENV = HIST.filter((h) => !h.ag);
    const U = ENV[0] || { o: 'custom', t: '—', r: 0, n: 0, c: 'push', q: '', a: 0 };
    const nUlt = { titulo: U.t, recebeu: String(U.r), publico: String(U.n), origem: U.o === 'auto' ? 'Automática' : 'Customizada',
      tagEstilo: 'flex: none; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; ' + (U.o === 'auto' ? 'color: #F5B84B; background: rgba(245,184,75,0.12)' : 'color: #F59B6A; background: rgba(245,155,106,0.12)'),
      stats: [{ v: (U.n ? Math.round(U.r / U.n * 100) : 0) + '%', l: 'receberam' }, { v: String(U.a || 0), l: (U.a === 1 ? 'abriu' : 'abriram') }, { v: CN[U.c][0], l: U.q }] };
    const ULT = ENV.slice(0, 6).reverse(), maxN = Math.max(...ULT.map((h) => h.n), 1);
    const altura = (x) => Math.max(4, Math.round(x / maxN * 70));
    const nBarras = ULT.map((h, i) => ({ dica: h.t + ' (' + (h.o === 'auto' ? 'automática' : 'customizada') + '): ' + h.r + ' de ' + h.n + ' · ' + h.q,
      trilho: 'flex: 1; min-width: 0; height: ' + altura(h.n) + 'px; display: flex; align-items: flex-end; border-radius: 4px 4px 0 0; background: rgba(255,255,255,0.1)',
      estilo: 'width: 100%; height: ' + altura(h.r) + 'px; border-radius: 4px 4px 0 0; background: ' + (i === ULT.length - 1 ? '#E8611A' : 'rgba(255,255,255,0.32)') }));
    // Customizadas: modelos criados pela equipe
    const CUSTOM = st.nModelosC.concat([
      ['push', 'Pedidos novos esta semana', 'Tem cliente procurando profissional na sua região. Veja os pedidos abertos.', 'profissionais', 'pedidos', 4, 'hoje 11:30'],
      ['push', 'Falta pouco para receber pedidos', 'Cadastre sua conta de recebimento e comece a aparecer para clientes da sua região.', 'hab', 'habilitacao', 3, 'hoje 09:00'],
      ['push', 'Seu orçamento está pronto para enviar', 'A IA já montou sua proposta. Revise e mande para o cliente.', 'profissionais', 'ia', 1, '04/12'],
      ['email', 'Como funciona o pagamento protegido', 'O dinheiro fica guardado e só é liberado quando você confirma cada fase.', 'clientes', 'inicio', 1, '03/12'],
      ['push', 'Complete seu perfil', 'Perfis completos aparecem primeiro para os clientes.', 'semrec', 'habilitacao', 2, '02/12'],
      ['ambos', 'Pedidos novos na sua região', 'Separamos os pedidos abertos perto de você.', 'profissionais', 'pedidos', 0, 'agendada 07/12'],
    ]);
    const nCustom = CUSTOM.map(([c, titulo, texto, pubId, destId, vezes, ult]) => { const pb = PUBLICOS.find((x) => x[0] === pubId) || PUBLICOS[0], ds = DESTINOS.find((x) => x[0] === destId) || DESTINOS[0];
      return { titulo, linha: CN[c][0] + ' · ' + pb[1] + ' · abre ' + ds[1], uso: vezes ? vezes + (vezes === 1 ? ' envio' : ' envios') + ' · ' + ult : ult, cor: CN[c][1], d: CN[c][2], chip: chip(CN[c][1], 32),
        usar: () => this.setState({ nModal: true, nCanal: c, nTitulo: titulo, nTexto: texto, nPublico: pubId, nDestino: destId }) }; });
    // Perfis escolhidos
    const busca = (st.nBusca || '').toLowerCase();
    const nPerfisLista = CONTAS.filter((p) => !busca || (p.nome + ' ' + p.ph + ' ' + p.cidade).toLowerCase().includes(busca)).map((p) => { const on = st.nPerfis.includes(p.nome);
      return { nome: p.nome, linha: p.ph + ' · ' + p.papel + ' · ' + p.cidade, sigla: p.nome.split(' ').map((x) => x[0]).join('').slice(0, 2), avatar: av(26), marca: on ? '✓' : '',
        caixa: 'width: 18px; height: 18px; flex: none; border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #141413; ' + (on ? 'background: #E8611A' : 'box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.25)'),
        estilo: 'display: flex; align-items: center; gap: 10px; padding: 7px 8px; border: 0; border-radius: 9px; cursor: pointer; font-family: inherit; ' + (on ? 'background: rgba(232,97,26,0.1)' : 'background: transparent'),
        alternar: () => this.setState({ nPerfis: on ? st.nPerfis.filter((x) => x !== p.nome) : st.nPerfis.concat([p.nome]) }) }; });
    // MJML -> blocos para a prévia (aproximada)
    const mjmlBlocos = (src, vars) => {
      const at = (x) => { const o = {}; (x || '').replace(/([\w-]+)\s*=\s*"([^"]*)"/g, (m, k, v) => { o[k] = v; }); return o; };
      const limpa = (x) => String(x).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
      const t = String(src).replace(/<mj-head>[\s\S]*?<\/mj-head>/gi, '').replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
      const corpo = at((t.match(/<mj-body([^>]*)>/i) || [])[1]);
      const fonte = (o) => 'font-family: ' + (o['font-family'] || 'Ubuntu, Helvetica, Arial, sans-serif') + '; font-size: ' + (o['font-size'] || '13px') + '; line-height: ' + (o['line-height'] || '1.45') + (o['font-weight'] ? '; font-weight: ' + o['font-weight'] : '');
      const NADA = 'display: none';
      let sec = {}; const out = [];
      const re = /<mj-(section|wrapper|hero)([^>]*)>|<\/mj-(?:section|wrapper|hero)>|<mj-(text|button)([^>]*)>([\s\S]*?)<\/mj-(?:text|button)>|<mj-(image|divider|spacer)([^>]*?)\/?>/gi;
      for (const m of t.matchAll(re)) {
        if (m[1]) { sec = at(m[2]); continue; }
        if (!m[3] && !m[6]) { sec = {}; continue; }
        const tag = (m[3] || m[6]).toLowerCase(), o = at(m[4] || m[7]);
        const b = { fundo: 'display: block; background: ' + (sec['background-color'] || 'transparent') + '; padding: ' + (o.padding || (tag === 'spacer' ? '0' : '10px 25px')), txtEstilo: NADA, btnWrap: NADA, btnEstilo: '', imgEstilo: NADA, linhaEstilo: NADA, texto: '', botao: '', imgTexto: '' };
        if (tag === 'text') { b.texto = limpa(m[5]); b.txtEstilo = 'display: block; white-space: pre-line; color: ' + (o.color || '#000000') + '; text-align: ' + (o.align || 'left') + '; ' + fonte(o); }
        else if (tag === 'button') { b.botao = limpa(m[5]); b.btnWrap = 'display: block; text-align: ' + (o.align || 'center'); b.btnEstilo = 'display: inline-block; padding: ' + (o['inner-padding'] || '10px 25px') + '; border-radius: ' + (o['border-radius'] || '3px') + '; background: ' + (o['background-color'] || '#414141') + '; color: ' + (o.color || '#FFFFFF') + '; ' + fonte({ ...o, 'font-weight': o['font-weight'] || '600' }); }
        else if (tag === 'image') { b.imgTexto = 'Imagem: ' + (o.alt || (o.src || '').split('/').pop() || 'sem nome'); b.imgEstilo = 'display: flex; align-items: center; justify-content: center; margin: 0 auto; width: ' + (o.width || '100%') + '; max-width: 100%; height: ' + (o.height && o.height !== 'auto' ? o.height : '72px') + '; border-radius: ' + (o['border-radius'] || '4px') + '; background: #EFEFEF; color: #777777; font-size: 11px; font-family: Helvetica, Arial, sans-serif'; }
        else if (tag === 'divider') b.linhaEstilo = 'display: block; border-top: ' + (o['border-width'] || '4px') + ' ' + (o['border-style'] || 'solid') + ' ' + (o['border-color'] || '#000000');
        else b.linhaEstilo = 'display: block; height: ' + (o.height || '20px');
        out.push(b);
      }
      return { corpo: 'padding: 16px; background: ' + (corpo['background-color'] || '#F4F4F4'), blocos: out };
    };
    const varsEmail = { nome: 'Marcos', titulo: temPush ? st.nTitulo : st.nAssunto, texto: temPush ? st.nTexto : st.nPre, botao: dest[2], link: '#', assunto: st.nAssunto };
    const temArquivo = !!st.nMjmlTexto, temMjml = temArquivo && !!st.nProprio;
    const lerMjml = (fl) => { if (!fl) return; if (!/\.mjml$/i.test(fl.name || '')) { this.setState({ nAvisoMjml: 'Só arquivos .mjml.', nSobre: false }); return; } const rd = new FileReader(); rd.onload = () => this.setState({ nMjmlNome: fl.name, nMjmlTexto: String(rd.result || ''), nProprio: true, nAvisoMjml: '', nSobre: false }); rd.readAsText(fl); };
    const nMjmlAnexar = (e) => { const fl = e && e.target && e.target.files && e.target.files[0]; lerMjml(fl); if (e && e.target) { try { e.target.value = ''; } catch (x) {} } };
    const nZona = { sobre: (e) => { if (e && e.preventDefault) e.preventDefault(); if (!st.nSobre) this.setState({ nSobre: true }); }, sai: () => this.setState({ nSobre: false }),
      solta: (e) => { if (e && e.preventDefault) e.preventDefault(); lerMjml(e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); } };
    // Automáticos
    const AUTO = [
      ['Profissionais', 'demanda', 'Nova demanda na região', 'Cliente publicou um pedido na cidade dele', 'push', 64],
      ['Profissionais', 'msgp', 'Nova mensagem de cliente', 'Mensagem no chat de uma negociação', 'push', 38],
      ['Profissionais', 'pago', 'Proposta aceita e paga', 'O contrato começou e a obra pode iniciar', 'ambos', 2],
      ['Profissionais', 'liberado', 'Fase confirmada, valor liberado', 'Cliente confirmou ou venceu o prazo de 5 dias', 'ambos', 1],
      ['Profissionais', 'reclamacao', 'Reclamação numa fase', 'Cliente recusou a entrega e explicou o motivo', 'ambos', 0],
      ['Profissionais', 'docrec', 'Documento recusado', 'A verificação pediu um documento novo', 'ambos', 1],
      ['Profissionais', 'hablemb', 'Habilitação parada', 'Lembrete 3 dias depois de parar o cadastro', 'off', 0],
      ['Clientes', 'proposta', 'Nova proposta recebida', 'Profissional mandou um orçamento', 'ambos', 9],
      ['Clientes', 'msgc', 'Nova mensagem de profissional', 'Mensagem no chat de uma negociação', 'push', 41],
      ['Clientes', 'fimfase', 'Fase entregue, falta confirmar', 'Profissional declarou o fim da fase; 5 dias para conferir', 'ambos', 1],
      ['Clientes', 'confauto', 'Confirmação automática amanhã', 'Último dia para conferir a fase', 'push', 0],
      ['Clientes', 'caduca', 'Proposta vai caducar', 'Aceitou e não pagou; aviso 3 dias antes dos 15', 'email', 0],
      ['Conta e segurança', 'boasvindas', 'Boas-vindas', 'Logo depois de criar a conta', 'email', 12],
      ['Conta e segurança', 'codigo', 'Código de verificação', 'Confirmar o e-mail no cadastro', 'email', 14, true],
      ['Conta e segurança', 'senha', 'Redefinir senha', 'Pedido de senha nova', 'email', 3, true],
    ];
    const MODOS = [['off', 'Desligado'], ['push', 'Push'], ['email', 'E-mail'], ['ambos', 'Push e e-mail']];
    const modo = (e) => st.nAuto[e[1]] || e[4];
    const nAutoGrupos = ['Profissionais', 'Clientes', 'Conta e segurança'].map((g) => {
      const itens = AUTO.filter((e) => e[0] === g);
      return { titulo: g, resumo: itens.filter((e) => modo(e) !== 'off').length + ' de ' + itens.length + ' ligados', itens: itens.map((e) => {
        const m = modo(e), trava = !!e[6];
        return { nome: e[2], desc: e[3], enviados: m === 'off' ? '—' : e[5] + ' em 7 dias',
          nomeEstilo: 'font-size: 13px; font-weight: 600; color: ' + (m === 'off' ? '#8F8B85' : '#F4F2EE'),
          segEstilo: trava ? 'display: none' : 'flex: none; display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)',
          travaEstilo: trava ? 'flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 12px; font-weight: 600; color: #8F8B85' : 'display: none',
          opcoes: MODOS.map(([id, label]) => ({ label, pick: () => this.setState({ nAuto: { ...st.nAuto, [e[1]]: id } }), estilo: seg(id === m) })) };
      }) };
    });
    const ligados = AUTO.filter((e) => modo(e) !== 'off').length;
    // E-mails (modelos MJML)
    const mj = (titulo, corpo, botao) => '<mjml><mj-body background-color="#F4F2EE"><mj-section background-color="#E8611A" padding="12px 0"><mj-column><mj-text color="#FFFFFF" font-size="18px" font-weight="800">ArqDoor</mj-text></mj-column></mj-section><mj-section background-color="#FFFFFF" padding="18px 0"><mj-column><mj-text font-size="20px" font-weight="700" color="#1E1E1E">' + titulo + '</mj-text><mj-text font-size="14px" color="#444444" line-height="1.6">' + corpo + '</mj-text>' + (botao ? '<mj-button background-color="#E8611A" border-radius="8px" href="{{link}}">' + botao + '</mj-button>' : '') + '</mj-column></mj-section><mj-section padding="10px 0"><mj-column><mj-text font-size="11px" color="#8F8B85" align="center">Você recebe este e-mail porque tem conta na ArqDoor.</mj-text></mj-column></mj-section></mj-body></mjml>';
    // [id, nome, arquivo, usado em, variáveis, enviado em, assunto, pré-cabeçalho, mjml]
    const MODELOS_BASE = [
      ['boasvindas', 'Boas-vindas', 'boas-vindas.mjml', 'Boas-vindas', 'nome', '28/11 às 10:14', 'Bem-vindo à ArqDoor, {{nome}}', 'Sua conta está pronta. Veja os próximos passos.', mj('Olá, {{nome}}!', 'Sua conta na ArqDoor está criada. Complete o perfil para começar a usar.', 'Abrir o app')],
      ['codigo', 'Código de verificação', 'codigo-verificacao.mjml', 'Código de verificação', 'nome, codigo', '20/11 às 15:02', 'Seu código: {{codigo}}', 'Use este código para confirmar seu e-mail.', mj('Confirme seu e-mail', 'Seu código é {{codigo}}. Ele vale por 10 minutos.', '')],
      ['senha', 'Redefinir senha', 'redefinir-senha.mjml', 'Redefinir senha', 'nome, link', '20/11 às 15:05', 'Redefina sua senha', 'Recebemos um pedido de senha nova para sua conta.', mj('Senha nova', 'Toque no botão para criar uma senha nova. Se não foi você, ignore este e-mail.', 'Criar senha nova')],
      ['proposta', 'Nova proposta', 'nova-proposta.mjml', 'Nova proposta recebida', 'nome, profissional, valor, link', '25/11 às 11:40', '{{profissional}} mandou uma proposta', 'Valor de {{valor}}. Veja os detalhes e responda.', mj('Você recebeu uma proposta', '{{profissional}} enviou uma proposta de {{valor}} para o seu pedido.', 'Ver proposta')],
      ['pago', 'Contrato iniciado', 'contrato-iniciado.mjml', 'Proposta aceita e paga', 'nome, cliente, valor, link', '25/11 às 11:44', 'Contrato fechado com {{cliente}}', 'O pagamento entrou. A obra já pode começar.', mj('Contrato iniciado', '{{cliente}} pagou {{valor}}. O valor fica protegido e é liberado a cada fase confirmada.', 'Ver contrato')],
      ['fimfase', 'Fase entregue', 'fase-entregue.mjml', 'Fase entregue, falta confirmar', 'nome, fase, prazo, link', '25/11 às 11:47', 'Confira a fase {{fase}}', 'Você tem {{prazo}} para confirmar a entrega.', mj('A fase {{fase}} foi entregue', 'Confira o serviço e confirme em até {{prazo}}. Depois disso a confirmação é automática.', 'Conferir fase')],
      ['liberado', 'Valor liberado', 'valor-liberado.mjml', 'Fase confirmada, valor liberado', 'nome, fase, valor', '25/11 às 11:50', 'Valor liberado: {{valor}}', 'A fase {{fase}} foi confirmada.', mj('Valor liberado', 'A fase {{fase}} foi confirmada e {{valor}} foi liberado para você.', 'Ver extrato')],
      ['reclamacao', 'Reclamação aberta', 'reclamacao.mjml', 'Reclamação numa fase', 'nome, fase, motivo, link', '30/11 às 09:12', 'Reclamação na fase {{fase}}', 'O cliente explicou o que precisa ser resolvido.', mj('Reclamação na fase {{fase}}', 'Motivo: {{motivo}}. Responda com uma solução dentro do prazo.', 'Responder')],
      ['docrec', 'Documento recusado', 'documento-recusado.mjml', 'Documento recusado', 'nome, documento, motivo', '01/12 às 17:30', 'Precisamos de outro {{documento}}', 'Motivo: {{motivo}}.', mj('Documento recusado', 'Seu {{documento}} não foi aprovado. Motivo: {{motivo}}. Envie um novo pelo app.', 'Enviar de novo')],
      ['caduca', 'Proposta vai caducar', 'proposta-caduca.mjml', 'Proposta vai caducar', 'nome, dias, link', '01/12 às 17:34', 'Sua proposta vence em {{dias}} dias', 'Finalize o pagamento para garantir o profissional.', mj('Falta pouco', 'A proposta que você aceitou vence em {{dias}} dias sem o pagamento.', 'Pagar agora')],
      ['comunicado', 'Comunicado', 'comunicado.mjml', 'Notificações customizadas por e-mail', 'nome, titulo, texto, botao, link', '02/12 às 08:55', '{{titulo}}', '{{texto}}', mj('{{titulo}}', '{{texto}}', '{{botao}}')],
    ];
    const BASE = Object.fromEntries(MODELOS_BASE.map(([id, nome, arq, uso, vars, quando, assunto, pre, txt]) => [id, { id, nome, uso, vars, assunto, pre,
      emUso: { id: id + '-0', nome: arq, quando, texto: txt },
      versoes: id === 'boasvindas' ? [{ id: id + '-a', nome: 'boas-vindas.mjml', quando: '12/11 às 16:40', texto: mj('Bem-vindo!', 'Que bom ter você aqui.', 'Entrar') }] : [] }]));
    const getM = (id) => ({ ...(BASE[id] || { id, nome: '', uso: 'Ainda não ligado a nenhum evento', vars: '', assunto: '', pre: '', emUso: null, versoes: [] }), ...((this.state.mm || {})[id] || {}) });
    const setM = (id, patch) => { const mm = this.state.mm || {}; this.setState({ mm: { ...mm, [id]: { ...(mm[id] || {}), ...patch } } }); };
    const IDS = MODELOS_BASE.map((x) => x[0]).concat(st.mNovos);
    const nModelos = IDS.map((id) => { const m = getM(id);
      return { nome: m.nome, uso: 'Usado em: ' + m.uso, arquivo: m.emUso ? m.emUso.nome : 'sem arquivo', quando: m.emUso ? 'enviado ' + m.emUso.quando : '', chip: chip('#7AA7FF', 32),
        versoes: m.versoes.length ? '+' + m.versoes.length + (m.versoes.length === 1 ? ' arquivo' : ' arquivos') : '', versoesEstilo: m.versoes.length ? 'font-size: 11px; color: #6F6C67' : 'display: none',
        abrir: () => this.setState({ mAberto: id, mAviso: '', mAcMsg: '', mAcPend: '' }) }; });
    const agoraTxt = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' às ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
    const mid = st.mAberto;
    const receber = (fl) => { if (!fl || !mid) return; if (!/\.mjml$/i.test(fl.name || '')) { this.setState({ mAviso: 'Só arquivos .mjml.' }); return; }
      const rd = new FileReader(); rd.onload = () => { const m = getM(mid), item = { id: 'v' + Date.now(), nome: fl.name, quando: agoraTxt(), texto: String(rd.result || '') };
        setM(mid, m.emUso ? { versoes: [item].concat(m.versoes) } : { emUso: item }); this.setState({ mAviso: m.emUso ? fl.name + ' foi para a lista. Arraste para “Em uso” para trocar.' : fl.name + ' entrou em uso.', mSobre: '' }); }; rd.readAsText(fl); };
    const usarV = (vid) => { const m = getM(mid), v = m.versoes.find((x) => x.id === vid); if (!v) return;
      setM(mid, { emUso: v, versoes: [m.emUso].filter(Boolean).concat(m.versoes.filter((x) => x.id !== vid)) }); this.setState({ mAviso: v.nome + ' (' + v.quando + ') entrou em uso.', mSobre: '' }); };
    const arquivoDe = (e) => e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    const mSlot = { sobre: (e) => { if (e && e.preventDefault) e.preventDefault(); if (st.mSobre !== 'slot') this.setState({ mSobre: 'slot' }); }, sai: () => this.setState({ mSobre: '' }),
      solta: (e) => { if (e && e.preventDefault) e.preventDefault(); const fl = arquivoDe(e); if (fl) { receber(fl); return; } const vid = this.mDrag || (e && e.dataTransfer && e.dataTransfer.getData && e.dataTransfer.getData('text/plain')); this.mDrag = null; if (vid) usarV(vid); else this.setState({ mSobre: '' }); } };
    const mZona = { sobre: (e) => { if (e && e.preventDefault) e.preventDefault(); if (st.mSobre !== 'zona') this.setState({ mSobre: 'zona' }); }, sai: () => this.setState({ mSobre: '' }),
      solta: (e) => { if (e && e.preventDefault) e.preventDefault(); receber(arquivoDe(e)); } };
    const varsBase = { nome: 'Marcos', codigo: '483 920', link: '#', valor: 'R$ 2.400,00', fase: 'Alvenaria', prazo: '5 dias', profissional: 'Marcos Lima', cliente: 'Camila Duarte', motivo: 'foto ilegível', documento: 'RG', dias: '3', titulo: st.nTitulo, texto: st.nTexto, botao: 'Abrir o app' };
    const troca = (x, vars) => String(x || '').replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

    const btP = (on, forte) => 'height: 32px; padding: 0 12px; border-radius: 999px; border: 0; font-family: inherit; font-size: 12px; font-weight: ' + (forte ? '700' : '600') + '; cursor: ' + (on ? 'pointer' : 'default') + '; background: ' + (!on ? 'rgba(255,255,255,0.04)' : forte ? '#F3EFD9' : 'rgba(255,255,255,0.06)') + '; color: ' + (!on ? '#6F6C67' : forte ? '#141413' : '#EDEBE7');
    const nEq = (() => {
      const R0 = [['r1', 'Profissional ficou 7 dias sem abrir o app', 'Tem pedido novo perto de você. Dá uma olhada.', 'Push', 'Profissionais', 42], ['r2', 'Cliente aceitou e não pagou em 2 dias', 'Seu profissional está reservado. Finalize o pagamento.', 'Push e e-mail', 'Clientes', 11], ['r3', 'Documento recusado há 3 dias sem reenvio', 'Mande outro documento para começar a receber pedidos.', 'E-mail', 'Em habilitação', 3]];
      const GAT = ['Profissional ficou 7 dias sem abrir o app', 'Cliente aceitou e não pagou em 2 dias', 'Documento recusado há 3 dias sem reenvio', 'Pedido aberto há 2 dias sem proposta', 'Fase entregue e sem confirmação em 3 dias', 'Conta criada e cadastro parado há 5 dias'];
      const geral = st.naGeral !== false, paus = st.naPaus || {}, apag = st.naApag || {}, pend = st.naPend || '', hist = st.naHist || '', F = st.naF || { g: '', c: 'Push', t: '' };
      const todas = R0.concat(st.naNovas || []).filter((r) => !apag[r[0]]);
      const okNovo = F.g && F.t.trim().length >= 5;
      const regras = todas.map(([id, g, t, c, pub, n]) => {
        const pa = !!paus[id], stx = !geral ? 'Desligada' : pa ? 'Pausada' : 'Ativa', cor = !geral ? '#8F8B85' : pa ? '#F5B84B' : '#7EE0B0';
        return { gatilho: g, desc: '"' + t + '" · ' + c + ' · ' + pub + ' · ' + n + ' enviados', st: stx, stCor: cor, histAberto: hist === id,
          hist: n ? [{ q: '06/12 09:00', n: Math.max(1, Math.round(n / 3)) + ' pessoas', a: 'abriram ' + Math.max(1, Math.round(n / 7)) }, { q: '03/12 09:00', n: Math.max(1, Math.round(n / 4)) + ' pessoas', a: 'abriram ' + Math.max(1, Math.round(n / 9)) }, { q: '30/11 09:00', n: Math.max(1, Math.round(n / 5)) + ' pessoas', a: 'abriram ' + Math.max(1, Math.round(n / 10)) }] : [{ q: '—', n: 'Ainda não disparou', a: '' }],
          acoes: [
            { label: pa ? 'Retomar' : 'Pausar', estilo: btP(true, false), fazer: () => this.setState({ naPaus: { ...paus, [id]: !pa }, naPend: '', naMsg: '' }) },
            { label: 'Testar', estilo: btP(true, false), fazer: () => this.setState({ naMsg: 'Teste de "' + g + '" enviado só para você.', naPend: '' }) },
            { label: hist === id ? 'Fechar histórico' : 'Histórico', estilo: btP(true, false), fazer: () => this.setState({ naHist: hist === id ? '' : id }) },
            { label: pend === id ? 'Tem certeza? Sim, apagar' : 'Apagar', estilo: btP(true, pend === id), fazer: () => { if (pend !== id) { this.setState({ naPend: id }); return; } this.setState({ naApag: { ...apag, [id]: true }, naPend: '', naMsg: 'Automática apagada.' }); } }] };
      });
      return { geralOn: geral, geralTxt: geral ? 'Todas ligadas' : 'Todas desligadas',
        geralAlternar: () => this.setState({ naGeral: !geral, naMsg: geral ? 'Nenhuma automática da equipe sai até você religar.' : 'Automáticas religadas.' }),
        trilho: 'width: 40px; height: 24px; border-radius: 12px; position: relative; display: inline-block; background: ' + (geral ? '#E8611A' : 'rgba(255,255,255,0.14)'),
        bola: 'position: absolute; top: 3px; left: ' + (geral ? '19px' : '3px') + '; width: 18px; height: 18px; border-radius: 9px; background: #FFFFFF',
        novoAberto: !!st.naNovo, novoBt: st.naNovo ? 'Cancelar' : 'Nova automática', novoAlternar: () => this.setState({ naNovo: !st.naNovo, naF: { g: '', c: 'Push', t: '' } }),
        gatilhos: GAT.map((g) => ({ label: g, pick: () => this.setState({ naF: { ...F, g } }), estilo: pill(F.g === g) })),
        canais: ['Push', 'E-mail', 'Push e e-mail'].map((c) => ({ label: c, pick: () => this.setState({ naF: { ...F, c } }), estilo: pill(F.c === c) })),
        texto: F.t, digTexto: (e) => this.setState({ naF: { ...F, t: e.target.value } }),
        novoFalta: !F.g ? 'Escolha o gatilho.' : okNovo ? 'Nasce ativa. Dá para pausar depois.' : 'Escreva o texto (mínimo 5 letras).',
        salvarEstilo: btP(okNovo, true), salvar: () => { if (!okNovo) return; this.setState({ naNovas: (st.naNovas || []).concat([['n' + Date.now(), F.g, F.t.trim(), F.c, 'Conforme o gatilho', 0]]), naNovo: false, naMsg: 'Automática criada.' }); },
        regras, msg: st.naMsg || '' };
    })();
    const nCa = (() => {
      if (!HA || !HA.ag) return { mostra: false };
      const cx = st.nCancel || {}, feito = !!cx[st.nHist], pend = st.nCaPend === st.nHist;
      return { mostra: true, txt: feito ? 'Envio cancelado. Ninguém vai receber.' : 'Este envio ainda não saiu.', cor: feito ? '#8F8B85' : '#F5B84B',
        bt: feito ? 'Cancelado' : pend ? 'Tem certeza? Sim, cancelar' : 'Cancelar agendado', estilo: btP(!feito, pend),
        fazer: () => { if (feito) return; if (!pend) { this.setState({ nCaPend: st.nHist }); return; } this.setState({ nCancel: { ...cx, [st.nHist]: true }, nCaPend: null }); } };
    })();
    const mAc = (() => {
      if (!mid || mid === '__novo') return { mostra: false };
      const m = getM(mid), des = !!(st.mDesat || {})[mid], pend = st.mAcPend || '', b = BASE[mid];
      const mudou = !!(b && m.emUso && m.emUso.id !== b.emUso.id);
      const baixar = () => { if (!m.emUso) return; try { const bl = new Blob([m.emUso.texto], { type: 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = m.emUso.nome; a.click(); } catch (e) {} this.setState({ mAcMsg: m.emUso.nome + ' baixado.' }); };
      return { mostra: true, st: des ? 'Desativado' : 'Ativo', stCor: des ? '#F87171' : '#7EE0B0',
        msg: st.mAcMsg || (des ? 'O sistema não envia este e-mail até reativar.' : ''),
        acoes: [
          { label: 'Enviar teste para mim', estilo: btP(!!m.emUso, false), fazer: () => { if (m.emUso) this.setState({ mAcMsg: 'Teste enviado para o e-mail da equipe com dados de exemplo.', mAcPend: '' }); } },
          { label: 'Baixar .mjml', estilo: btP(!!m.emUso, false), fazer: baixar },
          { label: pend === 'rest' ? 'Tem certeza? Sim, restaurar' : 'Restaurar padrão', estilo: btP(mudou, pend === 'rest'), fazer: () => { if (!mudou) return; if (pend !== 'rest') { this.setState({ mAcPend: 'rest', mAcMsg: '' }); return; } setM(mid, { emUso: b.emUso, versoes: [m.emUso].concat(m.versoes.filter((x) => x.id !== b.emUso.id)) }); this.setState({ mAcPend: '', mAcMsg: 'Voltou o arquivo padrão. O que estava em uso foi para a lista.' }); } },
          { label: pend === 'des' ? (des ? 'Tem certeza? Sim, reativar' : 'Tem certeza? Sim, desativar') : (des ? 'Reativar' : 'Desativar'), estilo: btP(true, pend === 'des'), fazer: () => { if (pend !== 'des') { this.setState({ mAcPend: 'des', mAcMsg: '' }); return; } this.setState({ mDesat: { ...(st.mDesat || {}), [mid]: !des }, mAcPend: '', mAcMsg: '' }); } }] };
    })();
    let mM = {};
    if (mid) {
      const m = getM(mid), novo = mid === '__novo', sobre = st.mSobre, pv = m.emUso ? mjmlBlocos(m.emUso.texto, varsBase) : null;
      mM = { tituloModal: novo ? 'Novo modelo de e-mail' : m.nome, uso: novo ? 'Depois de criado, o modelo pode ser ligado a um evento ou usado nas customizadas' : 'Usado em: ' + m.uso + (m.vars ? ' · variáveis: ' + m.vars : ''),
        nome: m.nome, assunto: m.assunto, pre: m.pre, assuntoPrevia: troca(m.assunto, varsBase) || '(sem assunto)', prePrevia: troca(m.pre, varsBase) || 'sem pré-cabeçalho',
        nomeEstilo: novo ? 'display: flex; flex-direction: column; gap: 7px' : 'display: none',
        previaEstilo: pv ? 'max-height: 520px; overflow-y: auto' : 'display: none', corpo: pv ? pv.corpo : '', blocos: pv ? pv.blocos : [],
        semPreviaEstilo: pv ? 'display: none' : 'padding: 60px 16px; text-align: center; font-size: 13px; color: #8F8B85; font-family: Helvetica, Arial, sans-serif',
        emUsoNome: m.emUso ? m.emUso.nome : 'Nenhum arquivo em uso', emUsoQuando: m.emUso ? 'enviado ' + m.emUso.quando : 'O primeiro .mjml enviado entra aqui',
        emUsoTag: m.emUso ? 'flex: none; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #7EE0B0; background: rgba(126,224,176,0.12)' : 'display: none',
        slotEstilo: 'display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 12px; ' + (sobre === 'slot' ? 'background: rgba(126,224,176,0.12); box-shadow: inset 0 0 0 2px #7EE0B0' : m.emUso ? 'background: rgba(126,224,176,0.06); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.28)' : 'background: rgba(255,255,255,0.02); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12)'),
        zonaEstilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 120px; padding: 16px; border-radius: 14px; cursor: pointer; text-align: center; border: 1.5px dashed ' + (sobre === 'zona' ? '#E8611A; background: rgba(232,97,26,0.08)' : 'rgba(255,255,255,0.18); background: rgba(255,255,255,0.02)'),
        zonaDica: (m.emUso ? 'Vai para a lista abaixo; o arquivo em uso só muda quando você trocar.' : 'Entra direto em uso.') + ' Ou clique para escolher.',
        avisoEstilo: st.mAviso ? 'font-size: 12px; font-weight: 600; color: ' + (/^Só/.test(st.mAviso) ? '#F87171' : '#7EE0B0') : 'display: none',
        listaEstilo: m.versoes.length ? 'display: flex; flex-direction: column; gap: 8px' : 'display: none',
        versoes: m.versoes.map((v) => ({ nome: v.nome, quando: 'enviado ' + v.quando, usar: () => usarV(v.id),
          arrastar: (e) => { this.mDrag = v.id; if (e && e.dataTransfer) { try { e.dataTransfer.setData('text/plain', v.id); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} } }, soltar: () => { setTimeout(() => { this.mDrag = null; }, 0); } })),
        rodape: novo ? (m.nome && m.emUso ? 'Pronto para criar.' : 'Falta ' + [!m.nome && 'o nome', !m.emUso && 'um .mjml'].filter(Boolean).join(' e ') + '.') : 'As mudanças valem na hora. Protótipo: nada sai daqui.',
        botao: novo ? 'Criar modelo' : 'Pronto', botaoEstilo: 'height: 40px; padding: 0 20px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer; ' + (novo && !(m.nome && m.emUso) ? 'background: rgba(255,255,255,0.08); color: #6F6C67' : 'background: #E8611A; color: #FFFFFF') };
    }
    const mDigita = Object.fromEntries(['nome', 'assunto', 'pre'].map((k) => [k, (e) => { if (e && e.target && mid) setM(mid, { [k]: e.target.value }); }]));
    const mConcluir = () => { if (mid !== '__novo') { this.setState({ mAberto: null, mAviso: '' }); return; }
      const m = getM('__novo'); if (!m.nome || !m.emUso) return; const nid = 'novo' + Date.now(), mm = { ...(this.state.mm || {}) };
      mm[nid] = { ...mm.__novo, uso: 'Ainda não ligado a nenhum evento' }; delete mm.__novo;
      this.setState({ mm, mNovos: st.mNovos.concat([nid]), mAberto: null, mAviso: '' }); };
    // Composer: modelo escolhido ou .mjml anexado
    const selId = IDS.includes(st.nModeloEmail) ? st.nModeloEmail : 'comunicado', selM = getM(selId);
    const fonteMj = temMjml ? st.nMjmlTexto : (selM.emUso ? selM.emUso.texto : '');
    const prevMj = fonteMj ? mjmlBlocos(fonteMj, { ...varsBase, ...varsEmail }) : null;
    const nModeloOpcoes = IDS.map((id) => { const m = getM(id); return { v: id, label: m.nome + (m.emUso ? ' · ' + m.emUso.nome : '') }; });
    const NABAS = [['auto', 'Automáticos', ligados + ' de ' + AUTO.length + ' ligados', '#F5B84B', 'M13 2L4 14h7l-1 8 9-12h-7z'],
      ['custom', 'Customizado', CUSTOM.length + ' modelos', '#F59B6A', 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
      ['emails', 'E-mails', IDS.length + ' modelos .mjml', '#7AA7FF', 'M3 6h18v12H3zM3 7l9 6 9-6']];
    const nAbas = NABAS.map(([id, label, sub, cor, d]) => { const on = st.nAba === id;
      return { label, sub, cor: on ? cor : '#8F8B85', d, on: on ? 'true' : 'false', chip: chip(on ? cor : '#8F8B85', 36), pick: () => this.setState({ nAba: id }),
        estilo: 'border: 0; cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; font-family: inherit; text-align: left; min-width: 0; ' + (on ? 'background: rgba(255,255,255,0.1); color: #F4F2EE' : 'background: transparent; color: #A9A59F') }; });
    const nDigita = Object.fromEntries(['assunto', 'titulo', 'texto', 'busca', 'data', 'hora', 'pre'].map((k) => [k, (e) => { if (e && e.target) this.setState({ ['n' + k[0].toUpperCase() + k.slice(1)]: e.target.value }); }]));

    // Problemas: lista, filtros e decisão
    const pSt = st.probSt, pTipo = st.probTipo;
    const pdSt = PROBS.filter((p) => (pSt === 'abertos' ? !p.res : !!p.res));
    const probTipos = [['todos', 'Todos', '#B5B1AA']].concat(Object.keys(PT).map((id) => [id, PT[id][0], PT[id][1]])).map(([id, label, cor]) => ({ label, conta: String(pdSt.filter((p) => id === 'todos' || p.tipo === id).length),
      ponto: id === 'todos' ? 'display: none' : 'width: 8px; height: 8px; border-radius: 99px; background: ' + cor,
      pick: () => this.setState({ probTipo: id }), estilo: seg(id === pTipo) + '; background: ' + (id === pTipo ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)'),
      contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === pTipo ? '#B5B1AA' : '#6F6C67') }));
    const probStatus = [['abertos', 'Abertos', '#F87171'], ['resolvidos', 'Resolvidos', '#7EE0B0']].map(([id, label, cor]) => ({ label, conta: String(PROBS.filter((p) => (id === 'abertos' ? !p.res : !!p.res)).length),
      pick: () => this.setState({ probSt: id }), estilo: seg(id === pSt), contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === pSt ? cor : '#6F6C67') }));
    const gravEst = (g) => 'flex: none; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: ' + GRAV[g][1] + '; background: ' + rgba(GRAV[g][1], 0.12);
    const statusDe = (p) => p.res ? ['Resolvido', '#7EE0B0'] : p.tipo === 'disputa' ? ['Aguardando decisão', '#F87171'] : p.tipo === 'reclamacao' ? ['Aguardando profissional', '#F5B84B'] : ['Para analisar', '#F5B84B'];
    const probs = pdSt.filter((p) => pTipo === 'todos' || p.tipo === pTipo)
      .sort((x, y) => (pSt === 'abertos' ? (GRAV[y.grav][2] - GRAV[x.grav][2]) || (y.min - x.min) : x.min - y.min))
      .map((p) => { const [stx, sc] = statusDe(p); return { titulo: p.titulo, grav: GRAV[p.grav][0], gravEstilo: gravEst(p.grav), cor: PT[p.tipo][1], d: PT[p.tipo][2], chip: chip(PT[p.tipo][1], 36),
        linha: PT[p.tipo][0] + ' · ' + p.env.map((e) => e[0]).join(' e ') + (p.valor ? ' · ' + brl(p.valor) + ' retido' : ''),
        status: p.res ? 'Resolvido · ' + p.res[0] : (p.prazoMin < 0 ? 'Prazo vencido' : stx), statusEstilo: 'font-size: 11.5px; font-weight: 700; color: ' + (p.prazoMin < 0 && !p.res ? '#F87171' : sc),
        quando: p.res ? p.res[2] : 'aberto ' + p.aberto, abrir: () => this.setState({ prob: p.id, probAcao: null, probNota: '', probValor: '' }) }; });
    const ab = probAbertosL;
    const probGravBarra = ['critica', 'alta', 'media'].map((g) => { const n = ab.filter((p) => p.grav === g).length; return { label: GRAV[g][0], n: String(n), dica: GRAV[g][0] + ': ' + n,
      estilo: n ? 'flex: ' + n + '; background: ' + GRAV[g][1] : 'display: none', ponto: 'width: 8px; height: 8px; border-radius: 99px; background: ' + GRAV[g][1] }; });
    const maisVelho = ab.reduce((m, p) => Math.max(m, p.min), 0);
    const idadeTxt = (m) => m >= 1440 ? Math.floor(m / 1440) + (Math.floor(m / 1440) === 1 ? ' dia' : ' dias') : m >= 60 ? Math.floor(m / 60) + ' h' : m + ' min';
    const resolv = PROBS.filter((p) => p.res);
    const probNumeros = [{ v: idadeTxt(maisVelho), l: 'o mais antigo' }, { v: brl(ab.reduce((t, p) => t + (p.valor || 0), 0)), l: 'retido em casos' }, { v: String(resolv.length), l: 'resolvidos (7 dias)' }];
    const probPrazos = ab.filter((p) => p.prazo).sort((x, y) => x.prazoMin - y.prazoMin).map((p) => ({ titulo: p.titulo, quem: p.prazo, prazo: p.prazoTxt, abrir: () => this.setState({ prob: p.id, probAcao: null, probNota: '', probValor: '' }),
      ponto: 'width: 8px; height: 8px; flex: none; border-radius: 99px; background: ' + (p.prazoMin < 0 ? '#F87171' : '#F5B84B'), prazoEstilo: 'flex: none; font-size: 11.5px; font-weight: 700; color: ' + (p.prazoMin < 0 ? '#F87171' : '#F5B84B') }));
    const SIMPLES = [['resolvido', 'Marcar como resolvido', 'O caso sai da lista de abertos'], ['falso', 'Marcar como falso alarme', 'O caso sai da lista e fica marcado como falso alarme']];
    const ACOES = {
      disputa: SIMPLES,
      suspeito: SIMPLES, denuncia: SIMPLES, pagamento: SIMPLES,
      reclamacao: SIMPLES,
    };
    const PA = PROBS.find((p) => p.id === st.prob);
    let pb = {};
    if (PA) {
      const [stx, sc] = statusDe(PA), acao = st.probAcao ? (ACOES[PA.tipo].find((a) => a[0] === st.probAcao) || null) : null;
      const dinheiro = false;
      const valorNum = parseFloat(String(st.probValor || '').replace(/\./g, '').replace(',', '.'));
      const valorOk = !acao || acao[0] !== 'parcial' || (valorNum > 0 && valorNum < PA.valor);
      const simples = ACOES[PA.tipo] === SIMPLES;
      const notaOk = simples || (st.probNota || '').trim().length >= 5;
      const pronto = !!acao && notaOk && valorOk;
      const pessoa = (n) => pessoas.find((x) => x.nome === n);
      pb = { titulo: PA.titulo, tipo: PT[PA.tipo][0], cor: PT[PA.tipo][1], d: PT[PA.tipo][2], chip: chip(PT[PA.tipo][1], 42), grav: GRAV[PA.grav][0], gravEstilo: gravEst(PA.grav),
        status: PA.res ? 'Resolvido' : stx, statusEstilo: 'font-size: 11.5px; font-weight: 700; color: ' + (PA.res ? '#7EE0B0' : sc), resumo: PA.resumo,
        infos: [{ l: 'Origem', v: PA.origem, estilo: 'font-size: 13px; font-weight: 600; color: #EDEBE7' }, { l: 'Aberto', v: PA.aberto, estilo: 'font-size: 13px; font-weight: 600; color: #EDEBE7' },
          PA.valor ? { l: 'Valor retido' + (PA.contrato ? ' · ' + PA.contrato : ''), v: brl(PA.valor), estilo: 'font-size: 13px; font-weight: 700; color: #F4F2EE' } : PA.prazo ? { l: 'Prazo', v: PA.prazoTxt, estilo: 'font-size: 13px; font-weight: 700; color: #F5B84B' } : { l: 'Dinheiro', v: 'nada retido', estilo: 'font-size: 13px; font-weight: 600; color: #8F8B85' }],
        env: PA.env.map(([n, papel]) => ({ nome: n, papel, sigla: /^PH/.test(n) ? '#' : n.split(' ').map((x) => x[0]).join('').slice(0, 2), avatar: av(28), abrir: () => { if (pessoa(n)) this.setState({ prob: null, perfil: n, pfAba: null, pfDe: PA.id, pfRasc: '' }); } })),
        eventos: PA.eventos.concat(PA.res ? [[PA.res[2], PA.res[0] === 'Marcar como resolvido' ? 'caso.resolvido' : PA.res[0] === 'Marcar como falso alarme' ? 'caso.falso_alarme' : 'caso.decidido · acao=' + PA.res[0]]] : []).map(([quando, texto], i, arr) => ({ quando, texto, ponto: 'width: 9px; height: 9px; flex: none; margin-top: 4px; border-radius: 99px; background: ' + (i === arr.length - 1 ? PT[PA.tipo][1] : 'rgba(255,255,255,0.2)') })),
        contratoEstilo: PA.contrato ? 'display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' : 'display: none',
        contratoNome: PA.contrato || '', contratoPartes: PA.env.map((e) => e[0]).join(' e ') + (PA.valor && !PA.res ? ' · ' + brl(PA.valor) + ' retido' : ''), contratoChip: chip('#E8611A', 34) + '; color: #E8611A',
        contratoAviso: st.probContratoAviso === PA.id ? 'Abre a tela do contrato. Os botões de decisão de lá ainda vão ser detalhados.' : '',
        abrirContrato: () => this.setState({ probContratoAviso: PA.id }),
        decisaoTituloEstilo: simples ? 'display: none' : 'font-size: 13px; font-weight: 700; color: #F4F2EE',
        decisaoEstilo: PA.res ? 'display: none' : 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)',
        acoes: ACOES[PA.tipo].map(([id, label, efeito]) => { const on = st.probAcao === id; return { label, efeito, pick: () => this.setState({ probAcao: id }),
          estilo: 'display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 12px; border: 0; border-radius: 12px; cursor: pointer; font-family: inherit; text-align: left; color: #EDEBE7; ' + (on ? 'background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 1.5px #E8611A' : 'background: rgba(255,255,255,0.04)') }; }),
        confEstilo: acao ? 'display: flex; flex-direction: column; gap: 10px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06)' : 'display: none',
        confTitulo: acao ? acao[1] + '?' : '', confTexto: acao && simples ? acao[2] + '.' + (acao[0] === 'falso' ? ' Ninguém é avisado.' : '') : acao ? acao[2] + '. ' + (PA.tipo === 'disputa' && acao[0] === 'total' ? brl(PA.valor) + ' voltam para ' + PA.env[0][0] + '.' : PA.tipo === 'disputa' && acao[0] === 'liberar' ? brl(PA.valor) + ' vão para ' + PA.env[1][0] + '.' : '') + ' As partes recebem o aviso da decisão.' : '',
        valorEstilo: acao && acao[0] === 'parcial' ? 'display: flex; flex-direction: column; gap: 7px' : 'display: none', valorMax: brl(PA.valor || 0),
        notaRotulo: simples ? 'Nota (opcional) · fica no registro do caso' : 'Nota da decisão · fica no registro do caso', pagarmeEstilo: dinheiro ? 'font-size: 12px; color: #F5B84B; line-height: 1.45' : 'display: none',
        falta: !acao ? '' : !valorOk ? 'Informe um valor menor que ' + brl(PA.valor) : !notaOk ? 'Escreva a nota para confirmar' : '',
        confirmarLabel: acao && simples ? 'Sim, marcar' : acao ? 'Sim, ' + acao[1].charAt(0).toLowerCase() + acao[1].slice(1) : 'Confirmar',
        confirmarEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' + (pronto ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.08); color: #6F6C67'),
        resultadoEstilo: PA.res ? 'display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 14px; background: rgba(126,224,176,0.06); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.25)' : 'display: none',
        resAcao: PA.res ? PA.res[0] : '', resNota: PA.res ? PA.res[1] : '', resQuando: PA.res ? 'decidido ' + PA.res[2] : '',
        _pronto: pronto, _acao: acao, _valor: valorNum };
    }
    const probConfirmar = () => { if (!PA || !pb._pronto) return; const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
      const rotulo = pb._acao[1] + (pb._acao[0] === 'parcial' ? ' de ' + brl(pb._valor) : '');
      this.setState({ probDec: { ...st.probDec, [PA.id]: [rotulo, st.probNota.trim() || 'Sem nota.', 'hoje ' + p2(d.getHours()) + ':' + p2(d.getMinutes())] }, probAcao: null, probNota: '', probValor: '' }); };
    // ---------- Conversas ----------
    const KC = {
      ia: ['IA', '#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'],
      normal: ['Normal', '#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'],
      admin: ['Admin', '#F5B84B', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z'],
    };
    const PAPEL = Object.fromEntries(pessoas.map((x) => [x.nome, x.papel]));
    // [tipo, rótulo, participantes, minutos atrás, quando, situação, extra, mensagens [autor, hora, texto]]
    // situação: IA 'sim'/'nao' (extra = [e-mail, nº no PostHog] se o visitante criou conta); admin = minutos até responder ou null (extra = há quanto tempo espera); normal = etapa
    const CONVERSAS = [
      ['ia', 'IA de proposta', ['Visitante a71c'], 30, 'hoje 13:32', 'nao', '', [['Visitante a71c', '13:32', 'Como funciona?'], ['IA', '13:32', 'Te mostro em 5 passos rápidos. Arraste para o lado para ver cada um. Que serviço você quer testar?']]],
      ['normal', 'Cliente e profissional', ['Rita Gomes', 'Diego Ramos'], 58, 'hoje 13:04', 'negociacao', '', [['Rita Gomes', '12:51', 'Oi, consegue vir ver o vazamento da pia amanhã?'], ['Diego Ramos', '12:58', 'Consigo sim, de manhã. Te mando a proposta pelo app.'], ['Rita Gomes', '13:04', 'Fechado, obrigada!']]],
      ['ia', 'IA de pedido', ['Visitante e2b8'], 240, 'hoje 10:05', 'nao', '', [['Visitante e2b8', '10:04', 'Quero trocar o piso da sala'], ['IA', '10:04', 'Entendi: troca do piso da sala. Qual o tamanho, mais ou menos?'], ['Visitante e2b8', '10:05', 'Uns 20 m²'], ['IA', '10:05', 'Anotei 20 m². O piso novo você já tem ou o profissional compra?']]],
      ['ia', 'IA de proposta', ['Visitante 3e90'], 420, 'hoje 06:46', 'nao', '', [['Visitante 3e90', '06:39', '40 m² de pedra cacos'], ['IA', '06:39', 'Entendi: revestimento de 40 m² com pedra cacos. Quais fases você faria, na ordem?'], ['Visitante 3e90', '06:44', '9 mil'], ['IA', '06:46', 'Anotei R$ 9.000 no total. Quer dividir igual ou me dizer o valor de cada fase?']]],
      ['ia', 'IA de proposta', ['Visitante c45b'], 900, 'ontem 22:04', 'sim', ['eletrica.silva@exemplo.com', 79], [['Visitante c45b', '21:53', 'Instalação elétrica e padrão de entrada'], ['IA', '22:02', 'A proposta está pronta: começa em 07/12 e termina em 25/12. Agora é só criar sua conta.'], ['Visitante c45b', '22:04', 'Onde fica esse botão'], ['IA', '22:04', 'Não consigo ver a sua tela. Procure um botão escrito para criar a conta.']]],
      ['admin', 'Suporte', ['Marcos Lima'], 1010, 'ontem 20:15', 5, '', [['Marcos Lima', '20:10', 'Como faço para arrumar serviço'], ['Equipe ArqDoor', '20:15', 'Complete o cadastro em Ajustes > Habilitação para receber. A partir daí os pedidos aparecem nas notificações e em Pedidos.']]],
      ['ia', 'IA de proposta', ['Diego Ramos'], 1100, 'ontem 18:53', 'nao', '', [['Diego Ramos', '18:53', 'Arrumar caixa acoplada'], ['IA', '19:01', 'Para anexar um contrato seu, toque em "Anexar PDF"; se não quiser, toque em "Seguir sem anexo".'], ['Diego Ramos', '19:03', 'Já toquei'], ['IA', '19:03', 'Certo! Se o app ainda estiver nesta tela, toque em "Anexar PDF" ou em "Seguir sem anexo".']]],
      ['normal', 'Cliente e profissional', ['Cliente exemplo', 'Bruno Teixeira'], 1150, 'ontem 18:00', 'proposta', '', [['Cliente exemplo', '17:40', 'Vi sua proposta do muro. Dá para começar dia 14?'], ['Bruno Teixeira', '17:52', 'Dá sim. Ajustei a data na proposta.'], ['Cliente exemplo', '18:00', 'Perfeito, vou pagar a primeira parte hoje.']]],
      ['admin', 'Suporte', ['Diego Ramos'], 1230, 'ontem 16:40', 7, '', [['Diego Ramos', '16:40', 'Mandei um orçamento. Como funciona?'], ['Equipe ArqDoor', '16:47', 'Você cria a proposta com a IA na aba Projetos. Para cada contrato fechado, a taxa é de 5% do valor do serviço.']]],
      ['ia', 'IA de perfil', ['Diego Ramos'], 1240, 'ontem 16:30', 'nao', '', [['Diego Ramos', '16:30', 'Como funciona o perfil de demanda?'], ['IA', '16:30', 'O perfil decide quais pedidos chegam para você. Que serviços de encanamento você faz?'], ['Diego Ramos', '16:37', 'Da minha casa'], ['IA', '16:37', 'Em qual bairro e cidade fica a sua casa?']]],
      ['ia', 'IA de perfil', ['Heitor Campos'], 1300, 'ontem 15:44', 'sim', '', [['Heitor Campos', '15:44', 'Trabalho com fossa ecológica e poço caipira'], ['IA', '15:50', 'Anotei: demolição fica de fora. Seu perfil está pronto.']]],
      ['ia', 'IA de pedido', ['Camila Duarte'], 2800, '03/12 21:31', 'nao', '', [['Camila Duarte', '21:30', 'Quero fazer uma pintura'], ['IA', '21:30', 'Quais cômodos você quer pintar e qual o tamanho, mais ou menos?']]],
      ['admin', 'Suporte', ['Ivone Rocha'], 3100, '03/12 11:00', null, '2 dias', [['Ivone Rocha', '10:52', 'Recebi uma denúncia e não entendi o motivo.']]],
      ['normal', 'Cliente e profissional', ['Camila Duarte', 'Marcos Lima'], 1500, 'ontem 13:20', 'fechado', '', [['Camila Duarte', '13:02', 'Paguei a primeira fase agora.'], ['Marcos Lima', '13:20', 'Recebi o aviso. Começo segunda às 8h.']]],
      ['normal', 'Cliente e profissional', ['Ivone Rocha', 'Júlia Serra'], 2000, '03/12 18:10', 'concluido', '', [['Júlia Serra', '17:55', 'Terminei a pintura e marquei a fase como concluída.'], ['Ivone Rocha', '18:10', 'Ficou ótimo, já aprovei. Obrigada!']]],
    ];
    const convBase = CONVERSAS.filter(([, , part]) => part.some((n) => PAPEL[n] === st.tipo));
    const perfisConv = [...new Set(convBase.flatMap(([, , part]) => part.filter((n) => PAPEL[n] === st.tipo)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const convPerfil = perfisConv.includes(st.convPerfil) ? st.convPerfil : '';
    const convDoPerfil = convBase.filter(([, , part]) => !convPerfil || part.includes(convPerfil));
    const convTipo = ['todas', 'normal', 'admin', 'ia'].includes(st.conv) ? st.conv : 'todas';
    const ETAPA = { negociacao: ['Em negociação', '#7AA7FF'], proposta: ['Proposta enviada', '#F5B84B'], fechado: ['Contrato fechado', '#7EE0B0'], concluido: ['Contrato concluído', '#2FA874'] };
    const situacao = (t, sit, extra, part) => {
      if (t === 'ia') {
        const ok = sit === 'sim';
        if (Array.isArray(extra)) return ['Concluiu · criou conta', '#7EE0B0', extra[0] + ' · PostHog ' + extra[1]];
        return [ok ? 'Concluiu' : 'Não concluiu', ok ? '#7EE0B0' : '#8F8B85', ''];
      }
      if (t === 'admin') return sit == null ? ['Sem resposta há ' + extra, '#F87171', ''] : ['Respondida em ' + sit + ' min', '#7EE0B0', ''];
      return [ETAPA[sit][0], ETAPA[sit][1], ''];
    };
    const subEstilo = (x) => x ? 'font-size: 11px; color: #8F8B85; white-space: nowrap' : 'display: none';
    const tagEstilo = (cor) => 'flex: none; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const titConv = (tipo, part) => tipo === 'ia' ? part[0] + ' e a IA' : tipo === 'admin' ? part[0] + ' e a equipe' : part.join(' e ');
    // ---------- Atenção e anotações da equipe nas conversas (3 graus, os mesmos da Fila de prioridade da visão geral) ----------
    const ATEN = { 1: ['Média', '#7AA7FF'], 2: ['Alta', '#F5B84B'], 3: ['Urgente', '#F87171'] };
    const ATEN0 = { 'Rita Gomes e Diego Ramos|hoje 13:04': 1, 'Ivone Rocha e a equipe|03/12 11:00': 2 };
    const NOTAS0 = { 'Rita Gomes e Diego Ramos|hoje 13:04': [{ autor: 'Rafael', quando: 'hoje 13:20', texto: 'Visita combinada para amanhã. Conferir se o pagamento passa pela plataforma depois da visita.', refs: [0, 1] }],
      'Ivone Rocha e a equipe|03/12 11:00': [{ autor: 'Rafael', quando: '03/12 14:10', texto: 'Ela não recebeu o motivo da denúncia. Responder hoje com o motivo e o prazo de defesa.', refs: [0] }] };
    const atenDe = (k) => k in (st.aten || {}) ? st.aten[k] : (ATEN0[k] || 0);
    const notasDe = (k) => (st.notas || {})[k] || NOTAS0[k] || [];
    // ---------- Menu do botão direito (dois dedos no trackpad do Mac): ações conforme o item clicado ----------
    // alerta: no protótipo só marca o item; na versão final vai para a central de notificações da equipe
    const ALERTAS = st.alertas || {};
    const alertaEstilo = (chave) => ALERTAS[chave] ? 'margin-right: 8px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px; text-transform: uppercase; color: #F87171' : 'display: none';
    const D_ALERTA = 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';
    const ondeNoQuadro = (e) => { let x = e.clientX, y = e.clientY, w = 1440, h = 1000;
      try { const el = e.currentTarget || e.target; const r = el.getBoundingClientRect(); const esc = el.offsetWidth ? r.width / el.offsetWidth : 1; let cb = el.parentElement;
        while (cb && getComputedStyle(cb).transform === 'none' && getComputedStyle(cb).filter === 'none') cb = cb.parentElement;
        if (cb) { const rc = cb.getBoundingClientRect(); x = (e.clientX - rc.left) / esc; y = (e.clientY - rc.top) / esc; w = cb.offsetWidth; h = cb.offsetHeight; } else { w = window.innerWidth; h = window.innerHeight; } } catch (err) { /* fica com a posição da tela */ }
      return { x, y, w, h }; };
    const menuDe = (chave, tipo, titulo, acoes, semAlerta) => (e) => { if (!e) return; if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation();
      const tem = !!(this.state.alertas || {})[chave];
      const alerta = tem ? ['Tirar o alerta', 'some da lista de alertas', D_ALERTA, () => { const a = { ...(this.state.alertas || {}) }; delete a[chave]; this.setState({ alertas: a, cmAviso: 'Alerta tirado: ' + titulo + '.' }); }, false]
        : ['Marcar como alerta', 'vai para as notificações da equipe', D_ALERTA, () => this.setState({ alertas: { ...(this.state.alertas || {}), [chave]: true }, cmAviso: 'Marcado como alerta (' + tipo + '): ' + titulo + '. Na versão final, isso entra nas notificações da equipe.' }), true];
      this.setState({ cm: { ...ondeNoQuadro(e), titulo, acoes: semAlerta ? acoes : acoes.concat([null, alerta]) } }); };
    const D_TESTE = 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9';
    pessoas.forEach((p) => { if (p.ph === 'sem conta') { p.menu = () => {}; return; }
      const marcar = () => { const t = { ...(this.state.teste || {}) }; const era = !!t[p.nome]; if (era) delete t[p.nome]; else t[p.nome] = true;
        this.setState({ teste: t, cmAviso: era ? 'A conta de ' + p.nome + ' voltou a contar nos números.' : 'A conta de ' + p.nome + ' virou conta de teste. Sai das contagens, do funil e dos relatórios.' }); };
      p.menu = menuDe('conta:' + p.nome, 'conta', p.nome + ' · ' + p.ph, [
        ['Abrir perfil', '', 'M14 3h7v7M10 14 21 3M21 14v7H3V3h7', () => { try { window.location.href = p.perfilHref; } catch (e) { /* sem navegação */ } }],
        p.teste ? ['Tirar de conta de teste', 'volta a contar nos números', D_TESTE, marcar] : ['Marcar como conta de teste', 'tarja na conta e fora das contagens', D_TESTE, marcar],
      ]); });
    const CM = st.cm;
    const fecharCM = () => this.setState({ cm: null });
    const cm = CM ? { aberto: true, titulo: CM.titulo, fechar: fecharCM, fecharMenu: (e) => { if (e && e.preventDefault) e.preventDefault(); fecharCM(); },
      estilo: 'position: fixed; z-index: 61; left: ' + Math.max(8, Math.min(CM.x, CM.w - 276)) + 'px; top: ' + Math.max(8, Math.min(CM.y, CM.h - 24 - 46 * CM.acoes.length)) + 'px; width: 268px; box-sizing: border-box; padding: 6px; display: flex; flex-direction: column; border-radius: 16px; background: rgba(28,30,32,0.96); backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 18px 50px rgba(0,0,0,0.55)',
      itens: CM.acoes.map((a, i) => a ? { divisor: 'display: none', label: a[0], sub: a[1], d: a[2], tinta: a[4] ? '#F87171' : '#D9D5CE', subEstilo: a[1] ? 'font-size: 11px; font-weight: 500; color: #8F8B85' : 'display: none',
        estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 10px; border: 0; border-radius: 10px; background: transparent; font-family: inherit; text-align: left; cursor: pointer; font-size: 13px; font-weight: 600; color: ' + (a[4] ? '#FCA5A5' : '#EDEBE7'),
        pick: () => { this.setState({ cm: null }); if (a[3]) a[3](); } } : { divisor: 'display: block; height: 1px; margin: 5px 6px; background: rgba(255,255,255,0.08)', label: '', sub: '', d: '', tinta: 'transparent', subEstilo: 'display: none', estilo: 'display: none', pick: () => {} }) } : { aberto: false, itens: [] };
    const cmToast = { tem: !!st.cmAviso, texto: st.cmAviso || '', fechar: () => this.setState({ cmAviso: '' }) };
    const D_ABRIR = 'M14 3h7v7M10 14 21 3M21 14v7H3V3h7', D_PED = 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', D_PROP = 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5', D_CONV = 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', D_TEMPO = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', D_MATCH = 'M13 2 4 14h7l-1 8 9-12h-7z', D_COPIA = 'M8 8h12v12H8zM4 16V4h12';
    const conversas = convDoPerfil.filter(([t]) => convTipo === 'todas' || t === convTipo).sort((a, b) => a[3] - b[3]).map(([t, rot, part, , quando, sit, extra, msgs], i) => { const [status, scor, sub] = situacao(t, sit, extra, part); return {
      titulo: titConv(t, part), tag: rot, tagEstilo: tagEstilo(KC[t][1]), cor: KC[t][1], d: KC[t][2], chip: chip(KC[t][1], 34),
      previa: msgs[msgs.length - 1][0].replace('Equipe ArqDoor', 'Equipe') + ': ' + msgs[msgs.length - 1][2], quando, nTxt: msgs.length + (msgs.length === 1 ? ' mensagem' : ' mensagens'),
      status, sub, subEstilo: subEstilo(sub), statusEstilo: 'font-size: 11.5px; font-weight: 700; color: ' + scor,
      abrir: () => this.setState({ conversa: titConv(t, part) + '|' + quando, convFoco: null, notaFoco: null }), ...((k, nv) => ({ atenTxt: nv ? ATEN[nv][0] : '', atenEstilo: nv ? 'margin-right: 8px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px; text-transform: uppercase; color: ' + ATEN[nv][1] : 'display: none', notasTxt: notasDe(k).length ? ' · ' + notasDe(k).length + (notasDe(k).length === 1 ? ' anotação' : ' anotações') : '' }))(titConv(t, part) + '|' + quando, atenDe(titConv(t, part) + '|' + quando)),
      menu: menuDe('conv:' + titConv(t, part) + '|' + quando, 'conversa', titConv(t, part), [['Abrir conversa', '', D_ABRIR, () => this.setState({ conversa: titConv(t, part) + '|' + quando, convFoco: null, notaFoco: null })], ['Copiar a última mensagem', '', D_COPIA, () => { const m = msgs[msgs.length - 1]; try { navigator.clipboard.writeText(m[0] + ': ' + m[2]); } catch (err) { /* sem área de transferência */ } this.setState({ cmAviso: '' }); }], null].concat([[1, 'Atenção média'], [2, 'Atenção alta'], [3, 'Atenção urgente'], [0, 'Tirar a atenção']].filter(([g]) => g !== atenDe(titConv(t, part) + '|' + quando) && (g || atenDe(titConv(t, part) + '|' + quando))).map(([g, label]) => [label, g ? 'vai para a Fila de prioridade' : '', D_ALERTA, () => this.setState({ aten: { ...(this.state.aten || {}), [titConv(t, part) + '|' + quando]: g }, cmAviso: g ? label + ': ' + titConv(t, part) + '. Entra na Fila de prioridade da visão geral.' : 'Atenção tirada: ' + titConv(t, part) + '.' }), g === 3])), true),
    }; });
    const convTipos = [['todas', 'Todas'], ['normal', 'Normais'], ['admin', 'Admin'], ['ia', 'IA']].map(([id, label]) => ({ label,
      conta: String(convDoPerfil.filter(([t]) => id === 'todas' || t === id).length),
      pick: () => this.setState({ conv: id }), estilo: seg(id === convTipo),
      contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === convTipo ? '#B5B1AA' : '#6F6C67') }));
    const convPerfis = [{ v: '', label: 'Todos os perfis' }].concat(perfisConv.map((n) => ({ v: n, label: n })));
    const CA = CONVERSAS.find(([t, , part, , quando]) => titConv(t, part) + '|' + quando === st.conversa);
    let conv = { msgs: [], niveis: [], notas: [], citas: [], rodapeEstilo: 'display: none' };
    if (CA) {
      const [t, rot, part, , quando, sit, extra, msgs] = CA;
      const [status, scor, sub] = situacao(t, sit, extra, part);
      const esquerda = part[0];
      const key = st.conversa, nv = atenDe(key), notas = notasDe(key);
      const R = st.rasc && st.rasc.k === key ? st.rasc : { k: key, texto: '', refs: [] };
      const setR = (p2) => this.setState({ rasc: { ...R, ...p2 } });
      const refTxt = (i) => { const m = msgs[i]; return m[0].split(' ')[0] + ' ' + m[1] + ': ' + (m[2].length > 32 ? m[2].slice(0, 32) + '…' : m[2]); };
      const foco = st.convFoco, notaFoco = st.notaFoco, pode = R.texto.trim().length > 0;
      conv = { titulo: titConv(t, part), tag: rot, tagEstilo: tagEstilo(KC[t][1]), cor: KC[t][1], d: KC[t][2], chip: chip(KC[t][1], 40),
        linha: quando + ' · ' + msgs.length + (msgs.length === 1 ? ' mensagem' : ' mensagens') + ' · ' + part.map((n2) => n2 + ' (' + (PAPEL[n2] || 'equipe') + ')').join(', '),
        status, sub, subEstilo: subEstilo(sub), rodapeEstilo: sub ? 'display: flex; align-items: center; padding: 12px 22px; border-top: 1px solid rgba(255,255,255,0.07)' : 'display: none', statusEstilo: 'font-size: 12px; font-weight: 700; color: ' + scor,
        niveis: [[0, 'Nenhuma', '#8F8B85'], [1, ...ATEN[1]], [2, ...ATEN[2]], [3, ...ATEN[3]]].map(([g, label, cor]) => { const on = g === nv;
          return { label, on: String(on), pick: () => this.setState({ aten: { ...(st.aten || {}), [key]: g } }), ponto: g ? 'width: 7px; height: 7px; border-radius: 99px; background: ' + cor : 'display: none',
            estilo: 'display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (on ? 'background: ' + (g ? rgba(cor, 0.18) : 'rgba(255,255,255,0.1)') + '; color: ' + (g ? cor : '#F4F2EE') : 'background: transparent; color: #8F8B85') }; }),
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
        salvar: () => { if (!pode) return; this.setState({ notas: { ...(st.notas || {}), [key]: notas.concat([{ autor: 'Você', quando: 'agora', texto: R.texto.trim(), refs: R.refs.slice().sort((x, y) => x - y) }]) }, rasc: { k: key, texto: '', refs: [] }, notaFoco: notas.length }); },
        salvarEstilo: 'flex: none; height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (pode ? 'cursor: pointer; color: #141413; background: #F3EFD9' : 'cursor: default; color: #6F6C67; background: rgba(255,255,255,0.06)'),
        msgs: msgs.map(([autor, hora, texto], i) => {
          const meu = autor === esquerda;
          const corB = autor === 'IA' ? KC.ia[1] : autor === 'Equipe ArqDoor' ? KC.admin[1] : meu ? '#F3EFD9' : KC.normal[1];
          const citado = R.refs.includes(i); const marcas = notas.map((a, j) => a.refs.includes(i) ? j : -1).filter((j) => j >= 0);
          return { autor, hora, texto,
            linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 78%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
            fileira: 'display: flex; align-items: center; gap: 8px; flex-direction: ' + (meu ? 'row' : 'row-reverse'),
            bolha: 'padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.45; color: #EDEBE7; white-space: pre-wrap; background: ' + rgba(corB, meu ? 0.06 : 0.12) + '; ' + (meu ? 'border-top-left-radius: 4px' : 'border-top-right-radius: 4px') + (foco === i ? '; box-shadow: 0 0 0 2px #E8611A' : ''),
            citar: () => setR({ refs: citado ? R.refs.filter((x) => x !== i) : R.refs.concat([i]) }),
            citarDica: citado ? 'Tirar da anotação' : 'Citar na anotação',
            citarEstilo: 'width: 28px; height: 28px; flex: none; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 14px; cursor: pointer; ' + (citado ? 'color: #141413; background: #E8611A' : 'color: #8F8B85; background: rgba(255,255,255,0.05)'),
            marcasEstilo: marcas.length ? 'display: flex; gap: 4px' : 'display: none',
            marcas: marcas.map((j) => ({ t: 'Nota ' + (j + 1), ver: () => this.setState({ notaFoco: j, convFoco: i }) })) };
        }) };
    }
    return { cm, cmToast, txt: ehCli
        ? { roscaTitulo: pz === 'procuradas' ? 'Profissões mais procuradas' : 'Profissões mais contratadas', roscaSub: pz === 'procuradas' ? 'A IA identifica a profissão provável ao descrever o pedido' : 'Pelo profissional que foi de fato contratado',
            winSub: 'Clientes cadastrados que fecharam contrato', winAviso: 'Conta só o primeiro contrato do cliente. Quem contrata de novo aparece no gap entre contratos.',
            rankTitulo: 'Clientes que mais pagaram taxa', rankCol: 'Cliente', rankTaxa: 'Taxa paga', vazio: 'Nenhum cliente com contrato nesse estado ainda.' }
        : { roscaTitulo: 'Profissões na plataforma', roscaSub: 'Quanto cada profissão representa',
            winSub: 'Cadastros de profissional que viraram o primeiro contrato', winAviso: 'Mede só o primeiro contrato. Quem volta a fechar contrato aparece em Recorrentes, não aqui.',
            rankTitulo: 'Quem mais contribuiu com taxa', rankCol: 'Profissional', rankTaxa: 'Taxa contribuída', vazio: 'Nenhum profissional com contrato nesse estado ainda.' },
      conversas, convTipos, convPerfis, convPerfilValor: convPerfil, convPerfilMudou: (e) => this.setState({ convPerfil: e && e.target ? e.target.value : '' }),
      convResumo: conversas.length + (conversas.length === 1 ? ' conversa' : ' conversas') + (convPerfil ? ' de ' + convPerfil : '') + ' · mais recentes no topo',
      semConversa: conversas.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85',
      verMatch: st.aba === 'match', perfisMatch: Object.keys(DADOS_PRO).concat(Object.keys(DADOS_CLI)), abrirPerfilMatch: (n) => this.setState({ perfil: n, pfAba: null, pfDe: null, pfRasc: '' }),
      verProblemas: st.aba === 'problemas', probTipos, probStatus, probs, semProb: probs.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: #8F8B85',
      probStatusEstilo: st.aba === 'problemas' ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none',
      probAbertos: String(ab.length), probAbertosSub: ab.length === 1 ? 'problema aberto' : 'problemas abertos', probGravBarra, probNumeros, probPrazos, semPrazo: probPrazos.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85',
      probAberto: !!PA, pb, probFechar: () => this.setState({ prob: null, probAcao: null, probContratoAviso: null }), probVoltar: () => this.setState({ probAcao: null }), probConfirmar,
      probNota: st.probNota || '', probValor: st.probValor || '', probDigita: { nota: (e) => { if (e && e.target) this.setState({ probNota: e.target.value }); }, valor: (e) => { if (e && e.target) this.setState({ probValor: e.target.value }); } },
      verVerificacao: st.aba === 'verificacao', docTipos, docStatus, docs, doc, docAberto: !!DA, fecharDoc: () => this.setState({ doc: null, docRecusa: false, docMotivo: '', docAbriu: false }),
      docMotivo: st.docMotivo || '', docDigita: (e) => { if (e && e.target) this.setState({ docMotivo: e.target.value }); },
      docMotivos: ['Foto ilegível', 'Documento vencido', 'Dados não conferem com o cadastro', 'Falta frente ou verso', 'Arquivo cortado'].map((label) => ({ label, pick: () => this.setState({ docMotivo: st.docMotivo && st.docMotivo.trim() ? st.docMotivo.trim() + ' ' + label + '.' : label + '.' }) })),
      docFalta: motivoOk ? '' : 'Escreva o motivo para liberar a recusa', docVoltar: () => this.setState({ docRecusa: false }),
      docConfirmar: () => { if (motivoOk && DA) decide(DA.id, 'recusado', st.docMotivo.trim())(); },
      docConfirmarEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' + (motivoOk ? 'background: #F87171; color: #141413' : 'background: rgba(255,255,255,0.08); color: #6F6C67'),
      semDoc: docs.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: #8F8B85',
      docStatusEstilo: st.aba === 'verificacao' ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none',
      tiposEstilo: ['verificacao', 'match', 'notificacoes', 'problemas'].includes(st.aba) ? 'display: none' : 'display: flex; gap: 4px',
      nEq, nCa, mAc, verNotificacoes: st.aba === 'notificacoes', nCanais, nPublicos, nDestinos, nQuandos, nHistorico, nDigita, parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); },
      nAssunto: st.nAssunto, nTitulo: st.nTitulo, nTexto: st.nTexto, nBotaoEmail: dest[2],
      nAlcance: pub[2] + (pub[2] === 1 ? ' pessoa' : ' pessoas'),
      
      nPushEstilo: temPush ? 'display: flex; flex-direction: column' : 'display: none', nEmailEstilo: temEmail ? 'display: block' : 'display: none',
      nBotao: (st.nQuando === 'agendar' ? 'Agendar para ' + quandoAg : 'Enviar para ' + pl(pub[2])),
      nAviso: 'Protótipo: nada sai daqui. ' + (temPush ? 'O push só chega para quem ligou as notificações.' : 'O e-mail vai para o endereço do cadastro.'),
      nEnviar: () => { if (!pub[2]) return; const ag = st.nQuando === 'agendar', n = pub[2]; const ja = CUSTOM.some((m) => m[1] === st.nTitulo);
        this.setState({ nModal: false, nAba: 'custom', nHistF: 'todas',
          nModelosC: ja ? st.nModelosC : [[nCanal, st.nTitulo || '(sem título)', st.nTexto, pub[0], dest[0], ag ? 0 : 1, ag ? 'agendada ' + dataBR(st.nData) : 'agora']].concat(st.nModelosC),
          nEnviadas: [{ o: 'custom', c: nCanal, t: st.nTitulo || '(sem título)', pub: pub[0] === 'perfis' ? 'Perfis escolhidos' : pub[1], n, ag, q: ag ? quandoAg : 'agora', r: ag ? 0 : (temPush ? Math.round(n * 0.85) || 1 : n), a: 0, nomes: pub[0] === 'perfis' ? st.nPerfis.slice() : null }].concat(st.nEnviadas) }); },
      nAbas, nAutoGrupos, nModelos, nUlt, nBarras, nBarrasN: String(nBarras.length), nVerAuto: st.nAba === 'auto', nVerCustom: st.nAba === 'custom', nCustom, nCustomResumo: CUSTOM.length + ' modelos', nHistFiltros, nHistAberto: !!HA, nH, nHistFechar: () => this.setState({ nHist: null }),
      nPerfisLista, nPerfisEstilo: pub[0] === 'perfis' ? 'display: flex; flex-direction: column; gap: 8px; margin-top: 4px; padding: 10px; border-radius: 12px; background: rgba(255,255,255,0.025)' : 'display: none', nBusca: st.nBusca,
      nPerfisResumo: st.nPerfis.length ? st.nPerfis.length + (st.nPerfis.length === 1 ? ' perfil escolhido: ' : ' perfis escolhidos: ') + st.nPerfis.join(', ') : 'Nenhum perfil escolhido ainda',
      nAgendaEstilo: st.nQuando === 'agendar' ? 'display: flex; align-items: center; gap: 8px; flex-wrap: wrap' : 'display: none', nData: st.nData, nHora: st.nHora,
      nMjmlEstilo: temEmail ? 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' : 'display: none', nMjmlNome: st.nMjmlNome,
      nGrupoPushEstilo: temPush ? 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' : 'display: none', nGrupoEmailEstilo: temEmail ? 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' : 'display: none', nPre: st.nPre, nZona,
      nModeloSelEstilo: 'display: flex; flex-direction: column; gap: 7px; transition: opacity .2s; ' + (st.nProprio ? 'opacity: 0.35; pointer-events: none' : 'opacity: 1'),
      nProprioAria: st.nProprio ? 'true' : 'false', nProprioAlternar: () => this.setState({ nProprio: !st.nProprio, nAvisoMjml: '' }),
      nSwitchEstilo: 'flex: none; position: relative; width: 40px; height: 22px; padding: 0; border: 0; border-radius: 999px; cursor: pointer; transition: background .2s; background: ' + (st.nProprio ? '#E8611A' : 'rgba(255,255,255,0.16)'),
      nSwitchBola: 'position: absolute; top: 3px; left: ' + (st.nProprio ? '21px' : '3px') + '; width: 16px; height: 16px; border-radius: 999px; background: #FFFFFF; transition: left .2s',
      nZonaEstilo: st.nProprio && !temArquivo ? 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 110px; padding: 14px; border-radius: 12px; cursor: pointer; text-align: center; border: 1.5px dashed ' + (st.nSobre ? '#E8611A; background: rgba(232,97,26,0.08)' : 'rgba(255,255,255,0.18); background: rgba(255,255,255,0.02)') : 'display: none',
      nArquivoEstilo: st.nProprio && temArquivo ? 'display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: rgba(232,97,26,0.07); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.28)' : 'display: none',
      nAvisoMjml: st.nAvisoMjml || '', nAvisoMjmlEstilo: st.nAvisoMjml ? 'font-size: 12px; font-weight: 600; color: #F87171' : 'display: none',
      nMjmlAnexar,
      nModeloOpcoes, nModeloValor: selId, nModeloMudou: (e) => this.setState({ nModeloEmail: e && e.target ? e.target.value : 'comunicado' }),
      nMjmlFonte: temMjml ? 'Prévia montada a partir de ' + st.nMjmlNome + ' (anexado). O envio usa o arquivo compilado no servidor.' : 'Prévia do modelo ' + selM.nome + (selM.emUso ? ' · ' + selM.emUso.nome : '') + '. O envio usa o arquivo compilado no servidor.',
      mAberto: !!mid, mM, mSlot, mZona, mEnviar: (e) => { const fl = e && e.target && e.target.files && e.target.files[0]; if (fl) receber(fl); if (e && e.target) { try { e.target.value = ''; } catch (x) {} } }, mDigita, mConcluir, mAviso: st.mAviso || '', mFechar: () => this.setState({ mAberto: null, mAviso: '', mSobre: '' }),
      mNovo: () => { const mm = { ...(this.state.mm || {}) }; delete mm.__novo; this.setState({ mm, mAberto: '__novo', mAviso: '' }); },
      nMjmlTirar: () => this.setState({ nMjmlNome: '', nMjmlTexto: '' }),
      nMjmlCorpo: prevMj ? prevMj.corpo : '', nMjmlBlocos: prevMj ? prevMj.blocos : [], nMjmlPreviaEstilo: prevMj ? 'border-radius: 14px; overflow: hidden' : 'display: none', nGenericoEstilo: prevMj ? 'display: none' : 'border-radius: 14px; overflow: hidden; background: #FFFFFF; color: #1E1E1E', nVerEmails: st.nAba === 'emails',
      nModal: !!st.nModal, nAbrir: () => this.setState({ nModal: true, nMjmlNome: '', nMjmlTexto: '', nProprio: false, nAvisoMjml: '' }), nFechar: () => this.setState({ nModal: false }),
      verConversas: st.aba === 'conversas', conv, conversaAberta: !!CA, fecharConversa: () => this.setState({ conversa: null, convFoco: null, notaFoco: null }),
      convFiltrosEstilo: st.aba === 'conversas' ? 'display: flex; align-items: center; gap: 10px' : 'display: none',
      rodapeTeste: (() => { const n = pessoas.filter((p) => p.teste).length; return 'Mostrando as mais recentes de ' + (77 - n) + ' contas' + (n ? ' (' + n + (n === 1 ? ' conta de teste fora da contagem' : ' contas de teste fora da contagem') + ')' : '') + '. Clique com o botão direito numa conta para marcar como teste. Dados de exemplo.'; })(),
      arraste, perfil, perfilAberto: !!PD, fecharPerfil: () => this.setState({ perfil: null, pfAba: null, pfDe: null, pfRasc: '' }), regioes, rosca, ranking, somaTaxa: brl(somaTaxa), somaTotal: brl(somaTotal), winrate, gaps, gapPrimeiro: gapPrimeiro + ' dias', gapEntre: gapEntre + ' dias', semRanking: ranking.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85', semGap: gaps.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85', regiaoEstilo: st.aba === 'funil' ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none', abasEstilo: ['funil', 'conversas', 'verificacao', 'match', 'notificacoes', 'problemas'].includes(st.aba) ? 'display: none !important' : '', resumoTipo: (st.tipo === 'Profissional' ? '48 profissionais' : '29 clientes') + ' · ' + doTipo.filter((p) => p.est === 'atencao').length + ' precisam de atenção · ' + doTipo.filter((p) => p.est === 'novo').length + ' sem começar a habilitação', abas, tipos, atalhos, funil, verFunil: st.aba === 'funil', tituloFunil: (st.uf === 'BR' ? '' : UF[st.uf][0] + ' · ') + 'Funil de ' + (st.tipo === 'Profissional' ? 'profissionais' : 'clientes'), colunas, todos, fila, rodapeLista: todos.length + ' nesta página',
      verQuadro: st.aba === 'quadro', verLista: st.aba === 'lista', verFila: st.aba === 'fila' };
  }
}
