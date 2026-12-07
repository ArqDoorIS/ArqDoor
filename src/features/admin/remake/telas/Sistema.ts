// @ts-nocheck
/* Lógica da tela Sistema, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Sistema.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) {
    super(p);
    this.state = {
      sec: 'equipe', aviso: '',
      convAberto: false, convPasso: 'form', convEmail: '', convPapel: 'revisor', convAviso: '', convites: null, excluir: null,
      termos: null, termoAberto: null, copiado: false,
      novoAberto: false, novoPasso: 'form', novoTit: '', novoTxt: '', novoAviso: '',
      fEst: 'todas', filtroAberto: false,
      indFil: 'todos',
      histAberto: false, histBusca: '', histFil: 'todos', histPag: 0,
    };
    this.state = { ...this.state, ...(() => { const o = {}; try { new URLSearchParams(String(window.location.hash || '').slice(1)).forEach((v, k) => { if (['sec'].includes(k)) o[k] = v; }); } catch (e) { /* sem endereço */ } return o; })() };
  }
  renderVals() {
    const st = this.state;
    const sec = st.sec;
    const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const selo = (c) => 'flex: none; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700; white-space: nowrap; background: rgba(255,255,255,0.06); color: ' + c;
    const seg = (on) => 'border: 0; cursor: pointer; padding: 7px 13px; border-radius: 9px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const av = (cor) => 'width: 34px; height: 34px; flex: none; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 700; background: ' + rgba(cor, 0.14) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.26) + '; color: ' + cor;
    const chipBox = (cor) => 'width: 42px; height: 42px; flex: none; border-radius: 13px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const L = (rows) => rows.map(([a, b, c, cor]) => ({ a, b, c, seloEstilo: selo(cor) }));
    const ini = (n) => n.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
    const go = (patch) => () => this.setState(patch);

    // ---------- Equipe ----------
    const PAPEIS = { dono: ['Dono', 'Acesso total ao painel, inclusive equipe e termos.', '#E8611A'], revisor: ['Revisor', 'Vê o resumo inicial e aprova ou recusa verificações de perfis. O resto do painel ele só lê: não edita, não vê Financeiro e não mexe em dinheiro.', '#7AA7FF'] };
    const MEMBROS = [
      ['Rafael', 'Dono · acesso total', 'dono'],
      ['Vitor', 'Desenvolvimento', 'dono'],
      ['Revisor', 'Resumo, verificação e só leitura no resto', 'revisor'],
    ];
    const convites = st.convites || [{ id: 'c1', email: 'revisor2@arqdoor.com', papel: 'revisor', quando: 'ontem 16:20' }];
    // Equipe: mudar papel, desativar, encerrar sessões (routerAdmin.js:117,118,125). O backend trava o último dono.
    const eqX = st.eqX || {}; const eqDe = (nome, p) => ({ papel: p, ativo: true, ...(eqX[nome] || {}) });
    const SESS = { Rafael: [['MacBook · Chrome', 'IP 10.0.0.12', 'agora'], ['iPhone · Safari', 'IP 10.0.0.31', 'hoje 07:40']], Vitor: [['Linux · Firefox', 'IP 10.0.0.54', 'hoje 09:12']], Revisor: [['Windows · Edge', 'IP 10.0.0.77', 'ontem 18:03']] };
    const donosAtivos = MEMBROS.filter(([n, , p]) => { const e = eqDe(n, p); return e.ativo && e.papel === 'dono'; }).length;
    const btE = (cor, conf) => 'height: 32px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (conf ? 'color: #141413; background: ' + cor : 'color: ' + cor + '; background: ' + rgba(cor, 0.1));
    const equipe = MEMBROS.map(([nome, sub, p0]) => { const e = eqDe(nome, p0); const p = e.papel; const ab = st.eqAb === nome; const pend = ab ? st.eqPend : null;
      const ultimoDono = e.ativo && p === 'dono' && donosAtivos <= 1; const sess = e.sessOff ? [] : (SESS[nome] || []);
      const salva = (patch, aviso) => this.setState({ eqX: { ...eqX, [nome]: { ...e, ...patch } }, eqPend: null, aviso });
      const acao = (id, txt, txtConf, cor, ok, faz) => ({ txt: pend === id ? txtConf : txt, estilo: ok ? btE(cor, pend === id) : 'height: 32px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: default; color: #6F6C67; background: rgba(255,255,255,0.04)', faz: !ok ? () => {} : pend === id ? faz : () => this.setState({ eqPend: id }) });
      return { nome, sub: e.ativo ? sub : 'Desativado · não entra no painel', ini: ini(nome), avEstilo: av(e.ativo ? PAPEIS[p][2] : '#8F8B85'), papel: e.ativo ? PAPEIS[p][0] : 'Desativado', seloEstilo: selo(e.ativo ? PAPEIS[p][2] : '#8F8B85'), pendente: false, membro: true,
        aberto: ab, gerirTxt: ab ? 'Fechar' : 'Gerenciar', gerirEstilo: 'flex: none; height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; background: rgba(255,255,255,0.06); color: #D9D5CE',
        gerir: () => this.setState({ eqAb: ab ? null : nome, eqPend: null }),
        papeis: Object.keys(PAPEIS).map((k) => { const alvo = pend === 'papel:' + k; return { label: alvo ? 'Tem certeza? ' + PAPEIS[k][0] : PAPEIS[k][0], on: String(k === p), estilo: alvo ? 'border: 0; cursor: pointer; padding: 7px 13px; border-radius: 9px; font-family: inherit; font-size: 12.5px; font-weight: 700; background: #E8611A; color: #141413' : seg(k === p),
          pick: k === p || (ultimoDono && k !== 'dono') ? () => {} : alvo ? () => salva({ papel: k }, nome + ' agora é ' + PAPEIS[k][0] + '. Vale no próximo clique dele no painel.') : () => this.setState({ eqPend: 'papel:' + k }) }; }),
        papelNota: ultimoDono ? 'Último dono ativo: o sistema não deixa tirar.' : PAPEIS[p][1],
        nSess: String(sess.length), sessoes: sess.map(([disp, ip, quando]) => ({ disp, ip, quando })),
        falta: pend ? 'Clique de novo para confirmar.' : '',
        acoes: [acao('sair', 'Encerrar sessões', 'Tem certeza? Encerrar ' + sess.length, '#F5B84B', sess.length > 0, () => salva({ sessOff: true }, 'Sessões de ' + nome + ' encerradas. Ele precisa entrar de novo.')),
          e.ativo ? acao('off', 'Desativar', 'Tem certeza? Desativar', '#F87171', !ultimoDono, () => salva({ ativo: false, sessOff: true }, nome + ' desativado. Não entra mais no painel.'))
            : acao('on', 'Reativar', 'Tem certeza? Reativar', '#7EE0B0', true, () => salva({ ativo: true }, nome + ' reativado.'))] }; })
      .concat(convites.map((c) => {
        const arm = st.excluir === c.id;
        return {
          nome: c.email, ini: ini(c.email), avEstilo: av('#F5B84B'),
          sub: 'Aguardando confirmação no e-mail · ' + PAPEIS[c.papel][0] + ' · código enviado ' + c.quando,
          papel: 'Aguardando', seloEstilo: selo('#F5B84B'), pendente: true,
          exTexto: arm ? 'Confirmar exclusão' : 'Excluir',
          exEstilo: 'border: 0; cursor: pointer; flex: none; padding: 7px 12px; border-radius: 10px; font-family: inherit; font-size: 12px; font-weight: 700; ' + (arm ? 'background: #E5484D; color: #FFFFFF' : 'background: rgba(229,72,77,0.12); color: #FF9B8A'),
          excluir: arm
            ? () => this.setState({ convites: convites.filter((x) => x.id !== c.id), excluir: null, aviso: 'Convite de ' + c.email + ' excluído. O código enviado não funciona mais.' })
            : () => this.setState({ excluir: c.id }),
        };
      }));
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.convEmail.trim());
    const conv = {
      form: st.convPasso === 'form', confirma: st.convPasso === 'confirma',
      papelNome: PAPEIS[st.convPapel][0], papelTexto: PAPEIS[st.convPapel][1],
      papeis: Object.keys(PAPEIS).map((k) => ({ label: PAPEIS[k][0], on: String(st.convPapel === k), estilo: seg(st.convPapel === k), pick: go({ convPapel: k }) })),
    };

    // ---------- Termos ----------
    const BASE_CL = [
      ['1. O que é a Arqdoor', 'A Arqdoor liga clientes a profissionais da construção e guarda o pagamento de cada fase até a entrega ser confirmada.'],
      ['2. Pagamento protegido', 'O cliente paga o grupo de fases de uma vez. O valor de cada fase só é liberado ao profissional depois da confirmação da entrega, ou automaticamente ao fim do prazo de confirmação.'],
      ['3. Taxa', 'A Arqdoor cobra 5% sobre o valor do contrato, com piso de R$ 25.'],
      ['4. Reclamação de fase', 'O cliente pode recusar uma fase explicando por escrito o que está errado. O valor da fase continua guardado até as partes chegarem a uma solução ou a Arqdoor decidir.'],
      ['5. Uso de IA', 'O app usa inteligência artificial para montar propostas, orçamentos e sugestões de profissionais. As sugestões da IA não substituem a decisão das partes.'],
    ];
    const termos = st.termos || [
      { v: 'v4', titulo: 'Pagamento protegido e IA', data: '28/11/2026', aceitos: 38, cl: BASE_CL },
      { v: 'v3', titulo: 'Taxa de 5% com piso', data: '02/11/2026', aceitos: 41, cl: BASE_CL.slice(0, 4) },
      { v: 'v2', titulo: 'Reclamação de fase', data: '19/10/2026', aceitos: 27, cl: BASE_CL.slice(0, 2).concat([BASE_CL[3]]) },
      { v: 'v1', titulo: 'Primeira versão', data: '01/09/2026', aceitos: 12, cl: BASE_CL.slice(0, 2) },
    ];
    const CONTAS = 44;
    const tStatus = (i) => (i === 0 ? ['Vigente', '#7EE0B0'] : ['Anterior', '#9A9792']);
    const termosLista = termos.map((t, i) => ({
      v: t.v, titulo: t.titulo, data: t.data, status: tStatus(i)[0], seloEstilo: selo(tStatus(i)[1]),
      aceites: t.aceitos + (t.aceitos === 1 ? ' perfil aceitou' : ' perfis aceitaram'),
      iconeEstilo: chipBox(i === 0 ? '#E8611A' : '#9A9792'), iconeCor: i === 0 ? '#E8611A' : '#B5B1AA',
      abrir: go({ termoAberto: t.v, copiado: false }),
    }));
    const tiAt = Math.max(0, termos.findIndex((t) => t.v === st.termoAberto));
    const tAt = termos[tiAt];
    const textoPlano = tAt.cl.map(([t, p]) => t + '\n' + p).join('\n\n');
    const tm = {
      v: tAt.v, titulo: tAt.titulo, data: tAt.data, status: tStatus(tiAt)[0], seloEstilo: selo(tStatus(tiAt)[1]),
      iconeEstilo: chipBox(tiAt === 0 ? '#E8611A' : '#9A9792'), iconeCor: tiAt === 0 ? '#E8611A' : '#B5B1AA',
      aceites: tiAt === 0
        ? tAt.aceitos + ' de ' + CONTAS + ' perfis aceitaram · ' + (CONTAS - tAt.aceitos) + ' vão ver o aceite no próximo acesso'
        : tAt.aceitos + ' perfis aceitaram enquanto esta versão era a vigente',
      clausulas: tAt.cl.map(([t, p]) => ({ t, p })),
      versoes: termos.map((t) => ({ label: t.v, on: String(t.v === tAt.v), estilo: seg(t.v === tAt.v), pick: go({ termoAberto: t.v, copiado: false }) })),
      ...(() => { const NOMES = [['Diego Ramos', 'PH #75', 'Profissional'], ['Bruno Teixeira', 'PH #83', 'Profissional'], ['Ana Prado', 'PH #78', 'Profissional'], ['Marina Alves', 'PH #90', 'Cliente'], ['Renata Costa', 'PH #82', 'Profissional'], ['Paulo Mendes', 'PH #91', 'Cliente'], ['Júlia Serra', 'PH #85', 'Profissional'], ['Carla Nunes', 'PH #94', 'Cliente'], ['Heitor Campos', 'PH #81', 'Profissional'], ['Luana Freitas', 'PH #87', 'Profissional']];
        const lista = NOMES.slice(0, Math.min(NOMES.length, tAt.aceitos)).map(([n, ph, tipo], i) => ({ nome: n + ' · ' + ph, tipo, quando: (i < 3 ? '0' + (6 - i) : String(30 - i)) + (i < 3 ? '/12' : '/11') }));
        const b = (st.termBusca || '').trim().toLowerCase(); const f = lista.filter((x) => !b || x.nome.toLowerCase().includes(b));
        return { quem: f, quemConta: tAt.aceitos + (tAt.aceitos > lista.length ? ' (mostrando os ' + lista.length + ' mais recentes)' : ''), busca: st.termBusca || '', buscar: (e) => this.setState({ termBusca: e && e.target ? e.target.value : '' }), quemVazio: f.length ? 'display: none' : 'display: block; padding: 8px 0; font-size: 12.5px; color: #8F8B85' }; })(),
      copiarRotulo: st.copiado ? 'Copiado' : 'Copiar texto sem formatação',
      copiadoTexto: st.copiado ? 'Texto puro na área de transferência. Cole em "Criar nova versão".' : '',
    };
    const proxV = 'v' + (parseInt(termos[0].v.slice(1), 10) + 1);
    const novo = { v: proxV, form: st.novoPasso === 'form', confirma: st.novoPasso === 'confirma' };

    // ---------- Avaliações ----------
    const AVS = [
      [5, 'play', 'Profissional · Salvador', '04/12', 'Recebi o pagamento da fase no dia seguinte à confirmação. Passa muita segurança.'],
      [5, 'app', 'Cliente · Lauro de Freitas', '03/12', 'A IA montou o orçamento em poucos minutos e o profissional aceitou do jeito que estava.'],
      [4, 'play', 'Profissional · Camaçari', '01/12', 'Gostei, mas a habilitação pede muito documento de uma vez.'],
      [5, 'app', 'Cliente · Salvador', '29/11', 'Achei o eletricista em menos de uma hora.'],
      [3, 'apple', 'Cliente · Salvador', '27/11', 'O chat às vezes demora para atualizar.'],
      [5, 'app', 'Profissional · Simões Filho', '25/11', 'As propostas chegam prontas, só reviso e mando.'],
      [4, 'play', 'Cliente · Salvador', '22/11', 'Bom, mas queria ver mais fotos dos trabalhos antes de contratar.'],
      [2, 'app', 'Cliente · Candeias', '20/11', 'Não recebi aviso quando o profissional respondeu.'],
    ];
    const fil = AVS.filter(([n]) => st.fEst === 'todas' || n === Number(st.fEst));
    const soma = AVS.reduce((s, a) => s + a[0], 0);
    const maxQ = Math.max(...[5, 4, 3, 2, 1].map((n) => AVS.filter((a) => a[0] === n).length));
    const nFil = st.fEst !== 'todas' ? 1 : 0;
    const pill = (on) => 'border: 0; cursor: pointer; padding: 7px 12px; border-radius: 9px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (on ? 'background: #F3EFD9; color: #141413' : 'background: rgba(255,255,255,0.06); color: #CFCAC2');
    const avd = {
      media: (soma / AVS.length).toFixed(1).replace('.', ','),
      total: AVS.length + ' avaliações',
      origens: 'Feitas no app',
      barras: [5, 4, 3, 2, 1].map((n) => { const q = AVS.filter((a) => a[0] === n).length; return { n: String(n), q: String(q), estilo: 'display: block; height: 100%; border-radius: 3px; background: #F5B84B; width: ' + Math.round((q / maxQ) * 100) + '%' }; }),
      mostrando: fil.length === AVS.length ? '' : '· ' + fil.length + ' de ' + AVS.length,
      filtroTexto: nFil ? 'Filtro · ' + nFil : 'Filtrar',
      filtroBtn: 'border: 0; cursor: pointer; display: inline-flex; gap: 7px; align-items: center; padding: 9px 14px; border-radius: 11px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (nFil || st.filtroAberto ? 'background: #F3EFD9; color: #141413' : 'background: rgba(255,255,255,0.06); color: #CFCAC2'),
      fEst: ['todas', '5', '4', '3', '2', '1'].map((k) => ({ label: k === 'todas' ? 'Todas' : k + ' ★', estilo: pill(st.fEst === k), pick: go({ fEst: k }) })),
      cards: fil.map(([n, o, quem, data, texto]) => ({ estrelas: '★'.repeat(n), vazias: '★'.repeat(5 - n), quem, data, texto })),
      vazio: fil.length === 0,
    };
    const textos = [{ b: 'Aviso de pagamento protegido' }, { b: 'Texto da tela de habilitação' }];

    // ---------- Indicações ----------
    const IEST = { link: ['Link gerado', '#7AA7FF'], codigo: ['Código gerado', '#C4A7FF'], usado: ['Usado no cadastro', '#7EE0B0'] };
    const IND = [
      ['Carlos M.', 'Eletricista', 'link', 'arqdoor.com/i/CARLOS12', '05/12', 0, null],
      ['Juliana R.', 'Arquiteta', 'codigo', 'JULI-4821', '05/12', 0, null],
      ['Marcos T.', 'Pedreiro', 'usado', 'MARCOS7', '02/12', 2, ['qualified', 42.5, 170]],
      ['Ana P.', 'Pintora', 'link', 'arqdoor.com/i/ANAP33', '01/12', 0, null],
      ['Roberto S.', 'Encanador', 'usado', 'arqdoor.com/i/ROBS90', '28/11', 1, ['registered', 0, 0]],
      ['Fernanda L.', 'Engenheira', 'codigo', 'FERL-1170', '26/11', 0, ['void', 0, 0]],
    ];
    const formaDe = (r) => (r.indexOf('arqdoor.com') === 0 ? 'link' : 'codigo');
    const indLinhas = IND.filter((r) => st.indFil === 'todos' || formaDe(r[3]) === st.indFil);
    const ind = {
      filtros: [['todos', 'Todos'], ['link', 'Link'], ['codigo', 'Código']].map(([k, l]) => ({ label: l, on: String(st.indFil === k), estilo: seg(st.indFil === k), pick: go({ indFil: k }) })),
      // recompensa: Referral.js (registered, qualified, paid, void); "Marcar como paga" em routerAdmin.js:232-238
      linhas: indLinhas.map(([nome, prof, e, ref, data, cad, r0]) => { const pago = (st.indPago || {})[ref]; const r = r0 ? (pago ? ['paid', r0[1], r0[2]] : r0) : null; const conf = st.indConf === ref;
        const RST = { registered: ['Cadastrou', '#9A9792'], qualified: ['A pagar', '#F5B84B'], paid: ['Paga', '#7EE0B0'], void: ['Anulada', '#F87171'] };
        const brlI = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
        return { nome, prof, ref, data, cad: String(cad), ini: ini(nome), avEstilo: av('#7AA7FF'), estado: IEST[e][0], seloEstilo: selo(IEST[e][1]),
          rec: r ? RST[r[0]][0] + (r[1] ? ' · ' + brlI(r[1]) : '') : '—', recEstilo: r ? 'font-size: 12.5px; font-weight: 700; color: ' + RST[r[0]][1] : 'font-size: 12.5px; color: #6F6C67',
          recSub: r && r[2] ? 'da taxa de ' + brlI(r[2]) + (pago ? ' · paga ' + pago : '') : r && r[0] === 'registered' ? 'indicado ainda não fechou' : r && r[0] === 'void' ? 'conta saiu dos dados' : '',
          podePagar: !!(r && r[0] === 'qualified'), pagarTxt: conf ? 'Tem certeza? Sim, paga' : 'Marcar como paga',
          pagarEstilo: 'height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (conf ? 'background: #E8611A; color: #141413' : 'background: rgba(255,255,255,0.06); color: #D9D5CE'),
          pagar: conf ? () => this.setState({ indPago: { ...(st.indPago || {}), [ref]: 'agora' }, indConf: null, aviso: 'Recompensa de ' + nome + ' marcada como paga. O pagamento em si é feito fora do sistema.' }) : () => this.setState({ indConf: ref }) }; }),
    };

    // ---------- Auditoria e erros ----------
    const AREA = { ia: ['IA', '#C4A7FF'], pessoas: ['Pessoas', '#7AA7FF'], negocios: ['Negócios', '#7EE0B0'], sistema: ['Sistema', '#F3EFD9'], fin: ['Financeiro', '#F5B84B'] };
    const AUD = [
      ['hoje 10:02', 'Rafael ligou o Teste sem conta', 'ia'],
      ['hoje 09:41', 'Rafael aprovou a verificação de um eletricista', 'pessoas'],
      ['hoje 08:15', 'Revisor recusou documento de habilitação', 'pessoas'],
      ['ontem 18:40', 'Rafael tirou dos dados a conta PH #65', 'pessoas'],
      ['ontem 17:22', 'Rafael registrou repasse manual de uma fase', 'fin'],
      ['ontem 15:03', 'Vitor trocou o modelo da IA do orçamento', 'ia'],
      ['ontem 11:30', 'Rafael mudou um profissional para Fora do match', 'negocios'],
      ['04/12 19:12', 'Rafael enviou convite para a equipe', 'sistema'],
      ['04/12 16:48', 'Rafael registrou estorno parcial de uma fase', 'fin'],
      ['03/12 21:05', 'Rafael publicou ajuste da IA da proposta', 'ia'],
      ['03/12 14:20', 'Revisor aprovou a verificação de uma pintora', 'pessoas'],
      ['02/12 10:10', 'Vitor ligou o push no Android', 'sistema'],
      ['01/12 18:33', 'Rafael decidiu uma reclamação de fase', 'negocios'],
      ['01/12 09:02', 'Rafael mudou a taxa mínima para R$ 25', 'fin'],
      ['30/11 16:44', 'Rafael desligou a IA de resumo do chat', 'ia'],
      ['29/11 11:18', 'Revisor pediu reenvio de documento', 'pessoas'],
      ['28/11 20:00', 'Rafael publicou os termos v4', 'sistema'],
      ['27/11 13:37', 'Vitor criou a chave de API Claude · principal', 'ia'],
      ['26/11 10:05', 'Rafael pausou um profissional no match', 'negocios'],
      ['25/11 17:50', 'Rafael registrou repasse manual de uma fase', 'fin'],
    ];
    const ESEV = { aberto: ['Aberto', '#F5B84B'], grave: ['Grave', '#FF9B8A'], ok: ['Resolvido', '#7EE0B0'] };
    const ERR = [
      ['hoje 10:20', '/message/conversation/:id · 401 sessão expirada · 11x', 'aberto'],
      ['hoje 09:58', '/demands/invited · falha de rede · 1x', 'aberto'],
      ['hoje 07:31', '/payments/checkout · tempo esgotado no Pix · 2x', 'grave'],
      ['ontem 22:14', '/profile/photo · imagem acima de 10 MB · 3x', 'aberto'],
      ['ontem 19:02', '/ai/proposta · resposta vazia da IA · 1x', 'aberto'],
      ['ontem 14:45', '/auth/login · senha incorreta repetida · 6x', 'aberto'],
      ['04/12 21:30', '/contracts/:id/phases · fase sem grupo · 1x', 'grave'],
      ['04/12 12:12', '/notifications/push · token inválido · 4x', 'ok'],
      ['03/12 18:00', '/ai/orcamento/conversa · loop no anexo', 'ok'],
      ['03/12 09:47', '/habilitacao/upload · PDF corrompido · 1x', 'ok'],
      ['02/12 16:25', '/message/send · mensagem duplicada · 2x', 'ok'],
      ['01/12 11:11', '/demands/public · filtro de cidade vazio · 5x', 'ok'],
      ['30/11 20:40', '/payments/webhook · assinatura inválida · 1x', 'ok'],
      ['29/11 08:30', '/auth/refresh · token expirado · 9x', 'ok'],
      ['27/11 15:15', '/profile/update · CEP não encontrado · 2x', 'ok'],
      ['25/11 13:03', '/ai/match · sem profissionais no raio · 3x', 'ok'],
    ];
    const ehErro = sec === 'erros';
    const linhaAud = ([a, b, k]) => ({ a, b, c: AREA[k][0], seloEstilo: selo(AREA[k][1]) });
    const errX = st.errX || {};
    const linhaErr = ([a, b, k0]) => { const k = (errX[a + b] || {}).estado || k0; return { a, b, c: ESEV[k][0], seloEstilo: selo(ESEV[k][1]) }; };
    const fonte = ehErro ? ERR : AUD;
    const mapa = ehErro ? ESEV : AREA;
    const paraLinha = ehErro ? linhaErr : linhaAud;
    const linhaBase = 'width: 100%; display: flex; gap: 12px; align-items: center; padding: 12px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.06); background: transparent; color: inherit; font-family: inherit; font-size: 13px; text-align: left; ';
    const log = { recentes: fonte.slice(0, 10).map((r) => ({ ...paraLinha(r), abrir: ehErro ? () => this.setState({ errAb: r[0] + r[1], errEd: null }) : () => {}, linhaEstilo: linhaBase + (ehErro ? 'cursor: pointer' : 'cursor: default') })), botao: 'Ver histórico completo · ' + fonte.length + (ehErro ? ' erros' : ' registros') };
    const busca = st.histBusca.trim().toLowerCase();
    const histRows = fonte.filter((r) => (st.histFil === 'todos' || r[2] === st.histFil) && (!busca || (r[0] + ' ' + r[1] + ' ' + mapa[r[2]][0]).toLowerCase().includes(busca)));
    const POR = 10;
    const nPag = Math.max(1, Math.ceil(histRows.length / POR));
    const pg = Math.min(st.histPag || 0, nPag - 1);
    const seta = (on) => 'border: 0; width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; ' + (on ? 'cursor: pointer; background: rgba(255,255,255,0.1); color: #F4F2EE' : 'cursor: default; background: rgba(255,255,255,0.03); color: #4F4C48');
    const hist = {
      titulo: ehErro ? 'Histórico de erros' : 'Histórico de auditoria',
      conta: histRows.length + ' de ' + fonte.length,
      filtros: [['todos', 'Todos']].concat(Object.keys(mapa).map((k) => [k, mapa[k][0]])).map(([k, l]) => ({ label: l, on: String(st.histFil === k), estilo: seg(st.histFil === k), pick: go({ histFil: k, histPag: 0 }) })),
      linhas: histRows.slice(pg * POR, pg * POR + POR).map(paraLinha),
      vazio: histRows.length === 0,
      faixa: histRows.length ? (pg * POR + 1) + '–' + Math.min(histRows.length, pg * POR + POR) + ' de ' + histRows.length : '',
      pagina: (pg + 1) + ' / ' + nPag,
      semAntes: pg === 0, semDepois: pg >= nPag - 1,
      antesEstilo: seta(pg > 0), depoisEstilo: seta(pg < nPag - 1),
      antes: () => { if (pg > 0) this.setState({ histPag: pg - 1 }); },
      depois: () => { if (pg < nPag - 1) this.setState({ histPag: pg + 1 }); },
    };

    // ---------- Impulsionamento (padrão): services/impulsionamento/regras.js ----------
    const brlS = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    const numS = (v) => (Math.round(v * 100) / 100).toLocaleString('pt-BR');
    const lerN = (s) => { const t = String(s == null ? '' : s).trim().replace(/\./g, '').replace(',', '.'); return t === '' ? NaN : Number(t); };
    const IMP0 = { faixas: [[1000, 0.5], [2500, 1], [5000, 2], [10000, 3], [20000, 4], [null, 5]], base: 50, teto: 100, geral: 1, porReclamacao: 1, porReembolso: 3, porCliente: 2, bonusMax: 20, lancAte: '30/04/2027' };
    const impVers = st.impVers || [{ v: 'v1', motivo: 'Valores iniciais do lançamento', por: 'Rafael', quando: '03/12/2026', cfg: IMP0 }];
    const impCfg = impVers[0].cfg;
    const CAMPOS = [['base', 'Base inicial de quem entra'], ['teto', 'Teto de pontos'], ['geral', 'Multiplicador geral'], ['porReclamacao', 'Perde por reclamação'], ['porReembolso', 'Perde por reembolso'], ['porCliente', 'Bônus de lançamento por cliente'], ['bonusMax', 'Bônus de lançamento máximo'], ['lancAte', 'Bônus de lançamento vale até']];
    const impEd = st.impEd || { faixas: impCfg.faixas.map(([l, p]) => [l == null ? '' : String(l), numS(p)]), campos: Object.fromEntries(CAMPOS.map(([k]) => [k, k === 'lancAte' ? impCfg[k] : numS(impCfg[k])])) };
    const edF = impEd.faixas.map(([l, p], i) => [i === impEd.faixas.length - 1 ? null : lerN(l), lerN(p)]);
    const edC = Object.fromEntries(CAMPOS.map(([k]) => [k, k === 'lancAte' ? impEd.campos[k].trim() : lerN(impEd.campos[k])]));
    const impValido = edF.every(([l, p], i) => !isNaN(p) && p >= 0 && p <= 100 && (l == null || (l > 0 && Number.isInteger(l) && (i === 0 || l > edF[i - 1][0]))))
      && CAMPOS.every(([k]) => k === 'lancAte' ? /^\d{2}\/\d{2}\/\d{4}$/.test(edC[k]) : !isNaN(edC[k]) && edC[k] >= 0) && edC.base <= edC.teto;
    const impNovo = { faixas: edF, ...edC };
    const impMudou = JSON.stringify(impNovo) !== JSON.stringify(impCfg);
    const impOk = impValido && impMudou && (st.impMot || '').trim().length >= 5;
    const muda = (fn) => { const n = { faixas: impEd.faixas.map((r) => r.slice()), campos: { ...impEd.campos } }; fn(n); this.setState({ impEd: n, impConf: false, aviso: '' }); };
    const inB = 'height: 32px; box-sizing: border-box; padding: 0 10px; border: 0; outline: 0; border-radius: 9px; background: rgba(255,255,255,0.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12); color: #F4F2EE; font-family: inherit; font-size: 13px; font-weight: 700';
    const imp = {
      faixas: impEd.faixas.map((r, i, arr) => { const ult = i === arr.length - 1; const ant = i ? lerN(arr[i - 1][0]) : NaN; return {
        prefixo: ult ? 'acima de' : 'até R$', editaLimite: !ult, limite: r[0], digitaLimite: (e) => muda((n) => { n.faixas[i][0] = e.target.value; }), inLimite: inB + '; width: 120px',
        texto: ult ? (isNaN(ant) ? '—' : brlS(ant)) : (i && !isNaN(ant) ? 'a partir de ' + brlS(ant + 1) : ''), textoEstilo: ult ? 'color: #D9D5CE' : 'font-size: 11.5px; color: #77736E',
        pts: r[1], digitaPts: (e) => muda((n) => { n.faixas[i][1] = e.target.value; }), inPts: inB + '; width: 90px; text-align: right',
        tirarEstilo: ult || arr.length <= 2 ? 'display: none' : 'width: 26px; height: 26px; border-radius: 7px; border: 0; background: rgba(255,255,255,0.05); color: #8F8B85; font-size: 12px; cursor: pointer',
        tirar: () => muda((n) => { n.faixas.splice(i, 1); }) }; }),
      addFaixa: () => muda((n) => { const p = n.faixas.length > 1 ? lerN(n.faixas[n.faixas.length - 2][0]) : 0; n.faixas.splice(n.faixas.length - 1, 0, [String((isNaN(p) ? 0 : p) + 10000), '']); }),
      campos: CAMPOS.map(([k, label]) => ({ label, valor: impEd.campos[k], digita: (e) => muda((n) => { n.campos[k] = e.target.value; }) })),
      motivo: st.impMot || '', digitaMotivo: (e) => this.setState({ impMot: e.target.value, impConf: false }),
      falta: !impValido ? 'Confira: limites em ordem crescente, números válidos e data dd/mm/aaaa' : !impMudou ? 'Sem mudanças' : !impOk ? 'Escreva o motivo' : st.impConf ? 'Muda para todos que seguem o padrão. Perfis com faixas próprias não mudam.' : '',
      descartarEstilo: impMudou ? 'height: 36px; padding: 0 14px; border-radius: 10px; border: 0; background: rgba(255,255,255,0.06); color: #D9D5CE; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer' : 'display: none',
      descartar: go({ impEd: null, impMot: '', impConf: false }),
      trava: String(!impOk), salvarTxt: st.impConf ? 'Tem certeza? Sim, publicar' : 'Salvar nova versão',
      salvarEstilo: 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (impOk ? 'cursor: pointer; background: #E8611A; color: #FFFFFF' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
      salvar: () => { if (!impOk) return; if (!st.impConf) return this.setState({ impConf: true }); const v = 'v' + (impVers.length + 1);
        this.setState({ impVers: [{ v, motivo: st.impMot.trim(), por: 'Rafael', quando: '06/12/2026', cfg: impNovo }].concat(impVers), impEd: null, impMot: '', impConf: false, aviso: 'Impulsionamento ' + v + ' publicado. Vale para as próximas fases aprovadas de quem segue o padrão.' }); },
      versoes: impVers.map((x, i) => ({ v: x.v, motivo: x.motivo, sub: x.quando + ' · ' + x.por + (i === 0 ? ' · vigente' : ''), seloEstilo: selo(i === 0 ? '#7EE0B0' : '#8F8B85') })),
    };

    // ---------- Taxa da plataforma ----------
    const txVers = st.txVers || [{ v: 'v1', pct: 5, piso: 25, teto: null, motivo: 'Taxa do lançamento', por: 'Rafael', quando: '03/12/2026' }];
    const txAt = txVers[0];
    const brl2 = (v) => 'R$ ' + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const txEd = st.txEd || { pct: numS(txAt.pct), piso: numS(txAt.piso), teto: txAt.teto == null ? '' : numS(txAt.teto) };
    const txPct = lerN(txEd.pct), txPiso = lerN(txEd.piso), txTeto = String(txEd.teto).trim() === '' ? null : lerN(txEd.teto);
    const txValido = !isNaN(txPct) && txPct >= 0 && txPct <= 30 && !isNaN(txPiso) && txPiso >= 0 && (txTeto == null || (!isNaN(txTeto) && txTeto >= txPiso));
    const txMudou = txValido && (txPct !== txAt.pct || txPiso !== txAt.piso || txTeto !== txAt.teto);
    const txOk = !!st.txLib && txMudou && (st.txMot || '').trim().length >= 5;
    const txMuda = (k, v) => this.setState({ txEd: { ...txEd, [k]: v }, txConf: false, aviso: '' });
    const txP = txValido ? txPct : txAt.pct, txF = txValido ? txPiso : txAt.piso, txT = txValido ? txTeto : txAt.teto;
    const txCalc = (v) => { const b = v * txP / 100; return b < txF ? [txF, 'vale o piso'] : txT != null && b > txT ? [txT, 'vale o teto'] : [b, numS(txP) + '% do valor']; };
    const lib = !!st.txLib;
    const tx = {
      liberado: lib,
      campos: [['pct', 'Taxa (%)', 'Sobre o valor de cada fase paga', (x) => numS(x.pct) + '%'], ['piso', 'Piso por fase (R$)', 'Se o percentual der menos, vale o piso', (x) => brl2(x.piso)], ['teto', 'Teto por fase (R$)', 'Se o percentual der mais, vale o teto. Vazio = sem teto', (x) => x.teto == null ? 'Sem teto' : brl2(x.teto)]]
        .map(([k, label, dica, fmt]) => ({ label, dica, valor: txEd[k], vazio: k === 'teto' ? 'Sem teto' : '', mostra: fmt(txAt), digita: (e) => txMuda(k, e.target.value) })),
      travadoEstilo: lib ? 'display: none' : 'height: 34px; display: flex; align-items: center; font-size: 16px; font-weight: 800; color: #F4F2EE',
      cadeado: lib ? 'M7 11V7a5 5 0 0 1 9.9-1M5 11h14v10H5z' : 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',
      travaFaixa: 'display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: ' + (lib ? 'rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.25)' : 'rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)'),
      travaTexto: lib ? 'Alteração liberada. Mude os valores, escreva o motivo e publique.' : 'A taxa está travada para evitar mudança sem querer.',
      liberarEstilo: lib ? 'display: none' : 'height: 34px; padding: 0 14px; border-radius: 10px; border: 0; background: #F3EFD9; color: #141413; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer',
      liberar: () => this.setState({ txLib: true, txEd: null, txMot: '', txConf: false, aviso: '' }),
      edicaoEstilo: lib ? 'display: flex; flex-direction: column; gap: 10px' : 'display: none',
      simula: [200, 500, 1000, 5000, 20000].map((v) => { const [t, regra] = txCalc(v); return { valor: brl2(v), regra, taxa: brl2(t), recebe: 'profissional recebe ' + brl2(Math.max(v - t, 0)) }; }),
      motivo: st.txMot || '', digitaMotivo: (e) => this.setState({ txMot: e.target.value, txConf: false }),
      falta: !txValido ? 'Confira: taxa entre 0 e 30%, piso em reais e teto maior ou igual ao piso' : !txMudou ? 'Sem mudanças' : !txOk ? 'Escreva o motivo' : st.txConf ? 'Vale só para propostas criadas depois de publicar. Contratos já aceitos mantêm a taxa da época.' : '',
      descartarEstilo: 'height: 36px; padding: 0 14px; border-radius: 10px; border: 0; background: rgba(255,255,255,0.06); color: #D9D5CE; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer',
      descartar: go({ txEd: null, txMot: '', txConf: false, txLib: false }),
      trava: String(!txOk), salvarTxt: st.txConf ? 'Tem certeza? Sim, publicar' : 'Salvar nova taxa',
      salvarEstilo: 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (txOk ? 'cursor: pointer; background: #E8611A; color: #FFFFFF' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
      salvar: () => { if (!txOk) return; if (!st.txConf) return this.setState({ txConf: true }); const v = 'v' + (txVers.length + 1);
        this.setState({ txVers: [{ v, pct: txPct, piso: txPiso, teto: txTeto, motivo: st.txMot.trim(), por: 'Rafael', quando: '07/12/2026' }].concat(txVers), txEd: null, txMot: '', txConf: false, txLib: false, aviso: 'Taxa ' + v + ' publicada. Vale para as próximas propostas.' }); },
      versoes: txVers.map((x, i) => ({ v: x.v, regra: numS(x.pct) + '% · ' + brl2(x.piso).replace(',00', '') + ' a ' + (x.teto == null ? 'sem teto' : brl2(x.teto).replace(',00', '')), motivo: x.motivo, sub: x.quando + ' · ' + x.por + (i === 0 ? ' · vigente' : ''), vEstilo: 'width: 34px; font-size: 12.5px; font-weight: 800; color: ' + (i === 0 ? '#7EE0B0' : '#8F8B85') })),
    };

    // ---------- Documentos do sistema: SINAPI ----------
    const btnS = (on, cor) => 'height: 34px; padding: 0 12px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px; ' + (on ? 'cursor: pointer; background: ' + (cor || 'rgba(255,255,255,0.07)') + '; color: ' + (cor ? '#141413' : '#EDEBE7') : 'cursor: default; background: rgba(255,255,255,0.04); color: #6F6C67');
    const SN0 = [{ id: 's2', mes: '10/2026', st: 'ativa', quando: '05/11/2026', por: 'Rafael', itens: 4812 }, { id: 's1', mes: '09/2026', st: 'anterior', quando: '04/10/2026', por: 'Rafael', itens: 4790 }];
    const snV = st.snV || SN0;
    const SN_ST = { ativa: ['Ativa: a IA usa esta', '#7EE0B0'], anterior: ['Versão anterior, guardada', '#8F8B85'], lida: ['Lida: falta checar', '#F5B84B'], checada: ['Checada: pode ativar', '#7AA7FF'], falhou: ['Não deu para ler', '#F87171'], guardada: ['Guardada', '#6F6C67'] };
    const snAtiva = snV.find((x) => x.st === 'ativa');
    const snAnt = snV.find((x) => x.st === 'anterior');
    const snSet = (fn) => this.setState({ snV: fn(snV.map((x) => ({ ...x }))), aviso: '' });
    const snMesOk = /^(0[1-9]|1[0-2])\/20\d{2}$/.test((st.snMes || '').trim());
    const snPode = snMesOk && !!st.snArq;
    const SN_TAB = [['87263', 'Revestimento cerâmico para paredes internas, placas de 33x45 cm', 'm²', 68.4], ['87265', 'Revestimento cerâmico para piso, placas de 45x45 cm', 'm²', 61.9], ['97633', 'Demolição de revestimento cerâmico, de forma manual', 'm²', 17.2], ['88489', 'Aplicação manual de pintura com tinta látex acrílica em paredes, duas demãos', 'm²', 18.75], ['86931', 'Vaso sanitário sifonado com caixa acoplada, louça branca', 'un', 512.3], ['98557', 'Impermeabilização de superfície com manta asfáltica, uma camada', 'm²', 94.6]];
    const snQ = (st.snBusca || '').trim().toLowerCase();
    const snPal = snQ.split(/\s+/).filter((w) => w.length > 3).map((w) => w.replace(/s$/, ''));
    const snAch = snQ.length < 3 ? [] : SN_TAB.filter(([, d]) => snPal.some((w) => d.toLowerCase().includes(w) || (w.startsWith('azulej') && d.includes('cerâmico')) || (w.startsWith('banheir') && /cerâmico|sanitário|impermeab/.test(d))));
    const sn = {
      ativaTxt: snAtiva ? 'Ativa: ' + snAtiva.mes : 'Nenhuma ativa', ativaEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + (snAtiva ? '#7EE0B0' : '#F87171'),
      mes: st.snMes || '', digitaMes: (e) => this.setState({ snMes: e.target.value }),
      arquivo: st.snArq || 'Anexar arquivo do SINAPI (.zip ou .xlsx)',
      escolher: () => this.setState({ snArq: 'SINAPI_Ref_Insumos_Composicoes_SP_' + ((st.snMes || '11/2026').replace(/(\d{2})\/(\d{4})/, '$2$1')) + '.zip' }),
      escolherEstilo: 'height: 36px; padding: 0 14px; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; border: 1px dashed ' + (st.snArq ? 'rgba(126,224,176,0.5); background: rgba(126,224,176,0.06); color: #A9EBCB' : 'rgba(255,255,255,0.2); background: transparent; color: #D9D5CE'),
      enviarEstilo: btnS(snPode, '#F3EFD9'),
      enviar: () => { if (!snPode) return; this.setState({ snV: [{ id: 's' + (snV.length + 1), mes: st.snMes.trim(), st: 'lida', quando: '07/12/2026', por: 'Rafael', itens: 4836 }].concat(snV), snMes: '', snArq: null, aviso: 'Arquivo recebido e lido. Agora rode a checagem antes de ativar.' }); },
      dica: !snMesOk ? 'Escreva o mês de referência no formato mm/aaaa e anexe o arquivo baixado da Caixa.' : !st.snArq ? 'Agora anexe o arquivo.' : 'Pronto para enviar. Depois de lido, rode a checagem e ative.',
      versoes: snV.map((x) => ({ mes: x.mes, st: SN_ST[x.st][0], stEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + SN_ST[x.st][1], sub: x.itens.toLocaleString('pt-BR') + ' itens · enviada em ' + x.quando + ' por ' + x.por,
        checarEstilo: x.st === 'lida' ? btnS(true) : 'display: none', checar: () => snSet((l) => l.map((y) => y.id === x.id ? { ...y, st: 'checada' } : y)),
        ativarEstilo: x.st === 'checada' ? btnS(true, '#F3EFD9') : 'display: none',
        ativar: () => snSet((l) => l.map((y) => y.id === x.id ? { ...y, st: 'ativa' } : y.st === 'ativa' ? { ...y, st: 'anterior' } : y.st === 'anterior' ? { ...y, st: 'guardada' } : y)) })),
      voltarEstilo: snAnt ? 'align-self: flex-start; margin-top: 6px; height: 32px; padding: 0 12px; border-radius: 9px; border: 0; background: rgba(255,255,255,0.06); color: #EDEBE7; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer' : 'display: none',
      voltarTxt: snAnt ? 'Voltar para ' + snAnt.mes + ' (a atual fica guardada)' : '',
      voltar: () => snSet((l) => l.map((y) => y.st === 'ativa' ? { ...y, st: 'anterior' } : y.id === (snAnt || {}).id ? { ...y, st: 'ativa' } : y)),
      busca: st.snBusca || '', digitaBusca: (e) => this.setState({ snBusca: e.target.value }),
      achados: snAch.map(([cod, desc, un, p]) => ({ cod, desc, un, preco: 'R$ ' + p.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) })),
      semAchado: snQ.length < 3 ? 'Digite um serviço para ver o preço de referência.' : snAch.length ? '' : 'Nada encontrado na versão ativa.',
      semAchadoEstilo: snQ.length >= 3 && snAch.length ? 'display: none' : 'font-size: 12px; color: #8F8B85',
    };

    // ---------- Algoritmo do match ----------
    const AL_PAD = { regras: { max_sugestoes: 6, por_grupo: 3, limite_chamados: 3, max_chamadas_semana: 8, n_candidatos_ia: 20, margem_bonus_ia: 6, limiar_selo_ia: 2.5, espera_pedidos_s: 40, timeout_ia_escolha_s: 30, avisos_combina_por_dia: 3, historico_min_contratos: 6, peso_historico: 0.3, vagas_diversidade: 1, piso_cliente: 55, teto_cliente: 98.5 },
      palpite: { esp1: 2.1758, esp2: 1, esp3: 0.3316, fora_area: 0.08, evita: 0.2, fora_raio: 0.3776, preco_alto: 0.4011, preco_limite: 1.4013, nota_k: 1.5, dist_k: 0.03, selo: 1.1429, base: 0.03 },
      preco: { peso_cliente: 0.5, tolerancia: 0.15, muito_abaixo: 0.3333, peso_nota: 0.3, fator_servico_pequeno: 1.5, orcamento_bem_acima: 2, limite_servico_pequeno_dias: 2 },
      intencao: { estagio0: 0.5, estagio1: 1, estagio2: 1.57, so_orcando: 0.4, cartao: 1.3, data_sim: 1.3, data_nao: 0.85, limite_ok: 1.0875, limite_baixo: 0.9, corte_fraco: 0.9064 }, exigir_selo: false };
    const AL_LIM = { max_sugestoes: [1, 12], por_grupo: [1, 12], limite_chamados: [1, 12], max_chamadas_semana: [1, 200], piso_cliente: [1, 99], teto_cliente: [2, 100], n_candidatos_ia: [5, 80], margem_bonus_ia: [0, 10], limiar_selo_ia: [0, 10], espera_pedidos_s: [0, 600], timeout_ia_escolha_s: [5, 60], avisos_combina_por_dia: [0, 20], historico_min_contratos: [1, 100], peso_historico: [0, 3], vagas_diversidade: [0, 2],
      base: [0.001, 1], esp1: [0.01, 20], esp2: [0.01, 20], esp3: [0.01, 20], fora_area: [0.001, 5], evita: [0.001, 5], fora_raio: [0.001, 5], preco_alto: [0.001, 5], preco_limite: [1, 10], nota_k: [0, 5], dist_k: [0, 1], selo: [0.1, 10],
      peso_cliente: [0, 1], tolerancia: [0, 0.9], muito_abaixo: [0.01, 1], peso_nota: [0, 3], fator_servico_pequeno: [1, 3], limite_servico_pequeno_dias: [0.5, 10], orcamento_bem_acima: [1.1, 10] };
    ['estagio0', 'estagio1', 'estagio2', 'so_orcando', 'cartao', 'data_sim', 'data_nao', 'limite_ok', 'limite_baixo', 'corte_fraco'].forEach((k) => { AL_LIM[k] = [0.01, 10]; });
    const AL_INT = new Set(['max_sugestoes', 'por_grupo', 'limite_chamados', 'max_chamadas_semana', 'n_candidatos_ia', 'espera_pedidos_s', 'timeout_ia_escolha_s', 'avisos_combina_por_dia', 'historico_min_contratos', 'vagas_diversidade']);
    const AL_G = [
      ['Quem entra e quantos', 'Tamanho da lista e o limite de chamadas.', [['regras', 'max_sugestoes', 'Profissionais na lista', 'Quantos aparecem para o cliente, somando os dois grupos.'], ['regras', 'por_grupo', 'No grupo "os que mais combinam"', 'Os primeiros da lista; o resto vai para "outras opções".'], ['regras', 'limite_chamados', 'Chamados de uma vez', 'Quantos o cliente chama ao mesmo tempo, esperando resposta.'], ['regras', 'max_chamadas_semana', 'Chamadas por semana (por profissional)', 'A partir daqui ele fica lotado e sai das listas por 7 dias.']]],
      ['IA de escolha, selo e espera', 'Quanto a IA mexe na lista e quanto tempo ela tem.', [['regras', 'n_candidatos_ia', 'Candidatos que vão à IA', 'Mais candidatos custam mais e demoram mais.'], ['regras', 'margem_bonus_ia', 'Bônus máximo da IA (pontos de %)', 'O máximo que a IA soma à % do código. 0 desliga o bônus e o selo.'], ['regras', 'limiar_selo_ia', 'Bônus para o selo "Combina com seu perfil"', 'O selo aparece quando o bônus passa deste número.'], ['regras', 'espera_pedidos_s', 'Espera até a aba Pedidos (segundos)', 'O pedido só entra para os profissionais depois disto, já com a % final.'], ['regras', 'timeout_ia_escolha_s', 'Prazo da IA de escolha (segundos)', 'Se a IA passar disto, a lista sai pela regra do código, sem bônus nem selo.'], ['regras', 'avisos_combina_por_dia', 'Avisos "combina com você" por dia', 'Quantos avisos no celular cada profissional recebe por dia.']]],
      ['Histórico e diversidade', 'Quanto pesa o que o profissional já fez e quem ganha vaga de novato.', [['regras', 'historico_min_contratos', 'Contratos concluídos para o histórico pesar', 'Abaixo disto o histórico não conta e a nota fica neutra.'], ['regras', 'peso_historico', 'Peso do histórico no encaixe', 'Quanto a nota de afinidade mexe na ordem e no percentual.'], ['regras', 'vagas_diversidade', 'Vagas de diversidade na lista', 'Quantas das últimas posições vão para quem aparece pouco.']]],
      ['Percentual que o cliente vê', 'A faixa da compatibilidade mostrada no app.', [['regras', 'piso_cliente', 'Mínimo mostrado (%)', 'O que vê quem combina menos entre os que passaram.'], ['regras', 'teto_cliente', 'Máximo mostrado (%)', 'O que vê o melhor encaixe possível.']]],
      ['Pesos do encaixe', 'O que conta para ordenar os profissionais.', [['palpite', 'esp1', 'Profissão principal do pedido', 'Tem a primeira profissão do pedido no cadastro.'], ['palpite', 'esp2', 'Outra profissão do pedido', 'Tem uma das outras profissões do pedido.'], ['palpite', 'esp3', 'Só os serviços do perfil batem', 'A profissão não bate, mas os serviços que ele descreveu sim.'], ['palpite', 'fora_area', 'Fora da área', 'Fica para a chance do painel.'], ['palpite', 'evita', 'Marcou que não faz o serviço', 'O "não faço" do perfil dele cruza com o pedido.'], ['palpite', 'fora_raio', 'Fora do raio dele', 'O pedido fica além do raio que ele atende.'], ['palpite', 'preco_alto', 'Preço mínimo alto', 'O preço mínimo dele passa do limite abaixo.'], ['palpite', 'preco_limite', 'Limite do preço (vezes o orçamento)', '1,4 = o mínimo dele passa de 1,4 vez o que o cliente pode pagar.'], ['palpite', 'nota_k', 'Força da nota', 'Cada ponto de nota acima de 4,25 multiplica a chance. 0 = nota não conta.'], ['palpite', 'dist_k', 'Peso da distância (por km)', '0,03 = perde cerca de 3% por km. 0 = distância não conta.'], ['palpite', 'selo', 'Selo de verificado', 'Quem passou pela verificação de documentos.'], ['palpite', 'base', 'Chance base (só o painel)', 'Ponto de partida da chance de fechar; não muda a ordem.']]],
      ['Preço (estimativa pelo SINAPI e pelo cliente)', 'Como o preço entra na conta.', [['preco', 'peso_cliente', 'Peso do orçamento do cliente na média', 'Quando o cliente oferece menos que o SINAPI, a estimativa é a média dos dois.'], ['preco', 'tolerancia', 'Tolerância do aviso (abaixo do mínimo)', '0,15 = só avisa quando a estimativa fica mais de 15% abaixo do mínimo do profissional.'], ['preco', 'muito_abaixo', 'Orçamento "muito abaixo" (fração do SINAPI)', 'Abaixo disto, a IA do pedido avisa o cliente.'], ['preco', 'peso_nota', 'Peso da nota de preço no encaixe', '0 = preço não conta.'], ['preco', 'fator_servico_pequeno', 'Fator de serviço pequeno (dias da diária)', 'Para quem cobra diária: reforma pequena rende menos que obra.'], ['preco', 'limite_servico_pequeno_dias', 'Limite do serviço pequeno (dias brutos)', 'Abaixo disto vale o fator de serviço pequeno.'], ['preco', 'orcamento_bem_acima', 'Orçamento bem acima da conta (vezes)', 'Só informação no painel.']]],
      ['Intenção do cliente (só a chance do painel)', 'Não muda a lista que o cliente vê.', [['intencao', 'estagio0', 'Só pesquisando', ''], ['intencao', 'estagio1', 'Comparando', ''], ['intencao', 'estagio2', 'Decidido', ''], ['intencao', 'so_orcando', 'Só orçando', ''], ['intencao', 'cartao', 'Tem pagamento salvo', ''], ['intencao', 'data_sim', 'Confirmou a data', ''], ['intencao', 'data_nao', 'Não confirmou a data', ''], ['intencao', 'limite_ok', 'Orçamento cobre a faixa', ''], ['intencao', 'limite_baixo', 'Orçamento abaixo da faixa', ''], ['intencao', 'corte_fraco', 'Corte de intenção fraca', 'Abaixo disto o painel chama a intenção de fraca.']]],
    ];
    const alClone = (c) => JSON.parse(JSON.stringify(c));
    const AL_V1 = alClone(AL_PAD); AL_V1.regras.espera_pedidos_s = 60;
    const alVers = st.alVers || [{ v: 'v2', motivo: 'Espera até a aba Pedidos de 60 para 40 segundos', por: 'Rafael', quando: '02/12/2026', cfg: AL_PAD }, { v: 'v1', motivo: 'Primeira versão salva', por: 'Rafael', quando: '25/11/2026', cfg: AL_V1 }];
    const alAt = alVers[0].cfg;
    const alEd = st.alEd || { campos: Object.fromEntries(AL_G.flatMap(([, , cs]) => cs.map(([g, k]) => [k, numS(alAt[g][k])]))), selo: alAt.exigir_selo };
    const alLib = !!st.alLib;
    const alNovo = alClone(alAt); let alRuim = 0;
    AL_G.forEach(([, , cs]) => cs.forEach(([g, k]) => { const n = lerN(alEd.campos[k]); const [a, b] = AL_LIM[k]; if (isNaN(n) || n < a || n > b || (AL_INT.has(k) && !Number.isInteger(n))) alRuim++; else alNovo[g][k] = n; }));
    alNovo.exigir_selo = alEd.selo;
    if (alNovo.regras.por_grupo > alNovo.regras.max_sugestoes || alNovo.regras.piso_cliente >= alNovo.regras.teto_cliente) alRuim++;
    const alMudou = JSON.stringify(alNovo) !== JSON.stringify(alAt);
    const alOk = alLib && !alRuim && alMudou && (st.alMot || '').trim().length >= 5;
    const alMuda = (k, v) => this.setState({ alEd: { ...alEd, campos: { ...alEd.campos, [k]: v } }, alConf: false, aviso: '' });
    const alCarrega = (cfg) => this.setState({ alLib: true, alConf: false, aviso: '', alEd: { campos: Object.fromEntries(AL_G.flatMap(([, , cs]) => cs.map(([g, k]) => [k, numS(cfg[g][k])]))), selo: cfg.exigir_selo } });
    const al = {
      liberado: alLib,
      travadoEstilo: alLib ? 'display: none' : 'height: 34px; display: flex; align-items: center; font-size: 16px; font-weight: 800; color: #F4F2EE',
      cadeado: alLib ? 'M7 11V7a5 5 0 0 1 9.9-1M5 11h14v10H5z' : 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',
      travaFaixa: 'display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: ' + (alLib ? 'rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.25)' : 'rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)'),
      travaTexto: alLib ? 'Alteração liberada. O que mudar fica em laranja; escreva o motivo e publique.' : 'Regras vigentes: ' + alVers[0].v + '. Travadas para evitar mudança sem querer.',
      liberarEstilo: alLib ? 'display: none' : 'height: 34px; padding: 0 14px; border-radius: 10px; border: 0; background: #F3EFD9; color: #141413; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer',
      liberar: () => this.setState({ alLib: true, alEd: null, alMot: '', alConf: false, aviso: '' }),
      grupos: AL_G.map(([titulo, dica, cs]) => ({ titulo, dica, campos: cs.map(([g, k, rotulo, ajuda]) => { const n = lerN(alEd.campos[k]); const [a, b] = AL_LIM[k]; const ruim = isNaN(n) || n < a || n > b || (AL_INT.has(k) && !Number.isInteger(n)); const mud = !ruim && n !== alAt[g][k];
        return { rotulo, ajuda, valor: alEd.campos[k], digita: (e) => alMuda(k, e.target.value), faixa: ruim ? 'Aceita de ' + numS(a) + ' a ' + numS(b) + (AL_INT.has(k) ? ', número inteiro' : '') : mud ? 'Antes: ' + numS(alAt[g][k]) : '',
          faixaEstilo: ruim ? 'font-size: 11.5px; font-weight: 600; color: #F87171' : mud ? 'font-size: 11.5px; font-weight: 600; color: #F4B48F' : 'display: none',
          caixa: 'display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 14px; background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px ' + (ruim ? 'rgba(248,113,113,0.5)' : mud ? 'rgba(232,97,26,0.5)' : 'rgba(255,255,255,0.07)') }; }) })),
      seloV: alEd.selo ? '✓' : '', alternaSelo: () => { if (alLib) this.setState({ alEd: { ...alEd, selo: !alEd.selo }, alConf: false }); },
      seloCaixa: 'display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 14px; border: 0; font-family: inherit; cursor: ' + (alLib ? 'pointer' : 'default') + '; background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px ' + (alEd.selo !== alAt.exigir_selo ? 'rgba(232,97,26,0.5)' : 'rgba(255,255,255,0.07)'),
      seloMarca: 'width: 22px; height: 22px; flex: none; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; color: #141413; background: ' + (alEd.selo ? '#F3EFD9' : 'transparent; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.3)'),
      edicaoEstilo: alLib ? 'display: flex; flex-direction: column; gap: 10px' : 'display: none',
      motivo: st.alMot || '', digitaMotivo: (e) => this.setState({ alMot: e.target.value, alConf: false }),
      falta: alRuim ? 'Confira os campos em vermelho. "No grupo" não pode passar da lista, e o mínimo mostrado fica abaixo do máximo.' : !alMudou ? 'Sem mudanças' : (st.alMot || '').trim().length < 5 ? 'Escreva o motivo' : st.alConf ? 'Vale para os próximos pedidos. Listas já entregues não mudam.' : '',
      fabrica: () => alCarrega(AL_PAD), descartar: go({ alEd: null, alMot: '', alConf: false, alLib: false }),
      trava: String(!alOk), salvarTxt: st.alConf ? 'Tem certeza? Sim, publicar' : 'Salvar nova versão',
      salvarEstilo: 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (alOk ? 'cursor: pointer; background: #E8611A; color: #FFFFFF' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
      salvar: () => { if (!alOk) return; if (!st.alConf) return this.setState({ alConf: true }); const v = 'v' + (alVers.length + 1);
        this.setState({ alVers: [{ v, motivo: st.alMot.trim(), por: 'Rafael', quando: '07/12/2026', cfg: alNovo }].concat(alVers), alEd: null, alMot: '', alConf: false, alLib: false, aviso: 'Algoritmo ' + v + ' publicado. Vale para os próximos pedidos.' }); },
      versoes: alVers.map((x, i) => ({ v: x.v, motivo: x.motivo, sub: x.quando + ' · ' + x.por + (i === 0 ? ' · vigente' : ''), vEstilo: 'width: 34px; font-size: 12.5px; font-weight: 800; color: ' + (i === 0 ? '#7EE0B0' : '#8F8B85'),
        restaurarEstilo: i === 0 ? 'display: none' : 'height: 32px; padding: 0 12px; border-radius: 9px; border: 0; background: rgba(255,255,255,0.06); color: #EDEBE7; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer',
        restaurar: () => { alCarrega(x.cfg); this.setState({ alMot: 'Restaurar ' + x.v }); } })),
    };

    // ---------- Seções ----------
    const abertos = ERR.filter((e) => e[2] !== 'ok').length;
    // ---------- Dispositivos da equipe ----------
    const DV_BASE = [
      ['v1', 'Rafael', 'Chrome no Mac', 'São Paulo, SP', 'agora', '12/10', true],
      ['v2', 'Rafael', 'Safari no iPhone', 'São Paulo, SP', 'hoje 07:10', '03/11', false],
      ['v3', 'Vitor', 'Chrome no Windows', 'Osasco, SP', 'ontem 22:40', '20/10', false],
      ['v4', 'Vitor', 'Firefox no Linux', 'Campinas, SP', '18/11', '18/11', false],
    ];
    const dvRev = st.dvRev || {}, dvAc = st.dvAc || null, dvMot = st.dvMot || '';
    const dv = {
      lista: DV_BASE.map(([id, quem, aparelho, onde, uso, desde, este]) => { const rev = dvRev[id]; const ab = dvAc && dvAc.id === id; const pode = dvMot.trim().length >= 5;
        return { quem, sigla: quem.slice(0, 2).toUpperCase(), aparelho, sub: onde + ' · último uso ' + uso + ' · confiável desde ' + desde, este: este ? 'Este aparelho' : '', esteEstilo: este ? 'font-size: 11.5px; font-weight: 800; color: #7EE0B0' : 'display: none',
          stTxt: rev ? 'Revogado ' + rev : 'Confiável', stEstilo: 'font-size: 12px; font-weight: 700; color: ' + (rev ? '#F87171' : '#7EE0B0'),
          podeRevogar: !rev && !este, revogar: () => this.setState({ dvAc: ab ? null : { id, conf: false }, dvMot: '' }), aberto: !!ab,
          mot: ab ? dvMot : '', digita: (e) => this.setState({ dvMot: e && e.target ? e.target.value : '', dvAc: { id, conf: false } }),
          confTxt: ab && dvAc.conf ? 'Tem certeza? Sim, revogar' : 'Revogar aparelho',
          confEstilo: 'height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 800; ' + (pode ? 'cursor: pointer; color: #141413; background: ' + (ab && dvAc.conf ? '#F87171' : '#F3EFD9') : 'cursor: not-allowed; color: #6F6C67; background: rgba(255,255,255,0.06)'),
          confirmar: () => { if (!pode) return; if (!dvAc.conf) { this.setState({ dvAc: { id, conf: true } }); return; } this.setState({ dvRev: { ...dvRev, [id]: 'agora' }, dvAc: null, dvMot: '', aviso: aparelho + ' de ' + quem + ' revogado. O próximo acesso desse aparelho pede o código por e-mail de novo.' }); },
          cancelar: () => this.setState({ dvAc: null, dvMot: '' }) }; }),
    };
    // ---------- Telemetria ----------
    const tmOn = st.tmOn === undefined ? false : st.tmOn, tmPed = st.tmPed || null, tmMot = st.tmMot || '';
    const TM_VIS = [['vs1', 'Visita de 05/12 · Alphaville, Barueri', 'Heitor Campos', 38], ['vs2', 'Visita de 04/12 · Vila Mariana, São Paulo', 'Diego Ramos', 22], ['vs3', 'Visita de 01/12 · Osasco', 'Paulo Mendes', 6]];
    const tmApag = st.tmApag || {}, tmApC = st.tmApC || null;
    const tl = {
      on: String(tmOn), ligado: tmOn, txt: tmOn ? 'Ligada: o app manda telas, toques e sessões para o PostHog.' : 'Desligada: o app não manda uso para o PostHog. Os dados que já estão lá continuam.',
      trilho: 'width: 40px; height: 24px; border-radius: 12px; position: relative; display: inline-block; background: ' + ((tmPed ? !tmOn : tmOn) ? '#E8611A' : 'rgba(255,255,255,0.12)'),
      bola: 'position: absolute; top: 3px; left: ' + ((tmPed ? !tmOn : tmOn) ? '19px' : '3px') + '; width: 18px; height: 18px; border-radius: 9px; background: #FFFFFF',
      alternar: () => this.setState({ tmPed: tmPed ? null : { conf: false }, tmMot: '' }), pedindo: !!tmPed,
      mot: tmMot, digita: (e) => this.setState({ tmMot: e && e.target ? e.target.value : '', tmPed: { conf: false } }),
      confTxt: tmPed && tmPed.conf ? 'Tem certeza? Sim, ' + (tmOn ? 'desligar' : 'ligar') : (tmOn ? 'Desligar a telemetria' : 'Ligar a telemetria'),
      confEstilo: 'height: 36px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 800; ' + (tmMot.trim().length >= 5 ? 'cursor: pointer; color: #141413; background: ' + (tmPed && tmPed.conf ? '#E8611A' : '#F3EFD9') : 'cursor: not-allowed; color: #6F6C67; background: rgba(255,255,255,0.06)'),
      confirmar: () => { if (tmMot.trim().length < 5) return; if (!tmPed.conf) { this.setState({ tmPed: { conf: true } }); return; } this.setState({ tmOn: !tmOn, tmPed: null, tmMot: '', aviso: 'Telemetria do app ' + (tmOn ? 'desligada' : 'ligada') + '. Fica no histórico com o motivo.' }); },
      cancelar: () => this.setState({ tmPed: null, tmMot: '' }),
      visitas: TM_VIS.map(([id, nome, pro, n]) => { const ap = tmApag[id]; const c = tmApC === id;
        return { nome, sub: pro + ' · ' + (ap ? 'localizações apagadas ' + ap : n + ' pontos de localização'), podeApagar: !ap, botao: c ? 'Tem certeza? Apagar de vez' : 'Apagar localizações',
          estilo: 'height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (c ? 'color: #141413; background: #F87171' : 'color: #FCA5A5; background: rgba(248,113,113,0.1)'),
          apagar: () => { if (!c) { this.setState({ tmApC: id }); return; } this.setState({ tmApag: { ...tmApag, [id]: 'agora' }, tmApC: null, aviso: 'Localizações apagadas: ' + nome + '. Não dá para desfazer.' }); } }; }),
    };
    // ---------- Lembrete em massa ----------
    const LB_ENV = st.lbEnv || [['01/12 09:00', 14, 'Rafael']];
    const lbC = !!st.lbC;
    const lb = {
      n: '12', sub: 'perfis sem telefone cadastrado (contas de teste fora)',
      exemplo: 'Falta o seu telefone na ArqDoor. Cadastre para receber os pedidos e as mensagens dos clientes. Leva um minuto.',
      enviar: () => { if (!lbC) { this.setState({ lbC: true }); return; } this.setState({ lbC: false, lbEnv: [['agora', 12, 'Rafael']].concat(LB_ENV), aviso: 'Lembrete enviado para 12 perfis sem telefone.' }); },
      botao: lbC ? 'Tem certeza? Enviar para 12 perfis' : 'Enviar lembrete', cancelar: () => this.setState({ lbC: false }), confirmando: lbC,
      botaoEstilo: 'height: 40px; padding: 0 18px; border: 0; border-radius: 11px; font-family: inherit; font-size: 13px; font-weight: 800; cursor: pointer; color: ' + (lbC ? '#FFFFFF; background: #E8611A' : '#141413; background: #F3EFD9'),
      envios: LB_ENV.map(([q, n, quem]) => ({ t: q + ' · ' + n + ' perfis · por ' + quem })),
    };
    // ---------- Erro aberto (routerAdmin.js:226-227: detalhe, estado e nota) ----------
    const ERow = ERR.find((r) => r[0] + r[1] === st.errAb);
    const er = (() => { if (!ERow) return { aberto: false }; const id = ERow[0] + ERow[1]; const x = errX[id] || {}; const est = (st.errEd && st.errEd.estado) || x.estado || ERow[2]; const nota = st.errEd && st.errEd.nota != null ? st.errEd.nota : (x.nota || '');
      const [rota, ...resto] = ERow[1].split(' · '); const mudou = est !== (x.estado || ERow[2]) || nota !== (x.nota || '');
      return { aberto: true, rota, sub: resto.join(' · ') + ' · último ' + ERow[0], estado: ESEV[est][0], seloEstilo: selo(ESEV[est][1]),
        contexto: [['Versão do app', '2.0.2 (build 14)'], ['Aparelho', 'Android 14 · Samsung A54'], ['Conta', 'PH #82 · profissional'], ['Passos', 'Abriu a conversa, ficou 40 min parado, mandou mensagem']].map(([l, v]) => ({ l, v })),
        log: '[' + ERow[0] + '] ' + rota + '\nstatus=' + (resto[0] || '') + '\nrequest_id=req_7f3a91\nat handler (controllers/' + rota.split('/')[1] + '.js:88)\nat middleware/auth.js:41',
        estados: Object.keys(ESEV).map((k) => ({ label: ESEV[k][0], on: String(k === est), estilo: seg(k === est), pick: () => this.setState({ errEd: { estado: k, nota } }) })),
        nota, digita: (e) => this.setState({ errEd: { estado: est, nota: e && e.target ? e.target.value : '' } }),
        falta: mudou ? '' : 'Mude o estado ou escreva uma nota.',
        salvarEstilo: 'height: 36px; padding: 0 16px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (mudou ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
        salvar: mudou ? () => this.setState({ errX: { ...errX, [id]: { estado: est, nota } }, errEd: null, errAb: null, aviso: 'Erro atualizado: ' + ESEV[est][0] + '.' }) : () => {},
        fechar: () => this.setState({ errAb: null, errEd: null }) }; })();
    // ---------- Edição travada genérica: liberar, editar, motivo, confirmar ----------
    const travado = (chave, campos, rotuloOk) => { const vals = st[chave + 'V'] || Object.fromEntries(campos.map((c) => [c[0], c[2]])); const ed = st[chave + 'Ed']; const conf = !!st[chave + 'C'];
      const mot = st[chave + 'Mot'] || ''; const mudou = ed && campos.some((c) => String(ed[c[0]]) !== String(vals[c[0]]));
      const valido = ed && campos.every((c) => !c[4] || c[4](ed[c[0]])); const ok = mudou && valido && mot.trim().length >= 5;
      return { editando: !!ed, lendo: !ed, vals,
        campos: campos.map(([k, l, , fmt, , dica]) => ({ l, v: fmt(vals[k]), ed: ed ? ed[k] : '', dica: dica || '', digita: (e) => this.setState({ [chave + 'Ed']: { ...ed, [k]: e && e.target ? e.target.value : '' }, [chave + 'C']: false }) })),
        mot, digitaMot: (e) => this.setState({ [chave + 'Mot']: e && e.target ? e.target.value : '', [chave + 'C']: false }),
        liberar: () => this.setState({ [chave + 'Ed']: Object.fromEntries(campos.map((c) => [c[0], String(vals[c[0]])])), [chave + 'Mot']: '', [chave + 'C']: false }),
        cancelar: () => this.setState({ [chave + 'Ed']: null, [chave + 'C']: false }),
        falta: !ed ? '' : !mudou ? 'Mude algum valor.' : !valido ? 'Confira os valores.' : mot.trim().length < 5 ? 'Escreva o motivo.' : conf ? 'Clique de novo para salvar.' : '',
        salvarTxt: conf ? 'Tem certeza? Sim, salvar' : 'Salvar',
        salvarEstilo: 'height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
        salvar: !ok ? () => {} : !conf ? () => this.setState({ [chave + 'C']: true }) : () => this.setState({ [chave + 'V']: Object.fromEntries(campos.map((c) => [c[0], ed[c[0]]])), [chave + 'Ed']: null, [chave + 'C']: false, aviso: rotuloOk + ' Motivo: ' + mot.trim() }) }; };
    const nOk = (min, max) => (v) => { const n = Number(String(v).replace(',', '.')); return !isNaN(n) && n >= min && n <= max; };
    const pct = (v) => String(v).replace('.', ',') + '%'; const rs = (v) => 'R$ ' + Number(String(v).replace(',', '.')).toFixed(2).replace('.', ',');
    // PostHog de leitura: routerAdmin.js:218-219
    const phT = travado('ph', [['projeto', 'Projeto', '48213', (v) => v, (v) => /^\d+$/.test(String(v).trim()), 'Número do projeto'], ['host', 'Endereço', 'https://us.posthog.com', (v) => v, (v) => /^https:\/\//.test(String(v).trim()), 'https://…'], ['chave', 'Chave pessoal', 'phx_••••••••ab12', (v) => String(v).startsWith('phx_') && String(v).length > 12 ? 'phx_••••••••' + String(v).slice(-4) : v, (v) => String(v).startsWith('phx_'), 'phx_… (fica cifrada)']], 'Leitura do PostHog atualizada.');
    const ph = { ...phT, status: st.phTeste === 'falhou' ? 'Sem resposta' : 'Conectado', statusEstilo: selo(st.phTeste === 'falhou' ? '#F87171' : '#7EE0B0'),
      falta: phT.falta || (st.phTeste ? 'Conexão ok: o projeto ' + phT.vals.projeto + ' respondeu agora.' : ''), testar: () => this.setState({ phTeste: 'ok' }) };
    // Gateway e margem: PlatformSettings.js:32-53, PUT /platform-settings
    const gw = travado('gw', [['gwPct', 'Taxa do gateway', '3.99', pct, nOk(0, 20), 'Quanto a Pagar.me cobra por transação'], ['gwFixo', 'Custo fixo por transação', '0.99', rs, nOk(0, 20), 'Em reais'], ['margem', 'Margem mínima', '1.5', pct, nOk(0, 50), 'O que sobra para a ArqDoor no pior caso'], ['indPct', 'Parte da taxa para a indicação', '25', pct, nOk(0, 100), 'Vira a recompensa de quem indicou']], 'Gateway e margem salvos.');
    const def = {
      equipe: ['Equipe', String(equipe.length), 'Quem acessa o painel e com que papel. Contas da equipe não entram nos números.'],
      termos: ['Termos de uso', termos[0].v, 'Publicar uma versão nova pede o aceite de todas as contas no próximo acesso.'],
      textos: ['Textos e avaliações', avd.media, 'Avaliações do app e das lojas, e os textos do app que mudam sem atualização.'],
      indicacoes: ['Indicações', String(IND.length), 'Programa de indicação entre profissionais, por link ou por código.'],
      taxa: ['Taxa da plataforma', numS(txAt.pct) + '% · ' + brl2(txAt.piso).replace(',00', '') + ' a ' + (txAt.teto == null ? 'sem teto' : brl2(txAt.teto).replace(',00', '')), 'Quanto a ArqDoor fica de cada fase paga: percentual com piso e teto. Mudança vale só para propostas novas; contrato aceito mantém a taxa da época.'],
      algoritmo: ['Algoritmo do match', alVers[0].v, 'Regras e pesos que montam a lista de profissionais de cada pedido. Quem entra no match fica em Pessoas, Match, Configurações.'],
      documentos: ['Documentos do sistema', snAtiva ? snAtiva.mes : '', 'Arquivos que o sistema usa por trás. Por enquanto, a tabela do SINAPI.'],
      dispositivos: ['Dispositivos da equipe', String(DV_BASE.filter(([id]) => !dvRev[id]).length), 'Aparelhos que a equipe usa para entrar no painel. Revogue um aparelho perdido ou estranho.'],
      telemetria: ['Telemetria', tmOn ? 'ligada' : 'desligada', 'Liga e desliga o envio do uso do app para o PostHog, e apaga a localização de uma visita.'],
      lembrete: ['Lembrete em massa', lb.n, 'Lembra de uma vez os perfis que ainda não cadastraram telefone.'],
      impulso: ['Impulsionamento', impVers[0].v, 'Regras padrão de pontos. Valem para todo perfil que segue o padrão; quem tem faixas próprias não muda.'],
      auditoria: ['Auditoria', '', 'Toda ação da equipe no painel, com quem, quando e o quê.'],
      erros: ['Auditoria de erros', String(abertos), 'Erros que o app relatou, agrupados por rota.'],
    };
    const secoes = Object.keys(def).map((id) => ({ label: def[id][0], conta: def[id][1], pick: go({ sec: id, aviso: '', filtroAberto: false, excluir: null }), estilo: 'border: 0; cursor: pointer; display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-radius: 14px; font-family: inherit; font-size: 13.5px; font-weight: 600; text-align: left; ' + (id === sec ? 'background: #F3EFD9; color: #141413' : 'background: transparent; color: #CFCAC2') }));
    const d = def[sec];

    return {
      secoes, atual: { label: d[0], texto: d[2] }, aviso: st.aviso,
      verEquipe: sec === 'equipe', verTermos: sec === 'termos', verTextos: sec === 'textos', verIndic: sec === 'indicacoes', verImp: sec === 'impulso', imp, verTaxa: sec === 'taxa', tx, verDocs: sec === 'documentos', sn, verDisp: sec === 'dispositivos', dv, verTele: sec === 'telemetria', tl, verLemb: sec === 'lembrete', lb, verAlg: sec === 'algoritmo', al, verLog: sec === 'auditoria' || sec === 'erros',
      equipe, er, ph, gw, conv, convAberto: st.convAberto, convEmail: st.convEmail, convAviso: st.convAviso,
      abrirConvite: go({ convAberto: true, convPasso: 'form', convEmail: '', convPapel: 'revisor', convAviso: '' }),
      fecharConvite: go({ convAberto: false }),
      digitarEmail: (e) => this.setState({ convEmail: e.target.value, convAviso: '' }),
      enviarConvite: () => {
        const em = st.convEmail.trim().toLowerCase();
        if (!emailOk) return this.setState({ convAviso: 'Confira o e-mail.' });
        if (convites.some((c) => c.email === em)) return this.setState({ convAviso: 'Já existe um convite aguardando para esse e-mail.' });
        this.setState({ convPasso: 'confirma', convEmail: em });
      },
      voltarConvite: go({ convPasso: 'form' }),
      confirmarConvite: () => this.setState({ convites: convites.concat([{ id: 'c' + Date.now(), email: st.convEmail, papel: st.convPapel, quando: 'agora' }]), convAberto: false, aviso: 'Convite enviado para ' + st.convEmail + '. O perfil fica aguardando até a pessoa confirmar o código.' }),
      termosLista, tm, termoAberto: !!st.termoAberto,
      fecharTermo: go({ termoAberto: null, copiado: false }),
      copiarTermo: () => { try { navigator.clipboard && navigator.clipboard.writeText(textoPlano); } catch (e) {} this.setState({ copiado: true }); },
      novo, novoAberto: st.novoAberto, novoTit: st.novoTit, novoTxt: st.novoTxt, novoAviso: st.novoAviso,
      abrirNovo: go({ novoAberto: true, novoPasso: 'form', novoTit: '', novoTxt: '', novoAviso: '' }),
      fecharNovo: go({ novoAberto: false }),
      digitarTit: (e) => this.setState({ novoTit: e.target.value, novoAviso: '' }),
      digitarTxt: (e) => this.setState({ novoTxt: e.target.value, novoAviso: '' }),
      revisarNovo: () => {
        if (!st.novoTit.trim()) return this.setState({ novoAviso: 'Diga o que muda nesta versão.' });
        if (st.novoTxt.trim().length < 40) return this.setState({ novoAviso: 'Cole o texto completo dos termos.' });
        this.setState({ novoPasso: 'confirma' });
      },
      voltarNovo: go({ novoPasso: 'form' }),
      publicarNovo: () => {
        const partes = st.novoTxt.trim().split(/\n\s*\n/).map((b) => { const ls = b.split('\n'); return ls.length > 1 ? [ls[0], ls.slice(1).join(' ')] : ['', ls[0]]; });
        this.setState({ termos: [{ v: proxV, titulo: st.novoTit.trim(), data: '06/12/2026', aceitos: 0, cl: partes }].concat(termos), novoAberto: false, aviso: 'Termos ' + proxV + ' publicados. Todas as contas vão ver o aceite no próximo acesso.' });
      },
      av: avd, textos, filtroAberto: st.filtroAberto,
      alternarFiltro: go({ filtroAberto: !st.filtroAberto }),
      limparFiltro: go({ fEst: 'todas' }),
      ind, log, hist, histAberto: st.histAberto, histBusca: st.histBusca,
      abrirHist: go({ histAberto: true, histBusca: '', histFil: 'todos', histPag: 0 }),
      fecharHist: go({ histAberto: false }),
      digitarBusca: (e) => this.setState({ histBusca: e.target.value, histPag: 0 }),
      parar: (e) => e.stopPropagation(),
    };
  }
}
