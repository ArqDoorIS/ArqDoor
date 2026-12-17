// @ts-nocheck
/* Lógica da tela IA, portada do protótipo (rascunhos/gabinete/painel-admin-remake/IA.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { comExemplo, api, esquecer } from '../ponte';
import { iaReal, porTras, salvarAjuste, salvarPadroes, salvarTetoDaConta, MODELO_CHAVE } from '../dados/ia';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'geral', per: '30d', cTipo: 'todas', conversa: null, desligadas: {}, lim: { cliente: { dia: 50, mes: 500 }, profissional: { dia: 200, mes: 3000 } }, pes: {}, pTipo: 'todos', pModo: 'todos', pessoa: null, rasc: null, confirmado: false, rp: null }; this.state = { ...this.state, ...(() => { const o = {}; try { new URLSearchParams(String(window.location.hash || '').slice(1)).forEach((v, k) => { if (['aba'].includes(k)) o[k] = v; }); } catch (e) { /* sem endereço */ } return o; })() }; }
  renderVals() {
    const st = this.state;
    // Fora do `npm run dev` com ?demo: só o que vem do servidor (dados/ia.ts); chave de API nunca aparece.
    const EX = comExemplo();
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const conta = (on) => 'font-size: 11px; font-weight: 700; color: ' + (on ? '#B5B1AA' : '#6F6C67');
    const tagEstilo = (cor) => 'flex: none; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const usd = (v) => 'US$ ' + v.toFixed(2).replace('.', ',');
    const num = (n) => Math.round(n).toLocaleString('pt-BR');
    const sw = (on) => 'flex: none; position: relative; width: 40px; height: 22px; padding: 0; border: 0; border-radius: 999px; cursor: pointer; transition: background .2s; background: ' + (on ? '#E8611A' : 'rgba(255,255,255,0.16)');
    const bola = (on) => 'position: absolute; top: 3px; left: ' + (on ? '21px' : '3px') + '; width: 16px; height: 16px; border-radius: 999px; background: #FFFFFF; transition: left .2s';

    const quandoCurto = (v) => { const d = new Date(String(v || '')); return isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const ATALHOS = [
      ['geral', 'Geral', 'M4 20V10M10 20V4M16 20v-7M22 20H2', 'Uso, custo e resultado da IA'],
      ['conversas', 'Conversas', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z', 'Todas as conversas com a IA'],
      ['ajustes', 'Ajustes', 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4', 'Ligar, desligar e o modelo de cada IA'],
      ['diretrizes', 'Diretrizes', 'M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zm0 0A2 2 0 0 0 6 22h14v-3M8 7h8M8 11h6', 'Ficha de cada IA: modelo, instruções, conversas, saídas e gasto'],
      ['api', 'API', 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4', 'Chaves de API que as IAs usam'],
    ];
    const atalhos = ATALHOS.map(([id, label, d, dica]) => { const on = st.aba === id; return { label, d, dica, pick: () => this.setState({ aba: id }),
      caixa: 'position: relative; width: 74px; height: 74px; border-radius: 20px; display: flex; align-items: center; justify-content: center; transition: background .2s ease; ' + (on ? 'background: #F3EFD9' : 'background: rgba(255,255,255,0.05)'),
      tinta: on ? '#141413' : '#B5B1AA', texto: 'font-size: 12.5px; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85') }; });

    // ---------- Geral: série de créditos (exemplo determinístico) ----------
    const PER = [['1d', 'Hoje', 24], ['7d', '7 dias', 7], ['15d', '15 dias', 15], ['30d', '30 dias', 30], ['60d', '60 dias', 60], ['90d', '90 dias', 90]];
    const per = PER.find((p) => p[0] === st.per) || PER[3];
    const nB = per[2], hora = per[0] === '1d';
    const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const hoje = new Date(2026, 11, 6);
    const serieEx = Array.from({ length: nB }, (_, i) => {
      if (hora) { const h = i; const base = h < 7 ? 0.02 : h < 12 ? 0.18 : h < 19 ? 0.26 : 0.34; const v = base * (0.7 + 0.6 * Math.abs(Math.sin(h * 1.7))); return { v, conv: Math.round(v * 40), rotulo: String(h).padStart(2, '0') + 'h', longo: String(h).padStart(2, '0') + ':00' }; }
      const d = new Date(hoje); d.setDate(hoje.getDate() - (nB - 1 - i)); const crescimento = 1 + (i / nB) * 0.6 * (nB / 30);
      const fds = d.getDay() === 0 || d.getDay() === 6 ? 0.6 : 1; const v = (2.2 + 1.4 * Math.abs(Math.sin(i * 2.3 + nB))) * fds * Math.min(crescimento, 1.9);
      const dd = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
      return { v, conv: Math.round(v * 38), rotulo: nB <= 7 ? DIAS[d.getDay()] : dd, longo: DIAS[d.getDay()] + ' ' + dd };
    });
    const RD = EX ? null : iaReal(this, { nB, porHora: hora, aberta: String(st.conversa || '').startsWith('id:') ? String(st.conversa).slice(3) : null });
    const serie = RD ? RD.serie : serieEx;
    const maxV = Math.max(...serie.map((x) => x.v)), topo = Math.ceil(maxV * 10 / (hora ? 1 : 10)) / (10 / (hora ? 1 : 10));
    const teto = topo > 0 ? topo : 1;
    const totalV = serie.reduce((t, x) => t + x.v, 0), totalConv = serie.reduce((t, x) => t + x.conv, 0);
    const cadaRot = hora ? 3 : nB <= 15 ? 1 : nB <= 30 ? 5 : nB <= 60 ? 10 : 15;
    const barras = serie.map((x, i) => ({ dica: x.longo + ' · ' + usd(x.v) + ' · ' + x.conv + ' conversas',
      estilo: 'flex: 1; min-width: 0; height: ' + Math.max(1, x.v / teto * 100) + '%; border-radius: 4px 4px 0 0; background: ' + (i === nB - 1 ? '#E8611A' : rgba('#E8611A', 0.55)) + '; cursor: default',
      rotulo: x.rotulo, rotuloEstilo: 'flex: 1; min-width: 0; text-align: center; white-space: nowrap; overflow: visible; ' + (i % cadaRot === 0 || (!hora && i === nB - 1) ? '' : 'visibility: hidden') }));
    const eixoY = [usd(teto), usd(teto / 2), usd(0)];
    const concl = 0.38, pctOf = (a) => Math.round(a * 100) + '%';
    let numeros = [
      { l: 'Conversas com IA', v: num(totalConv), sub: '+18% contra o período anterior', subEstilo: 'font-size: 11px; color: #7EE0B0' },
      { l: 'Concluídas', v: pctOf(concl), sub: num(totalConv * concl) + ' chegaram ao fim', subEstilo: 'font-size: 11px; color: #8F8B85' },
      { l: 'Créditos usados', v: usd(totalV), sub: 'média de ' + usd(totalV / Math.max(1, totalConv)) + ' por conversa', subEstilo: 'font-size: 11px; color: #8F8B85' },
      { l: 'Custo por resultado', v: usd(totalV / Math.max(1, totalConv * concl * 0.55)), sub: 'por proposta enviada ou pedido publicado', subEstilo: 'font-size: 11px; color: #8F8B85' },
    ];
    const IAS = [['IA de proposta', 0.41, '#E8611A'], ['IA de pedido', 0.24, '#7AA7FF'], ['Escolha do match', 0.17, '#A57CF0'], ['IA de perfil', 0.1, '#7EE0B0'], ['Teste sem conta', 0.08, '#F5B84B']];
    let porIA = IAS.map(([nome, p, cor]) => ({ nome, valor: usd(totalV * p), conversas: num(totalConv * p) + ' conversas', dica: Math.round(p * 100) + '% dos créditos', barra: 'display: block; height: 100%; width: ' + (p / IAS[0][1] * 100) + '%; border-radius: 999px; background: ' + cor }));
    const FUN = [['Conversas iniciadas', 1], ['Concluídas', concl], ['Viraram proposta enviada ou pedido publicado', concl * 0.55], ['Viraram contrato pago', concl * 0.55 * 0.12]];
    let funil = FUN.map(([l, p], i) => ({ l, n: num(totalConv * p), pct: i ? pctOf(p) + ' das iniciadas' : '', barra: 'display: block; height: 100%; width: ' + Math.max(1.5, p * 100) + '%; border-radius: 8px; background: ' + rgba('#E8611A', 0.85 - i * 0.18) }));
    let saude = [
      { l: 'Tempo de resposta', v: '3,8 s', sub: 'mediana; p95 9,1 s', estilo: 'font-size: 18px; font-weight: 700; color: #EDEBE7' },
      { l: 'Falhas', v: '1,2%', sub: 'erro ou tempo esgotado', estilo: 'font-size: 18px; font-weight: 700; color: #7EE0B0' },
      { l: 'Loops', v: '1', sub: 'conversa repetindo sozinha', estilo: 'font-size: 18px; font-weight: 700; color: #F5B84B' },
    ];
    const ABAND = [['Pergunta das fases', 34], ['Anexar PDF ou seguir sem', 22], ['Valores e pagamento', 18], ['Antes da 1ª resposta', 11]];
    let abandono = ABAND.map(([l, n]) => ({ l, n: n + '%', barra: 'display: block; height: 100%; width: ' + (n / ABAND[0][1] * 100) + '%; background: #8F8B85; border-radius: 999px' }));
    const usadoHoje = 16, maxHoje = 40;
    const pTeste = IAS.find((x) => x[0] === 'Teste sem conta')[1], custoTeste = 0.025;
    const testeConv = Math.round(totalConv * pTeste);
    const criaram = Math.round(testeConv * 0.09);
    let teto2 = { conv: num(testeConv), gasto: usd(totalV * pTeste),
      hoje: usd(usadoHoje * custoTeste) + ' de ' + usd(maxHoje * custoTeste) + ' · ' + usadoHoje + ' de ' + maxHoje + ' conversas',
      barra: 'display: block; height: 100%; width: ' + (usadoHoje / maxHoje * 100) + '%; border-radius: 999px; background: ' + (usadoHoje / maxHoje > 0.8 ? '#F87171' : '#7EE0B0'),
      texto: 'Faltam ' + (maxHoje - usadoHoje) + ' conversas. Nesse ritmo, chega a uns ' + Math.round(usadoHoje / 13.5 * 24) + ' até meia-noite.',
      extras: [{ l: 'Criaram conta depois do teste', v: '9% · ' + num(criaram) + (criaram === 1 ? ' pessoa' : ' pessoas') }, { l: 'Barrados pelo limite por IP', v: num(Math.round(testeConv * 0.04)) }] };

    if (RD) {
      const nT = RD.total, nR = RD.comResultado, gasto = totalV;
      numeros = [
        { l: 'Conversas com IA', v: num(nT), sub: 'no período', subEstilo: 'font-size: 11px; color: #8F8B85' },
        { l: 'Com resultado montado', v: nT ? pctOf(nR / nT) : '-', sub: num(nR) + ' montaram o pedido, o perfil ou a proposta', subEstilo: 'font-size: 11px; color: #8F8B85' },
        { l: 'Créditos usados', v: usd(gasto), sub: RD.chamadas ? 'média de ' + usd(gasto / RD.chamadas) + ' por chamada' : 'nenhuma chamada no período', subEstilo: 'font-size: 11px; color: #8F8B85' },
        { l: 'Custo por resultado', v: nR ? usd(gasto / nR) : '-', sub: 'gasto de todas as IAs dividido pelas conversas com resultado', subEstilo: 'font-size: 11px; color: #8F8B85' },
      ];
      const CORES = ['#E8611A', '#7AA7FF', '#A57CF0', '#7EE0B0', '#F5B84B', '#F87171', '#B5B1AA'];
      const tiposOrd = RD.tipos.slice().sort((a, b) => Number(b.custo_usd) - Number(a.custo_usd));
      const topoT = Math.max(0.0001, ...tiposOrd.map((t) => Number(t.custo_usd)));
      const somaT = tiposOrd.reduce((t, x) => t + Number(x.custo_usd), 0);
      porIA = tiposOrd.map((t, i) => ({ nome: RD.nomeDe[t.tipo] || t.tipo, valor: usd(Number(t.custo_usd)), conversas: num(t.chamadas) + ' chamadas', dica: (somaT ? Math.round(Number(t.custo_usd) / somaT * 100) : 0) + '% dos créditos',
        barra: 'display: block; height: 100%; width: ' + (Number(t.custo_usd) / topoT * 100) + '%; border-radius: 999px; background: ' + CORES[i % CORES.length] }));
      funil = [['Conversas iniciadas', 1, nT], ['Com resultado montado', nT ? nR / nT : 0, nR]].map(([l, p, n], i) => ({ l, n: num(n), pct: i ? pctOf(p) + ' das iniciadas' : '', barra: 'display: block; height: 100%; width: ' + Math.max(1.5, p * 100) + '%; border-radius: 8px; background: ' + rgba('#E8611A', 0.85 - i * 0.18) }));
      saude = [
        { l: 'Tempo de resposta', v: 'sem dado', sub: 'o servidor ainda não mede', estilo: 'font-size: 18px; font-weight: 700; color: #8F8B85' },
        { l: 'Falhas', v: RD.chamadas ? (Math.round(RD.falhas / RD.chamadas * 1000) / 10).toString().replace('.', ',') + '%' : '-', sub: num(RD.falhas) + ' de ' + num(RD.chamadas) + ' chamadas', estilo: 'font-size: 18px; font-weight: 700; color: ' + (RD.chamadas && RD.falhas / RD.chamadas > 0.05 ? '#F5B84B' : '#7EE0B0') },
        { l: 'Loops', v: 'sem dado', sub: 'o servidor ainda não mede', estilo: 'font-size: 18px; font-weight: 700; color: #8F8B85' },
      ];
      abandono = [{ l: 'Sem dado: o app ainda não registra em que pergunta a conversa parou', n: '', barra: 'display: none' }];
      const T = RD.teste || { conversas: 0, custo_usd: 0, hoje: 0, limite_dia: 0, criaram_conta: 0 };
      const usadoT = Number(T.mensagens_hoje || 0), maxT = Math.max(1, Number(T.limite_mensagens_dia || 0));
      teto2 = { conv: num(T.conversas), gasto: usd(Number(T.custo_usd || 0)),
        hoje: num(usadoT) + ' de ' + num(maxT) + ' mensagens hoje · ' + num(T.hoje || 0) + (Number(T.hoje) === 1 ? ' conversa' : ' conversas'),
        barra: 'display: block; height: 100%; width: ' + Math.min(100, usadoT / maxT * 100) + '%; border-radius: 999px; background: ' + (usadoT / maxT > 0.8 ? '#F87171' : '#7EE0B0'),
        texto: T.forcado_desligado ? 'Desligado no servidor: o teste sem conta não responde, seja qual for o interruptor.' : T.ativo === false ? 'Teste sem conta desligado agora.' : 'Faltam ' + num(Math.max(0, maxT - usadoT)) + ' mensagens hoje. Passou do limite, o teste sem conta para até a meia-noite.',
        extras: [{ l: 'Criaram conta depois do teste', v: (T.conversas ? Math.round(T.criaram_conta / T.conversas * 100) : 0) + '% · ' + num(T.criaram_conta) + (T.criaram_conta === 1 ? ' pessoa' : ' pessoas') }, { l: 'Barrados pelo limite por IP', v: 'sem dado' }] };
    }
    // ---------- Conversas (só IA) ----------
    const KI = { 'IA de proposta': '#E8611A', 'IA de pedido': '#7AA7FF', 'IA de perfil': '#7EE0B0' };
    const D_IA = 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z';
    // [tipo, rótulo, participantes, minutos atrás, quando, concluiu, extra, mensagens [autor, hora, texto]]
    const CONVERSAS_EX = [
      ['ia', 'IA de proposta', ['Visitante a71c'], 30, 'hoje 13:32', 'nao', '', [['Visitante a71c', '13:32', 'Como funciona?'], ['IA', '13:32', 'Te mostro em 5 passos rápidos. Arraste para o lado para ver cada um. Que serviço você quer testar?']]],
      ['ia', 'IA de pedido', ['Visitante e2b8'], 240, 'hoje 10:05', 'nao', '', [['Visitante e2b8', '10:04', 'Quero trocar o piso da sala'], ['IA', '10:04', 'Entendi: troca do piso da sala. Qual o tamanho, mais ou menos?'], ['Visitante e2b8', '10:05', 'Uns 20 m²'], ['IA', '10:05', 'Anotei 20 m². O piso novo você já tem ou o profissional compra?']]],
      ['ia', 'IA de proposta', ['Visitante 3e90'], 420, 'hoje 06:46', 'nao', '', [['Visitante 3e90', '06:39', '40 m² de pedra cacos'], ['IA', '06:39', 'Entendi: revestimento de 40 m² com pedra cacos. Quais fases você faria, na ordem?'], ['Visitante 3e90', '06:44', '9 mil'], ['IA', '06:46', 'Anotei R$ 9.000 no total. Quer dividir igual ou me dizer o valor de cada fase?']]],
      ['ia', 'IA de proposta', ['Visitante c45b'], 900, 'ontem 22:04', 'sim', ['o e-mail da empresa', 79], [['Visitante c45b', '21:53', 'Instalação elétrica e padrão de entrada'], ['IA', '22:02', 'A proposta está pronta: começa em 07/12 e termina em 25/12. Agora é só criar sua conta.'], ['Visitante c45b', '22:04', 'Onde fica esse botão'], ['IA', '22:04', 'Não consigo ver a sua tela. Procure um botão escrito para criar a conta.']]],
      ['ia', 'IA de proposta', ['Diego Ramos'], 1100, 'ontem 18:53', 'nao', '', [['Diego Ramos', '18:53', 'Arrumar caixa acoplada'], ['IA', '19:01', 'Para anexar um contrato seu, toque em "Anexar PDF"; se não quiser, toque em "Seguir sem anexo".'], ['Diego Ramos', '19:03', 'Já toquei'], ['IA', '19:03', 'Certo! Se o app ainda estiver nesta tela, toque em "Anexar PDF" ou em "Seguir sem anexo".']]],
      ['ia', 'IA de perfil', ['Diego Ramos'], 1240, 'ontem 16:30', 'nao', '', [['Diego Ramos', '16:30', 'Como funciona o perfil de demanda?'], ['IA', '16:30', 'O perfil decide quais pedidos chegam para você. Que serviços de encanamento você faz?'], ['Diego Ramos', '16:37', 'Da minha casa'], ['IA', '16:37', 'Em qual bairro e cidade fica a sua casa?']]],
      ['ia', 'IA de perfil', ['Heitor Campos'], 1300, 'ontem 15:44', 'sim', '', [['Heitor Campos', '15:44', 'Trabalho com fossa ecológica e poço caipira'], ['IA', '15:50', 'Anotei: demolição fica de fora. Seu perfil está pronto.']]],
      ['ia', 'IA de pedido', ['Camila Duarte'], 2800, '03/12 21:31', 'nao', '', [['Camila Duarte', '21:30', 'Quero fazer uma pintura'], ['IA', '21:30', 'Quais cômodos você quer pintar e qual o tamanho, mais ou menos?']]],
    ];
    const CONVERSAS = RD ? RD.CONVERSAS : CONVERSAS_EX;
    const custoDe = (msgs) => (msgs.custo != null ? usd(msgs.custo) : usd(0.004 * msgs.length + 0.006));
    const nMsg = (msgs) => { const n = msgs.n != null ? msgs.n : msgs.length; return n + (n === 1 ? ' mensagem' : ' mensagens'); };
    // Sem prévia do servidor (modo demonstração), a última fala no mesmo formato "autor: texto" (B20: antes chamava a si mesma sem fim).
    const ultimaDe = (msgs) => (msgs.previa != null ? msgs.previa : msgs.length ? msgs[msgs.length - 1][0] + ': ' + msgs[msgs.length - 1][2] : '');
    const chaveC = (part, quando, msgs) => (msgs && msgs.id != null ? 'id:' + msgs.id : titConvX(part) + '|' + quando);
    const situacao = (sit, extra) => Array.isArray(extra) ? ['Concluiu · criou conta', '#7EE0B0'] : sit === 'sim' ? ['Concluiu', '#7EE0B0'] : ['Não concluiu', '#8F8B85'];
    const titConv = (part) => part[0] + ' e a IA';
    const titConvX = titConv;
    const tiposC = [['todas', 'Todas']].concat(Object.keys(KI).map((k) => [k, k.replace('IA de ', '').replace(/^./, (c) => c.toUpperCase())]));
    const doTipo = CONVERSAS.filter((c) => st.cTipo === 'todas' || c[1] === st.cTipo);
    const conversas = doTipo.slice().sort((a, b) => a[3] - b[3]).map(([, rot, part, , quando, sit, extra, msgs]) => { const [status, scor] = situacao(sit, extra); const cor = KI[rot] || '#A57CF0';
      return { titulo: titConv(part), tag: rot, tagEstilo: tagEstilo(cor), cor, d: D_IA, chip: chip(cor, 34),
        previa: ultimaDe(msgs), quando, nTxt: nMsg(msgs),
        status, statusEstilo: 'font-size: 11.5px; font-weight: 700; color: ' + scor, custo: custoDe(msgs) + ' em créditos', abrir: () => this.setState({ conversa: chaveC(part, quando, msgs) }) }; });
    const CA = CONVERSAS.find(([, , part, , quando, , , msgs]) => chaveC(part, quando, msgs) === st.conversa);
    // Modal da conversa: mesmo molde do chat de Pessoas (atenção, anotações da equipe e citação de trechos)
    const ATEN = { 1: ['Média', '#7AA7FF'], 2: ['Alta', '#F5B84B'], 3: ['Urgente', '#F87171'] };
    const ATEN0 = { 'Diego Ramos e a IA|ontem 18:53': 2 };
    const NOTAS0 = { 'Diego Ramos e a IA|ontem 18:53': [{ autor: 'Rafael', quando: 'ontem 19:20', texto: 'A IA repetiu a mesma instrução e ele travou no anexo. Erro do app, já corrigido no backend.', refs: [1, 3] }] };
    const atenDe = (k) => k in (st.aten || {}) ? st.aten[k] : (ATEN0[k] || 0);
    const notasDe = (k) => (st.notas || {})[k] || NOTAS0[k] || [];
    let conv = { msgs: [], niveis: [], notas: [], citas: [] };
    if (CA) { const [, rot, part, , quando, sit, extra, msgs] = CA; const [status, scor] = situacao(sit, extra); const cor = KI[rot] || '#A57CF0';
      const key = st.conversa, nv = atenDe(key), notas = notasDe(key);
      const R = st.rasc && st.rasc.k === key ? st.rasc : { k: key, texto: '', refs: [] };
      const setR = (p2) => this.setState({ rasc: { ...R, ...p2 } });
      const refTxt = (i) => { const m = msgs[i]; return m[0].split(' ')[0] + ' ' + m[1] + ': ' + (m[2].length > 32 ? m[2].slice(0, 32) + '…' : m[2]); };
      const foco = st.convFoco, notaFoco = st.notaFoco, pode = R.texto.trim().length > 0;
      conv = { titulo: titConv(part), tag: rot, tagEstilo: tagEstilo(cor), cor, d: D_IA, chip: chip(cor, 40),
        linha: quando + ' · ' + nMsg(msgs) + ' · ' + custoDe(msgs) + ' em créditos' + (msgs.carregando ? ' · abrindo a conversa…' : RD && RD.detalheErro ? ' · não abriu: ' + RD.detalheErro : ''),
        status, statusEstilo: 'font-size: 12px; font-weight: 700; color: ' + scor,
        niveis: [[0, 'Nenhuma', '#8F8B85'], [1, ...ATEN[1]], [2, ...ATEN[2]], [3, ...ATEN[3]]].map(([g, label, c2]) => { const on = g === nv;
          return { label, on: String(on), pick: () => { if (!RD) this.setState({ aten: { ...(st.aten || {}), [key]: g } }); }, ponto: g ? 'width: 7px; height: 7px; border-radius: 99px; background: ' + c2 : 'display: none',
            estilo: 'display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (on ? 'background: ' + (g ? rgba(c2, 0.18) : 'rgba(255,255,255,0.1)') + '; color: ' + (g ? c2 : '#F4F2EE') : 'background: transparent; color: #8F8B85') }; }),
        atenNota: RD ? 'Atenção e anotações de conversa da IA ainda não são gravadas no servidor' : nv ? 'Atenção ' + ATEN[nv][0].toLowerCase() + ': entra na Fila de prioridade da visão geral' : 'Nível de atenção da conversa',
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
        dicaCita: RD ? 'Anotação em conversa da IA ainda não é gravada no servidor' : R.refs.length ? R.refs.length + (R.refs.length === 1 ? ' trecho citado' : ' trechos citados') : 'Use o lápis ao lado da mensagem para citar um trecho',
        salvar: () => { if (!pode || RD) return; this.setState({ notas: { ...(st.notas || {}), [key]: notas.concat([{ autor: 'Você', quando: 'agora', texto: R.texto.trim(), refs: R.refs.slice().sort((x, y) => x - y) }]) }, rasc: { k: key, texto: '', refs: [] }, notaFoco: notas.length }); },
        salvarEstilo: 'flex: none; height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (pode ? 'cursor: pointer; color: #141413; background: #F3EFD9' : 'cursor: default; color: #6F6C67; background: rgba(255,255,255,0.06)'),
        msgs: msgs.map(([autor, hora, texto], mi) => { const ia = autor === 'IA'; const chave = st.conversa + '#' + mi; const aberta = ia && !!(st.saidaMsg || {})[chave];
          const ant = mi > 0 ? msgs[mi - 1][2] : ''; const nIA = msgs.slice(0, mi + 1).filter((x) => x[0] === 'IA').length;
          const saida = RD ? porTras(msgs[mi][3]) : 'Tipo: ' + rot + '\nEtapa da conversa: ' + nIA + ' de 5' + (ant && msgs[mi - 1][0] !== 'IA' ? '\nAnotado da resposta: "' + ant + '"' : '') + '\nMostrado ao usuário: só o texto acima\nTokens: ' + num(900 + mi * 310) + ' de entrada, ' + num(60 + texto.length) + ' de saída\nCusto desta resposta: ' + usd(0.004 + mi * 0.0011);
          const citado = R.refs.includes(mi); const marcas = notas.map((a, j) => a.refs.includes(mi) ? j : -1).filter((j) => j >= 0);
          return { autor, hora, texto, ia, aberta, saida, abertaAria: aberta ? 'true' : 'false', setaEstilo: 'transition: transform .2s; transform: rotate(' + (aberta ? '90deg' : '0deg') + ')',
            alternar: () => this.setState({ saidaMsg: { ...(this.state.saidaMsg || {}), [chave]: !aberta } }),
            linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 78%; ' + (!ia ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
            fileira: 'display: flex; align-items: center; gap: 8px; flex-direction: ' + (!ia ? 'row' : 'row-reverse'),
            bolha: 'padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.45; color: #EDEBE7; white-space: pre-wrap; background: ' + (ia ? rgba(cor, 0.12) + '; border-top-right-radius: 4px' : 'rgba(243,239,217,0.06); border-top-left-radius: 4px') + (foco === mi ? '; box-shadow: 0 0 0 2px #E8611A' : ''),
            citar: () => setR({ refs: citado ? R.refs.filter((x) => x !== mi) : R.refs.concat([mi]) }),
            citarDica: citado ? 'Tirar da anotação' : 'Citar na anotação',
            citarEstilo: 'width: 28px; height: 28px; flex: none; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 14px; cursor: pointer; ' + (citado ? 'color: #141413; background: #E8611A' : 'color: #8F8B85; background: rgba(255,255,255,0.05)'),
            marcasEstilo: marcas.length ? 'display: flex; gap: 4px' : 'display: none',
            marcas: marcas.map((j) => ({ t: 'Nota ' + (j + 1), ver: () => this.setState({ notaFoco: j, convFoco: mi }) })) }; }) }; }

    // ---------- Diretrizes: uma ficha por IA (dados de exemplo) ----------
    const GRUPO = { cliente: ['Cliente', '#7AA7FF'], profissional: ['Profissional', '#E8611A'], painel: ['Painel', '#A57CF0'], auto: ['Automática', '#7EE0B0'] };
    const D_AUTO = 'M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z';
    const D_PAINEL = 'M3 4h18v12H3zM8 20h8M12 16v4';
    const ESF = { low: 'Baixo', medium: 'Médio', high: 'Alto' };
    // [id, nome, grupo, onde, modelo, esforço, máx tokens, teto/dia US$, usos 30d, gasto 30d US$, conversa?, rótulo das conversas, saída, prompt, extra, usuários, saídas]
    const DIR_EX = [
      ['pedido', 'Pedido com IA', 'cliente', 'Conversa em que o cliente conta a obra e a IA monta o pedido que vai para os profissionais.', 'Sonnet 5.5', 'medium', 8000, 0, 412, 31.8, 'IA de pedido', 'Pedidos montados',
        'Você ajuda um cliente a descrever uma obra.\nPergunte uma coisa por vez: o serviço, o tamanho, o local e o prazo.\nNão invente medidas nem preços.\nNo fim, mostre o resumo do pedido e peça para o cliente confirmar antes de publicar.', '',
        [['Camila Duarte', 'cliente', 9, 0.92], ['Ana Ribeiro', 'cliente', 7, 0.71], ['Visitante e2b8', 'visitante', 5, 0.38], ['Juliana Moura', 'cliente', 4, 0.33], ['Patrícia Nunes', 'cliente', 3, 0.21]],
        [['hoje 10:05', 'Visitante e2b8', 'Troca de piso da sala · 20 m²', 'Piso novo a definir; sala de 20 m²; quer começar ainda em dezembro.', 'nao'], ['03/12 21:31', 'Camila Duarte', 'Pintura de 3 cômodos', 'Sala, quarto e cozinha; cerca de 60 m² de parede; tinta por conta do profissional.', 'sim'], ['02/12 14:10', 'Ana Ribeiro', 'Reforma do banheiro', 'Trocar louças e revestimento; banheiro de 4 m²; prazo de 3 semanas.', 'sim']]],
      ['proposta', 'Proposta com IA', 'profissional', 'Conversa que monta as fases, os valores, o pagamento e os prazos da proposta do profissional.', 'Sonnet 5.5', 'high', 16000, 0, 538, 62.4, 'IA de proposta', 'Propostas montadas',
        'Você ajuda um profissional da construção a montar uma proposta.\nPergunte as fases na ordem, o valor total e como dividir entre as fases.\nO pagamento segue as regras da ArqDoor: o cliente paga o grupo e o dinheiro é liberado por fase.\nNunca prometa prazo que o profissional não disse.', 'Sempre confirmar o valor total antes de dividir por fase.',
        [['Diego Ramos', 'profissional', 14, 1.86], ['Marcos Lima', 'profissional', 11, 1.42], ['Heitor Campos', 'profissional', 8, 0.97], ['Visitante c45b', 'visitante', 6, 0.74], ['Bruno Teixeira', 'profissional', 5, 0.61]],
        [['ontem 22:04', 'Visitante c45b', 'Instalação elétrica e padrão de entrada · 3 fases', 'Fase 1 padrão de entrada R$ 2.800 · Fase 2 fiação R$ 3.400 · Fase 3 acabamento R$ 1.600. Início 07/12, fim 25/12.', 'sim'], ['ontem 18:53', 'Diego Ramos', 'Caixa acoplada · 1 fase', 'Parou na escolha de anexar contrato; sem valor definido.', 'nao'], ['04/12 09:12', 'Marcos Lima', 'Pintura externa · 2 fases', 'Fase 1 preparo R$ 1.200 · Fase 2 pintura R$ 2.100.', 'sim']]],
      ['contrato', 'Texto do orçamento', 'profissional', 'Escreve o texto do orçamento no fim da proposta com IA, a partir do que o profissional aprovou.', 'Sonnet 5.5', 'medium', 16000, 0, 96, 14.9, '', 'Textos escritos',
        'Escreva o texto do orçamento com as fases, valores e datas que o profissional aprovou.\nNão mude nenhum número.\nNão crie cláusulas: o que vale são os Termos de Uso da ArqDoor e o contrato do profissional, se ele anexar.', '',
        [['Diego Ramos', 'profissional', 6, 0.98], ['Marcos Lima', 'profissional', 5, 0.79], ['Heitor Campos', 'profissional', 3, 0.47]],
        [['05/12 09:20', 'Diego Ramos', 'EX-0027 · 4 fases', 'Orçamento de reforma completa com 4 fases, 1.900 palavras, aprovado sem edição.', 'sim'], ['04/12 15:30', 'Marcos Lima', 'EX-0025 · 2 fases', 'Orçamento de pintura com 2 fases; o profissional editou o prazo depois.', 'sim']]],
      ['perfil', 'Perfil de demanda', 'profissional', 'Conversa em que o profissional conta que tipo de cliente e de serviço quer receber; vira o perfil que filtra os pedidos.', 'Sonnet 5.5', 'medium', 8000, 0, 87, 7.2, 'IA de perfil', 'Perfis montados',
        'Descubra com o profissional os serviços que ele faz, os que não faz, a região e o tamanho de obra que prefere.\nUma pergunta por vez.\nNo fim, mostre o perfil e peça confirmação.', '',
        [['Heitor Campos', 'profissional', 4, 0.41], ['Diego Ramos', 'profissional', 3, 0.33], ['Rodrigo Alves', 'profissional', 2, 0.19]],
        [['ontem 15:50', 'Heitor Campos', 'Fossa ecológica e poço caipira', 'Faz: fossa ecológica, poço caipira. Não faz: demolição. Região: até 30 km.', 'sim'], ['ontem 16:37', 'Diego Ramos', 'Encanamento', 'Parou ao informar o bairro; perfil não salvo.', 'nao']]],
      ['teste', 'Teste sem conta', 'cliente', 'Proposta ou pedido antes do cadastro, para quem ainda não tem conta. Limite por IP e teto diário.', 'Sonnet 5.5', 'medium', 8000, 1, 314, 8.26, 'Visitante', 'Testes concluídos',
        'Mesma IA da proposta e do pedido, em modo de demonstração.\nNo máximo 5 passos.\nNo fim, convide a pessoa a criar a conta para salvar o que montou.', 'Teto de 600 conversas por dia.',
        [['Visitante a71c', 'visitante', 4, 0.12], ['Visitante 3e90', 'visitante', 3, 0.09], ['Visitante c45b', 'visitante', 2, 0.07]],
        [['ontem 22:04', 'Visitante c45b', 'Proposta de instalação elétrica', 'Proposta pronta e conta criada em seguida.', 'sim'], ['hoje 06:46', 'Visitante 3e90', 'Revestimento de pedra cacos · 40 m²', 'Parou ao dividir o valor entre as fases.', 'nao']]],
      ['revisao', 'Melhorar texto', 'profissional', 'Corrige a ortografia e organiza o convite que o profissional manda ao cliente, sem mudar o sentido.', 'Haiku 5.5', 'low', 2000, 0, 214, 1.9, '', 'Textos melhorados',
        'Corrija ortografia e pontuação e organize o texto em frases curtas.\nNão mude o sentido, os valores nem as datas.\nDevolva só o texto corrigido.', '',
        [['Marcos Lima', 'profissional', 22, 0.21], ['Bruno Teixeira', 'profissional', 17, 0.15], ['Diego Ramos', 'profissional', 12, 0.11]],
        [['hoje 11:40', 'Marcos Lima', 'Convite para pintura externa', '4 correções de ortografia; texto dividido em 3 frases.', 'sim'], ['05/12 17:02', 'Bruno Teixeira', 'Convite para reforma de banheiro', '2 correções; sem mudança de sentido.', 'sim']]],
      ['resumo_pro', 'Resumo do pedido para o profissional', 'auto', 'Adapta o resumo do pedido à profissão e ao perfil de quem está lendo ("Para o seu perfil").', 'Haiku 5.5', 'low', 2000, 0, 930, 3.7, '', 'Resumos adaptados',
        'Leia o resumo do pedido e o perfil do profissional.\nEscreva 2 frases dizendo por que o pedido combina ou não com ele.\nNão invente dados do pedido.', '',
        [['Diego Ramos', 'profissional', 41, 0.16], ['Heitor Campos', 'profissional', 33, 0.13], ['Marcos Lima', 'profissional', 29, 0.12]],
        [['hoje 09:02', 'Para Bruno Teixeira', 'Pedido de pintura de Camila Duarte', 'Combina: você faz pintura interna e o pedido é perto da sua região.', 'sim']]],
      ['fases', 'Explicação das fases', 'auto', 'Explica cada fase com base só no contrato que o profissional anexou. Fica guardado: abrir de novo não chama a IA.', 'Sonnet 5.5', 'medium', 8000, 0, 38, 4.1, '', 'Explicações',
        'Leia só as páginas do contrato anexado.\nPara cada fase, explique em linguagem simples o que será feito.\nSe o contrato não falar da fase, diga que não há detalhe no anexo.', '',
        [['Heitor Campos', 'profissional', 3, 0.33], ['Diego Ramos', 'profissional', 2, 0.21]],
        [['05/12 19:45', 'Contrato EX-0029', '4 fases explicadas', 'Fases 3 e 4 com detalhe; fase 1 sem detalhe no anexo.', 'sim']]],
      ['classificacao', 'Classificação do profissional', 'auto', 'Lê a profissão, os serviços e o sobre do profissional ao salvar o cadastro e marca as profissões da lista da plataforma.', 'Haiku 5.5', 'low', 2000, 1, 146, 0.9, '', 'Profissões marcadas',
        'Leia a profissão, os serviços e o texto "sobre" do profissional.\nMarque só profissões da lista fechada da plataforma.\nSe não tiver certeza, não marque.', '',
        [['Heitor Campos', 'profissional', 3, 0.02], ['Rodrigo Alves', 'profissional', 2, 0.01]],
        [['ontem 15:52', 'Heitor Campos', 'Encanador · Poceiro', 'Lido de "fossa ecológica e poço caipira".', 'sim'], ['03/12 10:20', 'Rodrigo Alves', 'Pintor', 'Lido do cadastro; "gesso" não está na lista e ficou de fora.', 'sim']]],
      ['escolha', 'Escolha das sugestões', 'auto', 'Depois de publicar, lê o pedido e as fichas dos candidatos que passaram nas regras e dá as notas do bônus e do selo "Combina com seu perfil".', 'Haiku 5.5', 'low', 6000, 3, 188, 5.6, '', 'Notas dadas',
        'Para cada candidato, dê uma nota de 0 a 10 de quanto a ficha combina com o pedido.\nJustifique em uma frase.\nO cálculo do bônus é feito pelo código, não por você.', '',
        [['Camila Duarte', 'cliente', 4, 0.12], ['Ana Ribeiro', 'cliente', 3, 0.09]],
        [['03/12 21:40', 'Pedido de Camila Duarte', 'Pintura de 3 cômodos · 6 candidatos', 'Marcos Lima 9 · Bruno Teixeira 8 · Rodrigo Alves 5. Dois ganharam o selo.', 'sim']]],
      ['analise_cliente', 'Analista do cliente', 'painel', 'Lê tudo da conta de um cliente e monta o perfil para vendas. Só roda quando o admin aperta Analisar.', 'Opus 5.5', 'high', 16000, 0, 21, 6.3, '', 'Perfis de cliente',
        'Leia o dossiê da conta. Cada traço precisa citar o ID do fato que o comprova.\nUse só as categorias e ações da lista fechada.\nSem dados, responda "sem_dados".', '',
        [['Rafael (admin)', 'admin', 21, 6.3]],
        [['05/12 11:00', 'Ana Ribeiro', 'Temperatura: quente', 'Publicou 3 pedidos em 10 dias e respondeu 2 propostas. Ação sugerida: lembrar do pedido de banheiro.', 'sim']]],
      ['analise_profissional', 'Analista do profissional', 'painel', 'Lê tudo da conta de um profissional e monta o perfil. Só roda quando o admin aperta Analisar.', 'Opus 5.5', 'high', 16000, 0, 17, 5.1, '', 'Perfis de profissional',
        'Leia o dossiê da conta. Cada traço precisa citar o ID do fato que o comprova.\nUse só as categorias e ações da lista fechada.\nSem dados, responda "sem_dados".', '',
        [['Rafael (admin)', 'admin', 17, 5.1]],
        [['04/12 16:30', 'Diego Ramos', 'Categoria: ativo', '4 contratos pagos no mês; responde em menos de 2 horas.', 'sim']]],
      ['analise_perguntas', 'Pergunte à IA', 'painel', 'Responde as perguntas do admin na aba Precisão da IA, só com os números do painel, sem dado pessoal.', 'Sonnet 5.5', 'high', 16000, 0, 12, 2.2, '', 'Respostas',
        'Responda só com os números do painel que recebeu.\nSe o número não estiver lá, diga que não tem.\nNão cite pessoas.', '',
        [['Rafael (admin)', 'admin', 12, 2.2]],
        [['03/12 10:15', 'Rafael (admin)', 'Qual a taxa de conclusão da proposta com IA?', '38% das conversas chegam ao fim; a maior parada é na pergunta das fases (34%).', 'sim']]],
    ];
    const DIR = RD ? RD.DIR : DIR_EX;
    const TIPO_U = { cliente: ['Cliente', '#7AA7FF'], profissional: ['Profissional', '#E8611A'], visitante: ['Visitante', '#8F8B85'], admin: ['Admin', '#A57CF0'] };
    const dIcone = (g) => (g === 'painel' ? D_PAINEL : g === 'auto' ? D_AUTO : D_IA);
    const ligada = (id) => (RD ? RD.ligadas[id] !== false : !st.desligadas[id]);
    // Pedido, proposta e ficha têm piso de Sonnet no servidor (ajustesDaIA.js): Haiku nelas vira Sonnet (B10).
    const temPiso = (x) => (RD ? !!x.pisoSonnet : ['pedido', 'proposta'].includes(x[0]));
    const dirGrupo = st.dGrupo || 'todas';
    const dirVis = DIR.filter((x) => dirGrupo === 'todas' || x[2] === dirGrupo);
    const dirCards = dirVis.map((x) => { const [id, nome, g, onde, modelo0, , , , usos, gasto, convRot] = x; const modelo1 = RD ? (modelo0 === 'padrao' ? 'Modelo padrão' : modelo0) : ((st.cfg || {})[id] || {}).modelo || modelo0; const modelo = temPiso(x) && modelo1 === 'Haiku 5.5' ? 'Sonnet 5.5 (Haiku não vale nesta IA)' : modelo1; const [gl, gc] = GRUPO[g]; const on = ligada(id);
      return { nome, onde, modelo, grupo: gl, grupoEstilo: 'font-size: 11px; font-weight: 700; color: ' + gc, cor: gc, d: dIcone(g), chip: chip(gc, 36),
        estado: 'width: 9px; height: 9px; flex: none; border-radius: 999px; background: ' + (on ? '#7EE0B0' : '#6F6C67'), estadoDica: on ? 'Ligada' : 'Desligada',
        usosRot: convRot ? 'Conversas 30 dias' : 'Usos 30 dias', usos: num(usos), gasto: usd(gasto), abrir: () => this.setState({ iaDir: id, iaAba: 'geral', cfgR: null, cfgOk: false }) }; });
    const DX = DIR.find((x) => x[0] === st.iaDir);
    let dx = { abas: [], numeros: [], dias: [], conversas: [], usuarios: [], cf: { modelos: [], esforcos: [], aviso: {} } };
    if (DX) { const [id, nome, g, onde, modelo, esf, maxT, teto, usos, gasto, convRot, saidaNome, prompt, extra, USU, SAI] = DX; const [gl, gc] = GRUPO[g]; const on = ligada(id);
      const convs = convRot ? CONVERSAS.filter((c) => (convRot === 'Visitante' ? c[2][0].startsWith('Visitante') : c[1] === convRot)) : [];
      const chamadas = SAI.map(([quando, quem, titulo, detalhe, ok], si) => { const k = id + '#' + si; const aberta = !!(st.chamAberta || {})[k];
        return { titulo: quem, previa: titulo, quando, status: ok === 'sim' ? 'Saída gerada' : 'Parou no meio', statusEstilo: tagEstilo(ok === 'sim' ? '#7EE0B0' : '#8F8B85'), custo: usd(gasto / Math.max(1, usos)),
          aberta, saida: detalhe, setaEstilo: 'flex: none; transition: transform .2s; transform: rotate(' + (aberta ? '90deg' : '0deg') + ')', abrir: () => this.setState({ chamAberta: { ...(this.state.chamAberta || {}), [k]: !aberta } }) }; });
      const conversasDX = convRot ? convs.map(([, rot, part, , quando, sit, extraC, msgs]) => { const [status, scor] = situacao(sit, extraC);
        return { titulo: titConv(part), previa: ultimaDe(msgs), quando, status, statusEstilo: tagEstilo(scor), custo: custoDe(msgs), aberta: false, saida: '', setaEstilo: 'display: none', abrir: () => this.setState({ conversa: chaveC(part, quando, msgs) }) }; }) : chamadas;
      const aba = st.iaAba || 'geral';
      const nConv = conversasDX.length;
      const ABAS = [['geral', 'Visão geral', '', 'M4 20V10M10 20V4M16 20v-7M22 20H2'], ['prompt', 'Configurações', '', 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4'], ['conversas', convRot ? 'Conversas' : 'Chamadas', String(nConv), convRot ? 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z' : 'M13 2 4 14h7l-1 8 9-12h-7z'], ['usuarios', 'Quem mais usou', String(USU.length), 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8']];
      const maxU = Math.max(0.0001, ...USU.map((u) => u[3]));
      const serieD = RD && DX.diario ? DX.diario : Array.from({ length: 14 }, (_, i) => { const v = gasto / 30 * (0.55 + 0.9 * Math.abs(Math.sin(i * 1.3 + id.length))); const d = new Date(2026, 11, 6 - (13 - i)); return { v, dia: String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') }; });
      const maxD = Math.max(0.0001, ...serieD.map((x) => x.v));
      dx = { nome, onde, grupo: gl, grupoEstilo: tagEstilo(gc), cor: gc, d: dIcone(g), chip: chip(gc, 46), estadoTxt: on ? 'Ligada' : 'Desligada', estadoEstilo: tagEstilo(on ? '#7EE0B0' : '#8F8B85'),
        abas: ABAS.map(([k, label, c, dI]) => { const on = aba === k; return { label, d: dI, on: on ? 'true' : 'false', conta: c, pick: () => this.setState({ iaAba: k }),
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 11px 6px 10px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; transition: background .2s ease; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          tinta: on ? '#E8611A' : '#8F8B85', textoEstilo: 'font-size: 12.5px; white-space: nowrap; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: c ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 700; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #D9D5CE') : 'display: none' }; }),
        verGeral: aba === 'geral', verPrompt: aba === 'prompt', verConversas: aba === 'conversas', verUsuarios: aba === 'usuarios',
        numeros: [
          { l: convRot ? 'Conversas' : 'Usos', v: num(usos), sub: 'últimos 30 dias' },
          { l: 'Gasto', v: usd(gasto), sub: 'últimos 30 dias' },
          { l: 'Custo médio', v: usd(gasto / Math.max(1, usos)), sub: convRot ? 'por conversa' : 'por uso' },
          { l: 'Deu certo', v: SAI.pct != null ? SAI.pct : SAI.length ? Math.round(SAI.filter((s) => s[4] === 'sim').length / SAI.length * 100) + '%' : '-', sub: convRot ? 'conversas que chegaram ao fim' : 'chamadas com saída gerada' },
        ],
        dias: serieD.map((x, i) => ({ dia: x.dia, texto: usd(x.v), estilo: 'flex: 1; height: ' + Math.max(2, x.v / maxD * 100) + '%; border-radius: 4px 4px 0 0; background: ' + (i === 13 ? gc : rgba(gc, 0.5)) })),
        prompt, extra: extra || 'Nenhuma. Usa só o texto padrão.', extraEstilo: 'padding: 12px 14px; border-radius: 12px; font-size: 12.5px; line-height: 1.5; ' + (extra ? 'background: rgba(232,97,26,0.08); color: #EDEBE7; box-shadow: inset 3px 0 0 #E8611A' : 'background: rgba(255,255,255,0.03); color: #8F8B85'),
        convAjuda: convRot ? 'Conversas desta IA. Toque para ler; em cada resposta da IA, a setinha mostra o que ela gerou por trás.' : 'Esta IA não conversa com ninguém: cada chamada recebe um dado e devolve uma saída. Toque na setinha para ver a saída.',
        conversas: conversasDX,
        usuarios: USU.map(([n, t, u, gs]) => { const [tl, tc] = TIPO_U[t]; return { nome: n, ini: n.split(' ').map((p) => p[0]).slice(0, 2).join('').replace('(', ''), avatar: 'width: 32px; height: 32px; flex: none; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 700; color: ' + tc + '; background: ' + rgba(tc, 0.14),
          tipo: tl, tipoEstilo: tagEstilo(tc), usos: u + (u === 1 ? ' uso' : ' usos'), gasto: usd(gs), barra: 'display: block; height: 100%; width: ' + (gs / maxU * 100) + '%; border-radius: 999px; background: ' + gc }; }) }; }

    // ---------- Ajustes ----------
    const ias = [['pedido', 'IA do pedido (cliente)', 'Monta o pedido com o cliente.'], ['proposta', 'IA da proposta', 'Monta fases, valores, pagamento e prazos.'], ['perfil', 'IA do perfil de demanda', 'Define que pedidos chegam ao profissional.'], ['teste', 'Teste sem conta', 'Proposta e pedido antes do cadastro. Limite por IP e teto diário.'], ['convite_link', 'Cliente manda o pedido por link', 'O cliente manda o pedido pelo WhatsApp a um profissional que conhece. Desligado: o botão some do app e o link não abre.']].map(([id, nome, texto]) => {
      // interruptores do sistema (não são IAs): teste sem conta e link do pedido (10/12/2026, padrão desligado)
      const on = !RD ? (id === 'convite_link' ? !!(st.desligadas || {}).convite_link_ligado : !st.desligadas[id]) : (st.iaSalvando || {})[id] !== undefined ? st.iaSalvando[id] : id === 'teste' ? !!(RD.teste && RD.teste.ligado_no_painel) : id === 'convite_link' ? !!(RD.teste && RD.teste.convite_pedido_link) : RD.ligadas[id] !== false;
      // O erro fica só na IA que falhou (antes um erro único aparecia em todas).
      const erroDesta = (st.iaErros || {})[id] || '';
      const salvandoEsta = (st.iaSalvando || {})[id] !== undefined;
      const alternarReal = () => { if ((this.state.iaSalvando || {})[id] !== undefined) return; const novo = !on;
        const semErro = { ...(this.state.iaErros || {}) }; delete semErro[id];
        this.setState({ iaSalvando: { ...(this.state.iaSalvando || {}), [id]: novo }, iaErros: semErro, iaConf: null });
        const fim = (erro) => { const x = { ...(this.state.iaSalvando || {}) }; delete x[id]; const er = { ...(this.state.iaErros || {}) }; if (erro) er[id] = erro; else delete er[id]; this.setState({ iaSalvando: x, iaErros: er }); };
        const linhaDaFicha = RD.DIR.find((d) => d[0] === id);
        if (id !== 'teste' && id !== 'convite_link' && !linhaDaFicha) { fim('a ficha desta IA ainda não carregou'); return; }
        const ficha = (linhaDaFicha || {}).ajuste || {};
        (id === 'teste' || id === 'convite_link' ? api('PUT', '/admin/ai-settings', id === 'teste' ? { teste_sem_conta: novo } : { convite_pedido_link: novo }).then(() => esquecer('/admin/ai-painel')) : salvarAjuste(id, { ...ficha, ligada: novo, motivo: novo ? 'Ligada no painel novo' : 'Desligada no painel novo' }))
          .then(() => fim(null)).catch((e) => fim(e && e.message ? e.message : 'erro')); };
      const alternarExemplo = () => this.setState({ iaConf: null, desligadas: id === 'convite_link' ? { ...st.desligadas, convite_link_ligado: !on } : { ...st.desligadas, [id]: on } });
      // Ligar e desligar pedem confirmação em dois passos (lote 2, E3): o interruptor abre a pergunta
      // e só o "Sim" grava. Ligar o teste sem conta gasta dinheiro.
      const confirmando = st.iaConf === id;
      const conseq = id === 'teste' ? (on ? 'Desligado, quem ainda não tem conta volta ao roteiro sem IA.' : 'Ligado, a IA responde quem ainda não tem conta, e isso gasta dinheiro.')
        : id === 'convite_link' ? (on ? 'Desligado, o botão some do app e o link não abre.' : 'Ligado, o cliente pode mandar o pedido por link.')
        : on ? 'Desligada, esta IA para de responder no app.' : 'Ligada, esta IA volta a responder no app.';
      return { nome, texto, erro: RD && erroDesta ? 'Não salvou: ' + erroDesta : '', aria: on ? 'true' : 'false',
        alternar: () => { if (salvandoEsta) return; this.setState({ iaConf: confirmando ? null : id }); },
        confirmando, confTexto: conseq, confTxt: on ? 'Tem certeza? Sim, desligar' : 'Tem certeza? Sim, ligar',
        confirmar: () => { if ((this.state.iaSalvando || {})[id] !== undefined) return; if (RD) alternarReal(); else alternarExemplo(); },
        cancelar: () => this.setState({ iaConf: null }),
        swEstilo: sw(on), swBola: bola(on) }; });

    // ---------- Limites ----------
    const lim = RD ? RD.lim || { cliente: { dia: 0, mes: 0 }, profissional: { dia: 0, mes: 0 } } : st.lim;
    const TIPO = { cliente: ['Cliente', '#7AA7FF'], profissional: ['Profissional', '#E8611A'] };
    // valores em centavos de dólar. [nome, tipo, segue o padrão?, dia próprio, mês próprio, motivo, gasto hoje, gasto no mês]
    const BASE_EX = [
      ['Diego Ramos', 'profissional', false, 500, 8000, 'manda muitas propostas por semana', 241, 3760],
      ['Marcos Lima', 'profissional', false, 400, 6000, 'parceiro do piloto', 382, 4810],
      ['Ana Ribeiro', 'cliente', false, 100, 1200, 'obra grande, muitos pedidos', 31, 472],
      ['Rodrigo Alves', 'profissional', false, 30, 300, 'limite reduzido por uso abusivo', 30, 281],
      ['Heitor Campos', 'profissional', true, 0, 0, '', 78, 1220],
      ['Bruno Teixeira', 'profissional', true, 0, 0, '', 200, 2790],
      ['Fernanda Costa', 'profissional', true, 0, 0, '', 117, 1804],
      ['Camila Duarte', 'cliente', true, 0, 0, '', 12, 93],
      ['Patrícia Nunes', 'cliente', true, 0, 0, '', 50, 218],
      ['Juliana Moura', 'cliente', true, 0, 0, '', 4, 41],
    ];
    const BASE = RD ? RD.BASE : BASE_EX;
    const pessoas = BASE.map(([nome, tipo, padrao, dia, mes, motivo, uDia, uMes], bi) => { const o = RD ? {} : st.pes[nome] || {}; const segue = o.segue !== undefined ? o.segue : padrao;
      const pd = RD ? dia : o.dia !== undefined ? o.dia : (dia || lim[tipo].dia * 2), pm = RD ? mes : o.mes !== undefined ? o.mes : (mes || lim[tipo].mes * 2);
      return { id: BASE[bi].id, nome, tipo, segue, dia: segue ? lim[tipo].dia : pd, mes: segue ? lim[tipo].mes : pm, motivo: motivo || (RD ? 'sem motivo gravado' : 'definido pela equipe'), uDia, uMes }; });
    const avatar = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: ' + Math.round(t * 0.36) + 'px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.14);
    const cu = (c) => usd(c / 100);
    const ini = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('');
    const barra = (u, m) => { const p = Math.min(1, u / Math.max(1, m)); return 'display: block; height: 100%; width: ' + (p * 100) + '%; border-radius: 999px; background: ' + (p >= 1 ? '#F87171' : p >= 0.8 ? '#F5B84B' : '#7EE0B0'); };
    const fmt = (c) => (c / 100).toFixed(2).replace('.', ',');
    const ler = (t, zeroVale) => { const x = String(t || '').trim().replace(/^US\$\s*/i, '').replace(/\./g, (m, i, all) => (all.indexOf(',') >= 0 ? '' : '.')).replace(',', '.'); if (!/^\d+(\.\d{0,2})?$/.test(x)) return NaN; const n = Math.round(parseFloat(x) * 100); return n > 0 || (zeroVale && n === 0) ? n : NaN; };
    // Teto por conta (padrão e próprio): a API aceita de 0 a 1.000 dólares e 0 deixa a IA da conta parada (B9).
    const lerConta = (t) => { const n = ler(t, true); return n <= 100000 ? n : NaN; };
    const RUIM_CONTA = 'Valor inválido: de 0 a 1.000 dólares, ex.: 0,50 (0 deixa a IA parada)';
    const caixa = (mudou, ruim) => 'display: flex; align-items: center; gap: 6px; padding: 7px 10px; border-radius: 10px; background: rgba(255,255,255,0.05); box-shadow: inset 0 0 0 1px ' + (ruim ? '#F87171' : mudou ? '#E8611A' : 'rgba(255,255,255,0.1)');
    const aviso = (ruim, mudou, ok, textoOk) => ({ bloq: ruim || !mudou ? 'true' : 'false',
      t: ruim ? 'Valor inválido: digite só o número em dólares, ex.: 0,50' : mudou ? 'Alteração pendente: só passa a valer depois de confirmar.' : ok ? textoOk : '',
      estilo: 'font-size: 12px; color: ' + (ruim ? '#F87171' : mudou ? '#F5B84B' : '#7EE0B0') + (ruim || mudou || ok ? '' : '; display: none'),
      botao: 'height: 36px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ruim || !mudou ? 'background: rgba(255,255,255,0.06); color: #6F6B66; cursor: default' : 'background: #E8611A; color: #FFFFFF; cursor: pointer') });
    const rasc = st.rasc || {};
    const chaves = [];
    ['cliente', 'profissional'].forEach((t) => ['dia', 'mes'].forEach((c) => chaves.push([t, c])));
    const rv = (t, c) => (rasc[t + '.' + c] !== undefined ? rasc[t + '.' + c] : fmt(lim[t][c]));
    const pRuim = chaves.some(([t, c]) => isNaN(lerConta(rv(t, c))));
    const pMudou = chaves.some(([t, c]) => lerConta(rv(t, c)) !== lim[t][c]);
    const pAviso = aviso(pRuim, pMudou, st.confirmado, 'Confirmado. Já vale para todos que seguem o padrão.');
    if (pRuim) pAviso.t = RUIM_CONTA;
    if (RD && st.padErro) pAviso.t = 'Não salvou: ' + st.padErro;
    if (RD && st.padSalvando) pAviso.t = 'Salvando…';

    // ---------- API: chaves cadastradas ----------
    const APIS = st.apis || [{ id: 'k1', nome: 'Claude · principal', prov: 'Anthropic', fim: '4f2a', em: '01/12/2026' }];
    const chaveDe = (iaId) => ((st.cfg || {})[iaId] || {}).chave || 'k1';
    const apis = APIS.map((a, i) => { const lig = DIR.filter((x) => chaveDe(x[0]) === a.id); const pode = i > 0 && lig.length === 0;
      return { nome: a.nome, prov: a.prov, em: a.em, chave: (a.prov === 'Anthropic' ? 'sk-ant-' : a.prov === 'OpenAI' ? 'sk-' : '') + '••••••••••••' + a.fim,
        ias: lig.length + ' de ' + DIR.length, gasto: usd(lig.reduce((t, x) => t + x[9], 0)), chip: chip('#E8611A', 36),
        padraoEstilo: i === 0 ? tagEstilo('#E8611A') : 'display: none',
        removerTxt: i === 0 ? 'Chave padrão: todas as IAs começam nela' : pode ? 'Remover API' : 'Para remover, troque as IAs desta chave',
        removerEstilo: 'height: 32px; border-radius: 9px; border: 0; font-family: inherit; font-size: 12px; font-weight: 600; ' + (pode ? 'background: rgba(248,113,113,0.1); color: #F87171; cursor: pointer' : 'background: transparent; color: #6F6C67; cursor: default'),
        remover: () => { if (pode) this.setState({ apis: APIS.filter((x) => x.id !== a.id) }); },
        // Testar chave: routerAdmin.js:195
        teste: ((st.apiTeste || {})[a.id]) || 'Ainda não testada nesta sessão', testeEstilo: 'flex: 1; font-size: 11.5px; color: ' + ((st.apiTeste || {})[a.id] ? '#7EE0B0' : '#8F8B85'),
        testar: () => this.setState({ apiTeste: { ...(st.apiTeste || {}), [a.id]: 'Funcionou: respondeu em 0,8 s' } }) }; });
    const NA = st.novaApi;
    let na = { provs: [] };
    if (NA) { const ok = NA.nome.trim().length > 0 && NA.chave.trim().length >= 12; const set = (o) => this.setState({ novaApi: { ...this.state.novaApi, ...o } });
      // O olho da chave (17/12/2026, spec 2026-12-olho-na-senha): começa fechado.
      const verChave = !!NA.verChave;
      na = { nome: NA.nome, chave: NA.chave, chaveTipo: verChave ? 'text' : 'password', olhoVisivel: verChave, olhoEscondido: !verChave,
        olhoRotulo: verChave ? 'Ocultar chave' : 'Mostrar chave', olhoAberto: String(verChave), alternarOlho: () => set({ verChave: !verChave }),
        digitaNome: (e) => { if (e && e.target) set({ nome: e.target.value }); }, digitaChave: (e) => { if (e && e.target) set({ chave: e.target.value }); },
        provs: ['Anthropic', 'OpenAI', 'Outro'].map((pv) => ({ label: pv, on: NA.prov === pv ? 'true' : 'false', pick: () => set({ prov: pv }), estilo: 'flex: 1; height: 36px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; cursor: pointer; ' + (NA.prov === pv ? 'background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 1px #E8611A; color: #F4F2EE; font-weight: 700' : 'background: rgba(255,255,255,0.04); color: #B5B1AA; font-weight: 500') })),
        aviso: ok ? '' : 'Preencha o nome e cole a chave.', avisoEstilo: 'flex: 1; font-size: 11.5px; color: #8F8B85', bloq: ok ? 'false' : 'true',
        botao: 'height: 36px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ok ? 'background: #E8611A; color: #FFFFFF; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6B66; cursor: default'),
        salvar: () => { if (!ok) return; const c = NA.chave.trim(); this.setState({ apis: APIS.concat([{ id: 'k' + Date.now(), nome: NA.nome.trim(), prov: NA.prov, fim: c.slice(-4), em: '06/12/2026' }]), novaApi: null }); } }; }

    // ---------- Diretrizes: configuração editável da IA aberta ----------
    if (DX) { const [id, , g, , modelo, esf, maxT, teto, , gasto] = DX; const on = ligada(id);
      const base = RD ? { chave: 'k1', modelo, esf, maxT, teto: Math.round(teto * 100) } : { chave: 'k1', ...((st.cfg || {})[id] || { modelo, esf, maxT, teto: Math.round(teto * 100) }) };
      const r = st.cfgR || {};
      const cur = { chave: r.chave !== undefined ? r.chave : base.chave, modelo: r.modelo !== undefined ? r.modelo : base.modelo, esf: r.esf !== undefined ? r.esf : base.esf, tok: r.tok !== undefined ? r.tok : String(base.maxT),
        tetoOn: r.tetoOn !== undefined ? r.tetoOn : base.teto > 0, sit: r.sit !== undefined ? r.sit : on, teto: r.teto !== undefined ? r.teto : (base.teto > 0 ? fmt(base.teto) : '') };
      const tokN = /^\d+$/.test(String(cur.tok).replace(/\./g, '')) ? parseInt(String(cur.tok).replace(/\./g, ''), 10) : NaN;
      const tokMin = RD ? 2000 : 500, tokMax = RD ? 32000 : 64000;
      const tokRuim = isNaN(tokN) || tokN < tokMin || tokN > tokMax;
      const tetoN = cur.tetoOn ? ler(cur.teto) : 0, tetoRuim = cur.tetoOn && isNaN(tetoN);
      const piso = temPiso(DX), haikuNoPiso = piso && cur.modelo === 'Haiku 5.5';
      const ruim = tokRuim || tetoRuim || haikuNoPiso;
      const mudou = cur.sit !== on || cur.chave !== base.chave || cur.modelo !== base.modelo || cur.esf !== base.esf || tokN !== base.maxT || (cur.tetoOn ? tetoN : 0) !== base.teto;
      const setR = (o) => this.setState({ cfgR: { ...(this.state.cfgR || {}), ...o }, cfgOk: false });
      const av = aviso(ruim, mudou, st.cfgOk, 'Confirmado. A IA já usa a nova configuração.');
      if (tokRuim) av.t = 'Tamanho inválido: use um número entre ' + num(tokMin) + ' e ' + num(tokMax) + ' tokens.';
      if (haikuNoPiso) av.t = 'Esta IA não usa Haiku: o mínimo dela é Sonnet, e o servidor troca Haiku por Sonnet. Escolha Sonnet, Opus' + (RD ? ' ou o padrão.' : '.');
      if (RD && st.cfgErro) av.t = 'Não salvou: ' + st.cfgErro;
      if (RD && st.cfgSalvando) av.t = 'Salvando…';
      const opcao = (on2) => 'flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; padding: 9px 11px; border: 0; border-radius: 10px; font-family: inherit; text-align: left; cursor: pointer; transition: background .2s; ' + (on2 ? 'background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 1px #E8611A' : 'background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06)');
      const lab = (on2) => 'font-size: 13px; font-weight: 700; color: ' + (on2 ? '#F4F2EE' : '#B5B1AA');
      const MOD = (RD ? [['padrao', 'Padrão', 'o que o código usa']] : []).concat([['Haiku 5.5', 'Haiku', piso ? 'não vale nesta IA: vira Sonnet' : 'rápido e barato'], ['Sonnet 5.5', 'Sonnet', 'equilíbrio'], ['Opus 5.5', 'Opus', 'mais capaz, mais caro']]);
      const ESFS = [['low', 'Baixo', 'responde rápido'], ['medium', 'Médio', 'pensa um pouco'], ['high', 'Alto', 'pensa mais']];
      const CHAVES = RD ? [] : APIS.map((a) => [a.id, a.nome]);
      dx.cf = {
        chaves: CHAVES.map(([k, l]) => ({ label: l, on: cur.chave === k ? 'true' : 'false', marca: 'font-weight: 700; color: #E8611A' + (cur.chave === k ? '' : '; visibility: hidden'),
          estilo: 'display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 8px; font-family: inherit; font-size: 13px; text-align: left; cursor: pointer; ' + (cur.chave === k ? 'background: rgba(232,97,26,0.1); color: #F4F2EE; font-weight: 700' : 'background: transparent; color: #D9D5CE; font-weight: 500'),
          pick: () => { setR({ chave: k }); this.setState({ chaveAberta: false }); } })),
        verChave: !RD, chaveNome: RD ? '' : (CHAVES.find((x) => x[0] === cur.chave) || CHAVES[0])[1], chaveAberta: !!st.chaveAberta, chaveAria: st.chaveAberta ? 'true' : 'false',
        abreChave: () => this.setState({ chaveAberta: !this.state.chaveAberta }), chaveSeta: 'transition: transform .2s; transform: rotate(' + (st.chaveAberta ? '180deg' : '0deg') + ')',
        chaveBorda: 'inset 0 0 0 1px ' + (cur.chave !== base.chave ? '#E8611A' : 'rgba(255,255,255,0.1)'),
        modelos: MOD.map(([k, l, sub]) => ({ label: l, sub, on: cur.modelo === k ? 'true' : 'false', estilo: opcao(cur.modelo === k), labelEstilo: lab(cur.modelo === k), pick: () => setR({ modelo: k }) })),
        esforcos: ESFS.map(([k, l, sub]) => ({ label: l, sub, on: cur.esf === k ? 'true' : 'false', estilo: opcao(cur.esf === k), labelEstilo: lab(cur.esf === k), pick: () => setR({ esf: k }) })),
        tok: cur.tok, tokCaixa: caixa(tokN !== base.maxT, tokRuim), digitaTok: (e) => { if (e && e.target) setR({ tok: e.target.value }); },
        tokDica: tokRuim ? 'entre ' + num(tokMin) + ' e ' + num(tokMax) : 'cerca de ' + num(Math.round(tokN * 0.7 / 100) * 100) + ' palavras',
        tetoOn: cur.tetoOn, tetoAria: cur.tetoOn ? 'true' : 'false', tetoSw: sw(cur.tetoOn), tetoBola: bola(cur.tetoOn), alternaTeto: () => setR({ tetoOn: !cur.tetoOn }),
        tetoExplica: cur.tetoOn ? 'Passou do teto, a IA para até a meia-noite.' : 'Sem teto próprio: vale só o limite de cada pessoa.',
        teto: cur.teto, tetoCaixa: caixa(cur.tetoOn && tetoN !== base.teto, tetoRuim), digitaTeto: (e) => { if (e && e.target) setR({ teto: e.target.value }); },
        tetoDica: 'gasto médio: ' + usd(gasto / 30) + ' por dia',
        sitMin: cur.sit ? 'ligada' : 'desligada', sitExplica: cur.sit ? 'Em uso no app.' : 'Fora do app: ninguém consegue usar esta IA.', sitAria: cur.sit ? 'true' : 'false', sitSw: sw(cur.sit), sitBola: bola(cur.sit),
        alternaSit: () => setR({ sit: !cur.sit }),
        aviso: av,
        descEstilo: 'height: 36px; padding: 0 14px; border-radius: 10px; border: 0; background: rgba(255,255,255,0.05); color: #D9D5CE; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer' + (mudou ? '' : '; display: none'),
        descartar: () => this.setState({ cfgR: null, cfgOk: false, cfgErro: null }),
        confirmar: () => { if (ruim || !mudou || st.cfgSalvando) return;
          if (RD) {
            const aj = DX.ajuste || {};
            this.setState({ cfgSalvando: true, cfgErro: null });
            salvarAjuste(id, { ...aj, ligada: cur.sit, modelo: cur.modelo === 'padrao' ? null : MODELO_CHAVE[cur.modelo] || null, esforco: cur.esf !== base.esf ? cur.esf : aj.esforco ?? null,
              max_tokens: tokN !== base.maxT ? tokN : aj.max_tokens ?? null, teto_diario_usd: cur.tetoOn ? tetoN / 100 : null, motivo: 'Configurações da IA no painel novo' })
              .then(() => this.setState({ cfgR: null, cfgOk: true, cfgSalvando: false }))
              .catch((e) => this.setState({ cfgSalvando: false, cfgErro: e && e.message ? e.message : 'erro' }));
            return;
          }
          this.setState({ desligadas: { ...this.state.desligadas, [id]: !cur.sit }, cfg: { ...(this.state.cfg || {}), [id]: { chave: cur.chave, modelo: cur.modelo, esf: cur.esf, maxT: tokN, teto: cur.tetoOn ? tetoN : 0 } }, cfgR: null, cfgOk: true }); } }; }
    const confirmarPadrao = () => { if (pRuim || !pMudou) return;
      if (RD) { const v = (t, c) => lerConta(rv(t, c)) / 100;
        this.setState({ padSalvando: true, padErro: null });
        salvarPadroes({ cliente: { dia: v('cliente', 'dia'), mes: v('cliente', 'mes') }, profissional: { dia: v('profissional', 'dia'), mes: v('profissional', 'mes') }, motivo: 'Padrão de gasto por conta alterado no painel novo' })
          .then(() => this.setState({ padSalvando: false, rasc: null, confirmado: true })).catch((e) => this.setState({ padSalvando: false, padErro: e && e.message ? e.message : 'erro' }));
        return; } const novo = { cliente: { ...lim.cliente }, profissional: { ...lim.profissional } }; chaves.forEach(([t, c]) => { novo[t][c] = lerConta(rv(t, c)); }); this.setState({ lim: novo, rasc: null, confirmado: true }); };
    const mudaPes = (nome, patch) => this.setState({ pes: { ...st.pes, [nome]: { ...(st.pes[nome] || {}), ...patch } } });
    const padroes = ['cliente', 'profissional'].map((t) => ({ nome: t === 'cliente' ? 'Clientes' : 'Profissionais', quantos: pessoas.filter((p) => p.tipo === t && p.segue).length + ' seguem o padrão',
      campos: [['dia', 'Gasto máximo por dia'], ['mes', 'Gasto máximo por mês']].map(([c, l]) => { const v = rv(t, c), n = lerConta(v); return { l, v, caixa: caixa(n !== lim[t][c], isNaN(n)), digita: (e) => { if (e && e.target) this.setState({ rasc: { ...(this.state.rasc || {}), [t + '.' + c]: e.target.value }, confirmado: false }); } }; }) }));
    const doTipoP = pessoas.filter((p) => st.pTipo === 'todos' || p.tipo === st.pTipo);
    const vis = doTipoP.filter((p) => st.pModo === 'todos' || (st.pModo === 'padrao') === p.segue).sort((a, b) => (a.segue - b.segue) || a.nome.localeCompare(b.nome));
    const pessoasL = vis.map((p) => { const [tl, tc] = TIPO[p.tipo];
      return { nome: p.nome, ini: ini(p.nome), avatar: avatar(tc, 34), tipo: tl, tipoEstilo: tagEstilo(tc),
        sub: p.segue ? 'Limite padrão de ' + (p.tipo === 'cliente' ? 'clientes' : 'profissionais') + ': ' + cu(p.dia) + ' por dia, ' + cu(p.mes) + ' por mês' : 'Limite próprio: ' + cu(p.dia) + ' por dia, ' + cu(p.mes) + ' por mês · ' + p.motivo,
        hoje: cu(p.uDia) + ' de ' + cu(p.dia), mes: cu(p.uMes) + ' de ' + cu(p.mes), barraDia: barra(p.uDia, p.dia), barraMes: barra(p.uMes, p.mes),
        marca: p.segue ? 'Segue o padrão' : 'Limite próprio', marcaEstilo: tagEstilo(p.segue ? '#8F8B85' : '#E8611A'), abrir: () => this.setState({ pessoa: p.nome, rp: { proprio: !p.segue, dia: fmt(p.dia), mes: fmt(p.mes) } }) }; });
    const tiposP = [['todos', 'Todos'], ['cliente', 'Clientes'], ['profissional', 'Profissionais']].map(([id, label]) => ({ label, estilo: seg(st.pTipo === id), pick: () => this.setState({ pTipo: id }) }));
    const PA = pessoas.find((p) => p.nome === st.pessoa);
    let pe = { campos: [] };
    if (PA) { const [tl, tc] = TIPO[PA.tipo]; const rp = st.rp || { proprio: !PA.segue, dia: fmt(PA.dia), mes: fmt(PA.mes) };
      const nD = lerConta(rp.dia), nM = lerConta(rp.mes), ruim = rp.proprio && (isNaN(nD) || isNaN(nM));
      const mudou = rp.proprio !== !PA.segue || (rp.proprio && (nD !== PA.dia || nM !== PA.mes));
      const setRp = (patch) => this.setState({ rp: { ...(this.state.rp || rp), ...patch } });
      const daPadrao = lim[PA.tipo];
      pe = { nome: PA.nome, ini: ini(PA.nome), avatar: avatar(tc, 42), tipo: tl, hoje: cu(PA.uDia) + ' de ' + cu(PA.dia), mes: cu(PA.uMes) + ' de ' + cu(PA.mes), motivo: PA.motivo, proprio: rp.proprio, aria: rp.proprio ? 'true' : 'false',
        explica: rp.proprio ? 'Ligado: usa os valores abaixo e não muda quando o padrão muda. 0 deixa a IA desta conta parada.' : 'Desligado: segue o padrão de ' + (PA.tipo === 'cliente' ? 'clientes' : 'profissionais') + ' (' + cu(daPadrao.dia) + ' por dia, ' + cu(daPadrao.mes) + ' por mês).',
        alternar: () => setRp({ proprio: !rp.proprio }), swEstilo: sw(rp.proprio), swBola: bola(rp.proprio),
        aviso: (() => { const a = aviso(ruim, mudou, false, ''); if (ruim) a.t = RUIM_CONTA; if (RD && st.peErro) a.t = 'Não salvou: ' + st.peErro; if (RD && st.peSalvando) a.t = 'Salvando…'; return a; })(),
        confirmar: () => { if (ruim || !mudou) return;
          if (RD) { if (st.peSalvando) return; this.setState({ peSalvando: true, peErro: null });
            salvarTetoDaConta(PA.id, rp.proprio ? { dia_usd: nD / 100, mes_usd: nM / 100, motivo: 'Teto próprio definido no painel novo' } : { dia_usd: null, mes_usd: null, motivo: 'Voltou ao padrão no painel novo' })
              .then(() => this.setState({ peSalvando: false, pessoa: null, rp: null })).catch((e) => this.setState({ peSalvando: false, peErro: e && e.message ? e.message : 'erro' }));
            return; }
          mudaPes(PA.nome, rp.proprio ? { segue: false, dia: nD, mes: nM } : { segue: true }); this.setState({ pessoa: null, rp: null }); },
        campos: [['dia', 'Gasto máximo por dia', nD, PA.dia], ['mes', 'Gasto máximo por mês', nM, PA.mes]].map(([c, l, n, atual]) => ({ l, v: rp[c], caixa: caixa(n !== atual, isNaN(n)), digita: (e) => { if (e && e.target) setRp({ [c]: e.target.value }); } })) }; }

    // ---------- Topo ----------
    let filtros = [], resumo = '';
    if (st.aba === 'geral') { filtros = PER.map(([id, label]) => ({ label, conta: '', contaEstilo: 'display: none', estilo: seg(per[0] === id), pick: () => this.setState({ per: id }) })); resumo = 'Período: ' + per[1].toLowerCase(); }
    if (st.aba === 'conversas') { filtros = tiposC.map(([id, label]) => ({ label, conta: String(CONVERSAS.filter((c) => id === 'todas' || c[1] === id).length), contaEstilo: conta(st.cTipo === id), estilo: seg(st.cTipo === id), pick: () => this.setState({ cTipo: id }) })); resumo = CONVERSAS.length + ' conversas com IA · ' + CONVERSAS.filter((c) => c[5] === 'sim').length + ' concluídas'; }
    if (st.aba === 'ajustes') { filtros = [['todos', 'Todos'], ['padrao', 'Segue o padrão'], ['proprio', 'Limite próprio']].map(([id, label]) => ({ label, conta: String(doTipoP.filter((p) => id === 'todos' || (id === 'padrao') === p.segue).length), contaEstilo: conta(st.pModo === id), estilo: seg(st.pModo === id), pick: () => this.setState({ pModo: id }) })); resumo = ias.filter((i) => i.aria === 'true').length + ' de ' + ias.length + ' IAs ligadas · ' + pessoas.filter((p) => !p.segue).length + ' pessoas com limite próprio'; }
    if (st.aba === 'api' && RD) resumo = 'Chaves de API: fora do painel novo';
    else if (st.aba === 'api') { resumo = APIS.length + (APIS.length === 1 ? ' chave cadastrada' : ' chaves cadastradas') + ' · toda IA começa na ' + APIS[0].nome + ' · troque a chave na ficha de cada IA'; }
    if (st.aba === 'diretrizes') { filtros = [['todas', 'Todas'], ['cliente', 'Cliente'], ['profissional', 'Profissional'], ['auto', 'Automáticas'], ['painel', 'Painel']].map(([id, label]) => ({ label, conta: String(DIR.filter((x) => id === 'todas' || x[2] === id).length), contaEstilo: conta(dirGrupo === id), estilo: seg(dirGrupo === id), pick: () => this.setState({ dGrupo: id }) })); resumo = DIR.length + ' IAs · ' + usd(DIR.reduce((t, x) => t + x[9], 0)) + ' gastos em 30 dias · toque numa IA para ver a ficha'; }

    if (RD && RD.erro) resumo = 'Não foi possível carregar do servidor: ' + RD.erro;
    else if (RD && RD.carregando) resumo = 'Carregando do servidor…' + (resumo ? ' · ' + resumo : '');
    // Baixar conversa (conversaParaBaixar.ts): gera o arquivo no navegador, sem passar pelo servidor
    const baixar = (fmt) => () => { if (!CA) return; const msgs = CA[7] || []; const nome = 'conversa-ia-' + String(CA[4]).replace(/[^0-9a-z]+/gi, '-') + '.' + fmt;
      const corpo = fmt === 'json' ? JSON.stringify({ participantes: CA[2], quando: CA[4], mensagens: msgs.map((m) => ({ de: m[0], hora: m[1], texto: m[2] })) }, null, 2) : msgs.map((m) => '[' + m[1] + '] ' + m[0] + ': ' + m[2]).join('\n\n');
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([corpo], { type: fmt === 'json' ? 'application/json' : 'text/plain' })); a.download = nome; a.click(); } catch (e) { /* fora do navegador */ }
      this.setState({ baixou: nome }); };
    // Ajustes extras da IA aberta (ajustesDaIA.js:32)
    const ajK = DX ? DX[0] : 'x'; const ajReal = RD && DX ? (() => { const a = DX.ajuste || {}, pd = DX.padroes || {}; return { hora: a.limite_por_hora ? String(a.limite_por_hora) : '', rodadas: String(a.max_rodadas || pd.max_rodadas || ''), ex: a.exemplos || '' }; })() : null;
    const ajV = ajReal || (st.ajV || {})[ajK] || { hora: '20', rodadas: '12', ex: 'Pedido: "trocar piso da cozinha, 12 m²" → perguntar o tipo de piso e se tira o antigo.' }; const ajE = st.ajE && st.ajE.k === ajK ? st.ajE : null;
    const ajMudou = ajE && (ajE.hora !== ajV.hora || ajE.rodadas !== ajV.rodadas || ajE.ex !== ajV.ex); const ajNum = (v, a, b) => /^\d+$/.test(String(v)) && +v >= a && +v <= b;
    const ajLim = RD ? { h: 10000, r: 10 } : { h: 500, r: 60 };
    const ajOk = ajMudou && (RD && ajE.hora === '' ? true : ajNum(ajE.hora, 1, ajLim.h)) && ajNum(ajE.rodadas, 1, ajLim.r) && (ajE.mot || '').trim().length >= 5;
    const ajHistReal = RD && DX ? [].concat(DX.ajuste && DX.ajuste.em ? [[quandoCurto(DX.ajuste.em), 'Versão atual das instruções', DX.ajuste.por || 'equipe']] : [], (DX.historico || []).map((h) => [quandoCurto(h.em), 'Versão anterior das instruções' + (h.extra ? ' (com instruções extras)' : ''), h.por || 'equipe']), [['', 'Texto padrão do código', 'sistema']]) : null;
    const ajHist = ajHistReal || ((st.ajH || {})[ajK] || []).concat([['03/12 16:10', 'Instruções extras: pedir foto do local antes de orçar', 'Rafael'], ['01/12 09:00', 'Texto padrão do código (versão inicial)', 'sistema']]);
    const ajPadC = st.ajPad === ajK;
    const aj = { editando: !!ajE, lendo: !ajE, exemplos: ajV.ex, exEd: ajE ? ajE.ex : '', mot: ajE ? ajE.mot || '' : '',
      campos: [['hora', 'Limite por hora (por pessoa)', 'usos por hora'], ['rodadas', 'Máximo de rodadas', 'idas e voltas por conversa']].map(([k, l, dica]) => ({ l, dica, v: ajV[k], ed: ajE ? ajE[k] : '', digita: (e) => this.setState({ ajE: { ...ajE, [k]: e && e.target ? e.target.value : '', c: false } }) })),
      digitaEx: (e) => this.setState({ ajE: { ...ajE, ex: e && e.target ? e.target.value : '', c: false } }), digitaMot: (e) => this.setState({ ajE: { ...ajE, mot: e && e.target ? e.target.value : '', c: false } }),
      liberar: () => this.setState({ ajE: { k: ajK, ...ajV, mot: '', c: false } }), cancelar: () => this.setState({ ajE: null }),
      falta: !ajE ? '' : RD && st.ajErro ? 'Não salvou: ' + st.ajErro : !ajMudou ? 'Mude algum valor.' : !ajOk ? 'Limite de 1 a ' + num(ajLim.h) + (RD ? ' (vazio = padrão)' : '') + ', rodadas de 1 a ' + ajLim.r + ' e o motivo.' : ajE.c ? 'Clique de novo para salvar.' : '',
      salvarTxt: ajE && ajE.c ? 'Tem certeza? Sim, salvar' : 'Salvar',
      salvarEstilo: 'height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ajOk ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
      salvar: !ajOk ? () => {} : !ajE.c ? () => this.setState({ ajE: { ...ajE, c: true } }) : RD ? () => { this.setState({ ajErro: null }); salvarAjuste(ajK, { ...(DX.ajuste || {}), limite_por_hora: ajE.hora === '' ? null : Number(ajE.hora), max_rodadas: Number(ajE.rodadas), exemplos: ajE.ex.trim() || null, motivo: (ajE.mot || '').trim() }).then(() => this.setState({ ajE: null })).catch((e) => this.setState({ ajErro: e && e.message ? e.message : 'erro', ajE: { ...this.state.ajE, c: false } })); } : () => this.setState({ ajV: { ...(st.ajV || {}), [ajK]: { hora: ajE.hora, rodadas: ajE.rodadas, ex: ajE.ex } }, ajE: null, ajH: { ...(st.ajH || {}), [ajK]: [['agora', 'Limites e exemplos: ' + ajE.mot.trim(), 'Rafael']].concat((st.ajH || {})[ajK] || []) } }),
      hist: ajHist.map(([q, t, quem]) => ({ q, t, quem })),
      padraoTxt: ajPadC ? 'Tem certeza? Voltar ao padrão' : 'Voltar ao texto padrão',
      padraoEstilo: 'height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (ajPadC ? 'background: #E8611A; color: #141413' : 'background: rgba(255,255,255,0.06); color: #D9D5CE'),
      padrao: ajPadC && RD ? () => { this.setState({ ajPad: null, ajErro: null }); salvarAjuste(ajK, { ...(DX.ajuste || {}), instrucoes: null, extra: null, motivo: 'Voltou ao texto padrão do código' }).catch((e) => this.setState({ ajErro: e && e.message ? e.message : 'erro' })); } : ajPadC ? () => this.setState({ ajPad: null, ajH: { ...(st.ajH || {}), [ajK]: [['agora', 'Voltou ao texto padrão do código (instruções extras apagadas)', 'Rafael']].concat((st.ajH || {})[ajK] || []) } }) : () => this.setState({ ajPad: ajK }) };
    return { aj, baixarTxt: baixar('txt'), baixarJson: baixar('json'), atalhos, filtros, resumo, filtrosEstilo: filtros.length ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none',
      verGeral: st.aba === 'geral', verConversas: st.aba === 'conversas', verAjustes: st.aba === 'ajustes', verDiretrizes: st.aba === 'diretrizes', verApi: st.aba === 'api' && !RD, verApiFora: st.aba === 'api' && !!RD, apis, novaApiAberta: !!NA, na, abrirNovaApi: () => this.setState({ novaApi: { nome: '', prov: 'Anthropic', chave: '' } }), fecharNovaApi: () => this.setState({ novaApi: null }), dirCards, iaAberta: !!DX, dx, fecharIA: () => this.setState({ iaDir: null, cfgR: null, cfgOk: false, chaveAberta: false }),
      numeros, barras, eixoY, grafGap: nB > 60 ? '1px' : nB > 30 ? '2px' : '4px', grafTotal: usd(totalV), grafSub: hora ? 'Por hora, hoje' : 'Por dia, últimos ' + nB + ' dias', porIA, funil, saude, abandono, teto: teto2,
      conversas, convResumo: conversas.length + ' conversas', semConversa: conversas.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85',
      conversaAberta: !!CA, conv, fecharConversa: () => this.setState({ conversa: null, convFoco: null, notaFoco: null }), ias,
      padroes, pessoasL, tiposP, semPessoa: pessoasL.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85',
      pessoaAberta: !!PA, pe, fecharPessoa: () => this.setState({ pessoa: null, rp: null }), pAviso, confirmarPadrao, parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); } };
  }
}
