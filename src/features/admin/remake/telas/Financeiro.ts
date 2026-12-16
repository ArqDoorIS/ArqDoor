// @ts-nocheck
/* Lógica da tela Financeiro, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Financeiro.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { comExemplo } from '../ponte';
import { lerReais } from '../../utils';
import { pagamentosReais, relatorioDeTaxas, seriePorDia, dataDoPagamento, formaDe, POR_PAGINA, MAX_PAGINAS } from '../dados/financeiro';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'geral', per: '30d', pTipo: 'todos', pForma: 'todos', pag: null, lanc: null, est: null,
    estornos: [[9, '04/12', '10:12', 1551, 'Fase 3 não foi feita', ''], [8, '03/12', '15:30', 480, 'Cliente desistiu antes de começar', '']],
    lancs: [[2, 'Marketing', 'Meta Ads', 1200, 'Campanha de profissionais, dezembro'], [5, 'Ferramentas', '', 380, 'Assinaturas do mês (e-mail, design, armazenamento)'], [6, 'Servidores', '', 640, 'Hospedagem e banco de dados'], [19, 'Marketing', 'Google Ads', 450, 'Busca: reforma e pintura']] }; }
  renderVals() {
    const st = this.state;
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const conta = (on) => 'font-size: 11px; font-weight: 700; color: ' + (on ? '#B5B1AA' : '#6F6C67');
    const tagEstilo = (cor) => 'flex: none; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const ponto = (cor) => 'width: 8px; height: 8px; flex: none; border-radius: 999px; background: ' + cor;
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.14);
    const bal = (t, linhas) => ({ bt: t, bl: linhas.map(([cor, l, v]) => ({ ponto: cor ? 'width: 8px; height: 8px; flex: none; border-radius: 3px; background: ' + cor : 'display: none', l, v })) });
    const brl = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const brl0 = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    const curto = (v) => (v >= 1000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : brl0(v));
    const num = (n) => Math.round(n).toLocaleString('pt-BR');
    const pct = (a) => Math.round(a * 100) + '%';
    const taxaDe = (v) => Math.min(1500, Math.max(25, Math.round(v * 5) / 100));

    const ATALHOS = [
      ['geral', 'Geral', 'M4 20V10M10 20V4M16 20v-7M22 20H2', 'Saúde financeira e volume'],
      ['pagamentos', 'Pagamentos', 'M3 6h18v12H3zM3 10h18M7 15h3', 'Todos os pagamentos'],
    ];
    const atalhos = ATALHOS.map(([id, label, d, dica]) => { const on = st.aba === id; return { label, d, dica, pick: () => this.setState({ aba: id }),
      caixa: 'position: relative; width: 74px; height: 74px; border-radius: 20px; display: flex; align-items: center; justify-content: center; transition: background .2s ease; ' + (on ? 'background: #F3EFD9' : 'background: rgba(255,255,255,0.05)'),
      tinta: on ? '#141413' : '#B5B1AA', texto: 'font-size: 12.5px; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85') }; });

    // Fora do `npm run dev` com ?demo: só o que vem do servidor (dados/financeiro.ts).
    if (!comExemplo()) return this.valsReais(st, { rgba, seg, conta, tagEstilo, ponto, chip, bal, brl, brl0, curto, num, pct, atalhos });

    // ---------- Geral (exemplo determinístico) ----------
    const PER = [['7d', '7 dias', 7], ['15d', '15 dias', 15], ['30d', '30 dias', 30], ['60d', '60 dias', 60], ['90d', '90 dias', 90]];
    const per = PER.find((p) => p[0] === st.per) || PER[2];
    const nB = per[2];
    const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const hoje = new Date(2026, 11, 6);
    const serie = Array.from({ length: nB }, (_, i) => {
      const d = new Date(hoje); d.setDate(hoje.getDate() - (nB - 1 - i));
      const idade = nB - 1 - i, cresc = 1 / (1 + idade * 0.008), fds = d.getDay() === 0 ? 0.35 : d.getDay() === 6 ? 0.6 : 1;
      const pags = Math.max(1, Math.round((4 + 3 * Math.abs(Math.sin(idade * 1.9 + 0.4))) * fds * cresc));
      const v = pags * (800 + 700 * Math.abs(Math.sin(idade * 0.7 + 1.1)));
      const dd = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
      return { v, pags, taxa: Math.max(pags * 25, v * 0.05), rotulo: nB <= 7 ? DIAS[d.getDay()] : dd, longo: DIAS[d.getDay()] + ' ' + dd };
    });
    const maxV = Math.max(...serie.map((x) => x.v)), passo = maxV > 20000 ? 10000 : 5000, teto = Math.ceil(maxV / passo) * passo;
    const totalV = serie.reduce((t, x) => t + x.v, 0), totalPags = serie.reduce((t, x) => t + x.pags, 0), totalTaxa = serie.reduce((t, x) => t + x.taxa, 0);
    const cadaRot = nB <= 15 ? 1 : nB <= 30 ? 5 : nB <= 60 ? 10 : 15;
    const pts = serie.map((x, i) => [nB === 1 ? 500 : (i + 0.5) * 1000 / nB, 200 - x.v / teto * 200]);
    const linhaD = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    const areaD = linhaD + ' L' + pts[pts.length - 1][0].toFixed(1) + ' 200 L' + pts[0][0].toFixed(1) + ' 200 Z';
    const ult = pts[pts.length - 1];
    const pontoFinal = 'position: absolute; width: 9px; height: 9px; border-radius: 999px; background: #7AA7FF; box-shadow: 0 0 0 3px #141617, 0 0 10px rgba(122,167,255,0.7); transform: translate(-50%, 50%); pointer-events: none; left: ' + (ult[0] / 10) + '%; bottom: ' + ((200 - ult[1]) / 2) + '%';
    const barras = serie.map((x, i) => ({ ...bal(x.longo, [['#7AA7FF', 'Volume', brl0(x.v)], ['', 'Pagamentos', String(x.pags)], ['#E8611A', 'Taxa arrecadada', brl0(x.taxa)]]),
      pto: 'position: absolute; left: 50%; bottom: ' + (x.v / teto * 100) + '%; width: 9px; height: 9px; border-radius: 999px; background: #7AA7FF; box-shadow: 0 0 0 3px #141617; transform: translate(-50%, 50%); pointer-events: none',
      rotulo: x.rotulo, rotuloEstilo: 'flex: 1; min-width: 0; text-align: center; white-space: nowrap; overflow: visible; ' + (i % cadaRot === 0 || i === nB - 1 ? '' : 'visibility: hidden') }));
    const eixoY = [curto(teto), curto(teto / 2), 'R$ 0'];
    const nProf = Math.max(3, Math.round(totalPags * 0.42));
    const aprov = 0.91, tentativas = Math.round(totalPags / aprov);
    const numeros = [
      { l: 'Volume transacionado', v: curto(totalV), sub: '+22% contra o período anterior', subEstilo: 'font-size: 11px; color: #7EE0B0' },
      { l: 'Pagamentos aprovados', v: num(totalPags), sub: pct(aprov) + ' das ' + num(tentativas) + ' tentativas', subEstilo: 'font-size: 11px; color: #8F8B85' },
      { l: 'Taxa arrecadada', v: brl0(totalTaxa), sub: (totalTaxa / totalV * 100).toFixed(1).replace('.', ',') + '% do volume', subEstilo: 'font-size: 11px; color: #8F8B85' },
      { l: 'Taxa média por profissional', v: brl0(totalTaxa / nProf), sub: num(nProf) + ' profissionais receberam', subEstilo: 'font-size: 11px; color: #8F8B85' },
    ];
    const TIPOS = [['Pix', 0.58, '#7EE0B0'], ['Cartão de crédito', 0.42, '#7AA7FF']];
    const tipos = TIPOS.map(([l, p, cor]) => ({ l, pct: pct(p), n: num(totalPags * p) + ' pagamentos', ...bal(l, [[cor, 'Pagamentos', num(totalPags * p)], ['', 'Parte do total', pct(p)], ['', 'Volume', brl0(totalV * p)]]),
      barra: 'display: block; height: 100%; width: ' + (p * 100) + '%; border-radius: 7px; background: ' + rgba(cor, 0.8) }));
    // fatia de todos os aprovados, por faixa de parcelas
    const PARC = [['Pix', 0.58, '#7EE0B0', 'Pix'], ['Cartão à vista', 0.17, '#7AA7FF', 'à vista'], ['Cartão em 2x ou 3x', 0.08, '#3F63C9', '2x e 3x'], ['Cartão de 4x a 6x', 0.085, '#A57CF0', '4x a 6x'], ['Cartão de 7x a 10x', 0.065, '#F07CC0', '7x a 10x'], ['Cartão em 11x ou 12x', 0.02, '#B8407F', '11x e 12x']];
    const maiorP = Math.max(...PARC.map((x) => x[1]));
    const fmtP = (p) => (p * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
    const faixas = PARC.map(([l, p, cor, curtoN]) => { const mostra = p >= 0.15, grande = mostra && p === maiorP && p > 0.35;
      const pos = PARC.findIndex((x) => x[0] === l), raio = pos === 0 ? '999px 0 0 999px' : pos === PARC.length - 1 ? '0 999px 999px 0' : '0';
      return { ...bal(l, [[cor, 'Parte do total', fmtP(p)], ['', 'Pagamentos', num(totalPags * p)], ['', 'Volume', brl0(totalV * p)]]),
        estilo: 'display: block; height: 100%; min-width: 4px; flex: ' + p + '; border-radius: ' + raio + '; background: ' + cor,
        rotulo: mostra ? fmtP(p) : '', nome: mostra ? curtoN : '', nomeEstilo: 'margin-left: 5px; font-size: 11px; font-weight: 500; color: #8F8B85', rotuloEstilo: 'display: block; min-width: 4px; flex: ' + p + '; color: ' + (grande ? '#F4F2EE' : '#B5B1AA') + '; font-weight: 700; font-size: ' + (grande ? '20px' : '12.5px') + '; white-space: nowrap' }; });
    const nContratos = Math.round(totalPags * 0.7);
    const taxaNums = [
      { l: 'No período', v: brl0(totalTaxa), sub: num(nContratos) + ' contratos' },
      { l: 'Por contrato', v: brl0(totalTaxa / nContratos), sub: 'média' },
      { l: 'Por profissional', v: brl0(totalTaxa / nProf), sub: 'média' },
    ];
    const TOP = [['Diego Ramos', 0.16, 4], ['Marcos Lima', 0.12, 3], ['Heitor Campos', 0.09, 3], ['Bruno Teixeira', 0.07, 2], ['Rodrigo Alves', 0.05, 2]];
    const topProf = TOP.map(([nome, p, c]) => ({ nome, contratos: c + ' contratos', v: brl0(totalTaxa * p), ...bal(nome, [['#E8611A', 'Taxa gerada', brl0(totalTaxa * p)], ['', 'Contratos', String(c)], ['', 'Parte da taxa', pct(p)]]), barra: 'display: block; height: 100%; width: ' + (p / TOP[0][1] * 100) + '%; border-radius: 999px; background: #E8611A' }));

    // gastos do período
    const fator = nB / 30;
    const manual = st.lancs.filter((l) => l[0] < nB);
    const somaCat = (c) => manual.filter((l) => l[1] === c).reduce((t, l) => t + l[3], 0);
    const nRepasses = Math.round(totalPags * 1.6);
    const GAST = [
      ['Marketing', somaCat('Marketing'), 'Manual', '#E8611A'],
      ['Servidores e hospedagem', somaCat('Servidores'), 'Manual', '#7AA7FF'],
      ['Ferramentas e assinaturas', somaCat('Ferramentas'), 'Manual', '#A57CF0'],
      ['Outros', somaCat('Outro'), 'Manual', '#8F8B85'],
      ['Créditos de IA', 470 * fator, 'Automático', '#7EE0B0'],
      ['Tarifas de repasse (R$ 3,67 cada)', nRepasses * 3.67, 'Automático', '#F5B84B'],
    ].filter((g) => g[1] > 0);
    const gastoTot = GAST.reduce((t, g) => t + g[1], 0);
    const gastos = GAST.map(([l, v, origem, cor]) => ({ l, v: brl0(v), origem, origemEstilo: tagEstilo(origem === 'Manual' ? '#B5B1AA' : '#7EE0B0'), ponto: ponto(cor) }));
    const CORCAT = { Marketing: '#E8611A', Servidores: '#7AA7FF', Ferramentas: '#A57CF0', Outro: '#8F8B85' };
    const lancamentos = st.lancs.slice(0, 4).map(([dias, cat, canal, v, desc]) => { const d = new Date(hoje); d.setDate(hoje.getDate() - dias);
      return { data: String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'), cat: cat + (canal ? ' · ' + canal : ''), catEstilo: tagEstilo(CORCAT[cat] || '#8F8B85'), desc: desc || 'sem descrição', v: brl0(v) }; });

    // meses
    const MESES = [['jul', 2100, 2600], ['ago', 3400, 3100], ['set', 4900, 3900], ['out', 6200, 4300], ['nov', 8100, 5200], ['dez', 1700, 0]];
    const dezGasto = st.lancs.reduce((t, l) => t + (l[0] < 6 ? l[3] : 0), 0) + 470 * 0.2 + 30 * 3.67;
    MESES[5][2] = dezGasto;
    const maxM = Math.max(...MESES.map((m) => Math.max(m[1], m[2])));
    const meses = MESES.map(([rotulo, r, g], i) => { const s = r - g; return { rotulo: rotulo + (i === 5 ? ' (até hoje)' : ''),
      ...bal(rotulo + (i === 5 ? ' até hoje' : ''), [['#E8611A', 'Taxa arrecadada', brl0(r)], ['#7AA7FF', 'Gasto total', brl0(g)], ['', 'Resultado', (s >= 0 ? '+' : '−') + brl0(Math.abs(s))]]),
      receita: 'display: block; width: 40%; max-width: 40px; height: ' + Math.max(1, r / maxM * 100) + '%; border-radius: 4px 4px 0 0; background: #E8611A',
      gasto: 'display: block; width: 40%; max-width: 40px; height: ' + Math.max(1, g / maxM * 100) + '%; border-radius: 4px 4px 0 0; background: #7AA7FF',
      saldo: (s >= 0 ? '+' : '−') + curto(Math.abs(s)), saldoEstilo: 'font-size: 11px; font-weight: 700; color: ' + (s >= 0 ? '#7EE0B0' : '#F87171') }; });

    // ---------- Pagamentos, repasses e estornos ----------
    const D_PIX = 'M12 3l4 4-4 4-4-4zM12 13l4 4-4 4-4-4zM3 12l4-4 4 4-4 4zM13 12l4-4 4 4-4 4z';
    const D_CARD = 'M3 6h18v12H3zM3 10h18M7 15h3';
    const D_REP = 'M5 12h14M13 6l6 6-6 6';
    const D_EST = 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3';
    const FORMA = { pix: ['Pix', '#7EE0B0', D_PIX], cartao: ['Cartão de crédito', '#7AA7FF', D_CARD] };
    // [data, hora, cliente, profissional, contrato, grupo, fases, valor, forma, parcelas, status]
    const PAGS = [
      ['06/12', '14:22', 'Ana Ribeiro', 'Diego Ramos', 'EX-0031', 'Grupo 1', 'fases 1 a 3', 5200, 'cartao', 6, 'aprovado'],
      ['06/12', '11:05', 'Camila Duarte', 'Marcos Lima', 'EX-0030', 'Grupo 1', 'fase 1', 950, 'pix', 1, 'aguardando'],
      ['05/12', '19:40', 'Fernanda Costa', 'Heitor Campos', 'EX-0029', 'Grupo 2', 'fases 3 e 4', 2400, 'pix', 1, 'aprovado'],
      ['05/12', '16:12', 'Patrícia Nunes', 'Bruno Teixeira', 'EX-0028', 'Grupo 1', 'fases 1 e 2', 1800, 'cartao', 1, 'aprovado'],
      ['05/12', '09:31', 'Juliana Moura', 'Diego Ramos', 'EX-0027', 'Grupo 1', 'fases 1 a 4', 12800, 'cartao', 10, 'aprovado'],
      ['04/12', '21:03', 'Ana Ribeiro', 'Rodrigo Alves', 'EX-0026', 'Grupo 1', 'fase 1', 620, 'cartao', 3, 'recusado'],
      ['04/12', '15:47', 'Camila Duarte', 'Marcos Lima', 'EX-0025', 'Grupo 1', 'fases 1 e 2', 3300, 'pix', 1, 'aprovado'],
      ['03/12', '18:20', 'Fernanda Costa', 'Heitor Campos', 'EX-0029', 'Grupo 1', 'fases 1 e 2', 2100, 'cartao', 4, 'aprovado'],
      ['03/12', '10:02', 'Patrícia Nunes', 'Diego Ramos', 'EX-0024', 'Grupo 1', 'fase 1', 480, 'pix', 1, 'aprovado'],
      ['02/12', '17:55', 'Juliana Moura', 'Bruno Teixeira', 'EX-0023', 'Grupo 1', 'fases 1 a 3', 4700, 'cartao', 12, 'aprovado'],
      ['02/12', '08:44', 'Camila Duarte', 'Rodrigo Alves', 'EX-0022', 'Grupo 1', 'fase 1', 390, 'pix', 1, 'aprovado'],
      ['01/12', '20:16', 'Ana Ribeiro', 'Marcos Lima', 'EX-0021', 'Grupo 2', 'fase 3', 1500, 'pix', 1, 'aprovado'],
    ];
    // repasses registrados em Negócios: [pagamento, data, hora, fase, valor]
    const REPS = [[3, '06/12', '10:40', 'fase 1', 815], [4, '06/12', '09:15', 'fase 1', 3040], [6, '05/12', '17:02', 'fase 1', 1567.5], [6, '06/12', '08:30', 'fase 2', 1567.5], [7, '05/12', '11:20', 'fase 1', 997.5],
      [9, '03/12', '16:05', 'fase 1', 1457], [9, '05/12', '14:48', 'fase 2', 1457], [10, '04/12', '09:10', 'fase 1', 365], [11, '03/12', '12:00', 'fase 3', 1425]];
    const ESTS = st.estornos;
    const pago = (p) => p[10] === 'aprovado';
    const somaRep = (i) => REPS.filter((r) => r[0] === i).reduce((t, r) => t + r[4], 0);
    const somaEst = (i) => ESTS.filter((e) => e[0] === i).reduce((t, e) => t + e[3], 0);
    const retido = (p) => p[7] - taxaDe(p[7]);
    const livre = (i) => Math.max(0, PAGS[i][7] - somaRep(i) - somaEst(i));
    const situ = (i) => { const p = PAGS[i]; if (p[10] === 'aguardando') return ['Aguardando Pix', '#F5B84B']; if (p[10] === 'recusado') return ['Recusado', '#F87171'];
      const e = somaEst(i); if (e >= p[7] - 0.001) return ['Estornado', '#A57CF0']; if (e > 0) return ['Estorno parcial', '#A57CF0']; return ['Aprovado', '#7EE0B0']; };
    const chave = (d, h) => { const [dd, mm] = d.split('/').map(Number); const [hh, mi] = h.split(':').map(Number); return ((mm < 6 ? mm + 12 : mm) * 100 + dd) * 10000 + hh * 100 + mi; };
    const linhasP = PAGS.map((p, i) => ({ tipo: 'pagamento', i, k: chave(p[0], p[1]), forma: p[8] }));
    const linhasR = REPS.map((r, j) => ({ tipo: 'repasse', j, i: r[0], k: chave(r[1], r[2]), forma: PAGS[r[0]][8] }));
    const linhasE = ESTS.map((e, j) => ({ tipo: 'estorno', j, i: e[0], k: chave(e[1], e[2]), forma: PAGS[e[0]][8] }));
    const todas = [...linhasP, ...linhasR, ...linhasE].sort((a, b) => b.k - a.k);
    const daForma = todas.filter((l) => st.pForma === 'todos' || l.forma === st.pForma);
    const TIPF = [['todos', 'Tudo'], ['pagamento', 'Pagamentos'], ['repasse', 'Repasses'], ['estorno', 'Estornos']];
    const vis = daForma.filter((l) => st.pTipo === 'todos' || l.tipo === st.pTipo);
    const vazioBar = 'display: none';
    const pagamentos = vis.map((l) => { const p = PAGS[l.i]; const [data, hora, cli, prof, ctr, grupo, fases, v, forma, n] = p;
      if (l.tipo === 'pagamento') { const [fl, fc, fd] = FORMA[forma]; const [sl, sc] = situ(l.i); const ok = pago(p);
        const base = retido(p), rep = somaRep(l.i), est = Math.min(somaEst(l.i), base - rep), pr = ok ? Math.min(1, rep / base) : 0, pe = ok ? Math.max(0, est / base) : 0;
        return { data, hora, titulo: cli, sub: ctr + ' · ' + grupo + ' (' + fases + ') · para ' + prof, forma: forma === 'pix' ? 'Pix' : 'Cartão', parcelas: forma === 'pix' ? 'à vista' : n === 1 ? 'à vista' : n + 'x', formaCor: fc, formaD: fd, formaChip: chip(fc, 28),
          repTexto: ok ? (pr + pe >= 0.999 ? (pe > 0 && pr === 0 ? 'Nada a repassar' : 'Tudo resolvido') : brl0(rep) + ' de ' + brl0(base)) : '—', repTextoEstilo: 'font-size: 11.5px; color: ' + (ok && pr + pe < 0.999 && rep === 0 ? '#F5B84B' : '#A9A59F'),
          repTrilho: ok ? 'height: 5px; border-radius: 999px; background: rgba(255,255,255,0.07); overflow: hidden; display: flex' : vazioBar,
          repFeito: 'display: block; height: 100%; width: ' + (pr * 100) + '%; background: #7EE0B0', repEst: 'display: block; height: 100%; width: ' + (pe * 100) + '%; background: #A57CF0',
          valor: brl0(v), valorCor: '#F4F2EE', status: sl, statusEstilo: tagEstilo(sc), abrir: () => this.setState({ pag: l.i }) }; }
      if (l.tipo === 'repasse') { const r = REPS[l.j];
        return { data: r[1], hora: r[2], titulo: 'Repasse a ' + prof, sub: ctr + ' · ' + r[3] + ' · do pagamento de ' + data + ' de ' + cli, forma: 'Repasse', parcelas: 'registrado em Negócios', formaCor: '#E8611A', formaD: D_REP, formaChip: chip('#E8611A', 28),
          repTexto: '', repTextoEstilo: vazioBar, repTrilho: vazioBar, repFeito: vazioBar, repEst: vazioBar, valor: '−' + brl0(r[4]), valorCor: '#B5B1AA', status: 'Repasse feito', statusEstilo: tagEstilo('#E8611A'), abrir: () => this.setState({ pag: l.i }) }; }
      const e = ESTS[l.j];
      return { data: e[1], hora: e[2], titulo: 'Estorno a ' + cli, sub: ctr + ' · ' + (e[4] || 'sem motivo') + ' · do pagamento de ' + data, forma: 'Estorno', parcelas: 'lançado aqui', formaCor: '#A57CF0', formaD: D_EST, formaChip: chip('#A57CF0', 28),
        repTexto: '', repTextoEstilo: vazioBar, repTrilho: vazioBar, repFeito: vazioBar, repEst: vazioBar, valor: '−' + brl0(e[3]), valorCor: '#B5B1AA', status: e[3] >= v - 0.001 ? 'Estorno total' : 'Estorno parcial', statusEstilo: tagEstilo('#A57CF0'), abrir: () => this.setState({ pag: l.i }) }; });
    const formas = [['todos', 'Todas'], ['pix', 'Pix'], ['cartao', 'Cartão']].map(([id, label]) => ({ label, estilo: seg(st.pForma === id), pick: () => this.setState({ pForma: id }) }));
    const PA = st.pag !== null && st.pag !== undefined ? PAGS[st.pag] : null;
    let pg = { itens: [] };
    if (PA) { const [data, hora, cli, prof, ctr, grupo, fases, v, forma, n] = PA; const [fl, fc, fd] = FORMA[forma]; const [sl, sc] = situ(st.pag); const ok = pago(PA); const tx = taxaDe(v);
      const reps = REPS.filter((r) => r[0] === st.pag), ests = ESTS.filter((e) => e[0] === st.pag);
      pg = { valor: brl(v), status: sl, statusEstilo: tagEstilo(sc), formaCor: fc, formaD: fd, formaChipG: chip(fc, 42), linha: cli + ' pagou ' + prof + ' · ' + data + ' às ' + hora,
        itens: [
          { l: 'Forma de pagamento', v: fl + (forma === 'pix' ? '' : ' · ' + (n === 1 ? 'à vista (1x)' : n + 'x de ' + brl(v / n))) },
          { l: 'Contrato', v: ctr + ' · ' + grupo + ' (' + fases + ')' },
          { l: 'Taxa ArqDoor', v: ok ? brl(tx) : '—' },
          { l: 'Retido para o profissional', v: ok ? brl(retido(PA)) : '—' },
          { l: 'Já repassado', v: ok ? brl(somaRep(st.pag)) + (reps.length ? ' (' + reps.map((r) => r[3] + ' em ' + r[1]).join(', ') + ')' : '') : '—' },
          { l: 'Estornado ao cliente', v: ests.length ? brl(somaEst(st.pag)) + ' (' + ests.map((e) => e[1] + ': ' + (e[4] || 'sem motivo')).join('; ') + ')' : 'nada' },
          { l: 'Ainda falta repassar', v: ok ? brl(Math.max(0, retido(PA) - somaRep(st.pag) - Math.min(somaEst(st.pag), retido(PA)))) : '—' },
          { l: 'Situação', v: PA[10] === 'aguardando' ? 'Pix gerado, esperando o cliente pagar (vence em 30 min)' : PA[10] === 'recusado' ? 'Cartão recusado pelo banco do cliente' : sl },
          { l: 'Código no gateway', v: 'or_' + (ctr.replace('EX-', '') + 'k' + String(v).slice(0, 3) + 'q' + hora.replace(':', '')).toLowerCase() },
        ] }; }

    // ---------- Lançar estorno ----------
    // "150.50" virava 15050 (validação do admin, 15/12/2026): o mesmo leitor de valor do painel inteiro
    const lerR = (t) => { const q = lerReais(t); return q > 0 ? q : NaN; };
    const E = st.est;
    let es = { opcoes: [] };
    if (E) { const setE = (patch) => this.setState({ est: { ...this.state.est, ...patch } });
      const opcoes = PAGS.map((p, i) => [p, i]).filter(([p, i]) => pago(p) && livre(i) > 0).map(([p, i]) => { const on = E.pag === i;
        return { titulo: p[2] + ' · ' + brl0(p[7]), sub: p[4] + ' · ' + p[5] + ' · ' + p[0] + ' · ' + (p[8] === 'pix' ? 'Pix' : 'Cartão'), livre: 'até ' + brl(livre(i)), pick: () => setE({ pag: i }),
          estilo: 'display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 0; border-top: 1px solid rgba(255,255,255,0.04); text-align: left; font-family: inherit; cursor: pointer; background: ' + (on ? 'rgba(232,97,26,0.14)' : 'transparent') + '; box-shadow: ' + (on ? 'inset 3px 0 0 #E8611A' : 'none') }; });
      const temPag = E.pag !== null && E.pag !== undefined, max = temPag ? livre(E.pag) : 0, q = lerR(E.valor), vazio = !String(E.valor || '').trim();
      const ruim = !vazio && (isNaN(q) || q > max + 0.001), ok = temPag && !vazio && !ruim && String(E.motivo || '').trim().length > 0;
      es = { opcoes, valor: E.valor, motivo: E.motivo, codigo: E.codigo, max: temPag ? '(até ' + brl(max) + ')' : '',
        caixa: 'display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px ' + (ruim ? '#F87171' : 'rgba(255,255,255,0.08)'),
        digitaValor: (e) => { if (e && e.target) setE({ valor: e.target.value }); }, digitaMotivo: (e) => { if (e && e.target) setE({ motivo: e.target.value }); }, digitaCodigo: (e) => { if (e && e.target) setE({ codigo: e.target.value }); },
        aviso: !temPag ? 'Escolha o pagamento.' : ruim ? (isNaN(q) ? 'Valor inválido: digite só o número, ex.: 350,00' : 'Passa do que ainda pode ser estornado nesse pagamento.') : !String(E.motivo || '').trim() ? 'Escreva o motivo.' : 'Confira com a Pagar.me antes de confirmar: o cliente e o profissional veem este registro.',
        avisoEstilo: 'font-size: 12px; color: ' + (ruim ? '#F87171' : ok ? '#F5B84B' : '#8F8B85'), bloq: ok ? 'false' : 'true',
        botao: 'height: 36px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ok ? 'background: #E8611A; color: #FFFFFF; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6B66; cursor: default'),
        confirmar: () => { if (!ok) return; const agora = new Date(); const hh = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0');
          this.setState({ estornos: [...this.state.estornos, [E.pag, '06/12', hh, q, String(E.motivo).trim(), String(E.codigo || '').trim()]], est: null, pTipo: 'todos' }); } }; }

    // ---------- Lançar gasto ----------
    const ler = (t) => { const n = lerReais(t); return n > 0 ? n : NaN; };
    const L = st.lanc;
    let lc = { cats: [], canais: [] };
    if (L) { const n = ler(L.valor), vazio = !String(L.valor || '').trim(), ruim = !vazio && isNaN(n), ok = !vazio && !ruim;
      const setL = (patch) => this.setState({ lanc: { ...this.state.lanc, ...patch } });
      const pill = (on) => 'border: 0; cursor: pointer; padding: 7px 13px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (on ? 'background: #F3EFD9; color: #141413' : 'background: rgba(255,255,255,0.06); color: #B5B1AA');
      lc = { valor: L.valor, desc: L.desc, ehMkt: L.cat === 'Marketing',
        cats: [['Marketing', 'Marketing'], ['Servidores', 'Servidores'], ['Ferramentas', 'Ferramentas'], ['Outro', 'Outro']].map(([id, label]) => ({ label, estilo: pill(L.cat === id), pick: () => setL({ cat: id }) })),
        canais: ['Meta Ads', 'Google Ads', 'Outro canal'].map((c) => ({ label: c, estilo: pill(L.canal === c), pick: () => setL({ canal: c }) })),
        caixa: 'display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px ' + (ruim ? '#F87171' : 'rgba(255,255,255,0.08)'),
        digitaValor: (e) => { if (e && e.target) setL({ valor: e.target.value }); }, digitaDesc: (e) => { if (e && e.target) setL({ desc: e.target.value }); },
        aviso: ruim ? 'Valor inválido: digite só o número, ex.: 1.200,00' : 'Entra no mês atual e soma no gasto operacional.', avisoEstilo: 'font-size: 12px; color: ' + (ruim ? '#F87171' : '#8F8B85'),
        bloq: ok ? 'false' : 'true',
        botao: 'height: 36px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ok ? 'background: #E8611A; color: #FFFFFF; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6B66; cursor: default'),
        confirmar: () => { if (!ok) return; this.setState({ lancs: [[0, L.cat, L.cat === 'Marketing' ? L.canal : '', n, String(L.desc || '').trim()], ...this.state.lancs], lanc: null }); } }; }

    // ---------- Topo ----------
    let filtros = [], resumo = '';
    if (st.aba === 'geral') { filtros = PER.map(([id, label]) => ({ label, conta: '', contaEstilo: 'display: none', estilo: seg(per[0] === id), pick: () => this.setState({ per: id }) })); resumo = 'Período: últimos ' + per[1]; }
    if (st.aba === 'pagamentos') { filtros = TIPF.map(([id, label]) => ({ label, conta: String(daForma.filter((l) => id === 'todos' || l.tipo === id).length), contaEstilo: conta(st.pTipo === id), estilo: seg(st.pTipo === id), pick: () => this.setState({ pTipo: id }) }));
      const falta = PAGS.reduce((t, p, i) => t + (pago(p) ? Math.max(0, retido(p) - somaRep(i) - Math.min(somaEst(i), retido(p))) : 0), 0); resumo = PAGS.filter(pago).length + ' pagamentos aprovados · ' + brl0(falta) + ' ainda a repassar'; }

    const textosDoExemplo = { grafDica: 'Passe o mouse no gráfico para ver o volume, quantos pagamentos e quanto de taxa em cada dia.', semTipos: 'display: none', semTiposTxt: '', verFaixas: true,
      mesesTitulo: 'Receita e gastos por mês', mesesSub: 'Taxa arrecadada contra o gasto total, últimos 6 meses', mesesLegenda: 'Laranja é a taxa arrecadada e azul é o gasto. Embaixo, o resultado do mês. Passe o mouse para ver os valores.',
      taxaTitulo: 'Taxa arrecadada', taxaSub: '5% por contrato, com piso de R$ 25', topTitulo: 'Profissionais que mais geraram taxa:', semGastos: 'display: none', verGastos: true, gastoHead: 'No período. Marketing e custos fixos são lançados à mão.',
      pagTitulo: 'Pagamentos, repasses e estornos', pagSub: 'Aqui só se lança estorno. O repasse é registrado em Negócios, na fase do contrato, e aparece aqui sozinho. Toque numa linha para ver os detalhes.', colRep: 'Repassado', semPagamentoTxt: 'Nada com esse filtro.' };
    return { ...textosDoExemplo, atalhos, filtros, resumo, verGeral: st.aba === 'geral', verPagamentos: st.aba === 'pagamentos',
      numeros, barras, eixoY, grafTotal: brl0(totalV), grafSub: 'Por dia, últimos ' + nB + ' dias',
      aprovados: num(totalPags), tipos, faixas, linhaD, areaD, pontoFinal, taxaNums, topProf, meses,
      gastoTotal: brl0(gastoTot), gastoSub: 'sobra ' + (totalTaxa - gastoTot >= 0 ? '' : 'negativa de ') + brl0(Math.abs(totalTaxa - gastoTot)) + ' depois da taxa arrecadada', gastos, lancamentos,
      abrirLanc: () => this.setState({ lanc: { cat: 'Marketing', canal: 'Meta Ads', valor: '', desc: '' } }), fecharLanc: () => this.setState({ lanc: null }), lancAberto: !!L, lc,
      pagamentos, formas, semPagamento: pagamentos.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85',
      pagAberto: !!PA, pg, fecharPag: () => this.setState({ pag: null }), estAberto: !!E, es, abrirEst: () => this.setState({ est: { pag: null, valor: '', motivo: '', codigo: '' } }), fecharEst: () => this.setState({ est: null }), parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); } };
  }

  /** Financeiro com dados reais: pagamentos (dashboard) e relatório de taxas. Sem número inventado. */
  valsReais(st, h) {
    const { rgba, seg, conta, tagEstilo, chip, bal, brl, brl0, curto, num, pct, atalhos } = h;
    const PG = pagamentosReais(this);
    // a taxa realizada acompanha o período escolhido (lote 3, B22)
    const diasTx = ({ '7d': 7, '15d': 15, '30d': 30, '60d': 60, '90d': 90 })[st.per] || 30;
    const TX = relatorioDeTaxas(this, diasTx);
    const tx = TX.valor || null;
    const cinza = 'font-size: 11px; color: #8F8B85';
    const dd = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
    const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const carregando = PG.carregando && !PG.itens.length;

    // ---------- Geral ----------
    const PER = [['7d', '7 dias', 7], ['15d', '15 dias', 15], ['30d', '30 dias', 30], ['60d', '60 dias', 60], ['90d', '90 dias', 90]];
    const per = PER.find((p) => p[0] === st.per) || PER[2];
    const nB = per[2];
    const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const serie0 = seriePorDia(PG.itens, nB);
    const inicio = serie0[0].d.getTime();
    const serie = serie0.map(({ d, v, pags }) => ({ v, pags, rotulo: nB <= 7 ? DIAS[d.getDay()] : dd(d), longo: DIAS[d.getDay()] + ' ' + dd(d) }));
    const maxV = Math.max(0, ...serie.map((x) => x.v)), passo = maxV > 20000 ? 10000 : maxV > 2000 ? 1000 : 100, teto = Math.max(passo, Math.ceil(maxV / passo) * passo);
    const totalV = serie.reduce((t, x) => t + x.v, 0);
    const cadaRot = nB <= 15 ? 1 : nB <= 30 ? 5 : nB <= 60 ? 10 : 15;
    const pts = serie.map((x, i) => [(i + 0.5) * 1000 / nB, 200 - x.v / teto * 200]);
    const linhaD = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    const areaD = linhaD + ' L' + pts[pts.length - 1][0].toFixed(1) + ' 200 L' + pts[0][0].toFixed(1) + ' 200 Z';
    const ult = pts[pts.length - 1];
    const pontoFinal = 'position: absolute; width: 9px; height: 9px; border-radius: 999px; background: #7AA7FF; box-shadow: 0 0 0 3px #141617, 0 0 10px rgba(122,167,255,0.7); transform: translate(-50%, 50%); pointer-events: none; left: ' + (ult[0] / 10) + '%; bottom: ' + ((200 - ult[1]) / 2) + '%';
    const barras = serie.map((x, i) => ({ ...bal(x.longo, [['#7AA7FF', 'Volume', brl0(x.v)], ['', 'Pagamentos aprovados', String(x.pags)]]),
      pto: 'position: absolute; left: 50%; bottom: ' + (x.v / teto * 100) + '%; width: 9px; height: 9px; border-radius: 999px; background: #7AA7FF; box-shadow: 0 0 0 3px #141617; transform: translate(-50%, 50%); pointer-events: none',
      rotulo: x.rotulo, rotuloEstilo: 'flex: 1; min-width: 0; text-align: center; white-space: nowrap; overflow: visible; ' + (i % cadaRot === 0 || i === nB - 1 ? '' : 'visibility: hidden') }));
    const eixoY = [curto(teto), curto(teto / 2), 'R$ 0'];
    const noPer = PG.itens.filter((p) => dataDoPagamento(p) >= inicio);
    // estorno e contestação saem de "Recusado" (lote 2 da validação do admin, E4)
    const aprov = noPer.filter((p) => p.status_bucket === 'paid'), falhos = noPer.filter((p) => p.status_bucket === 'failed' && !p.refund_kind), abertos = noPer.filter((p) => p.status_bucket === 'running');
    const estornados = noPer.filter((p) => p.refund_kind);
    const somaEst = estornados.filter((p) => p.refund_kind !== 'estorno_parcial').reduce((t, p) => t + Number(p.amount || 0), 0);
    const parciais = estornados.filter((p) => p.refund_kind === 'estorno_parcial').length;
    const profs = new Set(aprov.map((p) => p.provider && p.provider.id).filter(Boolean));
    // erro de leitura não vira R$ 0 (lote 2, E1)
    const semLer = !!PG.erro && !PG.itens.length;
    const vermelho = 'font-size: 11px; color: #F87171';
    const realizada = tx && tx.summary && tx.summary.total_fees_realizada !== undefined ? Number(tx.summary.total_fees_realizada || 0) : null;
    const noPeriodo = tx && tx.summary && tx.summary.periodo ? tx.summary.periodo : null;
    const prevista = tx ? Number(tx.summary?.total_fees || 0) : 0;
    const numeros = [
      { l: 'Volume transacionado', v: semLer ? '?' : curto(totalV), sub: semLer ? 'não deu para ler os pagamentos' : 'aprovados no período, já sem estornos' + (estornados.length ? ' · fora ' + brl0(somaEst) + ' estornados ou contestados' + (parciais ? ' e ' + num(parciais) + (parciais === 1 ? ' estorno parcial' : ' estornos parciais') + ' (valor na Pagar.me)' : '') : ''), subEstilo: semLer ? vermelho : cinza },
      { l: 'Pagamentos aprovados', v: semLer ? '?' : num(aprov.length), sub: semLer ? 'não deu para ler os pagamentos' : num(falhos.length) + ' recusados · ' + num(abertos.length) + ' em aberto · ' + num(estornados.length) + ' estornos ou contestações', subEstilo: semLer ? vermelho : cinza },
      noPeriodo
        ? { l: 'Taxa realizada', v: brl0(Number(noPeriodo.fees_realizada || 0)), sub: 'no período, pela data do pagamento aprovado · ' + brl0(realizada) + ' desde o início · ' + brl0(Math.max(0, prevista - realizada)) + ' prevista em fases ainda não pagas', subEstilo: cinza }
        : realizada !== null
        ? { l: 'Taxa realizada', v: brl0(realizada), sub: 'desde o início, de fase paga e não devolvida · ' + brl0(Math.max(0, prevista - realizada)) + ' prevista em fases ainda não pagas', subEstilo: cinza }
        : { l: 'Taxa nas fases', v: tx ? brl0(prevista) : TX.erro ? '?' : TX.carregando ? '…' : 'sem dados', sub: TX.erro ? 'não deu para ler o relatório de taxas' : 'desde o início (relatório de taxas)', subEstilo: TX.erro ? vermelho : cinza },
      { l: 'Profissionais com pagamento', v: semLer ? '?' : num(profs.size), sub: semLer ? 'não deu para ler os pagamentos' : 'aprovado no período', subEstilo: semLer ? vermelho : cinza },
    ];
    const FORMAS = [['pix', 'Pix', '#7EE0B0'], ['cartao', 'Cartão de crédito', '#7AA7FF'], ['outro', 'Outra forma', '#B5B1AA']];
    const tipos = FORMAS.map(([id, l, cor]) => { const ps = aprov.filter((p) => formaDe(p.method) === id); const v = ps.reduce((t, p) => t + Number(p.amount || 0), 0); const fr = aprov.length ? ps.length / aprov.length : 0;
      return { n0: ps.length, l, pct: pct(fr), n: num(ps.length) + (ps.length === 1 ? ' pagamento' : ' pagamentos'), ...bal(l, [[cor, 'Pagamentos', num(ps.length)], ['', 'Parte do total', pct(fr)], ['', 'Volume', brl0(v)]]),
        barra: 'display: block; height: 100%; width: ' + (fr * 100) + '%; border-radius: 7px; background: ' + rgba(cor, 0.8) }; }).filter((t) => t.n0 > 0);
    // Taxa por mês: fee_amount das fases criadas no mês (relatório de taxas). Gasto não é registrado no servidor.
    const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const hist = (tx && Array.isArray(tx.monthly_histogram) ? tx.monthly_histogram : []).slice(-6);
    // realizada por mês quando a API manda (lote 2, E4); a prevista fica no balão
    const daBarra = (m) => Number(m.total_fee_realizada !== undefined ? m.total_fee_realizada : m.total_fee || 0);
    const maxM = Math.max(1, ...hist.map(daBarra));
    const meses = hist.map((m) => { const [a, mm] = String(m.month || '').split('-'); const rotulo = (NOMES_MES[Number(mm) - 1] || m.month) + (a ? '/' + a.slice(2) : ''); const v = daBarra(m);
      return { rotulo, ...bal(rotulo, m.total_fee_realizada !== undefined
        ? [['#E8611A', 'Taxa realizada (fases pagas)', brl0(v)], ['', 'Prevista (todas as fases criadas)', brl0(Number(m.total_fee || 0))], ['', 'Fases com taxa', String(m.steps_count || 0)]]
        : [['#E8611A', 'Taxa nas fases criadas', brl0(v)], ['', 'Fases com taxa', String(m.steps_count || 0)]]),
        receita: 'display: block; width: 40%; max-width: 40px; height: ' + Math.max(1, v / maxM * 100) + '%; border-radius: 4px 4px 0 0; background: #E8611A', gasto: 'display: none', saldo: '', saldoEstilo: 'display: none' }; });
    const rate = tx ? Number(tx.fee_rate) : NaN, cap = tx ? Number(tx.fee_cap) : NaN;
    const taxaNums = tx ? [
      realizada !== null
        ? { l: 'Nas fases', v: brl0(Number(tx.summary?.total_fees_steps_realizada || 0)), sub: 'pagas, desde o início · prevista ' + brl0(Number(tx.summary?.total_fees_steps || 0)) }
        : { l: 'Nas fases', v: brl0(Number(tx.summary?.total_fees_steps || 0)), sub: 'desde o início' },
      realizada !== null
        ? { l: 'Em pagamentos adicionais', v: brl0(Number(tx.summary?.total_fees_additional_realizada || 0)), sub: 'pagos, desde o início · prevista ' + brl0(Number(tx.summary?.total_fees_additional || 0)) }
        : { l: 'Em pagamentos adicionais', v: brl0(Number(tx.summary?.total_fees_additional || 0)), sub: 'desde o início' },
      { l: 'Regra atual', v: Number.isFinite(rate) ? (rate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%' : '—', sub: Number.isFinite(cap) && cap > 0 ? 'teto de ' + brl0(cap) + ' por fase' : 'sem teto' },
    ] : [];
    const TOP = (tx && Array.isArray(tx.top_providers) ? tx.top_providers : []).slice(0, 5);
    const maxT = Math.max(1, ...TOP.map((p) => Number(p.total_fee || 0)));
    const topProf = TOP.map((p) => ({ nome: p.name || 'Profissional #' + p.provider_id, contratos: (p.steps_count || 0) + ((p.steps_count || 0) === 1 ? ' fase' : ' fases'), v: brl0(Number(p.total_fee || 0)),
      ...bal(p.name || 'Profissional', [['#E8611A', 'Taxa', brl0(Number(p.total_fee || 0))], ['', 'Fases', String(p.steps_count || 0)]]),
      barra: 'display: block; height: 100%; width: ' + (Number(p.total_fee || 0) / maxT * 100) + '%; border-radius: 999px; background: #E8611A' }));

    // ---------- Pagamentos ----------
    const D_PIX = 'M12 3l4 4-4 4-4-4zM12 13l4 4-4 4-4-4zM3 12l4-4 4 4-4 4zM13 12l4-4 4 4-4 4z';
    const D_CARD = 'M3 6h18v12H3zM3 10h18M7 15h3';
    const FORMA = { pix: ['Pix', '#7EE0B0', D_PIX], cartao: ['Cartão de crédito', '#7AA7FF', D_CARD], outro: ['Outra forma', '#B5B1AA', D_CARD] };
    const SIT = { paid: ['Aprovado', '#7EE0B0'], running: ['Em aberto', '#F5B84B'], failed: ['Recusado', '#F87171'] };
    const VOLTA = { estorno: ['Estornado', '#F59B6A'], estorno_parcial: ['Estorno parcial', '#F59B6A'], contestacao: ['Contestado', '#F87171'] };
    // status da Pagar.me fora dos grupos: PROCESSING é cobrança ainda em processamento; o resto aparece como "Outra situação"
    const OUTRO = { PROCESSING: ['Processando', '#F5B84B'] };
    const situ = (p) => VOLTA[p.refund_kind] || SIT[p.status_bucket] || OUTRO[String(p.status || '').toUpperCase()] || [p.status ? 'Outra situação (' + p.status + ')' : 'Sem situação', '#B5B1AA'];
    const daForma = PG.itens.filter((p) => st.pForma === 'todos' || formaDe(p.method) === st.pForma);
    const TIPF = [['todos', 'Tudo'], ['paid', 'Aprovados'], ['running', 'Em aberto'], ['estorno', 'Estornos e contestações'], ['failed', 'Recusados']];
    const doTipo = (p, id) => id === 'todos' || (id === 'estorno' ? !!p.refund_kind : id === 'failed' ? p.status_bucket === 'failed' && !p.refund_kind : p.status_bucket === id);
    const pTipo = TIPF.some((t) => t[0] === st.pTipo) ? st.pTipo : 'todos';
    const vis = daForma.filter((p) => doTipo(p, pTipo));
    const nada = 'display: none';
    const pagamentos = vis.map((p) => { const t = new Date(dataDoPagamento(p) || 0); const f = formaDe(p.method); const [fl, fc, fd] = FORMA[f]; const [sl, sc] = situ(p);
      return { data: dd(t), hora: hhmm(t), titulo: (p.contractor && p.contractor.name) || 'Cliente', sub: (p.tipo === 'visita' ? 'Visita #' + p.appointment_id : 'Contrato #' + p.ticket_id + (p.step_id ? ' · fase #' + p.step_id : '')) + ' · para ' + ((p.provider && p.provider.name) || 'profissional'),
        forma: f === 'pix' ? 'Pix' : f === 'cartao' ? 'Cartão' : String(p.method || 'Outra'), parcelas: '', formaCor: fc, formaD: fd, formaChip: chip(fc, 28),
        repTexto: '', repTextoEstilo: nada, repTrilho: nada, repFeito: nada, repEst: nada,
        valor: brl(Number(p.amount || 0)), valorCor: '#F4F2EE', status: sl, statusEstilo: tagEstilo(sc), abrir: () => this.setState({ pag: p.id }) }; });
    const formas = [['todos', 'Todas'], ['pix', 'Pix'], ['cartao', 'Cartão']].map(([id, label]) => ({ label, estilo: seg(st.pForma === id), pick: () => this.setState({ pForma: id }) }));
    const PA = st.pag !== null && st.pag !== undefined ? PG.itens.find((p) => p.id === st.pag) : null;
    let pg = { itens: [] };
    if (PA) { const f = formaDe(PA.method); const [fl, fc, fd] = FORMA[f]; const [sl, sc] = situ(PA); const quando = (v) => { const d = new Date(String(v || '')); return Number.isNaN(d.getTime()) ? '—' : dd(d) + '/' + d.getFullYear() + ' ' + hhmm(d); };
      pg = { valor: brl(Number(PA.amount || 0)), status: sl, statusEstilo: tagEstilo(sc), formaCor: fc, formaD: fd, formaChipG: chip(fc, 42),
        linha: ((PA.contractor && PA.contractor.name) || 'Cliente') + ' → ' + ((PA.provider && PA.provider.name) || 'profissional'),
        itens: [
          { l: 'Forma de pagamento', v: fl + (f === 'outro' && PA.method ? ' (' + PA.method + ')' : '') },
          PA.tipo === 'visita' ? { l: 'Visita', v: '#' + PA.appointment_id } : { l: 'Contrato', v: '#' + PA.ticket_id + (PA.step_id ? ' · fase #' + PA.step_id : '') },
          { l: 'Situação no servidor', v: String(PA.status || '—') },
          { l: 'Criado em', v: quando(PA.created_at) },
          { l: 'Pago em', v: PA.paid_at ? quando(PA.paid_at) : '—' },
          { l: 'Vencimento', v: PA.due_date ? quando(PA.due_date) : '—' },
          { l: 'Código do pagamento no painel', v: PA.tipo === 'visita' ? 'pagamento de visita #' + PA.visita_id : '#' + PA.id },
        ] }; }

    // ---------- Topo ----------
    let filtros = [], resumo = '';
    const aviso = PG.erro ? 'Não foi possível carregar os pagamentos: ' + PG.erro : carregando ? 'Carregando do servidor…' : PG.visitasErro ? 'Não deu para ler os pagamentos de visita; os números abaixo estão sem eles.' : '';
    const corte = PG.cortado ? ' · mostrando os ' + num(POR_PAGINA * MAX_PAGINAS) + ' mais recentes de ' + num(PG.total) : '';
    if (st.aba === 'geral') { filtros = PER.map(([id, label]) => ({ label, conta: '', contaEstilo: 'display: none', estilo: seg(per[0] === id), pick: () => this.setState({ per: id }) }));
      resumo = aviso || 'Período: ' + per[1] + ' · ' + num(aprov.length) + ' pagamentos aprovados, ' + brl0(totalV) + corte; }
    if (st.aba === 'pagamentos') { filtros = TIPF.map(([id, label]) => ({ label, conta: String(daForma.filter((p) => doTipo(p, id)).length), contaEstilo: conta(pTipo === id), estilo: seg(pTipo === id), pick: () => this.setState({ pTipo: id }) }));
      resumo = aviso || num(PG.itens.filter((p) => p.status_bucket === 'paid').length) + ' pagamentos aprovados · ' + num(PG.itens.filter((p) => p.status_bucket === 'running').length) + ' em aberto' + corte; }

    const vazio = (txt) => 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85';
    return { atalhos, filtros, resumo, verGeral: st.aba === 'geral', verPagamentos: st.aba === 'pagamentos',
      numeros, barras, eixoY, grafTotal: semLer ? '?' : brl0(totalV), grafSub: 'Por dia, últimos ' + nB + ' dias, pela data do pagamento aprovado',
      grafDica: 'Passe o mouse no gráfico para ver o volume e quantos pagamentos foram aprovados em cada dia.',
      aprovados: semLer ? '?' : num(aprov.length), tipos, semTipos: tipos.length ? 'display: none' : vazio(), semTiposTxt: semLer ? 'Não deu para ler os pagamentos.' : 'Sem pagamento aprovado no período.', verFaixas: false, faixas: [], linhaD, areaD, pontoFinal,
      mesesTitulo: 'Taxa por mês', mesesSub: hist.length ? 'Taxa das fases criadas em cada mês, últimos ' + hist.length + (hist.length === 1 ? ' mês' : ' meses') : TX.erro ? 'Não deu para ler o relatório de taxas: ' + TX.erro : TX.carregando ? 'Carregando…' : 'Sem dados ainda',
      mesesLegenda: realizada !== null ? 'Laranja é a taxa realizada: das fases criadas no mês que o cliente já pagou e que não foram devolvidas. O balão mostra também a prevista. O gasto operacional não é registrado no servidor.' : 'Laranja é a taxa das fases criadas no mês (relatório de taxas). O gasto operacional não é registrado no servidor.', meses,
      taxaTitulo: 'Taxa da plataforma', taxaSub: tx ? 'Relatório de taxas, fora as contas de teste' : TX.erro ? 'Não deu para ler o relatório de taxas: ' + TX.erro : TX.carregando ? 'Carregando…' : 'Sem dados ainda', taxaNums,
      topTitulo: topProf.length ? 'Profissionais que mais geraram taxa:' : 'Nenhum profissional com taxa ainda.', topProf,
      verGastos: false, semGastos: vazio(), gastoHead: 'Marketing, servidores e ferramentas', gastoTotal: '', gastoSub: '', gastos: [], lancamentos: [],
      abrirLanc: () => {}, fecharLanc: () => {}, lancAberto: false, lc: { cats: [], canais: [] },
      pagTitulo: 'Pagamentos', pagSub: 'Pagamentos registrados no servidor, do mais recente ao mais antigo. Repasse e estorno são feitos na Pagar.me; o registro do repasse fica em Negócios, aba Repasses, ou no quadro Transferências (botão no alto).',
      colRep: '', pagamentos, formas, semPagamento: pagamentos.length ? 'display: none' : vazio(), semPagamentoTxt: carregando ? 'Carregando…' : semLer ? 'Não deu para ler os pagamentos: ' + PG.erro : PG.itens.length ? 'Nada com esse filtro.' : 'Sem pagamentos ainda.',
      pagAberto: !!PA, pg, fecharPag: () => this.setState({ pag: null }), estAberto: false, es: { opcoes: [] }, abrirEst: () => {}, fecharEst: () => {},
      parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); } };
  }
}
