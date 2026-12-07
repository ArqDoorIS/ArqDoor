// @ts-nocheck
/* Lógica da tela Cliente, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Cliente.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1100}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'resumo', tempAberto: false }; }
  renderVals() {
    const aba = this.state.aba;
    const IC = {
      resumo: 'M3 3v18h18M7 15l4-4 3 3 6-6',
      pedidos: 'M9 3h6l1 2h3v16H5V5h3zM9 3v3h6V3M8 11h8M8 15h5',
      contratos: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4',
      pagamentos: 'M3 6h18v12H3zM3 10h18M7 15h3',
      conversas: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z',
      moderacao: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
      historico: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    };
    const def = [['resumo', 'Resumo'], ['pedidos', 'Pedidos'], ['contratos', 'Propostas e contratos'], ['pagamentos', 'Pagamentos'], ['conversas', 'Conversas'], ['moderacao', 'Denúncias e punições'], ['historico', 'Dados e Histórico']];
    const em = {}; def.forEach(([id]) => { em[id] = id === aba; });
    const st = this.state;
    const rgba = (h, al) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + al + ')'; };
    const mm = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') : Math.round(m) + ' min');
    // Médias da plataforma para clientes (exemplo; no sistema real vêm do banco)
    const MEDIA = { sessDia: 0.8, minSessao: 5, gapSessaoH: 30, gapContratoD: 40, ia: 8 };
    // [dia, hora, minutos, ao vivo, o que fez]
    const SESS = [
      ['hoje', '09:05', 5, true, 'Comparando as duas propostas do banheiro'],
      ['hoje', '07:00', 13, false, 'Perguntou à equipe sobre a disputa da pintura'],
      ['05/12', '20:05', 9, false, 'Reclamou da 2ª demão no chat do Bruno'],
      ['05/12', '12:30', 3, false, 'Viu o andamento da pintura'],
      ['04/12', '19:00', 11, false, 'Começou o pedido do ar-condicionado com a IA'],
      ['03/12', '08:58', 4, false, 'Inativou o pedido do telhado'],
      ['01/12', '18:25', 6, false, 'Confirmou a última fase da fiação'],
      ['29/11', '16:15', 7, false, 'Leu a proposta do telhado'],
    ];
    const FX = [[1.75, 'Bem acima da média', '#B48CFF'], [1.15, 'Acima da média', '#7EE0B0'], [0.85, 'Na média', '#F5D04B'], [0.5, 'Abaixo da média', '#9CC7F0'], [0, 'Bem abaixo da média', '#8A8784']];
    const faixa = (min) => FX.find((f) => min / MEDIA.minSessao >= f[0]);
    const maxMin = Math.max(...SESS.map((x) => x[2]));
    const sessoes = SESS.map(([dia, hora, min, vivo, fez], si) => {
      const f = faixa(min);
      return { abrir: () => this.setState({ ssAberta: si }),
        vivo, parada: !vivo, cor: f[2], faixa: f[1],
        chip: 'width: 34px; height: 34px; flex: none; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: ' + rgba(f[2], 0.13),
        titulo: vivo ? 'Ao vivo · começou ' + hora : (dia === 'hoje' ? 'Hoje' : dia) + ' · ' + hora,
        sub: fez, media: MEDIA.minSessao + ' min',
        dur: vivo ? 'há ' + min + ' min' : min + ' min',
        barra: 'display: block; height: 100%; border-radius: 3px; background: ' + (vivo ? '#F87171' : f[2]) + '; width: ' + Math.round((min / maxMin) * 100) + '%',
      };
    });
    const legenda = FX.map((f) => ({ t: f[1].replace(' da média', ''), ponto: 'width: 8px; height: 8px; border-radius: 4px; background: ' + f[2] }));
    const totalMin = SESS.reduce((a, x) => a + x[2], 0);
    const DIAS = ['nov', '01/12', '03-05/12', 'hoje'];
    const porDia = [SESS.filter((x) => x[0] === '29/11'), SESS.filter((x) => x[0] === '01/12'), SESS.filter((x) => ['03/12', '04/12', '05/12'].indexOf(x[0]) >= 0), SESS.filter((x) => x[0] === 'hoje')];
    const mini = (vals, rot, cor, fmt) => { const mx = Math.max(...vals, 1); return vals.map((v, i) => ({ r: rot[i], dica: rot[i] + ': ' + fmt(v), estilo: 'display: block; width: 10px; border-radius: 3px; background: ' + cor + '; height: ' + Math.max(3, Math.round((v / mx) * 34)) + 'px' })); };
    const rotDia = DIAS;
    const IA = { pedidos: 3, rodadas: 14 };
    const kpis = [
      { label: 'Sessões', valor: String(SESS.length), sub: SESS.filter((x) => x[3]).length ? '1 ao vivo agora' : '', barras: mini(porDia.map((d) => d.length), rotDia, '#7AA7FF', (v) => v + ' sessões') },
      { label: 'Tempo no app', valor: mm(totalMin), sub: 'média ' + mm(totalMin / SESS.length) + ' por sessão', barras: mini(porDia.map((d) => d.reduce((a, x) => a + x[2], 0)), rotDia, '#7EE0B0', (v) => v + ' min') },
      { label: 'Pedidos com a IA', valor: String(IA.pedidos), sub: IA.rodadas + ' rodadas · 1 ficou em rascunho', barras: mini([1, 0, 1, 1], ['out', 'nov', 'dez', 'hj'], '#C4A7FF', (v) => v + ' pedidos') },
      { label: 'Gerou de taxa', valor: 'R$ 352', sub: '2 contratos pagos · 1 extra', barras: mini([0, 0, 352, 0], ['set', 'out', 'nov', 'dez'], '#E8611A', (v) => 'R$ ' + v) },
    ];
    // Temperatura: cada parte compara a cliente com a média dos clientes.
    const nota = (r) => Math.round((100 * r) / (r + 1));
    const dias = 8, gapSessaoH = 21, diasSemContrato = 11;
    const PARTES = [
      ['Acessos', 25, (SESS.length / dias) / MEDIA.sessDia, (SESS.length / dias).toFixed(1).replace('.', ',') + ' por dia · média ' + String(MEDIA.sessDia).replace('.', ',')],
      ['Gap entre sessões', 25, MEDIA.gapSessaoH / gapSessaoH, gapSessaoH + ' h · média ' + MEDIA.gapSessaoH + ' h'],
      ['Gap de contratação', 20, MEDIA.gapContratoD / diasSemContrato, diasSemContrato + ' dias desde o último contrato · média ' + MEDIA.gapContratoD],
      ['Tempo por sessão', 15, (totalMin / SESS.length) / MEDIA.minSessao, mm(totalMin / SESS.length) + ' · média ' + MEDIA.minSessao + ' min'],
      ['Uso da IA', 15, IA.rodadas / MEDIA.ia, IA.rodadas + ' rodadas · média ' + MEDIA.ia],
    ];
    const FT = [[80, 'Muito quente', '#B48CFF'], [60, 'Quente', '#2E9E6B'], [40, 'Morno', '#F5D04B'], [20, 'Frio', '#A9CBEB'], [0, 'Gelado', '#8A8784']];
    const fT = (v) => FT.find((f) => v >= f[0]);
    const notas = PARTES.map((p) => nota(p[2]));
    const valorT = Math.round(PARTES.reduce((a, p, i) => a + p[1] * notas[i], 0) / 100);
    const cx = 140, cy = 142, rr = 112;
    const pt = (t, r) => { const th = Math.PI * (1 - t); return [(cx + r * Math.cos(th)).toFixed(1), (cy - r * Math.sin(th)).toFixed(1)]; };
    const arco = (t0, t1) => { const a = pt(t0, rr), b = pt(t1, rr); return 'M ' + a[0] + ' ' + a[1] + ' A ' + rr + ' ' + rr + ' 0 0 1 ' + b[0] + ' ' + b[1]; };
    const fAt = fT(valorT);
    const temp = {
      valor: String(valorT), faixa: fAt[1], aria: 'Temperatura ' + valorT + ' de 100, ' + fAt[1],
      faixaEstilo: 'padding: 3px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ' + rgba(fAt[2], 0.14) + '; color: ' + fAt[2],
      trilho: arco(0, 1), cheio: arco(0, Math.max(0.01, valorT / 100)), cor: fAt[2],
      partes: PARTES.map((p, i) => ({ nome: p[0], peso: String(p[1]), det: p[3], nota: String(notas[i]), barra: 'position: absolute; left: 0; top: 0; height: 100%; border-radius: 3px; background: ' + fT(notas[i])[2] + '; width: ' + notas[i] + '%' })),
    };
    const mediaSessao = MEDIA.minSessao + ' min';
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
      const taxa = taxaDe(total), TARIFA = 3.67;
      // fases em grupos de pagamento, na ordem (soma das fases fecha o valor do grupo)
      let gi = 0, acc = 0; const grupoDa = fases.map((f) => { const g = P.grupos[gi]; const idx = gi; acc += f[1]; if (g && acc >= g[1] - 0.5 && gi < P.grupos.length - 1) { gi++; acc = 0; } return idx; });
      const convite = P.via === 'Convite';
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
        const travaPag = e === 'espera' ? 'Bloqueado: o grupo desta fase ainda não foi pago' : e === 'nada' ? 'Bloqueado: a proposta ainda não foi assinada e paga' : '';
        const sel = (tipo, para) => !!(pend && pend.fi === fi && pend.tipo === tipo && pend.para === para);
        const lista = ORDEM_F.filter((x) => x !== e).map((x) => { const ok = !travaPag, on = sel('estado', x);
          return { label: 'Mudar para ' + FASE[x][0].split(' · ')[0], desc: travaPag || CONSEQ[x], d: FASE[x][2], tinta: ok ? FASE[x][1] : '#55524E', on,
            estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: 0; border-radius: 11px; text-align: left; font-family: inherit; ' + (ok ? 'cursor: pointer; ' : 'cursor: not-allowed; opacity: 0.55; ') + 'background: ' + (on ? rgbaP(FASE[x][1], 0.16) + '; box-shadow: inset 0 0 0 1px ' + rgbaP(FASE[x][1], 0.5) : 'rgba(255,255,255,0.03)'),
            trava: String(!ok), acao: () => { if (ok) set({ pmAcao: { prop: P.id, fi, tipo: 'estado', de: e, para: x }, pmMot: '' }); } }; });
        const pzOk = e === 'revisao' || e === 'disputa', pz = pausada(fi), onP = sel('pausa', !pz);
        lista.push({ label: pz ? 'Retomar prazo do cliente' : 'Pausar prazo do cliente', desc: pzOk ? (pz ? 'O prazo volta a contar de onde parou.' : 'O prazo de confirmação para até alguém da equipe retomar.') : 'Só quando a fase está em revisão ou em disputa', d: pz ? 'M7 5l12 7-12 7z' : 'M8 5v14M16 5v14', tinta: pzOk ? '#A57CF0' : '#55524E', on: onP,
          estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: 0; border-radius: 11px; text-align: left; font-family: inherit; ' + (pzOk ? 'cursor: pointer; ' : 'cursor: not-allowed; opacity: 0.55; ') + 'background: ' + (onP ? 'rgba(165,124,240,0.16); box-shadow: inset 0 0 0 1px rgba(165,124,240,0.5)' : 'rgba(255,255,255,0.03)'),
          trava: String(!pzOk), acao: () => { if (pzOk) set({ pmAcao: { prop: P.id, fi, tipo: 'pausa', para: !pz }, pmMot: '' }); } });
        return lista; };
      let resto = taxa; const taxaFase = fases.map((f, i) => { if (i === fases.length - 1) return resto; const t = Math.round(taxa * f[1] / total * 100) / 100; resto -= t; return t; });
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
        aberto: true, fechar: ctx.fechar, titulo: P.titulo, sub: P.pro + ' → ' + P.cli + ' · ' + (P.via === 'Não enviada' ? 'não enviada' : 'via ' + P.via) + ' · ' + P.quando,
        ocultaEstilo: oculta ? seloP('#F87171') : 'display: none', aviso: st.pmAviso || '',
        abas: ABAS.map(([id, label, d, n]) => { const on = id === aba; return { label, d, on: String(on), pick: () => set({ pmAba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #EDEBE7') : 'display: none' }; }),
        emGeral: aba === 'geral', emTempo: aba === 'tempo', emConversas: aba === 'conversas', emMatch: aba === 'match', emAcoes: aba === 'acoes',
        rotulo, valor: brl0(total), contagem: P.grupos.length + (P.grupos.length === 1 ? ' pagamento · ' : ' pagamentos · ') + fases.length + (fases.length === 1 ? ' fase' : ' fases'),
        passos: fazPassos(passoBase, feitoAte),
        taxa: brlC(taxa),
        cliPaga: brlC(total + taxa + TARIFA), recebe: brlC(total), taxaRegra: taxa === 25 ? '5% · vale o piso de R$ 25' : taxa === 1500 ? '5% · vale o teto de R$ 1.500' : '5% de ' + brl0(total),
        rotuloEstilo: 'font-size: 16px; font-weight: 800; color: ' + ({ Rascunho: '#B5B1AA', 'Aguardando cadastro': '#7AA7FF', 'Aguardando assinatura': '#7AA7FF', 'Aguardando pagamento': '#F5B84B', 'Em andamento': '#FF8A4C', 'Concluído': '#7EE0B0' }[rotulo] || '#F4F2EE'),
        taxaLinhas: [
          ['5% de ' + brl0(total) + (taxa === 25 ? ' · vale o piso de R$ 25' : taxa === 1500 ? ' · vale o teto de R$ 1.500' : ''), brlC(taxa), '#F4F2EE'],
          ['Tarifa de transferência (1 vez por contrato)', brlC(TARIFA), '#F4F2EE'],
          ['Cliente paga (antes do meio de pagamento)', brlC(total + taxa + TARIFA), '#F4F2EE'],
          ['Profissional recebe', brlC(total), '#7EE0B0'],
        ].map(([l, v, c]) => ({ l, v, estilo: 'flex: none; white-space: nowrap; font-weight: 700; color: ' + c })),
        pagamentos,
        temExtras: !!(P.extras || []).length, extras: (P.extras || []).map(([e, v, quem, q]) => ({ nome: e, sub: 'Pedida por ' + quem + ' em ' + q + '; não estava na proposta original', valor: brl0(v) })),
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
            valor: m.propId ? m.valor : '—', valorEstilo: 'flex: none; min-width: 78px; text-align: right; font-size: 14px; font-weight: 800; color: ' + (m.propId ? '#F4F2EE' : '#55524E'),
            stProp: m.propId ? m.st : '', stPropEstilo: m.propId ? 'font-size: 11px; font-weight: 600; color: ' + m.cor : 'display: none',
            temBotao: !!(m.propId && !esta && ctx.abrirProposta), ehEsta: !!esta, ver: () => ctx.abrirProposta && ctx.abrirProposta(m.propId),
            linha: 'display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px; ' + (esta ? 'background: rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.35)' : 'background: transparent') }; }),
        cliNome: ctx.pedido ? ctx.pedido.cliente : '', cliSigla: ctx.pedido ? ctx.pedido.cliente.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '', cliSub: ctx.pedido ? 'Cliente · ' + ctx.pedido.cidade + ' · toque na foto para abrir o perfil' : '', cliHref: ctx.clienteHref || '#',
        pedEhBotao: !!ctx.verPedido, pedEhLink: !ctx.verPedido, pedAcao: ctx.verPedido || (() => {}), pedHref: ctx.pedidoHref || '#',
        pedEstilo: 'flex: none; display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 16px; border: 0; border-radius: 11px; font-family: inherit; font-size: 13px; font-weight: 700; text-decoration: none; cursor: pointer; color: #141413; background: #F3EFD9',
        temResumo: !!(ctx.pedido && (ctx.pedido.resumo || []).length), resumo: ctx.pedido ? (ctx.pedido.resumo || []).map(([rotulo, texto]) => ({ rotulo, texto })) : [],
        resumoPerfil: ctx.pedido && ctx.pedido.paraOMatch ? ctx.pedido.paraOMatch : '', resumoPerfilEstilo: ctx.pedido && ctx.pedido.paraOMatch ? 'display: flex; flex-direction: column; gap: 4px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07)' : 'display: none',
        semMatch: P.via === 'Chat' ? 'Veio do chat direto com o profissional, sem pedido público: o match não participou.' : 'Ainda não foi enviada para ninguém.',
        semMatchEstilo: convite || ctx.pedido ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        temAcao: !!pend, acTexto, acNota, acMot: st.pmMot || '', acMotDigita: (e) => set({ pmMot: e.target.value }),
        acFalta: acOk ? '' : 'Escreva o motivo interno', acTrava: String(!acOk), acConfirmarEstilo: botao(acOk), acCancelar: () => set({ pmAcao: null, pmMot: '' }),
        acConfirmar: () => { if (!acOk) return; const m = st.pmMot.trim();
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
        ocConfirmar: () => { if (!ocOk) return; if (!st.pmOcConf) return set({ pmOcConf: true }); const q = hora(); const ocultar = ocPed === 'ocultar';
          set({ pmOc: null, pmOcMot: '', pmOcConf: false }); salvaOver({ oculta: ocultar, ocultaEm: q, novoLog: [q, (ocultar ? 'Proposta ocultada. Motivo: ' : 'Proposta voltou a aparecer. Motivo: ') + st.pmOcMot.trim()] }, ocultar ? 'Proposta ocultada.' : 'Proposta visível de novo.'); },
      };
    };
    // ---------- Modal do pedido: mesmo molde do modal da proposta, com o que se opera do lado do cliente ----------
    const montaPD = (P, ctx) => {
      if (!P) return { aberto: false, abas: [], passos: [], eventos: [], conversas: [], match: [], resumo: [], cards: [], tags: [], acoes: [] };
      const st = ctx.st, set = ctx.set;
      const rgbaP = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
      const brl0 = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
      const seloP = (cor) => 'flex: none; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgbaP(cor, 0.12);
      const hora = () => { const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); return 'hoje ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
      const botao = (ok, perigo) => 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: ' + (perigo ? '#E5484D' : '#F3EFD9') + '; color: ' + (perigo ? '#FFFFFF' : '#141413') : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67');
      const over = (st.pdOver || {})[P.id] || {};
      const salvaOver = (patch, aviso) => set({ pdOver: { ...(st.pdOver || {}), [P.id]: { ...over, ...patch, log: (over.log || []).concat(patch.novoLog ? [patch.novoLog] : []) } }, pdAviso: aviso });
      // status do app (PST do app: rascunho, publicado, com propostas, fechado, inativado)
      const ST_APP = { rascunho: ['Rascunho', '#B5B1AA'], publicado: ['Publicado', '#7AA7FF'], propostas: ['Com propostas', '#F5B84B'], fechado: ['Fechado', '#7EE0B0'], inativo: ['Inativado', '#F87171'] };
      const stAtual = over.encerrado === true ? 'inativo' : over.encerrado === false && P.st === 'inativo' ? (P.props ? 'propostas' : 'publicado') : P.st;
      const oculto = !!over.oculto;
      const match = ctx.match || [];
      const nProps = match.filter((m) => m.propId && m.enviada !== false).length;
      // andamento: Montado com a IA → Publicado → Propostas → Fechado
      const ORD = { rascunho: 0, publicado: 1, propostas: 2, fechado: 3, inativo: -1 };
      const IC = { ia: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', pub: 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13', prop: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', fech: 'M5 12.5l4.5 4.5L19 7' };
      const passosBase = [['Montado com a IA', 'ia', P.montadoEm || ''], ['Publicado', 'pub', P.publicadoEm || ''], ['Propostas', 'prop', P.propostaEm || ''], ['Fechado', 'fech', P.fechadoEm || '']];
      const feitoAte = stAtual === 'inativo' ? (P.props ? 2 : P.publicadoEm ? 1 : 0) : ORD[stAtual];
      const passos = passosBase.map(([nome, ic, quando], i) => { const feito = i <= feitoAte, vez = i === feitoAte + 1 && stAtual !== 'inativo';
        return { nome, d: IC[ic], quando, tinta: feito ? '#FFFFFF' : vez ? '#E8611A' : '#6F6C67',
          bola: 'position: relative; z-index: 1; width: 32px; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center; ' + (feito ? 'background: #E8611A' : vez ? 'background: #141617; box-shadow: inset 0 0 0 2px #E8611A' : 'background: #1E2123; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)'),
          linha: i === 0 ? 'display: none' : 'position: absolute; top: 15px; left: -50%; right: 50%; height: 2px; background: ' + (feito ? '#E8611A' : 'rgba(255,255,255,0.1)'),
          nomeEstilo: 'font-size: 12px; text-align: center; font-weight: ' + (feito || vez ? '700; color: #F4F2EE' : '500; color: #8F8B85') }; });
      const eventos = P.ev.map(([q, t]) => [q, t, '']).concat((over.log || []).map(([q, t]) => [q, t, 'Equipe']));
      const conversas = ctx.conversas || [];
      const KCP = { ia: ['#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z'], normal: ['#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'] };
      const aba = st.pdAba || 'geral';
      const ABAS = [['geral', 'Geral', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', 0], ['tempo', 'Linha do tempo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', eventos.length], ['conversas', 'Conversas', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z', conversas.length], ['match', 'Match e propostas', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', nProps], ['acoes', 'Ações', 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6', 0]];
      // ações do lado do cliente: ocultar, encerrar ou reabrir
      const pend = st.pdAc && st.pdAc.ped === P.id ? st.pdAc.id : null;
      const mot = st.pdMot || '', motOk = mot.trim().length >= 5;
      const encerrado = stAtual === 'inativo';
      const podeRodar = stAtual === 'publicado' || stAtual === 'propostas';
      const ACOES = [
        { id: 'ocultar', titulo: oculto ? 'Mostrar o pedido de novo' : 'Ocultar o pedido', texto: oculto ? 'Oculto desde ' + over.ocultoEm + '. Os profissionais não veem; a cliente continua vendo.' : 'Some do match e da busca dos profissionais. A cliente continua vendo o pedido dela.', botao: oculto ? 'Mostrar' : 'Ocultar', perigo: !oculto, ok: stAtual !== 'rascunho', trava: 'Rascunho ainda não aparece para ninguém',
          faz: (m, q) => salvaOver({ oculto: !oculto, ocultoEm: q, novoLog: [q, (oculto ? 'Pedido voltou a aparecer no match. Motivo: ' : 'Pedido ocultado do match. Motivo: ') + m] }, oculto ? 'Pedido visível de novo.' : 'Pedido ocultado.') },
        { id: 'encerrar', titulo: encerrado ? 'Reabrir o pedido' : 'Encerrar o pedido', texto: encerrado ? 'Volta a receber propostas e a aparecer no match.' : 'Fica inativado: para de receber propostas. As propostas que já chegaram continuam na conversa.', botao: encerrado ? 'Reabrir' : 'Encerrar', perigo: !encerrado, ok: stAtual !== 'rascunho' && stAtual !== 'fechado', trava: stAtual === 'fechado' ? 'Pedido fechado: já virou contrato' : 'Rascunho ainda não foi publicado',
          faz: (m, q) => salvaOver({ encerrado: !encerrado, novoLog: [q, (encerrado ? 'Pedido reaberto pela equipe. Motivo: ' : 'Pedido encerrado pela equipe. Motivo: ') + m] }, encerrado ? 'Pedido reaberto.' : 'Pedido encerrado.') },
      ];
      return {
        aberto: true, fechar: ctx.fechar, titulo: P.titulo, sub: P.cliente + ' · ' + P.cidade + ' · ' + P.prof + ' · publicado ' + (P.publicadoEm || '—'),
        ocultoEstilo: oculto ? seloP('#F87171') : 'display: none', aviso: st.pdAviso || '',
        abas: ABAS.map(([id, label, d, n]) => { const on = id === aba; return { label, d, on: String(on), pick: () => set({ pdAba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #D9D5CE') : 'display: none' }; }),
        emGeral: aba === 'geral', emTempo: aba === 'tempo', emConversas: aba === 'conversas', emMatch: aba === 'match', emAcoes: aba === 'acoes',
        rotulo: ST_APP[stAtual][0], rotuloEstilo: 'font-size: 16px; font-weight: 800; color: ' + ST_APP[stAtual][1],
        rotuloSub: stAtual === 'inativo' ? (over.encerrado ? 'encerrado pela equipe' : 'a cliente inativou') : stAtual === 'rascunho' ? 'ainda não publicado' : 'desde ' + (P.quando || '—'),
        pretende: P.pretende ? brl0(P.pretende) : 'Não informou', nPropostas: String(nProps), nPropSub: nProps ? 'de ' + match.filter((m) => m.escolhido).length + ' profissionais chamados' : 'nenhuma ainda',
        sugeridos: String(P.sug + (over.rodadas || 0) * 3), sugSub: P.cham + ' chamados pela cliente' + (over.rodadas ? ' · +' + over.rodadas * 3 + ' do match rodado de novo' : ''),
        texto: P.texto, tags: [P.prof, P.cidade, P.quando ? 'publicado ' + P.quando : 'não publicado'].map((t) => ({ t })),
        passos,
        cliNome: P.cliente, cliSigla: P.cliente.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), cliSub: 'Cliente · ' + P.cidade + ' · toque na foto para abrir o perfil', cliHref: ctx.clienteHref || '#',
        eventos: eventos.map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? seloP('#F5B84B') : 'display: none', linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
        conversas: conversas.map(([tipo, titulo, sub, msgs, esquerda], i) => { const ab = st.pdConv === i; return { titulo, sub, cor: KCP[tipo][0], d: KCP[tipo][1],
          chip: 'width: 34px; height: 34px; flex: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(KCP[tipo][0], 0.12),
          aberta: ab, alternar: () => set({ pdConv: ab ? null : i }), seta: 'font-size: 18px; color: #8F8B85; transition: transform .2s; transform: rotate(' + (ab ? 90 : 0) + 'deg)',
          msgs: msgs.map(([autor, h, texto]) => { const meu = autor === esquerda; const c = autor === 'IA' ? '#A57CF0' : meu ? '#F3EFD9' : '#7EE0B0';
            return { autor, hora: h, texto, linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 80%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
              bolha: 'padding: 9px 12px; border-radius: 13px; font-size: 13px; line-height: 1.45; color: #EDEBE7; background: ' + rgbaP(c, meu ? 0.06 : 0.12) }; }) }; }),
        semConversaEstilo: conversas.length ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        temMatch: match.length > 0, semMatchEstilo: match.length ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        semMatch: stAtual === 'rascunho' ? 'Ainda é rascunho: o match só roda quando a cliente publica.' : 'O match ainda não sugeriu ninguém.',
        matchResumo: (() => { const m = ctx.match || []; const esc = m.filter((x) => x.escolhido).length, env = m.filter((x) => x.propId && x.enviada !== false).length; return m.length + ' sugeridos · ' + esc + (esc === 1 ? ' escolhido' : ' escolhidos') + ' pela cliente · ' + env + (env === 1 ? ' enviou' : ' enviaram') + ' proposta'; })(),
        match: (ctx.match || []).slice().sort((a, b) => (b.escolhido ? 2 : 0) + (b.propId ? 1 : 0) - (a.escolhido ? 2 : 0) - (a.propId ? 1 : 0)).map((m) => {
          const esta = m.propId && m.propId === P.propId;
          return { nome: m.nome, ...((o, ab) => ({ temOferta: !!o, ofertaAberta: !!o && ab, ofertaBotao: ab ? 'Fechar oferta' : 'Ver oferta', alternarOferta: () => set({ pdOferta: ab ? null : m.nome }), ofertaTexto: o ? o[0] : '', ofertaInfo: o ? 'Enviada ' + o[1] + ' · ' + o[0].length + ' de 1.000 caracteres · o cliente vê como "Mensagem de ' + m.nome.split(' ')[0] + '"' : '' }))(m.oferta, st.pdOferta === m.nome), sigla: m.nome.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
            sub: m.sub || (m.escolhido ? 'Sugerido pelo match · a cliente escolheu chamar' : 'Sugerido pelo match · a cliente não chamou'),
            nomeEstilo: 'font-size: 13.5px; font-weight: 700; color: ' + (esta ? '#F4B48F' : m.escolhido ? '#F4F2EE' : '#A9A59F'),
            foto: 'width: 34px; height: 34px; flex: none; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #F4F2EE; background: ' + (esta ? 'rgba(232,97,26,0.4)' : m.escolhido ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)'),
            esc: m.escolhido ? 'Escolhido pela cliente' : 'Não chamado', escEstilo: m.escolhido ? seloP('#7EE0B0') : seloP('#6F6C67'),
            prop: m.propId ? (m.enviada === false ? 'Proposta não enviada' : 'Enviou proposta') : m.escolhido ? 'Sem proposta' : '', propEstilo: m.propId ? seloP(m.enviada === false ? '#F5B84B' : '#7AA7FF') : m.escolhido ? seloP('#8F8B85') : 'display: none',
            valor: m.propId ? m.valor : '—', valorEstilo: 'flex: none; min-width: 78px; text-align: right; font-size: 14px; font-weight: 800; color: ' + (m.propId ? '#F4F2EE' : '#55524E'),
            stProp: m.propId ? m.st : '', stPropEstilo: m.propId ? 'font-size: 11px; font-weight: 600; color: ' + m.cor : 'display: none',
            temBotao: !!(m.propId && !esta && ctx.abrirProposta), ehEsta: !!esta, ver: () => ctx.abrirProposta && ctx.abrirProposta(m.propId),
            linha: 'display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px; ' + (esta ? 'background: rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.35)' : 'background: transparent') }; }),
        destaque: ctx.pedido && ctx.pedido.destaque ? ctx.pedido.destaque : '', destaqueEstilo: ctx.pedido && ctx.pedido.destaque ? 'display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 14px; background: rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.3)' : 'display: none',
        resumoNota: stAtual === 'rascunho' ? 'parcial: o pedido ainda está em rascunho' : 'o mesmo que os profissionais do match leram',
        temResumo: !!(ctx.pedido && (ctx.pedido.resumo || []).length), resumo: ctx.pedido ? (ctx.pedido.resumo || []).map(([rotulo, texto]) => ({ rotulo, texto })) : [],
        resumoPerfil: ctx.pedido && ctx.pedido.paraOMatch ? ctx.pedido.paraOMatch : '', resumoPerfilEstilo: ctx.pedido && ctx.pedido.paraOMatch ? 'display: flex; flex-direction: column; gap: 4px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07)' : 'display: none',
        acoes: ACOES.map((a) => { const on = pend === a.id; return { titulo: a.titulo, texto: a.ok ? a.texto : a.trava, botao: a.botao, aberta: on, fechada: !on,
          botaoEstilo: a.ok ? 'flex: none; height: 34px; padding: 0 14px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; background: ' + (a.perigo ? 'rgba(229,72,77,0.14); color: #FF8A8E; box-shadow: inset 0 0 0 1px rgba(229,72,77,0.4)' : 'rgba(255,255,255,0.07); color: #F4F2EE; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12)') : 'flex: none; height: 34px; padding: 0 14px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: not-allowed; background: rgba(255,255,255,0.04); color: #55524E',
          trava: String(!a.ok), textoEstilo: 'font-size: 12px; color: ' + (a.ok ? '#8F8B85' : '#6F6C67'),
          abrir: () => { if (a.ok) set({ pdAc: { ped: P.id, id: a.id }, pdMot: '', pdConf: false }); },
          mot, motDigita: (e) => set({ pdMot: e.target.value, pdConf: false }), falta: motOk ? (st.pdConf ? 'Confira e confirme.' : '') : 'Escreva o motivo interno',
          cancelar: () => set({ pdAc: null, pdMot: '', pdConf: false }), confTrava: String(!motOk), confEstilo: botao(motOk, a.perigo), confTxt: st.pdConf ? 'Tem certeza? Sim' : a.botao,
          confirmar: () => { if (!motOk) return; if (!st.pdConf) return set({ pdConf: true }); const q = hora(); set({ pdAc: null, pdMot: '', pdConf: false }); a.faz(mot.trim(), q); } }; }),
      };
    };
    // ---------- Dados da Rita: os mesmos de Negócios (pedidos d1 e d5, propostas k1, k2, k7, k8 e k9) ----------
    const PST = { rascunho: ['Rascunho', '#B5B1AA', 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', 'Montado com a IA, ainda não publicado'], publicado: ['Publicado', '#7AA7FF', 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13', 'No ar, esperando propostas'], propostas: ['Com propostas', '#F5B84B', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', 'Já recebeu proposta'], fechado: ['Fechado', '#7EE0B0', 'M5 12.5l4.5 4.5L19 7', 'Virou contrato'], inativo: ['Inativado', '#F87171', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8', 'Parou de receber propostas'] };
    const PEDIDOS = [
      { id: 'd1', titulo: 'Reforma do banheiro social', cliente: 'Rita Gomes', cidade: 'São Paulo', prof: 'Pedreiro, azulejista', st: 'propostas', props: 2, sug: 6, cham: 3, quando: 'hoje 09:12', pretende: 9000,
        montadoEm: 'hoje 08:58', publicadoEm: 'hoje 09:12', propostaEm: 'hoje 10:55',
        texto: 'Trocar piso e revestimento, box novo e louças. Banheiro de 5 m², obra liberada de segunda a sábado.', ev: [['hoje 08:58', 'Pedido montado com a IA'], ['hoje 09:12', 'Pedido publicado'], ['hoje 09:13', '6 profissionais sugeridos; a cliente chamou 3'], ['hoje 10:55', '1ª proposta recebida (Ana Prado)'], ['hoje 11:40', '2ª proposta recebida (Diego Ramos)']] },
      { id: 'd5', titulo: 'Telhado com goteira', cliente: 'Rita Gomes', cidade: 'São Paulo', prof: 'Telhadista', st: 'inativo', props: 1, sug: 3, cham: 2, quando: '27/11', pretende: 1500,
        montadoEm: '27/11 08:02', publicadoEm: '27/11 08:10', propostaEm: '29/11 16:00',
        texto: 'Goteira em cima da cozinha depois da última chuva.', ev: [['27/11 08:02', 'Pedido montado com a IA'], ['27/11 08:10', 'Pedido publicado'], ['27/11 08:11', '3 profissionais sugeridos; a cliente chamou 2'], ['29/11 16:00', '1 proposta recebida (Otávio Reis)'], ['03/12 09:00', 'Cliente inativou: resolveu com um conhecido']] },
      { id: 'd7', titulo: 'Instalação de ar-condicionado', cliente: 'Rita Gomes', cidade: 'São Paulo', prof: 'Técnico de refrigeração', st: 'rascunho', props: 0, sug: 0, cham: 0, quando: '', pretende: 0,
        montadoEm: '04/12 19:00',
        texto: 'Split de 12.000 BTUs no quarto, 3º andar. Ainda falta dizer se o ponto elétrico já existe.', ev: [['04/12 19:00', 'Pedido começou a ser montado com a IA'], ['04/12 19:09', 'Parou na pergunta sobre o ponto elétrico']] },
    ];
    const KST = {
      gerada: ['Gerada', '#8F8B85', 'M6 3h8l4 4v14H6zM14 3v4h4', 'Criada, ainda não foi para ela'],
      enviada: ['Enviada', '#7AA7FF', 'M22 2 11 13M22 2l-7 20-4-9-9-4z', 'Chegou para ela; falta aceitar'],
      assinada: ['Assinada', '#F5B84B', 'M3 17l4 4L21 7', 'Ela aceitou; falta pagar'],
      paga: ['Paga', '#E8611A', 'M3 6h18v12H3zM3 10h18', 'Pagou; obra em andamento'],
      finalizada: ['Finalizada', '#7EE0B0', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', 'Todas as fases liberadas'],
    };
    const VIA_D = { Convite: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z', Chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z' };
    const PROPS = [
      { id: 'k1', titulo: 'Reforma de banheiro 6 m²', pro: 'Diego Ramos', cli: 'Rita Gomes', valor: 9400, st: 'enviada', via: 'Chat', quando: 'hoje 11:40', pedido: 'd1', grupos: [['Obra toda', 9400, false]], fases: [['Demolição', 1400], ['Piso e revestimento', 5200], ['Louças e box', 2800]], ev: [['hoje 11:02', 'Proposta gerada com a IA'], ['hoje 11:40', 'Enviada no chat do pedido']] },
      { id: 'k2', titulo: 'Banheiro completo', pro: 'Ana Prado', cli: 'Rita Gomes', valor: 8700, st: 'enviada', via: 'Chat', quando: 'hoje 10:55', pedido: 'd1', grupos: [['Obra toda', 8700, false]], fases: [['Demolição', 1200], ['Revestimento', 5000], ['Acabamento', 2500]], ev: [['hoje 10:30', 'Proposta gerada'], ['hoje 10:55', 'Enviada no chat do pedido']] },
      { id: 'k9', titulo: 'Conserto do telhado', pro: 'Otávio Reis', cli: 'Rita Gomes', valor: 1380, st: 'enviada', via: 'Chat', quando: '29/11', pedido: 'd5', grupos: [['Serviço', 1380, false]], fases: [['Troca das telhas e calha', 1380]], ev: [['29/11 15:40', 'Proposta gerada com a IA'], ['29/11 16:00', 'Enviada no chat do pedido'], ['03/12 09:00', 'Pedido inativado pela cliente; proposta ficou sem resposta']] },
      { id: 'k7', extras: [['Massa corrida no teto da varanda', 600, 'Rita Gomes', '28/11 16:20']], titulo: 'Pintura da fachada', pro: 'Bruno Teixeira', cli: 'Rita Gomes', valor: 3450, st: 'paga', via: 'Chat', quando: '25/11', grupos: [['Obra toda', 3450, true]], fases: [['Lixar e selar', 1150], ['Pintura', 1150], ['Acabamento', 1150]], ev: [['25/11 09:00', 'Pagamento entrou'], ['28/11 16:20', 'Cobrança extra de R$ 600 criada a pedido da cliente'], ['03/12 14:10', 'Fim da fase 2 declarado'], ['06/12 06:00', 'Reclamação virou disputa']] },
      { id: 'k8', titulo: 'Troca de fiação', pro: 'Marcos Lima', cli: 'Rita Gomes', valor: 3000, st: 'finalizada', via: 'Chat', quando: '01/12', grupos: [['Obra toda', 3000, true]], fases: [['Levantamento', 500], ['Passagem de fios', 1500], ['Quadro e testes', 1000]], ev: [['20/11 10:00', 'Pagamento entrou'], ['01/12 18:30', 'Última fase liberada; contrato finalizado']] },
    ];
    const EXTRA_P = {
      k1: { enviadaEm: 'hoje 11:40' }, k2: { enviadaEm: 'hoje 10:55' }, k9: { enviadaEm: '29/11 16:00' },
      k7: { enviadaEm: '24/11', assinadaEm: '25/11', pagaEm: '25/11 09:00', faseSt: ['concluida', 'disputa', 'naoiniciada'] },
      k8: { enviadaEm: '19/11', assinadaEm: '20/11', pagaEm: '20/11 10:00' },
    };
    const CONVS = {
      k1: [['ia', 'IA de proposta · Diego Ramos', 'hoje 11:02 · gerou esta proposta', [['Diego Ramos', '11:02', 'Reforma do banheiro da Rita, 6 m²: piso, revestimento, louças e box'], ['IA', '11:03', 'Entendi: reforma completa de banheiro de 6 m². Quais fases você faria, na ordem?'], ['Diego Ramos', '11:06', 'Demolição, piso e revestimento, louças e box'], ['IA', '11:08', 'Pronto: 3 fases, R$ 9.400 em um pagamento. Quer enviar no chat do pedido?']], 'Diego Ramos'],
        ['normal', 'Chat · Rita Gomes e Diego Ramos', 'hoje 13:04 · em negociação', [['Rita Gomes', '12:51', 'Oi, consegue vir ver o banheiro amanhã?'], ['Diego Ramos', '12:58', 'Consigo sim, de manhã. A proposta já está no chat.'], ['Rita Gomes', '13:04', 'Fechado, obrigada!']], 'Rita Gomes']],
      k2: [['normal', 'Chat · Rita Gomes e Ana Prado', 'hoje 10:58 · em negociação', [['Ana Prado', '10:55', 'Mandei a proposta com o revestimento incluso'], ['Rita Gomes', '10:58', 'Obrigada! Vou comparar e te falo']], 'Rita Gomes']],
      k9: [['normal', 'Chat · Rita Gomes e Otávio Reis', '29/11 16:20 · sem resposta', [['Otávio Reis', '29/11 16:00', 'Mandei a proposta: troca das telhas quebradas e limpeza da calha'], ['Rita Gomes', '29/11 16:20', 'Vou ver com meu marido e te aviso']], 'Rita Gomes']],
      k7: [['normal', 'Chat · Rita Gomes e Bruno Teixeira', '06/12 06:00 · reclamação aberta', [['Rita Gomes', '05/12 20:10', 'A segunda demão ficou manchada perto da janela'], ['Bruno Teixeira', '05/12 21:30', 'Vou ver isso, mas ficou dentro do combinado']], 'Rita Gomes']],
      k8: [['normal', 'Chat · Rita Gomes e Marcos Lima', '01/12 18:30 · finalizado', [['Marcos Lima', '01/12 17:50', 'Quadro testado, tudo ok. Pode confirmar a última fase?'], ['Rita Gomes', '01/12 18:30', 'Confirmado, obrigada pelo capricho!']], 'Rita Gomes']],
    };
    const IA_PED = {
      d1: ['ia', 'IA de pedido · Rita Gomes', 'hoje 08:58 · montou este pedido', [['Rita Gomes', '08:50', 'Quero reformar o banheiro social'], ['IA', '08:51', 'Vamos montar juntas. O que você quer trocar: piso, revestimento, louças, box?'], ['Rita Gomes', '08:54', 'Tudo isso. É um banheiro pequeno, uns 5 m²'], ['IA', '08:55', 'Quanto você pretende gastar? Só a equipe vê; os profissionais não.'], ['Rita Gomes', '08:56', 'Uns 9 mil'], ['IA', '08:58', 'Pronto: pedido montado. Quer publicar?']], 'Rita Gomes'],
      d5: ['ia', 'IA de pedido · Rita Gomes', '27/11 08:02 · montou este pedido', [['Rita Gomes', '27/11 07:55', 'Tem uma goteira em cima da cozinha'], ['IA', '27/11 07:56', 'Desde quando? Apareceu depois de chuva forte?'], ['Rita Gomes', '27/11 07:58', 'Desde a chuva de domingo'], ['IA', '27/11 08:02', 'Pronto: pedido para telhadista montado. Quer publicar?']], 'Rita Gomes'],
      d7: ['ia', 'IA de pedido · Rita Gomes', '04/12 19:09 · não concluiu', [['Rita Gomes', '19:00', 'Quero instalar um ar-condicionado no quarto'], ['IA', '19:01', 'Qual a potência? Se não souber, me diga o tamanho do quarto.'], ['Rita Gomes', '19:05', '12 mil BTUs, já comprei'], ['IA', '19:09', 'Já existe um ponto elétrico exclusivo para o aparelho?']], 'Rita Gomes'],
    };
    const RESUMO_IA = {
      d7: { resumo: [['Escopo', 'instalar split de 12.000 BTUs no quarto'], ['Imóvel', 'apartamento no 3º andar'], ['Falta', 'saber se já existe ponto elétrico exclusivo']], paraOMatch: '', destaque: 'Parou sem dizer se existe ponto elétrico exclusivo; sem isso o orçamento muda bastante.' },
      d1: { resumo: [['Escopo', 'troca de piso e revestimento, box novo e louças'], ['Medidas', 'banheiro social de cerca de 5 m²'], ['Quando', 'obra liberada de segunda a sábado'], ['A confirmar na visita', 'estado do contrapiso e da impermeabilização']], paraOMatch: 'Pedreiros e azulejistas com obra de banheiro feita e boa nota, atendendo em São Paulo; os três primeiros têm mais encaixe por já terem fases aprovadas nesse tipo de serviço.', destaque: 'Pretende pagar cerca de R$ 9 mil e quer a obra de segunda a sábado; a impermeabilização só se confirma na visita.' },
      d5: { resumo: [['Escopo', 'achar e consertar a goteira em cima da cozinha'], ['Quando', 'apareceu depois da chuva de domingo'], ['A confirmar na visita', 'telhas quebradas ou calha entupida']], paraOMatch: 'Telhadistas que atendem a zona sul de São Paulo e podem ir ainda esta semana.', destaque: 'Goteira em cima da cozinha desde a chuva de domingo; ela quer alguém ainda esta semana.' },
    };
    const NOMES_MATCH = ['Profissional exemplo', 'Paulo Mendes', 'Sérgio Alves', 'Tatiane Luz', 'Otávio Reis', 'Vera Campos'];
    // Ofertas (convite do profissional ao pedido): o texto que ele manda ao cliente, de 10 a 1.000 caracteres (app: pedidos.tsx)
    const OFERTAS = {
      'd1|Diego Ramos': ['Oi, Rita! Sou pedreiro há 12 anos e faço banheiro completo: demolição, contrapiso, impermeabilização, revestimento e louças. Posso visitar amanhã de manhã para medir e ver o contrapiso. Trabalho de segunda a sábado e deixo tudo limpo no fim do dia.', 'hoje 09:40'],
      'd1|Ana Prado': ['Olá! Sou azulejista e já reformei mais de 30 banheiros em São Paulo. Incluo o revestimento no orçamento e mostro fotos de obras parecidas. Consigo começar na semana que vem.', 'hoje 09:31'],
      'd5|Otávio Reis': ['Boa tarde! Trabalho com telhado há 15 anos. Goteira em cima da cozinha costuma ser telha quebrada ou calha entupida; levo telhas na visita e, se for simples, já resolvo no mesmo dia.', '27/11 10:05'],
      'd2|Bruno Teixeira': ['Olá! Sou pintor, atendo Osasco e tenho agenda nesta semana. Como você já tem a tinta, cobro só a mão de obra e protejo os móveis com lona.', '02/12 15:10'],
      'd6|Lucas Vieira': ['Oi! Faço planejados sob medida há 8 anos. Para a torre quente, preciso conferir os pontos de elétrica na visita antes de fechar o projeto. Mando o 3D em até 2 dias.', '05/12 11:02'],
    };
    const matchPed = (pid) => { const ped = PEDIDOS.find((d) => d.id === pid); if (!ped) return { pedido: null, match: [] };
      const ps = PROPS.filter((x) => x.pedido === ped.id); const usados = ps.map((x) => x.pro);
      const livres = NOMES_MATCH.filter((n) => usados.indexOf(n) < 0); const semResp = Math.max(0, ped.cham - ps.length), naoCham = Math.max(0, ped.sug - ped.cham); let n = 0;
      const match = ps.map((x) => ({ nome: x.pro, oferta: OFERTAS[ped.id + '|' + x.pro], escolhido: true, propId: x.id, enviada: x.st !== 'gerada', valor: brl(x.valor), st: KST[x.st][0], cor: KST[x.st][1] }))
        .concat(Array.from({ length: semResp }, () => ({ nome: livres[n++], escolhido: true })))
        .concat(Array.from({ length: naoCham }, () => ({ nome: livres[n++], escolhido: false })));
      return { pedido: { titulo: ped.titulo, cliente: ped.cliente, cidade: ped.cidade, sug: ped.sug, cham: ped.cham, props: ped.props, ...(RESUMO_IA[ped.id] || { resumo: [] }) }, match }; };

    // ---------- Pedidos: quadro pelo status do app; cada card abre o modal do pedido ----------
    const limpaPM = { pmAba: null, pmAcao: null, pmFase: null, pmMot: '', pmConf: false, pmOc: null, pmOcMot: '', pmOcConf: false, pmAviso: '', pmConv: null };
    const limpaPD = { pdAba: null, pdAc: null, pdMot: '', pdConf: false, pdAviso: '', pdConv: null };
    const pdq = {
      resumo: PEDIDOS.length + ' pedidos · ' + PEDIDOS.filter((d) => d.st === 'publicado' || d.st === 'propostas').length + ' aberto · ' + PROPS.filter((k) => k.st === 'enviada').length + ' propostas esperando a resposta dela',
      colunas: Object.keys(PST).map((id) => { const [titulo, cor, d, sub] = PST[id]; const cs = PEDIDOS.filter((x) => x.st === id);
        return { titulo, cor, d, sub, chip: chipN(cor, 30), total: String(cs.length), vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: #6F6C67; text-align: center',
          cards: cs.map((x) => ({ titulo: x.titulo, valor: x.pretende ? brl(x.pretende) : '—', partes: x.prof, props: x.props + (x.props === 1 ? ' proposta' : ' propostas') + ' · ' + x.sug + ' sugeridos', quando: x.quando || 'não publicado',
            abrir: () => this.setState({ pdAberto: x.id, ...limpaPD }) })) }; }),
    };

    // ---------- Contratos: o mesmo quadro de Negócios › Propostas, só as que chegaram para ela ----------
    const KP = PROPS.find((k) => k.id === st.pcAberto);
    const pc = {
      resumo: PROPS.length + ' propostas · ' + brl(PROPS.filter((k) => k.st === 'paga').reduce((t, k) => t + k.valor, 0)) + ' em obra · ' + brl(PROPS.filter((k) => k.st === 'finalizada').reduce((t, k) => t + k.valor, 0)) + ' finalizados',
      colunas: Object.keys(KST).filter((id) => id !== 'gerada').map((id) => { const [titulo, cor, d, sub] = KST[id]; const cs = PROPS.filter((k) => k.st === id);
        return { titulo, cor, d, sub, chip: chipN(cor, 30), total: String(cs.length), vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: #6F6C67; text-align: center',
          cards: cs.map((k) => { const pago = k.grupos.filter((g) => g[2]).reduce((t, g) => t + g[1], 0);
            return { titulo: k.titulo, valor: brl(k.valor), partes: k.pro + ' → ' + k.cli, via: k.via, viaD: VIA_D[k.via] || '', quando: k.quando, abrir: () => this.setState({ pcAberto: k.id, ...limpaPM }),
              viaEstilo: !VIA_D[k.via] ? 'display: none' : 'flex: none; width: 30px; height: 26px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; ' + (k.via === 'Chat' ? 'background: rgba(126,224,176,0.16); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.3); color: #8FE8BC' : 'background: rgba(122,167,255,0.16); box-shadow: inset 0 0 0 1px rgba(122,167,255,0.3); color: #9DBEFF'),
              pagoLinhaEstilo: id === 'assinada' ? 'display: flex; align-items: center; gap: 8px' : 'display: none', pagoBarra: 'display: block; height: 100%; width: ' + Math.round(pago / k.valor * 100) + '%; background: #F5B84B', pagoTxt: k.grupos.filter((g) => g[2]).length + ' de ' + k.grupos.length + ' pagos' }; }) }; }),
    };
    const pmMatch = KP ? matchPed(KP.pedido) : { pedido: null, match: [] };
    const pm = montaPM(KP ? { ...KP, ...(EXTRA_P[KP.id] || {}) } : null, { st, set: (x) => this.setState(x),
      fechar: () => this.setState({ pcAberto: null, ...limpaPM }),
      conversas: KP ? (CONVS[KP.id] || []) : [], pedido: pmMatch.pedido, match: pmMatch.match,
      abrirProposta: (pid) => this.setState({ pcAberto: pid, ...limpaPM }),
      verPedido: KP && KP.pedido ? () => this.setState({ pcAberto: null, ...limpaPM, pdAberto: KP.pedido, ...limpaPD }) : null, clienteHref: 'Cliente.dc.html' });
    const PDa = PEDIDOS.find((x) => x.id === st.pdAberto);
    const pdMatch = PDa ? matchPed(PDa.id) : { pedido: null, match: [] };
    const pd = montaPD(PDa || null, { st, set: (x) => this.setState(x),
      fechar: () => this.setState({ pdAberto: null, ...limpaPD }),
      conversas: PDa ? [IA_PED[PDa.id]].filter(Boolean).concat(PROPS.filter((k) => k.pedido === PDa.id).map((k) => (CONVS[k.id] || []).find((c) => c[0] === 'normal')).filter(Boolean)) : [],
      pedido: pdMatch.pedido, match: pdMatch.match, clienteHref: 'Cliente.dc.html',
      abrirProposta: (pid) => this.setState({ pdAberto: null, ...limpaPD, pcAberto: pid, ...limpaPM }) });

    // ---------- Pagamentos: o que ela pagou e onde está o dinheiro dela, fase a fase ----------
    const taxaDe = (v) => Math.min(1500, Math.max(25, v * 0.05));
    const brl2 = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const PAGOU = [
      ['20/11 10:00', 'Troca de fiação', 'Grupo · Obra toda', 3000, 'Pix', 'k8'],
      ['25/11 09:00', 'Pintura da fachada', 'Grupo · Obra toda', 3450, 'Cartão de crédito', 'k7'],
      ['28/11 16:40', 'Pintura da fachada', 'Cobrança extra · massa corrida', 600, 'Pix', 'k7'],
    ];
    // [contrato, fase, valor, estado] · estado no mesmo padrão do modal da proposta
    const ESCROW = [
      ['Troca de fiação', 'Fase 1 · Levantamento', 500, 'concluida'], ['Troca de fiação', 'Fase 2 · Passagem de fios', 1500, 'concluida'], ['Troca de fiação', 'Fase 3 · Quadro e testes', 1000, 'concluida'],
      ['Pintura da fachada', 'Fase 1 · Lixar e selar', 1150, 'concluida'], ['Pintura da fachada', 'Fase 2 · Pintura', 1150, 'disputa'], ['Pintura da fachada', 'Fase 3 · Acabamento', 1150, 'naoiniciada'], ['Pintura da fachada', 'Extra · massa corrida', 600, 'naoiniciada'],
    ];
    const EST = { concluida: ['Concluída · liberada ao profissional', '#7EE0B0'], disputa: ['Em disputa · valor retido', '#F87171'], naoiniciada: ['Não iniciada · valor protegido', '#7AA7FF'], reembolsada: ['Reembolsada à cliente', '#C4A7FF'] };
    const soma = (f) => ESCROW.filter(f).reduce((t, e) => t + e[2], 0);
    const totalPago = PAGOU.reduce((t, p) => t + p[3] + taxaDe(p[3]) + (p[2].indexOf('Extra') < 0 && p[2].indexOf('extra') < 0 ? 3.67 : 0), 0);
    const pg = {
      tiles: [
        { l: 'Pagou no total', v: brl2(totalPago), s: 'serviço + taxa ArqDoor + R$ 3,67 por contrato', cor: '#F4F2EE' },
        { l: 'Retido em disputa', v: brl(soma((e) => e[3] === 'disputa')), s: '1 fase · Pintura da fachada', cor: '#F87171' },
        { l: 'Protegido, fase por vir', v: brl(soma((e) => e[3] === 'naoiniciada')), s: 'volta para ela se a fase não for feita', cor: '#7AA7FF' },
        { l: 'Já liberado aos profissionais', v: brl(soma((e) => e[3] === 'concluida')), s: 'fases que ela confirmou', cor: '#7EE0B0' },
      ].map((t) => ({ ...t, valorEstilo: 'font-size: 22px; font-weight: 800; letter-spacing: -0.5px; white-space: nowrap; color: ' + t.cor })),
      pagamentos: PAGOU.slice().reverse().map(([quando, contrato, item, v, meio, kid]) => ({ quando, contrato, item, meio, valor: brl2(v + taxaDe(v) + (item.indexOf('xtra') < 0 ? 3.67 : 0)), det: brl(v) + ' do serviço + ' + brl2(taxaDe(v)) + ' de taxa' + (item.indexOf('xtra') < 0 ? ' + R$ 3,67' : ''), abrir: () => this.setState({ pcAberto: kid, ...limpaPM }) })),
      escrow: ESCROW.slice().reverse().map(([contrato, fase, v, e]) => ({ contrato, fase, valor: brl(v), st: EST[e][0], stEstilo: 'font-size: 12px; font-weight: 700; color: ' + EST[e][1], ponto: 'width: 9px; height: 9px; flex: none; border-radius: 99px; background: ' + EST[e][1] })),
    };

    // ---------- Conversas: o mesmo padrão de Pessoas › Conversas, só as dela ----------
    const KC = {
      ia: ['IA', '#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'],
      normal: ['Normal', '#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'],
      admin: ['Admin', '#F5B84B', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z'],
    };
    const PAPEL = { 'Rita Gomes': 'cliente', 'Diego Ramos': 'profissional', 'Ana Prado': 'profissional', 'Bruno Teixeira': 'profissional', 'Marcos Lima': 'profissional', 'Otávio Reis': 'profissional' };
    const CONV = [
      ['normal', ['Rita Gomes', 'Diego Ramos'], 'hoje 13:04', ['Em negociação', '#7AA7FF'], CONVS.k1[1][3]],
      ['normal', ['Rita Gomes', 'Ana Prado'], 'hoje 10:58', ['Em negociação', '#7AA7FF'], CONVS.k2[0][3]],
      ['ia', ['Rita Gomes'], 'hoje 08:58', ['Publicou o pedido', '#7EE0B0'], IA_PED.d1[3], 'IA de pedido'],
      ['admin', ['Rita Gomes'], 'hoje 07:12', ['Respondida em 12 min', '#7EE0B0'], [['Rita Gomes', '07:00', 'Abri uma reclamação da pintura. O dinheiro da fase fica com vocês?'], ['Equipe ArqDoor', '07:12', 'Fica sim. O valor da fase 2 está retido até a gente resolver com o Bruno. Você não perde nada enquanto isso.']]],
      ['normal', ['Rita Gomes', 'Bruno Teixeira'], '06/12 06:00', ['Reclamação aberta', '#F87171'], CONVS.k7[0][3]],
      ['ia', ['Rita Gomes'], '04/12 19:09', ['Não concluiu', '#8F8B85'], IA_PED.d7[3], 'IA de pedido'],
      ['normal', ['Rita Gomes', 'Marcos Lima'], '01/12 18:30', ['Finalizado', '#7EE0B0'], CONVS.k8[0][3]],
      ['normal', ['Rita Gomes', 'Otávio Reis'], '29/11 16:20', ['Sem resposta', '#8F8B85'], CONVS.k9[0][3]],
    ];
    const titConv = (t, part, rot) => t === 'ia' ? (rot || 'IA') + ' · ' + part[0] : t === 'admin' ? part[0] + ' e a equipe' : part.join(' e ');
    const cvTipo = st.cvTipo || 'todas';
    const CA = CONV[st.cvAberta];
    const cv = {
      tipos: [['todas', 'Todas'], ['normal', 'Normais'], ['admin', 'Admin'], ['ia', 'IA']].map(([id, label]) => ({ label, conta: String(CONV.filter(([t]) => id === 'todas' || t === id).length), pick: () => this.setState({ cvTipo: id }), estilo: seg(id === cvTipo), contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === cvTipo ? '#B5B1AA' : '#6F6C67') })),
      lista: CONV.map((c, i) => [c, i]).filter(([[t]]) => cvTipo === 'todas' || t === cvTipo).map(([[t, part, quando, [status, cor], msgs, rot], i]) => ({
        titulo: titConv(t, part, rot), cor: KC[t][1], d: KC[t][2], chip: chipN(KC[t][1], 34),
        previa: msgs[msgs.length - 1][0].replace('Equipe ArqDoor', 'Equipe') + ': ' + msgs[msgs.length - 1][2], quando, nTxt: msgs.length + ' mensagens',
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
    cv.vazioEstilo = cv.lista.length ? 'display: none' : 'display: block; padding: 18px 10px; font-size: 12.5px; color: #8F8B85';

    // ---------- Denúncias e punições: constants/denuncias.js e PunicaoDaConta ----------
    const DSITU = [['aberta', 'Abertas', '#F5B84B'], ['em_analise', 'Em análise', '#7AA7FF'], ['resolvida', 'Resolvidas', '#7EE0B0'], ['descartada', 'Descartadas', '#8F8B85']];
    const VALS = [['', 'Até revogar'], ['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias']];
    const DENUNCIAS = []; // nenhuma contra ela
    const NIV = {
      aviso: ['Aviso', '#F5D04B', 'M12 9v4M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'Aparece um aviso no app até ela confirmar que leu.'],
      fora_do_algoritmo: ['Fora do algoritmo', '#9CC7F0', 'M3 3l18 18M10.6 5.1A9 9 0 0 1 21 12M5.1 7.6A9 9 0 0 0 16.4 18.9', 'Os pedidos dela param de ir para o match. O resto do app funciona.'],
      congelada: ['Conta congelada', '#E8611A', 'M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9', 'Sem pedido, proposta aceita ou contrato novo. Só conversa para terminar os contratos que já tem.'],
      banida: ['Banida', '#F87171', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8', 'Não entra mais no app. Sem prazo.'],
    };
    const pnLista = st.pnLista || [];
    const ativa = pnLista.find((p) => !p.revogada);
    const pnNivel = st.pnNivel || 'aviso';
    const semPrazo = pnNivel === 'banida' || pnNivel === 'aviso';
    const pnVal = semPrazo ? '' : (st.pnVal || '');
    const duracao = (nivel, val) => nivel === 'aviso' ? 'até ela confirmar que leu' : val ? 'por ' + val + ' dias' : 'até revogar';
    const pnOk = (st.pnMotivo || '').trim().length >= 5;
    const pn = {
      aviso: st.pnAviso || '',
      atual: ativa ? NIV[ativa.nivel][0] : 'Conta normal', atualCor: ativa ? NIV[ativa.nivel][1] : '#7EE0B0', atualD: ativa ? NIV[ativa.nivel][2] : 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6zM9 12l2 2 4-4',
      atualChip: chipN(ativa ? NIV[ativa.nivel][1] : '#7EE0B0', 46),
      atualSub: ativa ? NIV[ativa.nivel][3] + (ativa.nivel === 'aviso' ? '' : ' Vale ' + duracao(ativa.nivel, ativa.val) + '.') : 'Sem punição ativa · ' + DENUNCIAS.length + ' denúncias',
      situacoes: DSITU.map(([id, l, cor]) => ({ l, n: String(DENUNCIAS.filter((d) => d.situacao === id).length), rotEstilo: 'font-size: 11px; font-weight: 700; color: ' + cor })),
      lista: pnLista.map((p, i) => ({ nivel: NIV[p.nivel][0], cor: NIV[p.nivel][1], d: NIV[p.nivel][2], chip: chipN(NIV[p.nivel][1], 36), motivo: p.motivo, ativa: !p.revogada,
        st: p.revogada ? 'revogada' : 'ativa', stEstilo: seloN(p.revogada ? '#8F8B85' : NIV[p.nivel][1]) + '; margin-left: 6px',
        sub: 'Aplicada ' + p.quando + ' · ' + duracao(p.nivel, p.val) + (p.nota ? ' · nota interna: ' + p.nota : '') + (p.revogada ? ' · revogada ' + p.revogada : ' · ainda não viu'),
        revogar: () => this.setState({ pnLista: pnLista.map((x, j) => (j === i ? { ...x, revogada: agora() } : x)), pnAviso: 'Punição revogada. O registro fica no histórico.' }) })),
      semEstilo: pnLista.length ? 'display: none' : 'display: block; padding: 6px 2px; font-size: 13px; color: #8F8B85',
      abrir: () => this.setState({ pnAberto: true, pnNivel: 'aviso', pnMotivo: '', pnNota: '', pnVal: '', pnConf: false }),
      modal: !!st.pnAberto, fechar: () => this.setState({ pnAberto: false, pnConf: false }),
      niveis: Object.keys(NIV).map((id) => { const on = id === pnNivel; const [nome, cor, d, texto] = NIV[id]; return { nome, cor, d, texto, on: String(on), pick: () => this.setState({ pnNivel: id, pnConf: false }),
        estilo: 'display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 14px; border: 0; font-family: inherit; text-align: left; cursor: pointer; ' + (on ? 'background: ' + rgba(cor, 0.1) + '; box-shadow: inset 0 0 0 1.5px ' + cor : 'background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)') }; }),
      motivo: st.pnMotivo || '', nota: st.pnNota || '',
      motivoDigita: (e) => this.setState({ pnMotivo: e.target.value, pnConf: false }), notaDigita: (e) => this.setState({ pnNota: e.target.value }),
      temValidade: !semPrazo, semValidade: semPrazo, semValidadeTxt: pnNivel === 'aviso' ? 'Fica na tela até ela confirmar que leu' : 'Sem prazo: vale até revogar', semValidadeEstilo: 'font-size: 12.5px; color: ' + (pnNivel === 'aviso' ? '#D9D5CE' : '#F87171'),
      vals: VALS.map(([id, label]) => ({ label, pick: () => this.setState({ pnVal: id, pnConf: false }), estilo: seg(id === pnVal) })),
      confirmando: !!st.pnConf, pergunta: 'Tem certeza? ' + NIV[pnNivel][0] + ' para Rita Gomes, ' + duracao(pnNivel, pnVal) + '. Ela vê o motivo.',
      falta: pnOk ? '' : 'Escreva o motivo que ela vai ver',
      voltarTxt: st.pnConf ? 'Voltar' : 'Cancelar', voltar: () => (st.pnConf ? this.setState({ pnConf: false }) : this.setState({ pnAberto: false })),
      trava: String(!pnOk), confirmarEstilo: botaoOk(pnOk, true), confirmarTxt: st.pnConf ? 'Sim, aplicar' : 'Aplicar',
      confirmar: () => { if (!pnOk) return; if (!st.pnConf) return this.setState({ pnConf: true });
        this.setState({ pnAberto: false, pnConf: false, pnAviso: NIV[pnNivel][0] + ' aplicado. Ela vê o motivo ao abrir o app.',
          pnLista: [{ nivel: pnNivel, motivo: st.pnMotivo.trim(), nota: (st.pnNota || '').trim(), val: pnVal, quando: agora() }].concat(pnLista.map((x) => (x.revogada ? x : { ...x, revogada: agora() + ' (trocada)' }))) }); },
    };

    // ---------- Mapa: onde ela pede e contrata ----------
    const modoMapa = st.mapaModo || 'pedidos';
    const mapa = {
      modos: [['pedidos', 'Pedidos', String(PEDIDOS.length)], ['obras', 'Obras', String(PROPS.filter((k) => k.st === 'paga' || k.st === 'finalizada').length)]].map(([id, label, n]) => ({ label, conta: n, pick: () => this.setState({ mapaModo: id }), estilo: seg(id === modoMapa), contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (id === modoMapa ? '#B5B1AA' : '#6F6C67') })),
      infos: modoMapa === 'pedidos'
        ? [{ l: 'Endereço dos pedidos', v: 'Vila Mariana, São Paulo (aproximado)' }, { l: 'Pedidos publicados', v: '2 · 1 em rascunho' }, { l: 'Profissionais sugeridos', v: '9 no total' }, { l: 'Distância média do profissional', v: '11 km' }]
        : [{ l: 'Obras no endereço', v: '2' }, { l: 'Em andamento', v: 'Pintura da fachada (em disputa)' }, { l: 'Finalizadas', v: 'Troca de fiação' }, { l: 'Fonte', v: 'endereço dos contratos' }],
      pinos: (modoMapa === 'pedidos'
        ? [['63%', '62%', 'Banheiro · com propostas', '#F5B84B'], ['66%', '58%', 'Telhado · inativado', '#F87171']]
        : [['63%', '62%', 'Fachada · em disputa', '#F87171'], ['66%', '58%', 'Fiação · finalizada', '#7EE0B0']]).map(([x, y, t, c]) => ({ t,
        pino: 'position: absolute; left: ' + x + '; top: ' + y + '; transform: translate(-50%, -50%); width: 16px; height: 16px; border-radius: 8px; background: ' + c + '; box-shadow: 0 0 0 4px ' + rgba(c, 0.25),
        rotulo: 'position: absolute; left: calc(' + x + ' + 14px); top: calc(' + y + ' - 11px); padding: 3px 9px; border-radius: 999px; background: rgba(20,22,23,0.92); border: 1px solid rgba(255,255,255,0.12); font-size: 11.5px; font-weight: 700; color: #EDEBE7; white-space: nowrap' })),
    };

    // ---------- Abas: switch grande, igual ao da IA ----------
    const CONTA = { pedidos: PEDIDOS.length, contratos: PROPS.length, pagamentos: ESCROW.filter((e) => e[3] === 'disputa').length, conversas: CONV.length, moderacao: DENUNCIAS.filter((d) => d.situacao === 'aberta').length };
    const abas = def.map(([id, label]) => { const on = id === aba; const n = CONTA[id] || 0; return {
      label, d: IC[id], on: String(on), pick: () => this.setState({ aba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
      estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; min-width: 0; padding: 11px 6px 10px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; transition: background .2s ease; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
      textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: 12.5px; white-space: nowrap; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
      contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #EDEBE7') : 'display: none',
    }; });
    const tipo = (c) => 'width: 70px; flex: none; font-size: 11.5px; font-weight: 700; color: ' + c;
    const historico = [
      ['hoje 09:05', 'App', 'Abriu o app pela notificação de proposta', '#7AA7FF'],
      ['hoje 07:12', 'Equipe', 'Equipe respondeu sobre a disputa da pintura', '#F5B84B'],
      ['06/12 06:00', 'Contrato', 'Reclamação da fase 2 da pintura virou disputa', '#F87171'],
      ['04/12 19:09', 'IA', 'Pedido do ar-condicionado parou em rascunho', '#C4A7FF'],
      ['03/12 09:00', 'Pedido', 'Inativou o pedido do telhado', '#7AA7FF'],
      ['01/12 18:30', 'Contrato', 'Confirmou a última fase da fiação', '#7EE0B0'],
      ['25/11 09:00', 'Pagamento', 'Pagou a pintura da fachada no cartão', '#E8611A'],
      ['24/11 18:10', 'Proposta', 'Aceitou a proposta da pintura da fachada', '#F5B84B'],
      ['22/11 14:00', 'Pedido', 'Publicou o pedido da pintura da fachada', '#7AA7FF'],
      ['20/11 10:00', 'Pagamento', 'Pagou a troca de fiação no Pix', '#E8611A'],
      ['19/11 16:45', 'Proposta', 'Aceitou a proposta da troca de fiação', '#F5B84B'],
      ['18/11 11:20', 'IA', 'Montou o pedido da troca de fiação com a IA', '#C4A7FF'],
      ['18/11 10:40', 'Conta', 'Cadastro criado', '#7EE0B0'],
    ].map(([quando, t, texto, c]) => ({ quando, tipo: t, texto, tipoEstilo: tipo(c) }));
    const NOTA0 = [['Rafael', '06/12 07:30', 'Disputa da pintura aberta em 06/12. Ela perguntou se o dinheiro fica retido: já respondido. Não oferecer desconto antes de ouvir o Bruno.']];
    // ---------- Notas da equipe sobre o perfil: botão abre modal; cada nota mostra quem escreveu ----------
    const EQUIPE = { Rafael: '#2D6E62', Vitor: '#5B6FD8' };
    const notasEq = (st.notasEq || NOTA0).map(([autor, quando, texto]) => ({ autor, quando, texto, sigla: ((autor.includes(' ') ? autor.split(' ').map((w) => w[0]).join('') : autor).slice(0, 2).toUpperCase()),
      avatar: 'width: 30px; height: 30px; flex: none; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #E8F2EE; background: ' + (EQUIPE[autor] || '#5B5753') }));
    const nnTexto = st.nnTexto || '', nnPode = nnTexto.trim().length > 0;
    const nn = { notas: notasEq, abrir: () => this.setState({ nnAberto: true, nnTexto: '' }), aberto: !!st.nnAberto, fechar: () => this.setState({ nnAberto: false }),
      texto: nnTexto, digita: (e) => this.setState({ nnTexto: e && e.target ? e.target.value : '' }),
      salvarEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (nnPode ? 'background: #F3EFD9; color: #141413; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default'),
      salvar: () => { if (!nnPode) return; this.setState({ nnAberto: false, nnTexto: '', notasEq: [['Rafael', 'agora', nnTexto.trim()]].concat((st.notasEq || NOTA0)) }); },
      semEstilo: notasEq.length ? 'display: none' : 'font-size: 12.5px; color: #8F8B85' };
    // ---------- Histórico inteiro em modal ----------
    const hsTipo = st.hsTipo || 'todos';
    const histTodo = historico;
    const hs = { curto: historico.slice(0, 5), total: histTodo.length + ' registros', abrir: () => this.setState({ hsAberto: true, hsTipo: 'todos' }), aberto: !!st.hsAberto, fechar: () => this.setState({ hsAberto: false }),
      tipos: [['todos', 'Todos']].concat([...new Set(histTodo.map((h) => h.tipo))].map((t) => [t, t])).map(([id, label]) => ({ label, pick: () => this.setState({ hsTipo: id }), estilo: seg(id === hsTipo) })),
      lista: histTodo.filter((h) => hsTipo === 'todos' || h.tipo === hsTipo) };
    // Dados e Histórico: campos do cadastro (User, LocationUser, ServiceProvider, UserCompany, conta de recebimento)
    // [bloco, [[chave, rótulo, valor, editável, cor]]]
    const DD_BASE = [["Contato", [["whats", "WhatsApp", "(11) 90000-0073", 1], ["email", "E-mail", "rita.gomes@exemplo.com", 1], ["emailv", "E-mail verificado", "Sim", 2, "#7EE0B0"], ["entrada", "Entrada", "Google", 0], ["acesso", "Último acesso", "hoje 07:40", 0]]], ["Identificação", [["nome", "Nome", "Rita Gomes", 1], ["tipo", "Tipo de conta", "Cliente (contratante)", 2], ["cpf", "CPF", "111.222.333-73", 1], ["cnpj", "CNPJ", "Não cadastrado", 1], ["nasc", "Nascimento", "30/09/1979", 1], ["genero", "Gênero", "Feminino", 1]]], ["Endereço", [["rua", "Rua e número", "Rua Domingos de Morais, 900", 1], ["bairro", "Bairro", "Vila Mariana", 1], ["cidade", "Cidade", "São Paulo, SP", 1], ["cep", "CEP", "04010-000", 1], ["tipoend", "Tipo do endereço", "Residencial", 1], ["coord", "Coordenadas", "-23.5870, -46.6380", 0]]], ["Conta", [["completo", "Perfil completo", "Sim", 2, "#7EE0B0"], ["termos", "Termos de uso", "Aceitos em 18/11", 0], ["comun", "Comunicados por e-mail", "Recebe", 0], ["susp", "Conta suspensa", "Não", 0], ["ativa", "Conta ativa", "Sim", 2], ["oculta", "Conta oculta", "Não", 2], ["senha", "Senha", "Definida", 2]]], ["Origem e conta", [["criada", "Conta criada", "12/08/2026 19:31 (Google)", 0], ["origem", "Origem", "Instagram", 0], ["ph", "Código no PostHog", "PH #73", 0, "#7AA7FF"], ["fatos", "Fatos que a IA lê", "166", 0]]]];
    // campos de escolha: o admin troca por uma lista, não digita
    const DD_OPC = { emailv: ['Sim', 'Não'], tipo: ['Profissional (prestador)', 'Cliente (contratante)'], completo: ['Sim', 'Não'], ativa: ['Sim', 'Não'], oculta: ['Não', 'Sim'], senha: ['Definida', 'Mandar link para criar nova senha'] };
    const ddAlt = st.ddAlt || {}, ddRasc = st.ddRasc || null, editandoDD = !!ddRasc;
    const ddVal = (k, v) => editandoDD && k in ddRasc ? ddRasc[k] : k in ddAlt ? ddAlt[k] : v;
    const ddTodos = Object.fromEntries(DD_BASE.flatMap(([, cs]) => cs.map(([k, , v]) => [k, ddVal(k, v)])));
    const soNum = (t) => String(t).replace(/\D/g, '');
    const ddMotivo = st.ddMotivo || '';
    const ddMudou = editandoDD && Object.keys(ddRasc).some((k) => ddRasc[k] !== (k in ddAlt ? ddAlt[k] : (DD_BASE.flatMap(([, cs]) => cs).find((c) => c[0] === k) || [])[2]));
    const ddPode = ddMudou && ddMotivo.trim().length > 0;
    const dd = {
      waTxt: ddTodos.whats, waLink: 'https://wa.me/55' + soNum(ddTodos.whats), email: ddTodos.email, cpf: ddTodos.cpf,
      lendo: !editandoDD, editando: editandoDD,
      editar: () => this.setState({ ddRasc: {}, ddMotivo: '', ddAviso: '' }),
      cancelar: () => this.setState({ ddRasc: null, ddMotivo: '' }),
      motivo: ddMotivo, digitaMotivo: (e) => this.setState({ ddMotivo: e && e.target ? e.target.value : '' }),
      salvarTxt: 'Salvar alterações', salvarEstilo: 'height: 38px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ddPode ? 'background: #F3EFD9; color: #141413; cursor: pointer' : 'background: rgba(255,255,255,0.06); color: #6F6C67; cursor: default'),
      salvar: () => { if (!ddPode) return; const n = Object.keys(ddRasc).length; this.setState({ ddAlt: { ...ddAlt, ...ddRasc }, ddRasc: null, ddMotivo: '', ddAviso: n + (n === 1 ? ' campo alterado' : ' campos alterados') + ' · registrado no histórico com o motivo' }); },
      aviso: editandoDD ? 'Os campos com caixa podem ser alterados (os de lista trocam a situação da conta); o resto vem do app e do sistema.' : (st.ddAviso || ''),
      avisoEstilo: editandoDD || st.ddAviso ? 'font-size: 12px; font-weight: 600; color: ' + (editandoDD ? '#B5B1AA' : '#7EE0B0') : 'display: none',
      blocos: DD_BASE.map(([titulo, cs], bi) => { const largo = DD_BASE.length % 2 === 1 && bi === DD_BASE.length - 1; return { titulo,
        estilo: 'padding: 18px; border-radius: 24px; background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.07); display: flex; flex-direction: column; box-sizing: border-box' + (largo ? '; grid-column: 1 / -1' : ''),
        grade: 'display: grid; grid-template-columns: repeat(' + (largo ? 3 : 2) + ', minmax(0, 1fr)); column-gap: 18px; align-content: start', campos: cs.map(([k, l, v, ed, cor]) => { const val = ddVal(k, v); const ed2 = editandoDD && ed === 1; const esc = editandoDD && ed === 2;
        return { l, v: val, mostra: !ed2 && !esc, edita: ed2, escolhe: esc, opcoes: (DD_OPC[k] || []).map((o) => ({ v: o, label: o })), digita: (e) => this.setState({ ddRasc: { ...(this.state.ddRasc || {}), [k]: e && e.target ? e.target.value : '' } }),
          estilo: 'font-size: 13.5px; font-weight: 600; color: ' + (cor || '#F4F2EE') + (k in ddAlt ? '; text-decoration: underline dotted rgba(126,224,176,0.7); text-underline-offset: 3px' : ''),
          caixa: 'height: 34px; min-width: 0; padding: 0 10px; border-radius: 9px; border: 1px solid rgba(245,184,75,0.35); background: rgba(0,0,0,0.25); color: #F4F2EE; font-family: inherit; font-size: 13px; font-weight: 600' }; }) }; }),
    };
    const JM_CFG = { nome: 'Rita Gomes', pron: 'dela',
      cols: [{ t: 'De onde veio', nos: [['ins', 'Instagram'], ['ind', 'Indicação'], ['goo', 'Google'], ['sem', 'Sem indicação']] }, { t: 'Primeira ação', nos: [['ia', 'Pedido com IA'], ['exp', 'Explorou perfis'], ['sai', 'Saiu sem ação']] },
        { t: 'Pedido', nos: [['pub', 'Publicou pedido'], ['aban', 'Abandonou o pedido']] }, { t: 'Ofertas', nos: [['sug', 'Recebeu sugestões'], ['chat', 'Chamou no chat direto']] },
        { t: 'Conversa', nos: [['conv', 'Conversou no chat'], ['nr', 'Não respondeu']] }, { t: 'Proposta', nos: [['rec', 'Recebeu proposta'], ['semp', 'Sem proposta']] },
        { t: 'Resultado', nos: [['fec', 'Fechou contrato'], ['recu', 'Recusou'], ['ab', 'Em aberto']] }],
      fluxos: [['ins', 'ia', 28], ['ins', 'exp', 14], ['ins', 'sai', 10], ['ind', 'ia', 18], ['ind', 'exp', 8], ['ind', 'sai', 4], ['goo', 'ia', 9], ['goo', 'exp', 8], ['goo', 'sai', 7], ['sem', 'ia', 3], ['sem', 'exp', 4], ['sem', 'sai', 7],
        ['ia', 'pub', 44], ['ia', 'aban', 14], ['exp', 'pub', 6], ['exp', 'aban', 2], ['pub', 'sug', 50], ['exp', 'chat', 22],
        ['sug', 'conv', 36], ['sug', 'nr', 14], ['chat', 'conv', 18], ['chat', 'nr', 4], ['conv', 'rec', 40], ['conv', 'semp', 14], ['rec', 'fec', 22], ['rec', 'recu', 8], ['rec', 'ab', 10]],
      caminho: ['ins', 'ia', 'pub', 'sug', 'conv', 'rec', 'fec'],
      quando: { ins: '12/08', ia: '12/08 19:40', pub: '12/08 19:52', sug: '12/08 19:53', conv: '13/08 08:15', rec: '13/08 18:02', fec: '15/08 10:30' } };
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

    const SS_DISP = ['iPhone 13', 'iOS 18.1', '2.0.0 (build 14)', 'Wi-Fi · São Paulo/SP'], SS_PH = 'PH #73';
    // ---------- Modal da sessão ----------
    const ss = (() => {
      const i = st.ssAberta; if (i == null || !SESS[i]) return { aberto: false, infos: [], telas: [] };
      const [dia, hora, min, vivo, fez] = SESS[i];
      const [hh, mm] = hora.split(':').map(Number); const fim = new Date(2026, 0, 1, hh, mm + min);
      const f2 = (n) => String(n).padStart(2, '0');
      const tl = /proposta/i.test(fez) ? ['/home', '/projects', '/proposta/:id', '/chat'] : /pedido|IA/i.test(fez) ? ['/home', '/cliente-ia', '/projects'] : /equipe|mensagem|chat|Reclamou|Perguntou/i.test(fez) ? ['/home', '/chat', '/chat/:id'] : /mapa/i.test(fez) ? ['/home', '/mapa'] : /perfil/i.test(fez) ? ['/home', '/perfil', '/perfil/editar'] : /Abriu e fechou/.test(fez) ? ['/home'] : ['/home', '/projects'];
      const passo = Math.max(1, Math.floor(min / tl.length));
      return { aberto: true, fechar: () => this.setState({ ssAberta: null }),
        titulo: vivo ? 'Sessão ao vivo' : 'Sessão de ' + (dia === 'hoje' ? 'hoje' : dia), sub: fez,
        infos: [['Início', (dia === 'hoje' ? 'hoje ' : dia + ' ') + hora], ['Fim', vivo ? 'ainda no app' : f2(fim.getHours()) + ':' + f2(fim.getMinutes())], ['Duração', min + ' min'], ['Como abriu', /notifica/i.test(fez) ? 'Pela notificação' : 'Pelo ícone do app'],
          ['Aparelho', SS_DISP[0]], ['Sistema', SS_DISP[1]], ['Versão do app', SS_DISP[2]], ['Rede e cidade aproximada', SS_DISP[3]]].map(([l, v]) => ({ l, v })),
        telas: tl.map((t, k) => ({ t, quando: f2(Math.floor((hh * 60 + mm + k * passo) / 60) % 24) + ':' + f2((mm + k * passo) % 60), dur: k === tl.length - 1 ? (vivo ? 'agora' : Math.max(1, min - k * passo) + ' min') : passo + ' min' })),
        toques: min > 3 ? Math.round(min * 2.6) + ' toques · ' + Math.max(1, Math.round(min / 3)) + ' rolagens' : Math.round(min * 2) + ' toques',
        fonte: 'PostHog · sessão ' + (SS_PH + '-' + (4200 + i * 37)) };
    })();

    const UA_D = { ph: 'PH #73', sessoes: '23', tempo: '7 min 40 s', ultimo: 'hoje, 09:10',
      telas: [['/home', 35], ['/chat', 18], ['/projects', 13], ['/cliente-ia', 9], ['/proposta/:id', 7], ['/notifications', 5]],
      botoes: [['Próximo', 24], ['Ver proposta', 12], ['Entendi', 7], ['Chamar profissional', 6]],
      horas: [0, 0, 0, 0, 0, 0, 0, 2, 1, 2, 0, 0, 3, 1, 0, 0, 1, 0, 2, 3, 4, 1, 0, 0],
      atividade: [['Pedidos', [['Banheiro 6 m²', 'Em negociação'], ['Ar-condicionado', 'Aberto'], ['Telhado', 'Inativado']]], ['Propostas recebidas', [['Diego Ramos · R$ 9.400', 'Aguardando assinatura'], ['Bruno Teixeira · pintura', 'Aceita']]], ['Contratos e pagamentos', [['Pintura · Bruno Teixeira', 'Em disputa'], ['Fiação · Marcos Lima', 'Concluído'], ['Pagamento fiação · R$ 2.700', 'Pago']]]],
      sinais: [['Compara propostas', 'Vou ver as duas e te falo até amanhã.', 'Chat com Diego Ramos · hoje 09:07'], ['Sensível a preço', 'Achei um pouco caro, tem como baixar?', 'Chat com Diego Ramos · ontem 21:14'], ['Tem urgência', 'Preciso do banheiro pronto antes do Natal.', 'Pedido com a IA · 04/12 19:06']],
      nFatos: 166, fatos: [['Mora em', 'São Paulo, zona oeste'], ['Orçamento do banheiro', 'Até R$ 10.000'], ['Prazo', 'Antes de 24/12'], ['Paga com', 'Cartão salvo'], ['Contratos', '2, um concluído e um em disputa'], ['Fala com a IA', 'Frases curtas, pergunta preço logo']] };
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

    return { ua, jm, ss, hs, nn, dd, pm, pd, pdq, pc, pg, mapa, cv, pn, parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, tempAberto: this.state.tempAberto, abrirTemp: () => this.setState({ tempAberto: true }), fecharTemp: () => this.setState({ tempAberto: false }), abas, em, kpis, sessoes, legenda, mediaSessao, temp, historico };
  }
}
