// @ts-nocheck
/* Lógica da tela Mapa, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Mapa.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1060}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { f: 'tudo', painel: null, foco: null, visita: null, analise: null, ferramenta: 'sel', rascunho: [], extras: {}, novas: [], textos: {}, nomes: {}, editando: null, criando: false, renomeando: false, filtros: false, sel: {}, ferr: {}, dia: 34, tick: 0, txt: '', nomeNovo: '', pedido: null, perfil: null, convites: {} }; this.acum = 0; }
  renderVals() {
    const st = this.state;
    const f = st.f;
    const N = 92; const HOJE = 34; // 01/11/2026 a 31/01/2027; hoje = 05/12
    const vivo = st.dia === HOJE;
    // Modo ao vivo: um evento novo chega a cada 5 segundos.
    if (vivo && !this.relogio) this.relogio = setInterval(() => { const s0 = this.state; if (s0.dia === HOJE && !s0.foco && !s0.editando && !s0.criando && !s0.renomeando && !s0.perfil) this.setState({ tick: this.state.tick + 1 }); }, 5000);

    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 11px; border-radius: 7px; font-family: inherit; font-size: 12px; font-weight: 600; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    
    // Barra de cima: ações de operação, no formato da barra lateral com quadrados.
    const FER = [
      ['busca', 'Buscar', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', 'Endereço, cidade, pessoa, contrato ou pedido', 0],
      ['filtros', 'Filtros', 'M4 6h16M7 12h10M10 18h4', 'Especialidade, situação, valor, região e mais', Object.keys(st.sel).length],
      ['situacoes', 'Situações', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', 'Foque no histórico inteiro de um contrato', 0],
      ['visitas', 'Visitas', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 13.5a1.8 1.8 0 1 0 0 .1', 'Visitas de hoje; as que estão a caminho mostram a rota', 2],
      ['analises', 'Análises', 'M5 7l6-3 8 4-2 9-8 3-5-6zM5 7h.01M11 4h.01M19 8h.01M17 17h.01M9 20h.01', 'Desenhe polígonos, linhas e marcações sobre o mapa', 0],
      ['convidar', 'Convidar', 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7v6M9 10h6', 'Pedidos ativos e quem está perto para convidar', 3],
      ['risco', 'Em risco', 'M12 4 2.5 20h19zM12 10v4M12 17v.01', 'Reclamação, desconfiança do sistema ou chance de problema', 4],
    ];
    const painel = (id) => () => this.setState({ painel: st.painel === id ? null : id, ultimo: id });
    const ferramentas = FER.map(([id, label, d, dica, qtd]) => {
      const gaveta = ['busca', 'situacoes', 'visitas', 'analises', 'convidar', 'risco'].includes(id);
      const on = gaveta ? st.painel === id || (id === 'situacoes' && !!st.foco) || (id === 'visitas' && !!st.visita) || (id === 'analises' && !!st.analise) || (id === 'convidar' && !!st.pedido)
        : id === 'filtros' ? st.filtros : !!st.ferr[id];
      return { label, d, dica, qtd,
        pick: gaveta ? painel(id)
          : id === 'filtros' ? () => this.setState({ filtros: true, painel: null })
          : () => this.setState({ ferr: { ...st.ferr, [id]: !st.ferr[id] } }),
        caixa: 'position: relative; width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; transition: background .2s ease, box-shadow .2s ease; ' + (on ? 'background: #F3EFD9; box-shadow: 0 6px 22px rgba(243,239,217,0.22)' : 'background: rgba(255,255,255,0.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06)'),
        tinta: on ? '#141413' : '#B5B1AA',
        badge: qtd ? 'position: absolute; top: -5px; right: -5px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px; border-radius: 9px; background: #E8611A; color: #FFFFFF; font-size: 10.5px; font-weight: 800; display: flex; align-items: center; justify-content: center' : 'display: none',
        texto: 'height: 26px; display: flex; align-items: flex-end; font-size: 10.5px; line-height: 1.2; text-align: center; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85'),
      };
    });

    // ---------- Filtros ----------
    const GRUPOS = [
      ['Mostrar', ['Profissionais', 'Clientes', 'Obras', 'Visitas', 'Pedidos sem proposta']],
      ['Especialidade', ['Pedreiro', 'Eletricista', 'Encanador', 'Pintor', 'Gesseiro', 'Marceneiro', 'Serralheiro', 'Arquiteto', 'Engenheiro', 'Vidraceiro']],
      ['Situação do profissional', ['Verificado', 'Esperando verificação', 'Com contrato ativo', 'Sem contrato', 'Online agora', 'Impulsionado']],
      ['Situação da obra', ['Fase em execução', 'Esperando confirmação', 'Em standby', 'Em reclamação', 'Concluída']],
      ['Valor do contrato', ['Até R$ 1 mil', 'R$ 1 a 5 mil', 'R$ 5 a 20 mil', 'Acima de R$ 20 mil']],
      ['Visto por último', ['Agora', 'Hoje', 'Últimos 7 dias', 'Últimos 30 dias', 'Mais de 30 dias']],
      ['Região', ['São Paulo', 'Osasco', 'Barueri', 'Jandira', 'Guarulhos', 'ABC', 'Campinas']],
      ['Avaliação', ['5 estrelas', '4 ou mais', 'Sem avaliação', 'Com denúncia']],
    ];
    const sel = st.sel;
    const chip = (on) => 'height: 30px; padding: 0 12px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; border: 1px solid ' + (on ? 'rgba(243,239,217,0.5)' : 'rgba(255,255,255,0.1)') + '; background: ' + (on ? '#F3EFD9' : 'rgba(255,255,255,0.03)') + '; color: ' + (on ? '#141413' : '#CFCAC2');
    const grupos = GRUPOS.map(([titulo, ops]) => ({ titulo, opcoes: ops.map((label) => {
      const k = titulo + '|' + label;
      return { label, estilo: chip(!!sel[k]), pick: () => { const n = { ...sel }; if (n[k]) delete n[k]; else n[k] = true; this.setState({ sel: n }); } };
    }) }));
    const qtdFiltros = Object.keys(sel).length;

    // ---------- Tipos de evento: quadrado + ícone + cor ----------
    const CAL = 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4';
    const DOC = 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4';
    const T = {
      visitaMarcada: ['Visita marcada', CAL, '#F5B84B'],
      visitaInicio: ['Visita começando', CAL, '#C4A7FF'],
      visitaFim: ['Visita concluída', CAL, '#7EE0B0'],
      contratoCriado: ['Contrato criado', DOC, '#7AA7FF'],
      contratoPago: ['Contrato pago', DOC, '#7EE0B0'],
      contratoFechado: ['Contrato encerrado', DOC, '#A9A59F'],
      faseInicio: ['Fase em execução', 'M8 5.5v13l10-6.5z', '#F07A3A'],
      faseFim: ['Fim de fase', 'M5 21V4h11l-2 4 2 4H5', '#F07A3A'],
      repasse: ['Repasse feito', 'M4 12h14M12 6l6 6-6 6', '#7EE0B0'],
      conta: ['Conta criada', 'M12 5v14M5 12h14', '#7AA7FF'],
      prazo: ['Prazo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2', '#F5B84B'],
    };
    // ---------- Situações: histórico inteiro de cada contrato (dia 0 = 01/11) ----------
    const SIT = {
      'EX-0001': ['Diego Ramos e Cliente exemplo', 'Osasco · R$ 9.300', 'Em execução', '#F07A3A', [
        [18, '10:02', 'visitaMarcada', 'Visita técnica marcada'], [20, '14:00', 'visitaInicio', 'Visita técnica começou'], [20, '15:10', 'visitaFim', 'Visita técnica concluída'],
        [22, '16:30', 'contratoCriado', 'Proposta aceita'], [29, '10:14', 'contratoPago', 'Grupo 1 pago · R$ 5.200'], [30, '08:00', 'faseInicio', 'Fase 1 começou'],
        [32, '15:30', 'repasse', 'Repasse da fase 1 · R$ 1.140'], [33, '18:03', 'faseFim', 'Fase 2 confirmada'], [33, '18:40', 'repasse', 'Repasse da fase 2 · R$ 2.280'],
        [37, '08:00', 'faseInicio', 'Início previsto da fase 3'], [47, '18:00', 'faseFim', 'Fim previsto da fase 3'], [77, '00:00', 'prazo', 'Grupo 2 sem pagamento: standby'] ]],
      'EX-0002': ['Carla Antunes e Cliente exemplo', 'Campinas · R$ 1.800', 'Esperando cliente', '#F5B84B', [
        [25, '11:20', 'contratoCriado', 'Proposta aceita'], [32, '08:47', 'contratoPago', 'Grupo 1 pago · R$ 1.800'], [32, '11:00', 'faseInicio', 'Fase 1 começou'],
        [34, '07:50', 'faseFim', 'Fim da fase 1 declarado'], [39, '23:59', 'prazo', 'Confirmação automática da fase 1'], [47, '08:00', 'faseInicio', 'Início previsto da fase 2'] ]],
      'EX-0003': ['Marcos Lima e Cliente exemplo', 'São Paulo · R$ 3.400', 'Em execução', '#F07A3A', [
        [30, '16:40', 'contratoCriado', 'Proposta aceita'], [31, '09:02', 'contratoPago', 'Grupo 1 pago · R$ 3.400'], [32, '08:00', 'faseInicio', 'Fase 1 começou'],
        [39, '18:00', 'faseFim', 'Fim previsto da fase 1'], [47, '08:00', 'faseInicio', 'Início previsto da fase 2'], [68, '18:00', 'faseFim', 'Fim previsto da fase 2'] ]],
      'EX-0004': ['Profissional exemplo e Cliente exemplo', 'Barueri · R$ 950', 'Aceite sem pagamento', '#F87171', [
        [31, '19:25', 'contratoCriado', 'Proposta aceita, aguardando PIX'], [33, '09:10', 'visitaMarcada', 'Visita marcada antes do pagamento'], [37, '14:00', 'visitaInicio', 'Visita técnica prevista'],
        [46, '19:25', 'prazo', 'Proposta caduca sem pagamento'] ]],
      'EX-0005': ['Ana Souza e Rita Gomes', 'Santo André · R$ 2.600', 'Visitas repetidas', '#F87171', [
        [26, '09:00', 'visitaMarcada', 'Visita marcada'], [27, '09:00', 'visitaMarcada', 'Visita remarcada'], [28, '09:00', 'visitaMarcada', 'Visita remarcada de novo'],
        [30, '10:00', 'visitaInicio', 'Visita começou'], [30, '10:20', 'visitaFim', 'Visita concluída em 20 min'], [33, '12:00', 'contratoCriado', 'Proposta aceita'] ]],
    };
    const foco = st.foco && SIT[st.foco] ? st.foco : null;
    const POOL = [
      ['visitaInicio', 'Visita técnica em Barueri', 'Diego Ramos'], ['contratoCriado', 'Proposta aceita em Osasco', 'Cliente exemplo'],
      ['faseFim', 'Fim da fase 1 de EX-0003', 'Marcos Lima'], ['visitaMarcada', 'Visita marcada em Guarulhos', 'Profissional exemplo'],
      ['conta', 'Conta nova pelo teste da IA', 'Visitante · Barueri'], ['contratoPago', 'Grupo 1 de EX-0005 pago', 'Rita Gomes'],
      ['visitaFim', 'Visita concluída em Santo André', 'Ana Souza'], ['faseInicio', 'Fase 2 de EX-0002 começou', 'Carla Antunes'],
      ['repasse', 'Repasse da fase 1 de EX-0003', 'Marcos Lima'], ['contratoFechado', 'EX-0001 encerrado', 'Diego Ramos'],
    ];
    const HOJE_EV = [
      ['07:20', 'visitaMarcada', 'Visita marcada para 08/12', 'Diego Ramos'], ['07:31', 'conta', 'Conta nova pelo teste da IA', 'Visitante · São Paulo'],
      ['07:40', 'contratoCriado', 'Proposta aceita no pedido de Osasco', 'Cliente exemplo'], ['07:46', 'visitaInicio', 'Visita técnica começou em Mauá', 'Paulo Mendes'],
      ['07:50', 'faseFim', 'Fim da fase 1 de EX-0002 declarado', 'Carla Antunes'], ['07:52', 'contratoPago', 'Grupo 1 de EX-0004 pago', 'Cliente exemplo'],
      ['07:53', 'visitaFim', 'Visita concluída em Mauá', 'Paulo Mendes'], ['07:54', 'faseInicio', 'Fase 2 de EX-0001 em execução', 'Diego Ramos'],
    ];
    let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const tipos = Object.keys(T);
    const nomes = ['Diego Ramos', 'Carla Antunes', 'Marcos Lima', 'Ana Souza', 'Paulo Mendes', 'Cliente exemplo', 'Rita Gomes'];
    const porDiaFoco = foco ? Array.from({ length: N }, (_, i) => SIT[foco][4].filter((e) => e[0] === i).map(([, h, t, titulo]) => [h, t, titulo, SIT[foco][0]])) : null;
    const porDiaGeral = Array.from({ length: N }, (_, i) => {
      if (i === HOJE) return HOJE_EV;
      const n = i < HOJE ? Math.floor(rnd() * 6) : Math.floor(rnd() * 2.4);
      return Array.from({ length: n }, () => {
        const t = i > HOJE ? ['visitaMarcada', 'faseInicio', 'faseFim'][Math.floor(rnd() * 3)] : tipos[Math.floor(rnd() * tipos.length)];
        const h = 7 + Math.floor(rnd() * 12);
        return [String(h).padStart(2, '0') + ':' + String(Math.floor(rnd() * 60)).padStart(2, '0'), t, T[t][0] + (i > HOJE ? ' (previsto)' : ''), nomes[Math.floor(rnd() * nomes.length)]];
      }).sort((a, b) => a[0].localeCompare(b[0]));
    });

    const porDia = porDiaFoco || porDiaGeral;
    const ini0 = new Date(2026, 10, 1);
    const dataDe = (i) => { const d = new Date(ini0); d.setDate(d.getDate() + i); return d; };
    const curta = (i) => { const d = dataDe(i); return d.getDate() + '/' + (d.getMonth() + 1); };

    // ---------- Barra lateral: mais recente em cima ----------
    const ddmm = (i) => { const d = dataDe(i); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
    let lista = foco
      ? SIT[foco][4].filter((e) => e[0] <= st.dia).map(([i, h, t, titulo]) => [ddmm(i), t, titulo, SIT[foco][0] + ' · ' + h])
      : porDia[st.dia].slice();
    if (vivo && !foco) {
      for (let k = 0; k < st.tick; k++) {
        const [t, titulo, quem] = POOL[k % POOL.length];
        const min = 55 + k;
        lista.push([String(7 + Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'), t, titulo, quem]);
      }
    }
    const feed = lista.slice().reverse().slice(0, 10).map(([hora, t, titulo, quem], j) => ({
      hora, titulo, quem, tipo: T[t][0], d: T[t][1], cor: T[t][2],
      classe: 'ev' + (vivo && !foco && j === 0 && st.tick ? ' chega' : ''),
      quadro: 'width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: ' + rgba(T[t][2], 0.14) + '; box-shadow: inset 0 0 0 1px ' + rgba(T[t][2], 0.28),
      tipoEstilo: 'display: block; font-size: 11px; font-weight: 700; color: ' + T[t][2],
    }));
    const topo = foco
      ? { texto: foco, sub: lista.length + ' até ' + curta(st.dia), estilo: 'display: flex; align-items: center; font-size: 11.5px; font-weight: 800; color: #C4A7FF', ponto: 'display: none' }
      : vivo
      ? { texto: 'AO VIVO', sub: feed.length + ' recentes', estilo: 'display: flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 800; letter-spacing: 0.6px; color: #F87171', ponto: 'width: 6px; height: 6px; border-radius: 3px; background: #F87171' }
      : { texto: curta(st.dia), sub: lista.length + (lista.length === 1 ? ' evento' : ' eventos'), estilo: 'display: flex; align-items: center; font-size: 13px; font-weight: 800; color: #F4F2EE', ponto: 'display: none' };

    // ---------- Linha do tempo: a data escolhida fica sempre no meio ----------
    const W = 16;
    const dias = Array.from({ length: N }, (_, i) => {
      const d = dataDe(i);
      const n = porDia[i].length;
      const inicioMes = d.getDate() === 1;
      const escolhido = i === st.dia;
      const futuro = i > HOJE;
      return {
        dica: curta(i) + ' · ' + n + (n === 1 ? ' evento' : ' eventos'),
        pick: () => this.setState({ dia: i }),
        estilo: 'position: relative; width: ' + W + 'px; height: 92px; flex: none; padding: 0; border: 0; background: transparent; cursor: pointer',
        barra: 'position: absolute; left: 4px; right: 4px; bottom: 34px; border-radius: 2px; height: ' + (4 + n * 5) + 'px; background: '
          + (escolhido ? '#F3EFD9' : i === HOJE ? '#F87171' : futuro ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.28)'),
        pino: inicioMes ? 'position: absolute; left: 50%; bottom: 20px; width: 1px; height: 12px; background: rgba(255,255,255,0.3)' : 'display: none',
        rotulo: inicioMes ? 'position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); font-size: 10.5px; font-weight: 700; color: #8F8B85; white-space: nowrap' : 'display: none',
        mes: inicioMes ? '01/' + String(d.getMonth() + 1).padStart(2, '0') : '',
      };
    });
    const ir = (i) => this.setState({ dia: Math.max(0, Math.min(N - 1, i)) });

    // ---------- Visitas ----------
    const px = (x, y) => [x * 14.4, y * 10.6]; // % do mapa → pixels da tela
    const caminho = (pts) => pts.length ? 'M' + pts.map((p) => p[0].toFixed(0) + ' ' + p[1].toFixed(0)).join(' L ') : 'M0 0';
    const VIS = {
      v1: ['Paulo Mendes', 'Rita Gomes', 'Santo André', 'caminho', 'chega em 12 min · 3,4 km', [px(78, 82), [1100, 840], [1062, 846], [1030, 812], [992, 815], [968, 790], px(66, 74)]],
      v2: ['Diego Ramos', 'Cliente exemplo', 'Osasco', 'caminho', 'chega em 9 min · 2,1 km', [px(37, 50), [560, 505], [612, 508], [650, 474], [700, 458], px(52, 40)]],
      v3: ['Marcos Lima', 'Cliente exemplo', 'São Paulo', 'andamento', 'começou às 07:30', [px(62, 60)]],
      v4: ['Profissional exemplo', 'Cliente exemplo', 'Barueri', 'marcada', '08/12 às 14:00', [px(42, 50)]],
      v5: ['Ana Souza', 'Rita Gomes', 'Santo André', 'concluida', 'hoje 07:33 · durou 20 min', [px(66, 74)]],
    };
    const VS = { caminho: ['À caminho', '#7AA7FF'], andamento: ['Em andamento', '#C4A7FF'], marcada: ['Marcada', '#F5B84B'], concluida: ['Concluída', '#7EE0B0'] };
    const visitas = Object.keys(VIS).map((id) => {
      const [quem, cliente, onde, est, sub] = VIS[id]; const cor = VS[est][1];
      return { quem, cliente, sub: onde + ' · ' + sub, selo: VS[est][0], cor,
        chip: 'width: 32px; height: 32px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24),
        seloEstilo: 'flex: none; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: ' + cor + '; background: ' + rgba(cor, 0.1),
        pick: () => this.setState({ visita: id, foco: null, analise: null, pedido: null, painel: null }) };
    });
    const vis = st.visita && VIS[st.visita];
    const rota = vis && vis[3] === 'caminho' ? { d: caminho(vis[5]), bola: '' } : { d: 'M0 0', bola: 'display: none' };

    // ---------- Análises ----------
    const PRE = {
      a1: ['Demanda no oeste', 'Rafael · 02/12', [
        { tipo: 'poly', cor: 'azul', pts: [[470, 420], [610, 395], [760, 420], [790, 520], [700, 590], [540, 600], [455, 530]] },
        { tipo: 'rotulo', x: 620, y: 395, texto: 'Zona de demanda', cor: 'cinza' },
        { tipo: 'alerta', x: 640, y: 560 },
        { tipo: 'linha', cor: 'azul', pts: [[530, 530], [575, 480], [640, 470], [700, 488]] },
      ]],
      a2: ['Visitas repetidas EX-0005', 'Rafael · 04/12', [
        { tipo: 'poly', cor: 'vermelho', pts: [[930, 760], [1000, 750], [1020, 810], [960, 830]] },
        { tipo: 'linha', cor: 'vermelho', pts: [[994, 879], [985, 830], [960, 800], [950, 784]] },
        { tipo: 'alerta', x: 975, y: 760 },
        { tipo: 'rotulo', x: 975, y: 860, texto: 'Visitas remarcadas 3 vezes', cor: 'vermelho' },
      ]],
      a3: ['Cobertura de eletricistas', 'Vitor · 28/11', [
        { tipo: 'poly', cor: 'azul', pts: [[820, 560], [960, 560], [960, 700], [820, 700]] },
        { tipo: 'poly', cor: 'azul', pts: [[980, 300], [1110, 300], [1110, 400], [980, 400]] },
        { tipo: 'rotulo', x: 890, y: 545, texto: 'Coberto', cor: 'cinza' },
        { tipo: 'rotulo', x: 1045, y: 285, texto: 'Sem eletricista', cor: 'vermelho' },
      ]],
    };
    st.novas.forEach((n) => { PRE[n.id] = [n.nome, 'Rafael · agora', []]; });
    Object.keys(st.nomes).forEach((id) => { if (PRE[id]) PRE[id][0] = st.nomes[id]; });
    const ovr = (st.analise && st.textos[st.analise]) || {};
    const formas = st.analise && PRE[st.analise]
      ? PRE[st.analise][2].map((g, i) => ({ ...g, chave: 'p' + i })).concat((st.extras[st.analise] || []).map((g, i) => ({ ...g, chave: 'e' + i })))
      : [];
    const camada = { polyAzul: '', polyVermelho: '', linhaAzul: '', linhaVermelha: '', rascunho: 'M0 0', rascunhoFill: st.ferramenta === 'poly' ? 'rgba(243,239,217,0.08)' : 'none' };
    formas.forEach((g) => {
      if (g.tipo === 'poly') camada[g.cor === 'vermelho' ? 'polyVermelho' : 'polyAzul'] += caminho(g.pts) + ' Z ';
      if (g.tipo === 'linha') camada[g.cor === 'vermelho' ? 'linhaVermelha' : 'linhaAzul'] += caminho(g.pts) + ' ';
    });
    ['polyAzul', 'polyVermelho', 'linhaAzul', 'linhaVermelha'].forEach((k) => { if (!camada[k]) camada[k] = 'M0 0'; });
    if (st.rascunho.length) camada.rascunho = caminho(st.rascunho) + (st.ferramenta === 'poly' && st.rascunho.length > 2 ? ' Z' : '');
    const pc = (x, y) => 'left: ' + (x / 14.4) + '%; top: ' + (y / 10.6) + '%; ';
    const marcas = [];
    formas.forEach((g) => {
      if (g.tipo === 'alerta') marcas.push({ estilo: pc(g.x, g.y) + 'width: 30px; height: 30px; border-radius: 15px; background: #F87171; box-shadow: 0 0 0 4px rgba(248,113,113,0.25); display: flex; align-items: center; justify-content: center', d: 'M12 6v8M12 18v.01', cor: '#FFFFFF', t: 18, svgEstilo: '', texto: '' });
      if (g.tipo === 'ponto') marcas.push({ estilo: pc(g.x, g.y) + 'width: 26px; height: 26px; border-radius: 13px; background: #5B8CFF; box-shadow: 0 0 0 3px rgba(91,140,255,0.3); display: flex; align-items: center; justify-content: center', d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', cor: '#FFFFFF', t: 14, svgEstilo: '', texto: '' });
    });
    st.rascunho.forEach(([x, y]) => marcas.push({ estilo: pc(x, y) + 'width: 10px; height: 10px; border-radius: 5px; background: #F3EFD9; box-shadow: 0 0 0 3px rgba(243,239,217,0.25)', d: '', cor: 'none', t: 0, svgEstilo: 'display: none', texto: '' }));
    if (vis) {
      const fim = vis[5][vis[5].length - 1];
      marcas.push({ estilo: pc(fim[0], fim[1]) + 'width: 34px; height: 34px; border-radius: 10px; background: ' + VS[vis[3]][1] + '; box-shadow: 0 0 0 5px ' + rgba(VS[vis[3]][1], 0.25) + '; display: flex; align-items: center; justify-content: center', d: 'M4 11 12 4l8 7M6 10v10h12V10', cor: '#0C0F11', t: 18, svgEstilo: '', texto: '' });
      marcas.push({ estilo: pc(fim[0], fim[1] - 34) + 'padding: 4px 9px; border-radius: 6px; background: rgba(14,16,18,0.92); border: 1px solid rgba(255,255,255,0.12); font-size: 11px; font-weight: 700; color: #F4F2EE; white-space: nowrap', d: '', cor: 'none', t: 0, svgEstilo: 'display: none', texto: 'Casa de ' + vis[1] });
    }
    const analises = Object.keys(PRE).reverse().map((id) => ({ nome: PRE[id][0], sub: PRE[id][1] + ' · ' + (PRE[id][2].length + (st.extras[id] || []).length) + ' formas',
      pick: () => this.setState({ analise: id, foco: null, visita: null, pedido: null, painel: null, ferramenta: 'sel', rascunho: [], editando: null, renomeando: false }) }));
    const novaAnalise = () => this.setState({ criando: true, nomeNovo: '' });
    const FA = [
      ['sel', 'Selecionar', 'M5 3l14 8-6 2-2 6z'], ['ponto', 'Ponto', 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4'],
      ['linha', 'Linha', 'M4 18 10 10l4 4 6-8'], ['poly', 'Polígono', 'M5 7l6-3 8 4-2 9-8 3-5-6z'],
      ['alerta', 'Alerta', 'M12 4 2.5 20h19zM12 10v4M12 17v.01'], ['rotulo', 'Texto', 'M5 6h14M12 6v13M9 19h6'],
    ];
    const ferrAnalise = FA.map(([id, label, d]) => ({ label, d, pick: () => this.setState({ ferramenta: id, rascunho: [], editando: null }),
      estilo: 'width: 32px; height: 32px; padding: 0; border-radius: 9px; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; ' + (st.ferramenta === id ? 'background: #F3EFD9; color: #141413' : 'background: rgba(255,255,255,0.04); color: #B5B1AA') }));
    const addExtra = (g) => this.setState({ extras: { ...st.extras, [st.analise]: (st.extras[st.analise] || []).concat([g]) } });
    const cliqueMapa = (e) => {
      if (!e || !e.currentTarget) return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 1440, y = ((e.clientY - r.top) / r.height) * 1060;
      const ft = this.state.ferramenta;
      if (ft === 'ponto') addExtra({ tipo: 'ponto', x, y });
      else if (ft === 'alerta') addExtra({ tipo: 'alerta', x, y });
      else if (ft === 'rotulo') {
        const lista = this.state.extras[this.state.analise] || [];
        this.setState({ txt: '', extras: { ...this.state.extras, [this.state.analise]: lista.concat([{ tipo: 'rotulo', x, y, texto: '', cor: 'cinza' }]) }, editando: { chave: 'e' + lista.length, x, y, novo: true } });
      }
      else if (ft === 'linha' || ft === 'poly') this.setState({ rascunho: this.state.rascunho.concat([[x, y]]) });
    };
    const concluirForma = () => {
      const r = st.rascunho;
      if ((st.ferramenta === 'linha' && r.length > 1) || (st.ferramenta === 'poly' && r.length > 2)) {
        this.setState({ rascunho: [], extras: { ...st.extras, [st.analise]: (st.extras[st.analise] || []).concat([{ tipo: st.ferramenta, cor: 'azul', pts: r }]) } });
      }
    };
    const emAnalise = !!(st.analise && PRE[st.analise]);
    const textoDe = (g) => (ovr[g.chave] !== undefined ? ovr[g.chave] : g.texto);
    const podeEditar = emAnalise && (st.ferramenta === 'sel' || st.ferramenta === 'rotulo') && !st.painel;
    const textos = formas.filter((g) => g.tipo === 'rotulo' && !(st.editando && st.editando.chave === g.chave)).map((g) => ({
      texto: textoDe(g), classe: 'txt' + (podeEditar ? ' edita' : ''), dica: podeEditar ? 'Clique para editar' : '',
      estilo: pc(g.x, g.y) + 'pointer-events: ' + (podeEditar ? 'auto' : 'none') + '; color: ' + (g.cor === 'vermelho' ? '#FF8A8A' : '#F3EFD9'),
      editar: () => this.setState({ txt: textoDe(g), editando: { chave: g.chave, x: g.x, y: g.y, novo: false } }),
    }));
    const salvarTexto = () => {
      const ed = this.state.editando; if (!ed) return;
      const v = (this.state.txt || '').trim();
      const a = this.state.analise;
      if (!v && ed.chave[0] === 'e') {
        const lista = (this.state.extras[a] || []).slice(); lista.splice(+ed.chave.slice(1), 1);
        this.setState({ editando: null, extras: { ...this.state.extras, [a]: lista } });
      } else {
        this.setState({ editando: null, textos: { ...this.state.textos, [a]: { ...(this.state.textos[a] || {}), [ed.chave]: v } } });
      }
    };
    const ed = st.editando;
    const edicao = ed ? {
      valor: st.txt,
      digitar: (e) => { if (e && e.target) this.setState({ txt: e.target.value }); },
      tecla: (e) => { parar(e); if (e && e.key === 'Enter') salvarTexto(); if (e && e.key === 'Escape') { if (ed.novo) this.state.txt = ''; salvarTexto(); } },
      // só salva ao sair de verdade: se o campo for redesenhado, o foco volta para ele e nada se perde
      salvar: () => setTimeout(() => { const a = document.activeElement; if (!a || a.getAttribute('aria-label') !== 'Texto da marcação') salvarTexto(); }, 150),
      estilo: pc(ed.x, ed.y) + 'position: absolute; transform: translate(-50%, -50%); pointer-events: auto; width: 240px; text-align: center; border: 0; outline: 0; border-bottom: 1px dashed rgba(243,239,217,0.6); background: transparent; color: #F3EFD9; caret-color: #F3EFD9; font-family: \'JetBrains Mono\', ui-monospace, monospace; font-size: 13px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; text-shadow: 0 0 3px #0C0F11, 0 0 6px #0C0F11; padding: 2px 0',
    } : { valor: '', digitar: () => {}, tecla: () => {}, salvar: () => {}, estilo: 'display: none' };
    // nome da análise: antes de criar e ao renomear
    const parar = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    const fimCursor = (e) => { const el = e && e.target; if (el && el.setSelectionRange) { const n = (el.value || '').length; try { el.setSelectionRange(n, n); } catch (_) {} } };
    const guardaNome = (e) => { if (e && e.target) this.setState({ nomeNovo: e.target.value }); };
    const criarAnalise = () => {
      const id = 'n' + (st.novas.length + 1);
      const nome = (this.state.nomeNovo || '').trim() || 'Análise sem nome ' + (st.novas.length + 1);
      this.setState({ novas: st.novas.concat([{ id, nome }]), criando: false, nomeNovo: '', analise: id, foco: null, visita: null, pedido: null, painel: null, ferramenta: 'poly', rascunho: [] });
    };
    const renomear = () => {
      const nome = (this.state.nomeNovo || '').trim();
      this.setState({ renomeando: false, nomeNovo: '', nomes: nome ? { ...st.nomes, [st.analise]: nome } : st.nomes });
    };
    // ---------- Convidar: pedidos ativos e profissionais perto ----------
    const PED = {
      p1: ['Reforma de banheiro', 'Osasco', 'Cliente exemplo', 'R$ 6 a 9 mil', 'Pedreiro', [640, 455], 'aberto há 2 dias · 1 proposta'],
      p2: ['Instalação elétrica', 'Guarulhos', 'Rita Gomes', 'R$ 2 a 4 mil', 'Eletricista', [1000, 312], 'aberto hoje · nenhuma proposta'],
      p3: ['Pintura de apartamento', 'Santo André', 'Cliente exemplo', 'R$ 3 a 5 mil', 'Pintor', [985, 880], 'aberto há 4 dias · 2 propostas'],
    };
    // [nome, sigla, PH, especialidade, cidade, [x, y], chance por pedido, nota, avaliações, contratos, responde em, verificado, habilitado, denúncias, visto]
    const PROS = {
      DR: ['Diego Ramos', 'DR', 'PH #75', 'Pedreiro', 'Jandira', [533, 530], { p1: 91, p2: 22, p3: 18 }, 4.9, 31, 12, '14 min', true, true, 0, 'hoje 07:20'],
      HC: ['Heitor Campos', 'HC', 'PH #81', 'Pedreiro', 'Osasco', [735, 400], { p1: 86, p2: 30, p3: 25 }, 4.7, 18, 7, '32 min', true, true, 0, 'hoje 06:55'],
      CA: ['Carla Antunes', 'CA', 'PH #77', 'Pedreiro', 'Campinas', [173, 297], { p1: 41, p2: 8, p3: 5 }, 5.0, 9, 4, '8 min', true, false, 0, 'hoje 07:45'],
      ML: ['Marcos Lima', 'ML', 'PH #72', 'Pintor', 'São Paulo', [835, 572], { p1: 64, p2: 35, p3: 58 }, 4.6, 22, 9, '1 h', true, true, 1, 'hoje 07:51'],
      JS: ['Júlia Serra', 'JS', 'PH #85', 'Arquiteta', 'São Paulo', [880, 705], { p1: 55, p2: 40, p3: 61 }, 4.8, 6, 3, '2 h', false, false, 0, 'ontem 21:10'],
      PE: ['Profissional exemplo', 'PE', 'PH #68', 'Eletricista', 'Guarulhos', [1037, 345], { p1: 12, p2: 84, p3: 20 }, 4.4, 5, 2, '45 min', true, true, 0, 'ontem 19:10'],
      BT: ['Bruno Teixeira', 'BT', 'PH #83', 'Eletricista', 'Guarulhos', [1068, 262], { p1: 9, p2: 93, p3: 30 }, 4.9, 27, 15, '11 min', true, true, 0, 'hoje 07:12'],
      AS: ['Ana Souza', 'AS', 'PH #76', 'Pintor', 'Santo André', [930, 845], { p1: 15, p2: 28, p3: 88 }, 4.8, 14, 6, '20 min', true, true, 0, 'hoje 07:53'],
      FN: ['Fábio Nunes', 'FN', 'PH #84', 'Pintor', 'Santo André', [1052, 905], { p1: 8, p2: 12, p3: 82 }, 4.5, 11, 5, '25 min', true, true, 0, 'hoje 07:02'],
      PM: ['Paulo Mendes', 'PM', 'PH #74', 'Encanador', 'Mauá', [1123, 869], { p1: 10, p2: 19, p3: 47 }, 4.3, 8, 3, '1 h 20', true, false, 2, 'hoje 07:54'],
    };
    const ped = st.pedido && PED[st.pedido] ? st.pedido : null;
    const modoConvite = st.painel === 'convidar' || !!ped;
    const km = (a, b) => (Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.05).toFixed(1).replace('.', ',') + ' km';
    const convKey = (pr) => ped + ':' + pr;
    const pros = modoConvite ? Object.keys(PROS).map((id) => {
      const [nome, sigla, ph, esp, cidade, xy, chance] = PROS[id];
      const prob = ped ? chance[ped] : null;
      const alto = prob !== null && prob >= 80;
      const convidado = ped && st.convites[convKey(id)];
      const cor = alto ? '#7EE0B0' : '#7AA7FF';
      return { nome, sigla, aria: 'Ver perfil de ' + nome,
        linha: esp + ' · ' + cidade + (ped ? ' · ' + prob + '% de chance · ' + km(xy, PED[ped][5]) : ''),
        prob: ped ? prob + '%' : '',
        pos: pc(xy[0], xy[1]) + 'opacity: ' + (ped && !alto ? 0.5 : 1),
        bola: 'position: relative; width: ' + (alto ? 34 : 30) + 'px; height: ' + (alto ? 34 : 30) + 'px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; '
          + (alto ? 'background: #7EE0B0; color: #0C2A1C; box-shadow: 0 0 0 5px rgba(126,224,176,0.22), 0 0 22px rgba(126,224,176,0.55)'
            : ped ? 'background: #1A1F23; color: #9A9792; border: 1.5px solid rgba(255,255,255,0.22)'
            : 'background: #16202E; color: #CFDDFF; border: 1.5px solid ' + cor),
        check: convidado ? 'position: absolute; top: -6px; right: -6px; width: 16px; height: 16px; border-radius: 8px; background: #F3EFD9; color: #141413; font-size: 10px; display: flex; align-items: center; justify-content: center' : 'display: none',
        pct: ped ? 'padding: 1px 6px; border-radius: 6px; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; ' + (alto ? 'background: rgba(126,224,176,0.18); color: #7EE0B0' : 'background: rgba(14,16,18,0.85); color: #8F8B85') : 'display: none',
        abrir: () => this.setState({ perfil: id }),
      };
    }) : [];
    const conv = { linhas: ped ? Object.keys(PROS).filter((id) => PROS[id][6][ped] >= 80).map((id) => { const a = PED[ped][5], b = PROS[id][5]; return 'M' + a[0] + ' ' + a[1] + ' L ' + b[0] + ' ' + b[1]; }).join(' ') || 'M0 0' : 'M0 0' };
    if (modoConvite) Object.keys(PED).filter((id) => !ped || id === ped).forEach((id) => {
      const [x, y] = PED[id][5]; const grande = id === ped;
      marcas.push({ estilo: pc(x, y) + 'width: ' + (grande ? 38 : 28) + 'px; height: ' + (grande ? 38 : 28) + 'px; border-radius: 11px; background: #F07A3A; box-shadow: 0 0 0 ' + (grande ? 6 : 3) + 'px rgba(240,122,58,0.28); display: flex; align-items: center; justify-content: center', d: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', cor: '#1A0E06', t: grande ? 20 : 15, svgEstilo: '', texto: '' });
      marcas.push({ estilo: pc(x, y - (grande ? 36 : 30)) + 'padding: 4px 9px; border-radius: 6px; background: rgba(14,16,18,0.92); border: 1px solid rgba(240,122,58,0.4); font-size: 11px; font-weight: 700; color: #F4F2EE; white-space: nowrap', d: '', cor: 'none', t: 0, svgEstilo: 'display: none', texto: 'Pedido · ' + PED[id][0] });
    });
    const pedidos = Object.keys(PED).map((id) => {
      const [titulo, onde, cliente, faixa, , , sub] = PED[id];
      const altos = Object.keys(PROS).filter((k) => PROS[k][6][id] >= 80).length;
      return { titulo, onde, sub: cliente + ' · ' + faixa + ' · ' + sub, altos: altos + ' acima de 80%',
        pick: () => this.setState({ pedido: id, foco: null, visita: null, analise: null, painel: null }) };
    });
    // Modal do perfil, sem sair do mapa
    const P = st.perfil && PROS[st.perfil];
    let perfil = {};
    if (P) {
      const [nome, sigla, ph, esp, cidade, xy, chance, nota, aval, contratos, resp, verif, habil, denun, visto] = P;
      const prob = ped ? chance[ped] : null;
      const alto = prob !== null && prob >= 80;
      const convidado = ped && st.convites[convKey(st.perfil)];
      const fator = (label, peso, valor) => ({ label, valor, barra: 'display: block; height: 100%; width: ' + Math.round(peso * 100) + '%; border-radius: 3px; background: ' + (peso >= 0.7 ? '#7EE0B0' : peso >= 0.4 ? '#F5B84B' : '#F87171') });
      const dist = ped ? Math.hypot(xy[0] - PED[ped][5][0], xy[1] - PED[ped][5][1]) * 0.05 : 0;
      const casa = ped && esp === PED[ped][4];
      perfil = { nome, sigla, ph, linha: esp + ' · ' + cidade + ' · visto por último ' + visto,
        verif: verif ? 'Verificado' : 'Esperando verificação',
        verifEstilo: 'padding: 2px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 700; ' + (verif ? 'color: #7EE0B0; background: rgba(126,224,176,0.1)' : 'color: #F5B84B; background: rgba(245,184,75,0.1)'),
        prob: ped ? prob + '%' : '—',
        pedidoNome: ped ? PED[ped][0].toLowerCase() : 'escolha um pedido',
        probCaixa: 'display: flex; gap: 20px; padding: 16px 18px; border-radius: 16px; ' + (alto ? 'background: rgba(126,224,176,0.06); border: 1px solid rgba(126,224,176,0.28)' : 'background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)'),
        probNumEstilo: 'font-size: 40px; font-weight: 800; letter-spacing: -1px; font-variant-numeric: tabular-nums; color: ' + (alto ? '#7EE0B0' : ped ? '#F4F2EE' : '#6F6C67'),
        fatores: ped ? [
          fator('Especialidade', casa ? 1 : 0.15, casa ? esp + ', bate com o pedido' : esp + ', pedido pede ' + PED[ped][4].toLowerCase()),
          fator('Distância do pedido', Math.max(0.05, 1 - dist / 40), dist.toFixed(1).replace('.', ',') + ' km'),
          fator('Nota', nota / 5, nota.toFixed(1).replace('.', ',') + ' de 5 (' + aval + ')'),
          fator('Tempo de resposta', resp.includes('h') ? 0.35 : 0.85, resp),
          fator('Habilitado para receber', habil ? 1 : 0.2, habil ? 'sim' : 'ainda não'),
          fator('Denúncias', denun ? 0.25 : 1, denun ? denun + (denun === 1 ? ' aberta' : ' abertas') : 'nenhuma'),
        ] : [],
        tiles: [{ label: 'Nota', valor: nota.toFixed(1).replace('.', ',') + ' ★' }, { label: 'Contratos concluídos', valor: String(contratos) }, { label: 'Responde em', valor: resp }, { label: 'Distância do pedido', valor: ped ? km(xy, PED[ped][5]) : '—' }],
        avaliacoes: [
          { estrelas: '★★★★★', quem: 'Cliente exemplo · nov/2026', texto: esp === 'Pintor' ? 'Acabamento limpo, deixou tudo protegido.' : esp === 'Eletricista' ? 'Resolveu o quadro em um dia, explicou tudo.' : 'Cumpriu as fases no prazo e mandou foto de cada etapa.' },
          { estrelas: nota >= 4.7 ? '★★★★★' : '★★★★☆', quem: 'Rita Gomes · out/2026', texto: nota >= 4.7 ? 'Educado e pontual. Contrataria de novo.' : 'Bom serviço, mas atrasou a visita.' },
        ],
        situacao: [
          { label: 'Habilitação para receber', valor: habil ? 'Liberada' : 'Pendente', estilo: 'font-weight: 700; color: ' + (habil ? '#7EE0B0' : '#F5B84B') },
          { label: 'Contratos ativos', valor: String(Math.max(0, Math.round(contratos / 6))), estilo: 'font-weight: 700; color: #F4F2EE' },
          { label: 'Denúncias e punições', valor: denun ? denun + ' denúncia' + (denun > 1 ? 's' : '') : 'Nenhuma', estilo: 'font-weight: 700; color: ' + (denun ? '#F87171' : '#F4F2EE') },
          { label: 'Impulsionado', valor: sigla === 'BT' || sigla === 'DR' ? 'Sim, até 12/12' : 'Não', estilo: 'font-weight: 700; color: #F4F2EE' },
        ],
        rodape: ped ? (convidado ? 'Convite enviado. Ele recebe um aviso no app.' : 'O convite chega como notificação no app dele.') : 'Abra um pedido no Convidar para poder convidar.',
        botao: !ped ? 'Escolha um pedido' : convidado ? '✓ Convite enviado' : 'Convidar para ' + PED[ped][0].toLowerCase(),
        botaoEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (!ped ? 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default' : convidado ? 'background: rgba(126,224,176,0.14); color: #7EE0B0; cursor: default' : 'background: #F3EFD9; color: #141413; cursor: pointer'),
        convidar: () => { if (ped && !convidado) this.setState({ convites: { ...st.convites, [convKey(st.perfil)]: true } }); },
      };
    }
    // ---------- Em risco ----------
    const RISCO = [
      ['EX-0002', 'reclamacao', 'Cliente reclamou da fase 1: rejunte manchado', 88],
      ['EX-0004', 'desconfianca', 'Aceite sem pagamento e visita marcada antes do PIX', 81],
      ['EX-0005', 'desconfianca', 'Visita remarcada 3 vezes e concluída em 20 min', 74],
      ['EX-0001', 'chance', 'Grupo 2 sem pagamento previsto: pode cair em standby', 62],
    ];
    const RT = { reclamacao: ['Reclamação', '#F87171', 'M4 5h16v11H8l-4 4zM12 8v3M12 13.5v.01'], desconfianca: ['Desconfiança do sistema', '#C4A7FF', 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM12 9v3M12 15v.01'], chance: ['Chance de problema', '#F5B84B', 'M4 19 10 12l4 4 6-9M20 7v4M20 7h-4'] };
    const riscos = RISCO.map(([id, tipo, detalhe, pct]) => {
      const [motivo, cor, d] = RT[tipo];
      return { id, motivo, detalhe, cor, d, pct: pct + '%',
        chip: 'width: 32px; height: 32px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24),
        seloEstilo: 'padding: 1px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.1),
        pctEstilo: 'flex: none; font-size: 13px; font-weight: 800; font-variant-numeric: tabular-nums; color: ' + (pct >= 80 ? '#F87171' : '#F5B84B'),
        pick: () => this.setState({ foco: id, visita: null, analise: null, pedido: null, painel: null, perfil: null }) };
    });
    const pilula = foco
      ? { pre: 'Exibindo situação do contrato', nome: foco, pos: '', cor: '#C4A7FF', sair: () => this.setState({ foco: null }) }
      : vis ? { pre: vis[3] === 'caminho' ? 'Acompanhando' : 'Exibindo', nome: 'visita de ' + vis[0], pos: ' · ' + vis[4], cor: VS[vis[3]][1], sair: () => this.setState({ visita: null }) }
      : ped ? { pre: 'Exibindo pedido', nome: PED[ped][0] + ' · ' + PED[ped][1], pos: ' · ' + Object.keys(PROS).filter((k) => PROS[k][6][ped] >= 80).length + ' acima de 80%', cor: '#F07A3A', sair: () => this.setState({ pedido: null }) }
      : emAnalise ? { pre: 'Exibindo análise', nome: PRE[st.analise][0], pos: '', cor: '#5B8CFF', analise: true, sair: () => this.setState({ analise: null, rascunho: [], ferramenta: 'sel', renomeando: false, editando: null }) }
      : null;
    const temPilula = !!pilula && !st.painel;

    return {
      camada, rota, marcas, pros, conv, pedidos, riscos, perfil, perfilAberto: !!P, fecharPerfil: () => this.setState({ perfil: null }),
      resumoPerto: Object.keys(PROS).length + ' profissionais perto · toque num pedido',
      painelConvidar: (st.painel || st.ultimo) === 'convidar', painelRisco: (st.painel || st.ultimo) === 'risco', visitas, analises, novaAnalise, ferrAnalise, concluirForma,
      concluirEstilo: (st.ferramenta === 'linha' || st.ferramenta === 'poly') && st.rascunho.length > 1 ? 'height: 32px; padding: 0 12px; margin-left: 4px; border-radius: 9px; border: 0; background: #F3EFD9; color: #141413; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer' : 'display: none',
      cliqueMapa,
      capturaEstilo: emAnalise && st.ferramenta !== 'sel' && !st.painel ? 'position: absolute; inset: 0; z-index: 2; cursor: crosshair' : 'display: none',
      textos, editando: !!ed, edicao, parar, fimCursor, nomeNovo: st.nomeNovo, criando: st.criando, guardaNome, criarAnalise, renomear, renomeando: emAnalise && st.renomeando && !foco && !vis && !ped,
      cancelarCriar: () => this.setState({ criando: false }),
      teclaNome: (e) => { parar(e); if (e && e.key === 'Enter') criarAnalise(); if (e && e.key === 'Escape') this.setState({ criando: false }); },
      teclaRenomear: (e) => { parar(e); if (e && e.key === 'Enter') renomear(); if (e && e.key === 'Escape') this.setState({ renomeando: false }); },
      pilula: pilula ? { ...pilula,
        textoEstilo: st.renomeando && pilula.analise ? 'display: none' : 'font-size: 12.5px; color: #CFCAC2; white-space: nowrap',
        nomeEstilo: 'color: #F4F2EE' + (pilula.analise ? '; cursor: text; border-bottom: 1px dashed rgba(243,239,217,0.4)' : ''),
        dicaNome: pilula.analise ? 'Clique para renomear' : '',
        renomear: pilula.analise ? () => this.setState({ renomeando: true, nomeNovo: pilula.nome }) : () => {},
        ponto: 'width: 8px; height: 8px; flex: none; border-radius: 4px; background: ' + pilula.cor, ferrEstilo: emAnalise && !foco && !vis && !ped ? 'display: flex; align-items: center; gap: 4px' : 'display: none' } : { pre: '', nome: '', pos: '', ponto: '', ferrEstilo: 'display: none', sair: () => {}, textoEstilo: 'display: none', nomeEstilo: '', dicaNome: '', renomear: () => {} },
      painelVisitas: (st.painel || st.ultimo) === 'visitas', painelAnalises: (st.painel || st.ultimo) === 'analises',
      f, ferramentas, feed, topo,
      painelBusca: (st.painel || st.ultimo) === 'busca', painelSituacoes: (st.painel || st.ultimo) === 'situacoes',
      gaveta: 'overflow: hidden; transition: max-height .38s cubic-bezier(.2,.8,.2,1), opacity .25s ease, margin-top .38s cubic-bezier(.2,.8,.2,1); '
        + (st.painel === 'busca' ? 'max-height: 60px; opacity: 1; margin-top: 12px' : ['situacoes', 'visitas', 'analises', 'convidar', 'risco'].includes(st.painel) ? 'max-height: 280px; opacity: 1; margin-top: 12px' : 'max-height: 0; opacity: 0; margin-top: 0'),
      situacoes: Object.keys(SIT).map((id) => {
        const [pessoas, onde, selo, cor, ev] = SIT[id];
        const ult = ev.filter((e) => e[0] <= HOJE).slice(-1)[0];
        return { id, pessoas, cor, selo, ultimo: onde + ' · último: ' + (ult ? ult[3].toLowerCase() + ' em ' + ddmm(ult[0]) : 'nada ainda'),
          chip: 'width: 32px; height: 32px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24),
          seloEstilo: 'flex: none; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: ' + cor + '; background: ' + rgba(cor, 0.1),
          pick: () => this.setState({ foco: id, visita: null, analise: null, pedido: null, painel: null }) };
      }),
      focoId: foco || (modoConvite ? 'PEDIDO' : ''),
      pilulaEstilo: temPilula ? 'position: absolute; left: 50%; transform: translateX(-50%); top: 146px; z-index: 3; display: flex; align-items: center; gap: 10px; padding: 7px 8px 7px 14px; border-radius: 999px' : 'display: none',
      voltarEstilo: vivo ? 'display: none' : 'border: 0; cursor: pointer; padding: 5px 8px; border-radius: 8px; background: rgba(248,113,113,0.14); color: #F87171; font-family: inherit; font-size: 10.5px; font-weight: 800',
      aoVivo: () => this.setState({ dia: HOJE }),
      filtrosAbertos: st.filtros, abrirFiltros: () => this.setState({ filtros: true }), fecharFiltros: () => this.setState({ filtros: false }),
      limpar: () => this.setState({ sel: {} }), grupos, qtdFiltros,
      badgeFiltros: qtdFiltros ? 'min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px; border-radius: 9px; background: #E8611A; color: #FFFFFF; font-size: 10.5px; font-weight: 800; display: flex; align-items: center; justify-content: center' : 'display: none',
      resumoFiltros: qtdFiltros ? qtdFiltros + (qtdFiltros === 1 ? ' filtro marcado' : ' filtros marcados') : 'Nenhum filtro marcado: o mapa mostra tudo.',
      dias, dataEscolhida: curta(st.dia) + (vivo ? ' · hoje' : ''),
      faixaEstilo: 'position: absolute; top: 0; display: flex; left: calc(50% - ' + (st.dia * W + W / 2) + 'px)',
      antes: () => ir(st.dia - 1), depois: () => ir(st.dia + 1),
      rolar: (e) => {
        const dlt = (e && (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY)) || 0;
        if (e && e.preventDefault) e.preventDefault();
        this.acum += dlt;
        if (Math.abs(this.acum) >= 40) { const passo = this.acum > 0 ? 1 : -1; this.acum = 0; ir(this.state.dia + passo); }
      },
    };
  }
}
