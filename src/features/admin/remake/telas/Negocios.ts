// @ts-nocheck
/* Lógica da tela Negocios, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Negocios.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { comExemplo, painel, fmt, ler } from '../ponte';
import { lerReais, reaisComCentavos } from '../../utils';
import { negociosReais, respostaDaContestacao } from '../dados/negocios';
import { registroDaVisita, registrarRepasseDaVisita, registrarEstornoDaVisita } from '../dados/equipe';
import { textoSemMatch, contratoParaModal, situacaoDoExtra, mudarFase, mensagensDaConversa, pedidoDetalhe, acoesDoPedido, candidatosDaOferta, saldoDaFase, registrarRepasse, saldoDoExtra, registrarRepasseDoExtra, visitaDetalhe, acoesDaReclamacao, acoesDaContestacao } from '../dados/detalhes';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'pedidos', fPed: 'todos', fProp: 'todos', fVis: 'todas', fRep: 'todos', aberto: null, repVer: false }; this.state = { ...this.state, ...(() => { const o = {}; try { new URLSearchParams(String(window.location.hash || '').slice(1)).forEach((v, k) => { if (['aba', 'aberto', 'pessoa'].includes(k)) o[k] = v; }); } catch (e) { /* sem endereço */ } return o; })() }; }
  renderVals() {
    // Fora do `npm run dev` com ?demo, tudo vem do backend (dados/negocios.ts); nada de exemplo.
    const EX = comExemplo();
    const NR = EX ? null : negociosReais(this);
    const st = !EX && this.state.aba === 'analise' ? { ...this.state, aba: 'pedidos' } : this.state;
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const conta = (on) => 'font-size: 11px; font-weight: 700; color: ' + (on ? '#B5B1AA' : '#6F6C67');
    const selo = (cor) => 'flex: none; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const ponto = (cor) => 'width: 8px; height: 8px; flex: none; border-radius: 99px; background: ' + cor;
    const brl = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    // Dinheiro a mover na Pagar.me sempre com centavos (validação do admin, 15/12/2026): o brl arredonda.
    const brlC = reaisComCentavos;
    // Reembolso parcial: o que vai ao profissional é o que o servidor gravou e avisou a ele
    // (valor_ao_profissional). Sem ele (decisão do exemplo), a mesma conta do servidor:
    // parte do profissional na fase × o que sobra do valor cobrado. Nunca o valor cobrado menos o reembolso.
    const aoProfissional = (d, e) => e.aoPro != null ? e.aoPro : Math.round((d.valorPro != null ? d.valorPro : d.valor) * ((d.valor - e.val) / (d.valor || 1)) * 100) / 100;
    const taxaDe = (v) => Math.max(25, v * 0.05);
    const linhaTempo = (evs, cor) => evs.map(([quando, texto], i, arr) => ({ quando, texto, det: '', detEstilo: 'display: none', ponto: 'width: 9px; height: 9px; flex: none; margin-top: 4px; border-radius: 99px; background: ' + (i === arr.length - 1 ? cor : 'rgba(255,255,255,0.2)') }));
    // Item real: abre o quadro do painel antigo (mesmas rotas) ou o perfil da pessoa; os modais do protótipo são só do exemplo.
    const abrirReal = (id) => { const todos = [].concat(NR.pedidos, NR.propostas, NR.repasses, NR.visitas, NR.disputas); const x = todos.find((i) => i.id === id); const r = x && x.real; if (!r) return;
      if (r.tipo === 'pedido') { if (r.donoId) this.ir('Cliente.dc.html?id=' + r.donoId); return; }
      if (r.tipo === 'visita') { abrir('vs' + r.id)(); return; }
      if (r.tipo === 'repasse') { painel.abrirAntigo({ tipo: 'transferencias' }); return; }
      if ((r.tipo === 'contrato' || r.tipo === 'reclamacao') && r.donoId) painel.abrirAntigo({ tipo: 'contrato', donoId: Number(r.donoId), contratoId: Number(r.tipo === 'contrato' ? r.id : r.contratoId) }); };
    // Contrato, pedido, repasse e visita reais abrem o modal do protótipo com o detalhe do servidor; a disputa abre o quadro antigo.
    const abrir = (id) => () => { if (!EX && !/^(ct|pd|rp|rx|vs)\d/.test(String(id))) { abrirReal(id); return; } this.setState({ aberto: id, rmAba: null, rmConf: false, repAviso: '', vmAba: null, pdAba: null, pdAc: null, pdAviso: '' }); };
    // mensagem curta de erro do servidor
    const errTxt = (e) => String((e && e.message) || e || 'erro').replace(/^Error:\s*/, '').slice(0, 200);

    // ---------- Pedidos ----------
    const PST = { rascunho: ['Rascunho', '#8F8B85'], publicado: ['Publicado', '#7AA7FF'], propostas: ['Com propostas', '#F5B84B'], fechado: ['Fechado', '#7EE0B0'], inativo: ['Inativado', '#F87171'] };
    const PEDIDOS = !EX ? NR.pedidos : [
      { id: 'd1', titulo: 'Reforma do banheiro social', cliente: 'Rita Gomes', cidade: 'São Paulo', prof: 'Pedreiro, azulejista', st: 'propostas', props: 2, sug: 6, cham: 3, quando: 'hoje 09:12', pretende: 9000,
        texto: 'Trocar piso e revestimento, box novo e louças. Banheiro de 5 m², obra liberada de segunda a sábado.', ev: [['hoje 09:12', 'Pedido publicado'], ['hoje 09:13', '6 profissionais sugeridos; a cliente chamou 3'], ['hoje 11:40', '2ª proposta recebida']] },
      { id: 'd2', titulo: 'Pintura interna do apartamento', cliente: 'Cliente exemplo', cidade: 'Osasco', prof: 'Pintor', st: 'fechado', props: 2, sug: 5, cham: 2, quando: '02/12', pretende: 3500,
        texto: 'Apartamento de 2 quartos, paredes e teto. Já tem a tinta.', ev: [['02/12 14:00', 'Pedido publicado'], ['02/12 18:22', '2 propostas recebidas'], ['04/12 10:05', 'Proposta de Bruno Teixeira aceita e paga']] },
      { id: 'd3', titulo: 'Quadro de energia novo', cliente: 'Camila Duarte', cidade: 'Barueri', prof: 'Eletricista', st: 'publicado', props: 0, sug: 4, cham: 1, quando: 'ontem 20:31', pretende: 2200,
        texto: 'Disjuntor desarma com chuveiro e forno ligados juntos. Casa térrea.', ev: [['ontem 20:31', 'Pedido publicado'], ['ontem 20:32', '4 profissionais sugeridos; a cliente chamou 1']] },
      { id: 'd4', titulo: 'Drywall na sala', cliente: 'Ivone Rocha', cidade: 'Cotia', prof: 'Gesso e drywall', st: 'rascunho', props: 0, sug: 0, cham: 0, quando: 'ontem 15:02', pretende: 0,
        texto: 'Montado com a IA, ainda não publicado.', ev: [['ontem 15:02', 'Pedido começou a ser montado com a IA']] },
      { id: 'd5', titulo: 'Telhado com goteira', cliente: 'Rita Gomes', cidade: 'São Paulo', prof: 'Telhadista', st: 'inativo', props: 1, sug: 3, cham: 2, quando: '27/11', pretende: 1500,
        texto: 'Goteira em cima da cozinha depois da última chuva.', ev: [['27/11 08:10', 'Pedido publicado'], ['29/11 16:00', '1 proposta recebida'], ['03/12 09:00', 'Cliente inativou: resolveu com um conhecido']] },
      { id: 'd6', titulo: 'Armário planejado da cozinha', cliente: 'Cliente exemplo', cidade: 'Osasco', prof: 'Marceneiro', st: 'propostas', props: 1, sug: 3, cham: 3, quando: '05/12', pretende: 12000,
        texto: 'Cozinha em L, 4 m lineares, com torre quente.', ev: [['05/12 10:20', 'Pedido publicado'], ['05/12 19:44', '1 proposta recebida']] },
    ];
    // ---------- Propostas ----------
    // Colunas reais: o status do contrato no banco (pendente, em andamento, concluída, cancelada).
    const KST_REAL = {
      pendente: ['Pendente', '#7AA7FF', 'M22 2 11 13M22 2l-7 20-4-9-9-4z', 'Contrato criado, ainda não começou'],
      andamento: ['Em andamento', '#E8611A', 'M3 6h18v12H3zM3 10h18', 'Contrato em execução'],
      concluida: ['Concluída', '#7EE0B0', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', 'Contrato terminado'],
      cancelada: ['Cancelada', '#F87171', 'M6 6l12 12M18 6 6 18', 'Contrato cancelado'],
    };
    const KST = !EX ? KST_REAL : {
      gerada: ['Gerada', '#8F8B85', 'M6 3h8l4 4v14H6zM14 3v4h4', 'Criada, ainda não foi para ninguém'],
      enviada: ['Enviada', '#7AA7FF', 'M22 2 11 13M22 2l-7 20-4-9-9-4z', 'Mandada por convite, chat ou link'],
      assinada: ['Assinada', '#F5B84B', 'M3 17l4 4L21 7', 'Cliente aceitou; falta pagar'],
      paga: ['Paga', '#E8611A', 'M3 6h18v12H3zM3 10h18', 'Todos os pagamentos feitos; obra em andamento'],
      finalizada: ['Finalizada', '#7EE0B0', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', 'Todas as fases liberadas'],
    };
    const PROPS = !EX ? NR.propostas : [
      { id: 'k1', titulo: 'Reforma de banheiro 6 m²', pro: 'Diego Ramos', cli: 'Rita Gomes', valor: 9400, st: 'enviada', via: 'Chat', quando: 'hoje 11:40', pedido: 'd1', grupos: [['Obra toda', 9400, false]], fases: [['Demolição', 1400], ['Piso e revestimento', 5200], ['Louças e box', 2800]], ev: [['hoje 11:02', 'Proposta gerada com a IA'], ['hoje 11:40', 'Enviada no chat do pedido']] },
      { id: 'k2', titulo: 'Banheiro completo', pro: 'Ana Prado', cli: 'Rita Gomes', valor: 8700, st: 'enviada', via: 'Chat', quando: 'hoje 10:55', pedido: 'd1', grupos: [['Obra toda', 8700, false]], fases: [['Demolição', 1200], ['Revestimento', 5000], ['Acabamento', 2500]], ev: [['hoje 10:30', 'Proposta gerada'], ['hoje 10:55', 'Enviada no chat do pedido']] },
      { id: 'k3', titulo: 'Armário de cozinha em L', pro: 'Lucas Vieira', cli: 'Cliente exemplo', valor: 11800, st: 'gerada', via: 'Não enviada', quando: '05/12', pedido: 'd6', grupos: [['Fabricação', 7000, false], ['Instalação', 4800, false]], fases: [['Projeto', 1200], ['Fabricação', 5800], ['Instalação', 4800]], ev: [['05/12 21:10', 'Proposta gerada; travou no anexo do PDF']] },
      { id: 'k4', titulo: 'Serviço do teste da IA', pro: 'Heitor Campos', cli: 'Convite sem conta', valor: 1300, st: 'enviada', via: 'Convite', quando: '04/12', grupos: [['Serviço', 1300, false]], fases: [['Troca do sifão e registro', 1300]], ev: [['04/12 16:00', 'Criada a partir do teste sem conta'], ['04/12 16:02', 'Convite por link copiado; ninguém abriu ainda']] },
      { id: 'k5', titulo: 'Casa e jardim', pro: 'Marcos Lima', cli: 'Camila Duarte', valor: 6200, st: 'assinada', via: 'Convite', quando: '03/12', grupos: [['Casa', 4100, true], ['Jardim', 2100, false]], fases: [['Fiação da casa', 2600], ['Quadro', 1500], ['Iluminação do jardim', 2100]], ev: [['01/12 09:00', 'Proposta gerada'], ['01/12 09:05', 'Convite enviado por link'], ['02/12 13:20', 'Cliente aceitou'], ['03/12 08:40', 'Grupo Casa pago; Jardim ainda não']] },
      { id: 'k6', titulo: 'Pintura interna', pro: 'Bruno Teixeira', cli: 'Cliente exemplo', valor: 3300, st: 'paga', via: 'Chat', quando: '04/12', pedido: 'd2', grupos: [['Obra toda', 3300, true]], fases: [['Preparação', 900], ['Pintura', 2400]], ev: [['02/12 18:22', 'Enviada no chat do pedido'], ['04/12 10:01', 'Cliente aceitou'], ['04/12 10:05', 'Pagamento entrou; contrato formado']] },
      { id: 'k7', extras: [['Massa corrida no teto da varanda', 600, 'Rita Gomes', '28/11 16:20']], titulo: 'Pintura da fachada', pro: 'Bruno Teixeira', cli: 'Rita Gomes', valor: 3450, st: 'paga', via: 'Chat', quando: '25/11', grupos: [['Obra toda', 3450, true]], fases: [['Lixar e selar', 1150], ['Pintura', 1150], ['Acabamento', 1150]], ev: [['25/11 09:00', 'Pagamento entrou'], ['28/11 16:20', 'Cobrança extra de R$ 600 criada a pedido da cliente'], ['03/12 14:10', 'Fim da fase 2 declarado'], ['06/12 06:00', 'Reclamação virou disputa']] },
      { id: 'k8', titulo: 'Troca de fiação', pro: 'Marcos Lima', cli: 'Rita Gomes', valor: 3000, st: 'finalizada', via: 'Chat', quando: '01/12', grupos: [['Obra toda', 3000, true]], fases: [['Levantamento', 500], ['Passagem de fios', 1500], ['Quadro e testes', 1000]], ev: [['20/11 10:00', 'Pagamento entrou'], ['01/12 18:30', 'Última fase liberada; contrato finalizado']] },
      { id: 'k9', titulo: 'Conserto do telhado', pro: 'Otávio Reis', cli: 'Rita Gomes', valor: 1380, st: 'enviada', via: 'Chat', quando: '29/11', pedido: 'd5', grupos: [['Serviço', 1380, false]], fases: [['Troca das telhas e calha', 1380]], ev: [['29/11 15:40', 'Proposta gerada com a IA'], ['29/11 16:00', 'Enviada no chat do pedido'], ['03/12 09:00', 'Pedido inativado pela cliente; proposta ficou sem resposta']] },
    ];
    // ---------- Repasses: fase entregue → cliente confirma (ou o prazo vence) → repasse pela Pagar.me ----------
    // conf: 'cliente' confirmou | 'auto' prazo venceu | 'esperando' ainda no prazo. ord: maior = mais recente
    const REPS0 = !EX ? NR.repasses : [
      { id: 'r9', pag: 'PU', pro: 'Júlia Serra', ph: 'PH #85', contrato: 'Projeto da sala', fase: 'Fase 1 · Levantamento', valor: 1200, ord: 99, entregue: 'hoje 10:02', conf: 'esperando', prazoDias: 3, passados: 0, vence: '09/12 10:02', feito: '' },
      { id: 'r1', pag: 'PU', pro: 'Bruno Teixeira', ph: 'PH #83', contrato: 'Pintura interna', fase: 'Fase 1 · Preparação', valor: 900, ord: 98, entregue: 'ontem 16:40', conf: 'cliente', confQuando: 'hoje 08:15', prazoDias: 5, feito: '' },
      { id: 'r7', pag: 'P2', pro: 'Renata Costa', ph: 'PH #82', contrato: 'Pintura do quarto', fase: 'Fase 2 · Pintura', valor: 1600, ord: 97, entregue: 'ontem 09:30', conf: 'esperando', prazoDias: 5, passados: 1, vence: '10/12 09:30', feito: '' },
      { id: 'r2', pag: 'P1', pro: 'Diego Ramos', ph: 'PH #75', contrato: 'Alvenaria da edícula', fase: 'Fase 3 · Reboco', valor: 1800, ord: 96, entregue: '30/11 17:40', conf: 'auto', confQuando: 'ontem 17:40', prazoDias: 5, feito: '' },
      { id: 'r8', pag: 'PU', pro: 'Heitor Campos', ph: 'PH #81', contrato: 'Troca do aquecedor', fase: 'Fase 1 · Instalação', valor: 700, ord: 95, entregue: '03/12 14:00', conf: 'esperando', prazoDias: 3, passados: 3, vence: 'hoje 14:00', feito: '' },
      { id: 'r3', pag: 'P1', pro: 'Ana Prado', ph: 'PH #78', contrato: 'Forro de gesso', fase: 'Fase 2 · Acabamento', valor: 2300, ord: 94, entregue: '02/12 18:00', conf: 'cliente', confQuando: '04/12 11:20', prazoDias: 5, feito: '' },
      { id: 'r4', pag: 'PU', pro: 'Marcos Lima', ph: 'PH #72', contrato: 'Troca de fiação', fase: 'Fase 3 · Quadro e testes', valor: 1000, ord: 90, entregue: '30/11 12:00', conf: 'cliente', confQuando: '01/12 18:30', prazoDias: 3, feito: 'repassado 02/12' },
      { id: 'r6', pag: 'PU', pro: 'Bruno Teixeira', ph: 'PH #83', contrato: 'Pintura da fachada', fase: 'Fase 1 · Lixar e selar', valor: 1150, ord: 89, entregue: '24/11 15:00', conf: 'auto', confQuando: '29/11 15:00', prazoDias: 5, feito: 'repassado 30/11' },
      { id: 'r5', pag: 'PU', pro: 'Marcos Lima', ph: 'PH #72', contrato: 'Troca de fiação', fase: 'Fase 2 · Passagem de fios', valor: 1500, ord: 88, entregue: '26/11 10:00', conf: 'cliente', confQuando: '27/11 09:10', prazoDias: 3, feito: 'repassado 28/11' },
      // pagamento feito, fase ainda não entregue: o card já nasce aqui quando o pagamento é processado (um card por fase do grupo)
      { id: 'r10', pag: 'PU', pro: 'Bruno Teixeira', ph: 'PH #83', contrato: 'Pintura interna', fase: 'Fase 2 · Pintura', valor: 2400, ord: 87, entregue: '', conf: 'aguardando', prazoDias: 5, feito: '' },
      { id: 'r11', pag: 'P1', pro: 'Marcos Lima', ph: 'PH #72', contrato: 'Casa e jardim', fase: 'Fase 1 · Fiação da casa', valor: 2600, ord: 86, entregue: '', conf: 'aguardando', prazoDias: 5, feito: '' },
      { id: 'r12', pag: 'P1', pro: 'Marcos Lima', ph: 'PH #72', contrato: 'Casa e jardim', fase: 'Fase 2 · Quadro', valor: 1500, ord: 85, entregue: '', conf: 'aguardando', prazoDias: 5, feito: '' },
    ];
    // repasse registrado pela equipe nesta sessão (só registro interno; o repasse em si é feito na Pagar.me)
    // quando o pagamento do cliente foi processado: é aí que o card nasce em Repasses
    const PAGO_EM = !EX ? {} : { r9: '02/12 14:30', r1: '04/12 10:05', r7: '28/11 09:20', r2: '18/11 11:00', r8: '01/12 16:40', r3: '22/11 10:15', r4: '20/11 10:00', r5: '20/11 10:00', r6: '25/11 09:00', r10: '04/12 10:05', r11: '03/12 08:40', r12: '03/12 08:40' };
    const REPS = REPS0.map((r) => { const ok = (st.repOk || {})[r.id]; return ok ? { ...r, feito: 'repassado ' + ok.quando, okEquipe: ok } : r; });
    // ---------- Visitas ----------
    const VST = {
      pedida: ['Pedida', '#7AA7FF', 'M12 8v4l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'Esperando a outra parte confirmar'],
      confirmada: ['Confirmada', '#F5B84B', 'M8 3v3M16 3v3M3 9h18M5 5h14v16H5z', 'Data marcada pelos dois'],
      realizada: ['Realizada', '#7EE0B0', 'M5 12.5l4.5 4.5L19 7', 'Os dois marcaram que aconteceu'],
      cancelada: ['Cancelada', '#F87171', 'M6 6l12 12M18 6 6 18', 'Desmarcada ou ninguém apareceu'],
      reclamacao: ['Reclamação', '#F59B6A', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12zM12 8v4M12 15h.01', 'O cliente reclamou da visita'],
      arquivada: ['Arquivadas', '#8F8B85', 'M3 4h18v4H3zM5 8v12h14V8M10 12h4', 'Realizadas ou canceladas há mais de 7 dias'],
    };
    const VISITAS = !EX ? NR.visitas : [
      { id: 'v1', valor: 150, st: 'pedida', quando: 'ter 09/12 · 09:00', pro: 'Diego Ramos', cli: 'Rita Gomes', local: 'Vila Mariana, São Paulo', origem: 'Pedido Reforma do banheiro social', alerta: 'Pedida há 6 h, sem resposta da cliente', ev: [['hoje 05:10', 'Diego pediu visita para ter 09/12 às 09:00']] },
      { id: 'v2', st: 'confirmada', quando: 'amanhã · 14:00', pro: 'Ana Prado', cli: 'Rita Gomes', local: 'Vila Mariana, São Paulo', origem: 'Pedido Reforma do banheiro social', alerta: '', ev: [['hoje 10:20', 'Ana pediu visita'], ['hoje 10:41', 'Rita confirmou']] },
      { id: 'v3', valor: 100, st: 'confirmada', quando: 'hoje · 16:30', pro: 'Lucas Vieira', cli: 'Cliente exemplo', local: 'Centro, Osasco', origem: 'Pedido Armário planejado da cozinha', alerta: 'É hoje', ev: [['05/12 19:50', 'Lucas pediu visita'], ['05/12 20:05', 'Cliente confirmou']] },
      { id: 'v4', valor: 120, dias: 2, st: 'realizada', quando: 'qui 04/12 · 10:00', pro: 'Marcos Lima', cli: 'Camila Duarte', local: 'Alphaville, Barueri', origem: 'Convite Casa e jardim', alerta: '', ev: [['01/12 09:10', 'Marcos pediu visita'], ['01/12 12:00', 'Camila confirmou'], ['04/12 11:15', 'Os dois marcaram que a visita aconteceu']] },
      { id: 'v5', dias: 3, st: 'cancelada', quando: 'qua 03/12 · 08:00', pro: 'Profissional exemplo', cli: 'Cliente exemplo', local: 'Jardim Tranquilidade, Guarulhos', origem: 'Conversa EX-0004', alerta: 'Marcada antes do pagamento; caso em Problemas', ev: [['ontem 18:52', 'Visita combinada pelo chat'], ['ontem 19:10', 'Cancelada pela ArqDoor (caso aberto)']] },
      { id: 'v6', valor: 200, dias: 12, st: 'realizada', quando: 'seg 24/11 · 15:00', pro: 'Bruno Teixeira', cli: 'Cliente exemplo', local: 'Centro, Osasco', origem: 'Pedido Pintura interna do apartamento', alerta: '', ev: [['21/11 10:00', 'Bruno pediu visita'], ['21/11 11:30', 'Cliente confirmou'], ['24/11 16:10', 'Os dois marcaram que a visita aconteceu']] },
      { id: 'v7', dias: 15, st: 'cancelada', quando: 'sex 21/11 · 09:00', pro: 'Diego Ramos', cli: 'Ivone Rocha', local: 'Granja Viana, Cotia', origem: 'Pedido Drywall na sala', alerta: 'Cliente desmarcou na véspera', ev: [['18/11 14:00', 'Diego pediu visita'], ['18/11 15:00', 'Ivone confirmou'], ['20/11 20:40', 'Ivone cancelou']] },
      { id: 'v8', valor: 180, st: 'reclamacao', quando: 'sex 05/12 · 11:00', pro: 'Heitor Campos', cli: 'Camila Duarte', local: 'Alphaville, Barueri', origem: 'Pedido Quadro de energia novo', alerta: 'Cobrou a visita e chegou 2 h atrasado', ev: [['03/12 09:00', 'Heitor pediu visita'], ['03/12 10:15', 'Camila confirmou'], ['05/12 13:40', 'Heitor marcou que a visita aconteceu'], ['05/12 18:02', 'Camila reclamou da visita']] },
    ];
    // detalhe da visita: endereço exato, serviço, vínculos (pedido e proposta saem sozinhos da conversa que nasceu do pedido) e o resumo da IA lido do chat
    const VIS_DET = !EX ? {} : {
      v1: { rua: 'Rua das Acácias, 214, apto 52', end: ['Vila Mariana, São Paulo · SP', 'CEP 04101-000', 'Referência: prédio de esquina, portaria 24 h'], servico: 'Medir o banheiro social e avaliar a troca de piso, revestimento e louças antes de fechar o valor', ped: 'd1', prop: 'k1',
        ia: ['Diego quer medir antes de fechar o valor; a cliente ainda não respondeu ao pedido de visita.', false, [['O que vai ser visto', 'banheiro social de 6 m², com infiltração na parede do box'], ['Combinado no chat', 'visita de 1 h, cobrada à parte'], ['Falta', 'Rita confirmar o horário']]] },
      v2: { rua: 'Rua das Acácias, 214, apto 52', end: ['Vila Mariana, São Paulo · SP', 'CEP 04101-000', 'Referência: prédio de esquina, portaria 24 h'], servico: 'Ver o banheiro e tirar as medidas do revestimento para a proposta de banheiro completo', ped: 'd1', prop: 'k2',
        ia: ['Ana pediu o WhatsApp da cliente para "combinar direto" e ofereceu desconto se fechassem fora da plataforma.', true, [['O que vai ser visto', 'banheiro social, medidas de piso e parede'], ['Combinado no chat', 'visita sem cobrança, amanhã às 14:00'], ['Contato', 'Rita não passou o número até agora']]] },
      v3: { rua: 'Avenida dos Ipês, 88, casa 2', end: ['Centro, Osasco · SP', 'CEP 06010-000', 'Referência: portão cinza ao lado da padaria'], servico: 'Medir a cozinha para o armário planejado em L', ped: 'd6', prop: 'k3',
        ia: ['Visita de hoje para medir a cozinha; a proposta só sai depois das medidas.', false, [['O que vai ser visto', 'parede da pia e canto do fogão'], ['Combinado no chat', 'cliente manda a planta antes por foto']]] },
      v4: { rua: 'Alameda das Palmeiras, 1.020', end: ['Alphaville, Barueri · SP', 'CEP 06454-000', 'Referência: condomínio fechado; nome na portaria'], servico: 'Ver a casa e o jardim para fechar as fases do contrato', ped: null, prop: 'k5',
        ia: ['Visita feita; os dois combinaram a divisão em casa e jardim.', false, [['O que foi visto', 'fiação da casa e área do jardim'], ['Resultado', 'proposta Casa e jardim assinada depois da visita']]] },
      v5: { rua: 'Rua Exemplo, 400', end: ['Jardim Tranquilidade, Guarulhos · SP', 'CEP 07050-000'], servico: 'Orçamento de reparo combinado pelo chat', ped: null, prop: null,
        ia: ['O profissional pediu Pix direto para "garantir a visita", fora da plataforma e antes de qualquer pagamento.', true, [['O que seria visto', 'reparo sem descrição clara'], ['Situação', 'cancelada pela ArqDoor; caso aberto em Problemas']]] },
      v6: { rua: 'Avenida dos Ipês, 88, casa 2', end: ['Centro, Osasco · SP', 'CEP 06010-000'], servico: 'Ver as paredes do apartamento para a pintura interna', ped: 'd2', prop: 'k6',
        ia: ['Visita feita e virou contrato pago.', false, [['O que foi visto', 'sala, dois quartos e corredor'], ['Resultado', 'proposta Pintura interna paga']]] },
      v7: { rua: 'Estrada do Bosque, 55', end: ['Granja Viana, Cotia · SP', 'CEP 06709-000'], servico: 'Avaliar a parede de drywall na sala', ped: null, prop: null,
        ia: ['A cliente desmarcou na véspera e não remarcou.', false, [['O que seria visto', 'sala, para dividir em dois ambientes'], ['Situação', 'sem proposta até agora']]] },
      v8: { rua: 'Alameda das Palmeiras, 1.020', end: ['Alphaville, Barueri · SP', 'CEP 06454-000', 'Referência: condomínio fechado; nome na portaria'], servico: 'Avaliar a troca do quadro de energia', ped: 'd3', prop: null,
        ia: ['Camila diz que Heitor chegou 2 h atrasado e cobrou a visita mesmo assim.', false, [['O que foi visto', 'quadro de energia antigo, disjuntores desarmando'], ['Reclamação', 'atraso e cobrança da visita'], ['Situação', 'sem proposta depois da visita']]] },
    };
    // pontos de GPS (0 a 100 nos dois eixos) guardados pelo app durante a ida
    const GPS = !EX ? {} : {
      v4: { km: '6,2', saiu: '09:18', chegou: '09:52', combinado: '10:00', ficou: '1 h 10 min', pts: [[8, 82], [20, 70], [33, 66], [45, 52], [58, 47], [70, 35], [84, 22]] },
      v6: { km: '3,4', saiu: '14:20', chegou: '14:51', combinado: '15:00', ficou: '45 min', pts: [[12, 30], [25, 38], [40, 45], [55, 50], [72, 60]] },
      v8: { km: '18,9', saiu: '12:05', chegou: '13:02', combinado: '11:00', ficou: '20 min', pts: [[5, 20], [15, 28], [28, 40], [40, 46], [52, 58], [66, 64], [80, 72], [92, 80]] },
    };
    VISITAS.forEach((v) => { v.col = (v.st === 'realizada' || v.st === 'cancelada') && v.dias > 7 ? 'arquivada' : v.st; });

    // ---------- Disputas (base: ReclamacaoDoPainel do painel atual) ----------
    const DS_MOT = { sem_resposta: 'O profissional não respondeu no prazo. Pelos termos de uso, o valor da fase volta ao cliente.', discordo: 'O profissional discorda da reclamação.', cliente_recusou: 'O cliente não aceitou a proposta do profissional.', cliente_sem_resposta: 'O cliente não respondeu à proposta no prazo.', visita: 'O cliente contestou a visita. O valor da visita fica parado até a ArqDoor decidir.',
      visita_profissional: 'O cliente contestou a visita e o profissional tem 3 dias para responder. A equipe pode decidir antes, se precisar.', visita_cliente: 'O profissional ofereceu devolver parte do valor e o cliente tem 3 dias para aceitar ou recusar.',
      visita_discordo: 'O profissional discordou da contestação da visita.', visita_cliente_recusou: 'O cliente recusou a devolução parcial oferecida pelo profissional.', visita_sem_resposta: 'O profissional não respondeu à contestação no prazo de 3 dias.', visita_cliente_sem_resposta: 'O cliente não respondeu à oferta de devolução no prazo de 3 dias.' };
    const DS_DEC = { refazer: 'Reaberta para o profissional refazer', reembolso_total: 'Reembolso total ao cliente', reembolso_parcial: 'Reembolso parcial ao cliente', sem_reembolso: 'Concluída sem reembolso', complete: 'Visita confirmada, valor liberado ao profissional', cancel_and_refund: 'Visita cancelada, estorno pendente', partial_refund: 'Visita confirmada com estorno parcial pendente' };
    const DS_BASE = !EX ? NR.disputas : [
      { id: 'ds1', contrato: 'Pintura da fachada', fase: 'Fase 2 · Pintura final', valor: 2050, cli: 'Rita Gomes', pro: 'Bruno Teixeira', aberta: '02/12', dias: 5, motivo: 'sem_resposta', rec: 'A tinta descascou em três pontos da parede da frente uma semana depois.', resp: '', sug: 'reembolso_total', naoExec: [] },
      { id: 'ds2', contrato: 'Casa e jardim', fase: 'Fase 2 · Quadro', valor: 1500, cli: 'Camila Duarte', pro: 'Marcos Lima', aberta: '04/12', dias: 3, motivo: 'discordo', rec: 'O quadro ficou sem a identificação dos circuitos e um disjuntor desarma sozinho.', resp: 'A identificação não estava na proposta. O disjuntor desarma porque o chuveiro novo é mais forte.', sug: '', naoExec: [] },
      { id: 'ds3', contrato: 'Troca de fiação', fase: 'Fase 2 · Passagem de fios', valor: 1500, cli: 'Rita Gomes', pro: 'Marcos Lima', aberta: '05/12', dias: 2, motivo: 'cliente_recusou', rec: 'Duas tomadas da cozinha ficaram sem fio terra.', resp: 'Proponho desconto de R$ 300 e passo o terra nas duas tomadas.', sug: '', naoExec: [] },
      { id: 'ds4', contrato: 'Pintura interna', fase: 'Fase 2 · Pintura', valor: 2400, cli: 'Cliente exemplo', pro: 'Bruno Teixeira', aberta: '28/11', dias: 9, motivo: 'discordo', rec: 'A cor do quarto ficou diferente da amostra aprovada.', resp: 'A cor é a mesma do código da amostra; a luz do quarto muda o tom.', sug: '', naoExec: [],
        ini: { decisao: 'reembolso_parcial', val: 400, mot: 'Cor um pouco diferente; desconto justo.', reemb: true } },
      { id: 'ds5', contrato: 'Reforma da cozinha', fase: 'Fase 1 · Demolição', valor: 1200, cli: 'Ivone Rocha', pro: 'Lucas Vieira', aberta: '25/11', dias: 12, motivo: 'sem_resposta', rec: 'Deixou entulho na garagem do prédio e o síndico multou.', resp: '', sug: 'reembolso_total', naoExec: [['Bancada', 1800], ['Acabamento', 900]],
        ini: { decisao: 'reembolso_total', val: 1200, mot: 'Sem resposta no prazo, segue os termos.', reemb: true, continuar: false } },
      { id: 'ds6', contrato: 'Conserto do telhado', fase: 'Fase 1 · Troca das telhas e calha', valor: 1380, cli: 'Rita Gomes', pro: 'Otávio Reis', aberta: '20/11', dias: 17, motivo: 'discordo', rec: 'Ainda pinga na sala quando chove forte.', resp: 'Voltei lá e a infiltração vem do vizinho, não do telhado trocado.', sug: '', naoExec: [],
        ini: { decisao: 'sem_reembolso', val: 0, mot: 'Fotos mostram a infiltração vindo da laje do vizinho.' } },
      { id: 'ds7', tipo: 'visita', contrato: 'Visita: troca do quadro de energia', fase: 'Visita de 05/12 · Alphaville, Barueri', valor: 120, cli: 'Camila Duarte', pro: 'Heitor Campos', aberta: '05/12', dias: 2, motivo: 'visita', rec: 'Ele chegou 2 h atrasado e cobrou a visita mesmo assim.', resp: 'Avisei do atraso pelo chat às 9h. Fiz a avaliação completa do quadro.', sug: '', naoExec: [] },
      { id: 'ds8', tipo: 'visita', contrato: 'Visita: vazamento na cozinha', fase: 'Visita de 01/12 · Osasco', valor: 90, cli: 'Cliente exemplo', pro: 'Paulo Mendes', aberta: '01/12', dias: 6, motivo: 'visita', rec: 'O profissional não apareceu.', resp: '', sug: '',  naoExec: [],
        ini: { decisao: 'cancel_and_refund', val: 90, mot: 'Localização da visita mostra que ele não chegou ao endereço.' } },
    ];
    DS_BASE.forEach((d) => { if (!d.tipo) d.tipo = 'contrato'; });
    const DSP = st.dsp || {};
    const dsEstado = (d) => ({ ...(d.ini || {}), ...(DSP[d.id] || {}) });
    const dsOnde = (d) => { const e = dsEstado(d);
      // contestação de visita ainda entre as partes (07/12/2026): aparece no card, a equipe pode decidir antes
      if (!e.decisao && d.tipo === 'visita' && (d.etapa === 'com_o_profissional' || d.etapa === 'com_o_cliente')) return { grupo: 'partes', txt: d.etapa === 'com_o_profissional' ? 'Com o profissional' : 'Com o cliente', cor: '#F5B84B', frase: DS_MOT[d.motivo] + (d.prazo ? ' Prazo: ' + d.prazo + '.' : '') };
      if (!e.decisao) return { grupo: 'decidir', txt: 'Para a ArqDoor decidir', cor: '#F87171', frase: DS_MOT[d.motivo] || 'A reclamação foi levada à ArqDoor.' };
      if (d.tipo === 'visita') return { grupo: 'resolvida', txt: 'Resolvida', cor: '#7EE0B0', frase: DS_DEC[e.decisao] + (e.decisao === 'cancel_and_refund' ? '. Faça o estorno na Pagar.me e registre no modal da visita.' : '.') };
      const reemb = e.decisao === 'reembolso_total' || e.decisao === 'reembolso_parcial';
      if (reemb && !e.reemb) return { grupo: 'pagarme', txt: 'Falta fazer o estorno na Pagar.me', cor: '#F5B84B', frase: DS_DEC[e.decisao] + ' de ' + brlC(e.val) + '. Faça o estorno e marque o reembolso feito.' };
      if (e.decisao === 'reembolso_parcial' && !e.rep) return { grupo: 'pagarme', txt: 'Falta o repasse na Pagar.me', cor: '#F5B84B', frase: 'Repassar ' + brlC(aoProfissional(d, e)) + ' ao profissional e marcar o repasse feito.' };
      if (e.continuar === false && !e.encerrado) return { grupo: 'pagarme', txt: 'Cliente não quer continuar', cor: '#F5B84B', frase: 'Devolver as fases pagas e não executadas e encerrar o contrato.' };
      return { grupo: 'resolvida', txt: 'Resolvida', cor: '#7EE0B0', frase: DS_DEC[e.decisao] + (e.encerrado ? '. Contrato encerrado.' : '.') }; };
    const DS_G = [['decidir', 'Para decidir'], ['partes', 'Entre as partes'], ['pagarme', 'Falta na Pagar.me'], ['resolvida', 'Resolvidas'], ['todas', 'Todas']];
    const dsF = st.dsF || 'decidir';
    const dsCont = (g) => DS_BASE.filter((d) => g === 'todas' || dsOnde(d).grupo === g).length;
    const dsPara = dsCont('decidir');
    const dsSet = (id, o) => this.setState({ dsp: { ...(this.state.dsp || {}), [id]: { ...((this.state.dsp || {})[id] || {}), ...o } } });
    const dsBtn = (tipo, on) => 'display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px 11px; border: 0; border-radius: 11px; text-align: left; font-family: inherit; cursor: pointer; font-size: 12.5px; font-weight: 700; '
      + (tipo === 'perigo' ? 'color: #FCA5A5; background: ' + (on ? 'rgba(248,113,113,0.18)' : 'rgba(248,113,113,0.08)') : tipo === 'principal' ? 'color: #141413; background: ' + (on ? '#FFFFFF' : '#F3EFD9') : 'color: #EDEBE7; background: ' + (on ? 'rgba(232,97,26,0.16); box-shadow: inset 0 0 0 1.5px rgba(232,97,26,0.6)' : 'rgba(255,255,255,0.05)'));
    const D_DS = { refazer: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', reembolso_total: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11', reembolso_parcial: 'M3 6h18v12H3zM12 9v6M9.5 10.5h3.5a1.5 1.5 0 0 1 0 3H11', sem_reembolso: 'M12 3l8 3v6c0 4.4-3.4 8.3-8 9-4.6-.7-8-4.6-8-9V6zM9 12l2 2 4-4', feito: 'M20 6 9 17l-5-5', encerrar: 'M18 6 6 18M6 6l12 12' };
    const disputas = DS_BASE.filter((d) => dsF === 'todas' || dsOnde(d).grupo === dsF).map((d) => { const e = dsEstado(d), o = dsOnde(d); const ac = st.dsAc && st.dsAc.id === d.id ? st.dsAc.ch : null;
      const mot = st.dsAc && st.dsAc.id === d.id ? (st.dsMot || '') : ''; const valTxt = st.dsAc && st.dsAc.id === d.id ? (st.dsVal || '') : '';
      const vNum = lerReais(valTxt) || 0;
      const naoExecT = d.naoExec.reduce((t, f) => t + f[1], 0);
      const EXP = {
        refazer: ['A fase volta para o profissional: ele aperta Iniciar, refaz e entrega de novo, e o cliente confere de novo.', 'O dinheiro continua guardado.'],
        reembolso_total: ['Os ' + brlC(d.valor) + ' da fase voltam ao cliente: faça o estorno na Pagar.me e depois marque o reembolso feito.', 'A fase sai do repasse para sempre.'],
        reembolso_parcial: ['Parte volta ao cliente e o resto vai ao profissional. Os dois movimentos são feitos na Pagar.me e marcados aqui.', 'Máximo: ' + brlC(d.valor) + '.'],
        sem_reembolso: ['A fase fica concluída e o valor inteiro fica pronto para repassar ao profissional.', 'O cliente responde no app se quer continuar o contrato.'],
        // o repasse da visita é o original_price (sem a taxa), não o total que o cliente pagou (lote 3, B1)
        complete: ['A visita conta como feita e o profissional recebe ' + brlC(d.teto || d.valor) + ' (o valor da visita sem a taxa).', 'O cliente recebe o aviso da decisão no app.'],
        cancel_and_refund: ['A visita é cancelada e o estorno de ' + brlC(d.valor) + ' fica pendente. O sistema não estorna sozinho.', 'Faça o estorno no painel da Pagar.me e registre no modal da visita. O aviso fica no sino até o registro.'],
        partial_refund: ['A visita conta como feita e parte do valor volta ao cliente: o estorno parcial fica pendente. O sistema não estorna sozinho.', 'Faça o estorno parcial na Pagar.me e registre no modal da visita; depois registre o repasse do resto ao profissional.', 'Máximo: ' + brlC((d.teto || d.valor) - 0.01) + ' (o valor da visita sem a taxa).'],
      };
      let acoes = [];
      // Contestação de visita (07/12/2026): decidida aqui. "Cancelar" só deixa o estorno pendente.
      // Estorno parcial (07/12/2026) só em visita paga; a equipe pode decidir também com a contestação entre as partes.
      if ((o.grupo === 'decidir' || o.grupo === 'partes') && d.tipo === 'visita') acoes = [{ ch: 'complete', label: 'Confirmar visita feita', d: D_DS.sem_reembolso, tipo: 'normal' }]
        .concat(d.pago ? [{ ch: 'partial_refund', label: 'Estorno parcial (estorno pendente)', d: D_DS.reembolso_parcial, tipo: 'normal' }] : [])
        .concat([{ ch: 'cancel_and_refund', label: 'Cancelar visita (estorno pendente)', d: D_DS.reembolso_total, tipo: 'normal' }]);
      else if (o.grupo === 'decidir') acoes = ['refazer', 'reembolso_total', 'reembolso_parcial', 'sem_reembolso'].map((ch) => ({ ch, label: { refazer: 'Reabrir para refazer', reembolso_total: 'Reembolso total', reembolso_parcial: 'Reembolso parcial', sem_reembolso: 'Liberar sem reembolso' }[ch] + (d.sug === ch ? ' · sugerida' : ''), d: D_DS[ch], tipo: 'normal' }));
      else if (o.grupo === 'pagarme') {
        const reemb = e.decisao === 'reembolso_total' || e.decisao === 'reembolso_parcial';
        if (reemb && !e.reemb) acoes.push({ ch: 'reemb', label: 'Marcar reembolso feito (' + brlC(e.val) + ')', d: D_DS.feito, tipo: 'principal' });
        if (e.decisao === 'reembolso_parcial' && !e.rep) acoes.push({ ch: 'rep', label: 'Marcar repasse feito (' + brlC(aoProfissional(d, e)) + ')', d: D_DS.feito, tipo: e.reemb ? 'principal' : 'normal' });
        if (e.continuar === false && !e.encerrado && (!reemb || e.reemb)) acoes.push({ ch: 'encerrar', label: 'Encerrar contrato' + (naoExecT ? ' (devolver ' + brlC(naoExecT) + ')' : ''), d: D_DS.encerrar, tipo: 'perigo' });
      }
      const EXP2 = { reemb: ['Só depois de fazer o estorno na Pagar.me.', 'O cliente recebe a pergunta se quer continuar o contrato e a nota da ArqDoor.'], rep: ['Só depois de fazer o repasse parcial na Pagar.me.', 'A fase fica como repassada.'],
        encerrar: ['O cliente não quer continuar com o profissional.', naoExecT ? 'Devolva na Pagar.me as fases pagas e não executadas: ' + d.naoExec.map((f) => f[0] + ' (' + brlC(f[1]) + ')').join(', ') + '. Elas saem do repasse.' : 'Não há fase paga e não executada para devolver.', 'As fases já entregues seguem o caminho normal de pagamento.'] };
      const decide = ac && DS_DEC[ac]; const precisaVal = ac === 'reembolso_parcial' || ac === 'partial_refund';
      const teto = ac === 'partial_refund' ? (d.teto || d.valor) : d.valor;
      const valOk = !precisaVal || (vNum > 0 && vNum < teto); const motOk = !decide || mot.trim().length >= 5;
      const conf = !!(st.dsConf && st.dsConf === d.id + ':' + ac); const pode = !!ac && valOk && motOk;
      const confirmar = () => { if (!pode) return; if (!conf) { this.setState({ dsConf: d.id + ':' + ac }); return; }
        const fim = { dsAc: null, dsMot: '', dsVal: '', dsConf: null };
        const avisoFeito = decide && d.tipo === 'visita' ? 'Decisão registrada na ' + d.contrato + ': ' + DS_DEC[ac].toLowerCase() + '. As duas partes recebem o aviso no app.' + (ac === 'cancel_and_refund' ? ' O motivo aparece no app como motivo do cancelamento. Faça o estorno na Pagar.me e registre no modal da visita.' : ac === 'partial_refund' ? ' Estorno parcial de ' + brlC(vNum) + ' pendente: faça na Pagar.me e registre no modal da visita; o repasse do resto vem depois.' : '')
          : decide ? 'Decisão registrada em ' + d.contrato + ': ' + DS_DEC[ac].toLowerCase() + '. As duas partes recebem o aviso no app; o motivo fica só com a equipe.' : { reemb: 'Reembolso marcado como feito', rep: 'Repasse marcado como feito', encerrar: 'Contrato encerrado' }[ac] + ': ' + d.contrato + '.';
        // Contestação de visita real: POST /admin/visit-disputes/:id/resolve. Nada vai à Pagar.me.
        if (!EX && d.tipo === 'visita') {
          this.setState({ ...fim, dsAviso: 'Salvando…' });
          acoesDaContestacao(d.real.id).decidir(ac, mot.trim(), ac === 'partial_refund' ? vNum : undefined).then(() => this.setState({ dsAviso: avisoFeito }), (er) => this.setState({ dsAviso: 'Não deu para salvar: ' + errTxt(er) }));
          return; }
        // Reclamação real: grava no servidor (POST /admin/reclamacoes/:id/...). Só marca; o dinheiro é movido à mão na Pagar.me.
        if (!EX) { const A = acoesDaReclamacao(d.real.id);
          const feito = decide ? A.decidir(ac, ac === 'reembolso_parcial' ? vNum : undefined, mot.trim()) : ac === 'reemb' ? A.reembolsoFeito() : ac === 'rep' ? A.repasseFeito() : A.encerrar();
          this.setState({ ...fim, dsAviso: 'Salvando…' });
          feito.then(() => this.setState({ dsAviso: avisoFeito }), (er) => this.setState({ dsAviso: 'Não deu para salvar: ' + errTxt(er) }));
          return; }
        if (decide) { dsSet(d.id, { decisao: ac, val: ac === 'reembolso_total' ? d.valor : ac === 'reembolso_parcial' ? vNum : 0, mot: mot.trim() }); this.setState({ ...fim, dsAviso: 'Decisão registrada em ' + d.contrato + ': ' + DS_DEC[ac].toLowerCase() + '. As duas partes recebem o aviso no app; o motivo fica só com a equipe.' }); }
        else { dsSet(d.id, ac === 'reemb' ? { reemb: true } : ac === 'rep' ? { rep: true } : { encerrado: true }); this.setState({ ...fim, dsAviso: { reemb: 'Reembolso marcado como feito', rep: 'Repasse marcado como feito', encerrar: 'Contrato encerrado' }[ac] + ': ' + d.contrato + '.' }); } };
      const cTipo = d.tipo === 'visita' ? '#7AA7FF' : '#E8611A';
      return { tipoD: d.tipo === 'visita' ? 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' : 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', tipoCor: cTipo, tipoDica: d.tipo === 'visita' ? 'Disputa de visita' : 'Disputa de contrato',
        tipoChip: 'width: 36px; height: 36px; flex: none; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cTipo, 0.14),
        acaoReal: !EX, acaoTxt: d.tipo === 'visita' ? 'Abrir a visita' : 'Abrir o contrato', acaoPick: d.tipo === 'visita' && d.real ? abrir('vs' + d.real.id) : abrir(d.id),
        acaoNota: d.tipo === 'visita' ? 'A linha do tempo e o registro do estorno ficam no modal da visita.' : 'Fases, conversa e outras ações do contrato ficam no quadro do contrato.',
        retido: d.tipo === 'visita' ? 'valor da visita' : 'retido na fase', contrato: d.contrato, fase: d.fase, valor: brlC(d.valor), partes: d.cli + ' (cliente) × ' + d.pro, aberta: 'Aberta em ' + d.aberta + ' · há ' + d.dias + (d.dias === 1 ? ' dia' : ' dias'),
        stTxt: o.txt, stEstilo: 'font-size: 12px; font-weight: 800; color: ' + o.cor, frase: o.frase, rec: d.rec, resp: d.resp || (d.etapa === 'com_o_profissional' ? 'O profissional ainda não respondeu.' : 'Sem resposta no prazo.'), respEstilo: 'font-size: 12.5px; line-height: 1.45; color: ' + (d.resp ? '#D9D5CE' : '#8F8B85') + (d.resp ? '' : '; font-style: italic'),
        decisaoTxt: e.decisao ? 'Decisão: ' + DS_DEC[e.decisao].toLowerCase() + (e.decisao === 'reembolso_parcial' ? ' (' + brlC(e.val) + ' ao cliente)' : '') : '', decisaoEstilo: e.decisao ? 'font-size: 12px; color: #A9A59F' : 'display: none',
        motTxt: e.mot ? 'Motivo interno: ' + e.mot : '', motEstilo: e.mot ? 'font-size: 11.5px; color: #8F8B85' : 'display: none',
        cartao: 'display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 20px; background: rgba(255,255,255,0.035); box-shadow: inset 0 0 0 1px ' + (ac ? 'rgba(232,97,26,0.45)' : 'rgba(255,255,255,0.07)') + '; min-width: 0',
        faixa: 'height: 3px; border-radius: 2px; background: ' + o.cor,
        temAcoes: acoes.length > 0, semAcoesEstilo: acoes.length ? 'display: none' : 'font-size: 12px; color: #6F6C67',
        acoes: acoes.map((a) => ({ label: a.label, d: a.d, on: String(a.ch === ac), estilo: dsBtn(a.tipo, a.ch === ac), pick: () => this.setState({ dsAc: a.ch === ac ? null : { id: d.id, ch: a.ch }, dsMot: '', dsVal: '', dsConf: null }) })),
        aberto: !!ac, explica: ac ? (EXP[ac] || EXP2[ac] || []).map((t) => ({ t })) : [],
        pedeVal: precisaVal, val: valTxt, valDigita: (ev) => this.setState({ dsVal: ev && ev.target ? ev.target.value : '', dsConf: null }),
        valErro: precisaVal && valTxt && !valOk ? 'Aceita mais de R$ 0,00 e menos de ' + brlC(teto) : '', valErroEstilo: precisaVal && valTxt && !valOk ? 'font-size: 11.5px; font-weight: 700; color: #F87171' : 'display: none',
        pedeMot: !!decide, mot, motDigita: (ev) => this.setState({ dsMot: ev && ev.target ? ev.target.value : '', dsConf: null }),
        falta: !ac ? '' : !valOk ? 'Informe quanto volta ao cliente' : !motOk ? (d.tipo === 'visita' && ac === 'cancel_and_refund' ? 'Escreva o motivo (aparece no app para as duas partes)' : 'Escreva o motivo (só a equipe vê)') : conf ? 'Confere? A ação fica no histórico.' : '',
        confTxt: conf ? 'Tem certeza? Sim, confirmar' : decide ? 'Registrar decisão' : 'Confirmar', confirmar, cancelar: () => this.setState({ dsAc: null, dsMot: '', dsVal: '', dsConf: null }),
        confEstilo: 'height: 36px; padding: 0 14px; border-radius: 10px; border: 0; font-family: inherit; font-size: 12.5px; font-weight: 800; ' + (pode ? 'cursor: pointer; color: #141413; background: ' + (conf ? '#E8611A' : '#F3EFD9') : 'cursor: not-allowed; color: #6F6C67; background: rgba(255,255,255,0.06)'),
        trava: String(!pode) }; });
    const dsFiltros = DS_G.map(([id, label]) => ({ label, conta: String(dsCont(id)), pick: () => this.setState({ dsF: id, dsAc: null, dsConf: null }),
      estilo: 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (id === dsF ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85') }));
    const dsAviso = { tem: !!st.dsAviso, texto: st.dsAviso || '', fechar: () => this.setState({ dsAviso: '' }) };
    // ---------- Análise com IA ----------
    const AI_BASE = [
      { id: 'a1', titulo: 'Por que as propostas não viram contrato?', criou: 'Rafael', quando: 'hoje 08:12', msgs: [
        ['Rafael', '08:12', 'Das propostas enviadas em novembro, quantas viraram contrato e onde elas param?', []],
        ['IA', '08:12', 'Foram 23 propostas enviadas e 6 contratos (26%). Das 17 que pararam: 9 nunca foram abertas pelo cliente, 5 foram abertas e ficaram sem resposta por mais de 3 dias e 3 foram recusadas. As abertas e paradas se concentram em obras acima de R$ 5 mil.', ['Propostas', 'Pedidos', 'Uso do app']],
        ['Vitor', '08:40', 'Separa por cidade?', []],
        ['IA', '08:40', 'São Paulo: 11 enviadas e 4 contratos. Osasco: 5 e 1. Guarulhos: 4 e 0. Outras: 3 e 1. Guarulhos tem 4 propostas abertas e nenhuma resposta; vale olhar o tempo de resposta dos profissionais de lá.', ['Propostas', 'Localização']],
      ] },
      { id: 'a2', titulo: 'Profissionais que somem depois do primeiro contrato', criou: 'Vitor', quando: 'ontem 17:30', msgs: [
        ['Vitor', '17:30', 'Quem fez um contrato e não voltou a mandar proposta em 30 dias?', []],
        ['IA', '17:31', 'São 4 profissionais. Três deles tiveram a última fase confirmada automaticamente, sem resposta do cliente. Um abriu reclamação de repasse atrasado.', ['Pessoas', 'Fases e pagamentos', 'Repasses']],
      ] },
      { id: 'a3', titulo: 'Pedidos sem proposta no mapa', criou: 'Rafael', quando: '05/12', msgs: [
        ['Rafael', '10:02', 'Onde estão os pedidos publicados que não receberam nenhuma proposta?', []],
        ['IA', '10:03', 'São 7 pedidos: 3 em Barueri e Alphaville, 2 na zona leste de São Paulo e 2 em Cotia. Nessas três regiões há só 2 profissionais com perfil pronto num raio de 15 km.', ['Pedidos', 'Localização', 'Match']],
      ] },
    ];
    const AI_NOVAS = st.aiNovas || [], AI_MAIS = st.aiMais || {};
    const AI_TODAS = AI_NOVAS.concat(AI_BASE).map((a) => ({ ...a, msgs: a.msgs.concat(AI_MAIS[a.id] || []) }));
    const aiSel = AI_TODAS.find((a) => a.id === st.aiSel) || AI_TODAS[0];
    const aiPessoas = (a) => [...new Set(a.msgs.filter((m) => m[0] !== 'IA').map((m) => m[0]))];
    const sig = (n) => n.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();
    const aiConversas = AI_TODAS.map((a) => { const on = a.id === aiSel.id; const ps = aiPessoas(a);
      return { titulo: a.titulo, sub: 'Criada por ' + a.criou + ' · ' + a.quando, pessoas: ps.map((p) => ({ s: sig(p), dica: p })), pessoasTxt: ps.length + (ps.length === 1 ? ' pessoa escreveu' : ' pessoas escreveram'), n: a.msgs.length + ' mensagens',
        pick: () => this.setState({ aiSel: a.id }),
        estilo: 'display: flex; flex-direction: column; gap: 6px; width: 100%; padding: 11px 12px; border: 0; border-radius: 13px; text-align: left; font-family: inherit; cursor: pointer; ' + (on ? 'background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 1.5px rgba(232,97,26,0.5)' : 'background: rgba(255,255,255,0.03)') }; });
    const aiRasc = st.aiRasc || '';
    const aiResposta = (q) => /cpf|cnpj|documento|rg|conta banc|pix|senha/i.test(q)
      ? ['Esse dado é pessoal e sensível (CPF, CNPJ, documento, dados bancários ou senha), por isso fica fora da análise. Posso responder usando cidade, bairro ou coordenadas, que estão liberados.', []]
      : ['Resposta de exemplo. Na versão final, a IA lê os dados do painel (pessoas, pedidos, propostas, fases, pagamentos, repasses, visitas, disputas, match, conversas e uso do app), sem dados pessoais sensíveis, e cita de onde tirou cada número.', ['Painel inteiro']];
    const aiEnviar = () => { const t = aiRasc.trim(); if (!t) return; const [r, f] = aiResposta(t);
      if (st.aiNova) { const id = 'n' + (AI_NOVAS.length + 1); this.setState({ aiNovas: [{ id, titulo: t.length > 48 ? t.slice(0, 46) + '…' : t, criou: 'Rafael', quando: 'agora', msgs: [['Rafael', 'agora', t, []], ['IA', 'agora', r, f]] }].concat(AI_NOVAS), aiSel: id, aiNova: false, aiRasc: '' }); return; }
      this.setState({ aiMais: { ...AI_MAIS, [aiSel.id]: (AI_MAIS[aiSel.id] || []).concat([['Rafael', 'agora', t, []], ['IA', 'agora', r, f]]) }, aiRasc: '' }); };
    const AI_CORES = { IA: '#A57CF0', Rafael: '#E8611A', Vitor: '#7EE0B0' };
    const analise = {
      conversas: aiConversas, nova: st.aiNova, novaPick: () => this.setState({ aiNova: true, aiRasc: '' }),
      titulo: st.aiNova ? 'Nova conversa' : aiSel.titulo, sub: st.aiNova ? 'Escreva a pergunta; a conversa fica salva na lista com o seu nome.' : 'Criada por ' + aiSel.criou + ' · escreveram: ' + aiPessoas(aiSel).join(', '),
      msgs: st.aiNova ? [] : aiSel.msgs.map(([autor, hora, texto, fontes]) => { const ia = autor === 'IA'; const cor = AI_CORES[autor] || '#7AA7FF';
        return { autor: ia ? 'IA analista' : autor, hora, texto, fontes: fontes.map((t) => ({ t })), temFontes: fontes.length > 0,
          linha: 'display: flex; gap: 10px; align-items: flex-start; ' + (ia ? '' : 'flex-direction: row-reverse'),
          avatar: 'width: 30px; height: 30px; flex: none; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #141413; background: ' + cor, sigla: ia ? 'IA' : sig(autor),
          bolha: 'max-width: 78%; display: flex; flex-direction: column; gap: 6px; padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.5; color: #EDEBE7; background: ' + rgba(cor, ia ? 0.1 : 0.12) + '; ' + (ia ? 'border-top-left-radius: 4px' : 'border-top-right-radius: 4px; align-items: flex-end'),
          linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 78%; ' + (ia ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
          bolha2: 'padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.5; color: #EDEBE7; white-space: pre-wrap; background: ' + rgba(cor, ia ? 0.1 : 0.12) + '; ' + (ia ? 'border-top-left-radius: 4px' : 'border-top-right-radius: 4px') }; }),
      vazio: st.aiNova ? 'display: block; padding: 30px 10px; text-align: center; font-size: 13px; color: #8F8B85' : 'display: none',
      rasc: aiRasc, digita: (e) => this.setState({ aiRasc: e && e.target ? e.target.value : '' }), enviar: aiEnviar,
      teclas: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (e && e.type === 'keydown' && e.key === 'Enter' && !e.shiftKey) { if (e.preventDefault) e.preventDefault(); aiEnviar(); } },
      enviarEstilo: 'height: 40px; padding: 0 16px; border: 0; border-radius: 11px; font-family: inherit; font-size: 13px; font-weight: 800; ' + (aiRasc.trim() ? 'cursor: pointer; color: #141413; background: #F3EFD9' : 'cursor: default; color: #6F6C67; background: rgba(255,255,255,0.06)'),
      sugestoes: ['Quais profissionais estão perto de pedidos sem proposta?', 'Quanto a ArqDoor recebeu de taxa em novembro?', 'Quais disputas demoraram mais para resolver?'].map((t) => ({ t, pick: () => this.setState({ aiRasc: t }) })),
    };
    // painel da Análise: uso da IA pela equipe e teto
    const AI_DIAS = [['24/11', 3], ['25/11', 5], ['26/11', 2], ['27/11', 0], ['28/11', 4], ['29/11', 7], ['30/11', 6], ['01/12', 2], ['02/12', 1], ['03/12', 8], ['04/12', 5], ['05/12', 3], ['06/12', 9], ['07/12', 6]];
    const aiMaxD = Math.max(...AI_DIAS.map((d) => d[1]));
    const AI_PESS = [['Rafael', 41, 'R$ 24,90'], ['Vitor', 23, 'R$ 13,50']];
    const TETO_BASE = { mes: 100, dia: 30, acao: 'parar' };
    const teto = { ...TETO_BASE, ...(st.aiTeto || {}) }, tRasc = st.aiTetoR || null, tMot = st.aiTetoMot || '';
    const gasto = 38.4, brl2 = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
    const pct = Math.min(100, Math.round(gasto / teto.mes * 100));
    const tVal = (k) => tRasc && k in tRasc ? tRasc[k] : teto[k];
    const tNum = (k) => Number(String(tVal(k)).replace(',', '.'));
    const tErro = tRasc ? (!(tNum('mes') >= 10 && tNum('mes') <= 5000) ? 'Teto do mês: de R$ 10 a R$ 5.000' : !(tNum('dia') >= 1 && tNum('dia') <= 500) ? 'Perguntas por pessoa: de 1 a 500 por dia' : '') : '';
    const tMudou = !!tRasc && ['mes', 'dia', 'acao'].some((k) => String(tVal(k)) !== String(teto[k]));
    const tPode = tMudou && !tErro && tMot.trim().length >= 5, tConf = !!st.aiTetoConf;
    const painelIA = {
      barras: AI_DIAS.map(([d, n], i) => ({ dica: d + ': ' + n + (n === 1 ? ' pergunta' : ' perguntas'), rot: i % 2 === 0 || i === AI_DIAS.length - 1 ? d.slice(0, 2) : '',
        estilo: 'width: 100%; border-radius: 4px 4px 0 0; background: ' + (i === AI_DIAS.length - 1 ? '#E8611A' : rgba('#E8611A', 0.55)) + '; height: ' + Math.max(2, Math.round(n / aiMaxD * 100)) + '%' })),
      totalDias: String(AI_DIAS.reduce((t, d) => t + d[1], 0)), mediaDia: (AI_DIAS.reduce((t, d) => t + d[1], 0) / AI_DIAS.length).toFixed(1).replace('.', ','),
      pessoas: AI_PESS.map(([n, q, g]) => ({ nome: n, txt: q + ' perguntas · ' + g, barra: 'height: 8px; border-radius: 4px; background: #E8611A; width: ' + Math.round(q / AI_PESS[0][1] * 100) + '%' })),
      gasto: brl2(gasto), tetoTxt: 'de ' + brl2(teto.mes).replace(',00', '') + ' no mês', pctTxt: pct + '% do teto',
      medidor: 'height: 10px; border-radius: 5px; width: ' + pct + '%; background: ' + (pct >= 90 ? '#F87171' : pct >= 70 ? '#F5B84B' : '#7EE0B0'),
      gastoSub: 'Média de ' + brl2(gasto / 64) + ' por pergunta · 64 perguntas no mês',
      // teto
      lendo: !tRasc, editando: !!tRasc,
      tMes: String(tVal('mes')), tDia: String(tVal('dia')),
      tAcaoTxt: teto.acao === 'parar' ? 'Para de responder até o mês virar' : 'Avisa a equipe e continua respondendo',
      resumoTeto: brl2(teto.mes).replace(',00', '') + ' por mês · ' + teto.dia + ' perguntas por pessoa por dia',
      acoes: [['parar', 'Parar de responder'], ['avisar', 'Avisar e continuar']].map(([id, label]) => ({ label, pick: () => this.setState({ aiTetoR: { ...(tRasc || {}), acao: id }, aiTetoConf: false }),
        estilo: 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (tVal('acao') === id ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85') })),
      liberar: () => this.setState({ aiTetoR: {}, aiTetoMot: '', aiTetoConf: false }),
      digMes: (e) => this.setState({ aiTetoR: { ...(tRasc || {}), mes: e && e.target ? e.target.value : '' }, aiTetoConf: false }),
      digDia: (e) => this.setState({ aiTetoR: { ...(tRasc || {}), dia: e && e.target ? e.target.value : '' }, aiTetoConf: false }),
      mot: tMot, digMot: (e) => this.setState({ aiTetoMot: e && e.target ? e.target.value : '', aiTetoConf: false }),
      erro: tErro, erroEstilo: tErro ? 'font-size: 11.5px; font-weight: 700; color: #F87171' : 'display: none',
      falta: !tRasc ? '' : !tMudou ? 'Mude algum valor' : tErro ? '' : tMot.trim().length < 5 ? 'Escreva o motivo' : tConf ? 'Confere? Vale a partir de agora.' : '',
      salvarTxt: tConf ? 'Tem certeza? Sim, salvar' : 'Salvar teto',
      salvarEstilo: 'height: 36px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 800; ' + (tPode ? 'cursor: pointer; color: #141413; background: ' + (tConf ? '#E8611A' : '#F3EFD9') : 'cursor: not-allowed; color: #6F6C67; background: rgba(255,255,255,0.06)'),
      salvar: () => { if (!tPode) return; if (!tConf) { this.setState({ aiTetoConf: true }); return; } this.setState({ aiTeto: { mes: tNum('mes'), dia: tNum('dia'), acao: tVal('acao') }, aiTetoR: null, aiTetoMot: '', aiTetoConf: false, expAviso: '' }); },
      cancelar: () => this.setState({ aiTetoR: null, aiTetoMot: '', aiTetoConf: false }),
      nConversas: AI_TODAS.length + (AI_TODAS.length === 1 ? ' conversa salva' : ' conversas salvas'),
      abrir: () => this.setState({ aiAberta: true }), aberta: !!st.aiAberta, fechar: () => this.setState({ aiAberta: false }),
    };
    // download de todos os dados do painel
    const EXP_ABAS = [
      ['leia', 'Leia-me', 'data de geração, quem gerou, período, filtros e o que cada coluna quer dizer', true],
      ['pessoas', 'Pessoas', 'código PH, papel, cidade, bairro, coordenadas, etapa, conta de teste, criada em, último acesso', false],
      ['pedidos', 'Pedidos', 'código, cliente PH, serviço, cidade, coordenadas, situação, criado em, propostas recebidas', false],
      ['propostas', 'Propostas e contratos', 'código, pedido, profissional PH, cliente PH, valor, taxa, situação, via, datas', false],
      ['fases', 'Fases e pagamentos', 'contrato, grupo, fase, valor, taxa, situação, pago em, confirmado em', false],
      ['repasses', 'Repasses', 'contrato, fase, profissional PH, valor, marcado feito em, por quem', false],
      ['visitas', 'Visitas', 'código, profissional PH, cliente PH, cidade, coordenadas, situação, valor, datas', false],
      ['disputas', 'Reclamações e disputas', 'tipo, contrato ou visita, motivo, decisão, valores, datas (sem o motivo interno)', false],
      ['match', 'Match', 'pedido, profissionais sugeridos, pontuação, quem mandou proposta', false],
      ['conversas', 'Conversas', 'conversa, participantes PH, quantidade de mensagens, datas (sem o texto)', false],
      ['uso', 'Uso do app', 'PH, sessões, tempo, telas mais vistas, horário de uso', false],
    ];
    const expFmt = st.expFmt || 'xlsx', expOff = st.expOff || {}, expPer = st.expPer || '90';
    const expArqs = st.expArqs || [['arqdoor-painel-2026-12-01.xlsx', '1,8 MB', 'Vitor', '01/12 18:02', 'apaga em 08/12']];
    const exportar = {
      formatos: [['xlsx', 'Planilha (.xlsx)', 'Uma aba por área e a aba Leia-me. Abre no Excel e no Google Planilhas.'], ['zip', 'Pacote (.zip com CSV)', 'Um CSV por área e o dicionario.md. Bom para outra IA ou para BI.']].map(([id, label, dica]) => ({ label, dica, pick: () => this.setState({ expFmt: id }),
        estilo: 'display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; padding: 11px 13px; border: 0; border-radius: 13px; text-align: left; font-family: inherit; cursor: pointer; ' + (id === expFmt ? 'background: rgba(232,97,26,0.12); box-shadow: inset 0 0 0 1.5px rgba(232,97,26,0.55)' : 'background: rgba(255,255,255,0.04)') })),
      periodos: [['30', '30 dias'], ['90', '90 dias'], ['tudo', 'Tudo']].map(([id, label]) => ({ label, pick: () => this.setState({ expPer: id }),
        estilo: 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (id === expPer ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85') })),
      abas: EXP_ABAS.map(([id, nome, cols, fixa]) => { const on = fixa || !expOff[id];
        return { nome: (expFmt === 'zip' ? (id === 'leia' ? 'dicionario.md' : id + '.csv') : nome), cols, on: String(on), trava: String(fixa),
          pick: () => { if (!fixa) this.setState({ expOff: { ...expOff, [id]: !expOff[id] } }); },
          caixa: 'width: 18px; height: 18px; flex: none; border-radius: 5px; display: flex; align-items: center; justify-content: center; ' + (on ? 'background: #E8611A' : 'box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.25)'), marca: on ? 'display: block' : 'display: none',
          estilo: 'display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 8px 10px; border: 0; border-radius: 10px; background: transparent; text-align: left; font-family: inherit; cursor: ' + (fixa ? 'default' : 'pointer') }; }),
      gerar: () => { const n = EXP_ABAS.filter(([id, , , fx]) => fx || !expOff[id]).length; const nome = 'arqdoor-painel-2026-12-07.' + (expFmt === 'zip' ? 'zip' : 'xlsx');
        this.setState({ expArqs: [[nome, expFmt === 'zip' ? '1,2 MB' : '2,1 MB', 'Rafael', 'agora', 'apaga em 14/12']].concat(expArqs), expAviso: 'Arquivo gerado com ' + (n - 1) + ' áreas, sem dados pessoais sensíveis. O download fica registrado no histórico da equipe.' }); },
      aviso: st.expAviso || '', temAviso: !!st.expAviso,
      arquivos: expArqs.map(([nome, tam, quem, quando, exp]) => ({ nome, meta: tam + ' · gerado por ' + quem + ' ' + quando + ' · ' + exp, baixar: () => this.setState({ expAviso: 'Baixando ' + nome + '. Na versão final, o arquivo sai do armazenamento com link que vale 10 minutos.' }) })),
    };
    // ---------- Atalhos e filtros ----------
    const repAbertosL = REPS.filter((r) => !r.feito).sort((a, b) => b.ord - a.ord); const repProntos = repAbertosL.filter((r) => r.conf === 'cliente' || r.conf === 'auto' || r.conf === 'pronta');
    const ATALHOS = [
      ['pedidos', 'Pedidos', 'M9 3h6v3H9zM6 5h12v16H6zM9 11h6M9 15h4', 'Todos os pedidos dos clientes'],
      ['propostas', 'Propostas', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', 'Da proposta gerada à obra finalizada'],
      ['repasses', 'Repasses', 'M4 7h13l-3-3M20 17H7l3 3', 'Fases aprovadas para repassar'],
      ['visitas', 'Visitas', 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', 'Início, meio e fim das visitas'],
      ['disputas', 'Disputas', 'M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8', 'Reclamações que viraram disputa: decidir e registrar'],
      ['analise', 'Análise com IA', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z', 'Pergunte à IA sobre os dados do painel e baixe tudo'],
      ['match', 'Match', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', 'Quem entra nas recomendações e o que o algoritmo fez em cada pedido'],
      // 10/12/2026: o que o profissional monta antes do contrato (leitura da equipe, GET /admin/negocios/...)
      ['rascunhos', 'Rascunhos', 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', 'Rascunhos em andamento: propostas que os profissionais estão montando com a IA'],
      ['links', 'Por link', 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7', 'Propostas por link: enviadas antes de existir contrato'],
    ];
    // Análise com IA: conversa da equipe com a IA sobre o painel, sem rota no backend. Só no exemplo.
    const atalhos = ATALHOS.filter((a) => EX || a[0] !== 'analise').map(([id, label, d, dica]) => { const on = st.aba === id; const nb = id === 'repasses' ? repProntos.length : id === 'disputas' ? dsPara : 0;
      return { label, d, dica, pick: () => this.setState({ aba: id }),
        badge: String(nb), badgeDica: nb + ' fases prontas para repassar', badgeEstilo: nb ? 'position: absolute; top: -7px; right: -7px; min-width: 24px; height: 24px; padding: 0 6px; box-sizing: border-box; border-radius: 999px; background: #E8611A; color: #FFFFFF; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 3px #0E0F10' : 'display: none',
        caixa: 'position: relative; width: 74px; height: 74px; border-radius: 20px; display: flex; align-items: center; justify-content: center; transition: background .2s ease; ' + (on ? 'background: #F3EFD9' : 'background: rgba(255,255,255,0.05)'),
        tinta: on ? '#141413' : '#B5B1AA', texto: 'font-size: 12.5px; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85') }; });
    const mkF = (chave, opcoes, lista, campo) => opcoes.map(([id, label]) => { const on = st[chave] === id; return { label, conta: String(id === 'todos' || id === 'todas' ? lista.length : lista.filter((x) => x[campo] === id).length), contaEstilo: conta(on), estilo: seg(on), pick: () => this.setState({ [chave]: id }) }; });
    let filtros = [], resumo = '';
    if (st.aba === 'pedidos') { filtros = mkF('fPed', [['todos', 'Todos']].concat(Object.keys(PST).filter((k) => EX || !['rascunho', 'propostas'].includes(k)).map((k) => [k, PST[k][0]])), PEDIDOS, 'st'); resumo = PEDIDOS.filter((p) => p.st === 'publicado' || p.st === 'propostas').length + ' pedidos abertos esperando proposta ou escolha'; }
    if (st.aba === 'propostas') { filtros = mkF('fProp', [['todos', 'Todas'], ['Chat', 'Chat'], ['Convite', 'Convite']], PROPS, 'via'); resumo = brl(PROPS.filter((k) => k.st === 'enviada' || k.st === 'assinada').reduce((t, k) => t + k.valor, 0)) + ' em propostas esperando o cliente'; }
    if (st.aba === 'repasses') { filtros = []; resumo = repProntos.length + ' prontas para repassar (' + brlC(repProntos.reduce((t, r) => t + r.valor, 0)) + ') · ' + repAbertosL.filter((r) => r.conf === 'esperando').length + ' esperando o cliente confirmar · ' + repAbertosL.filter((r) => r.conf === 'aguardando').length + ' pagas, aguardando a entrega'; }
    if (st.aba === 'disputas') { filtros = []; resumo = dsPara + (dsPara === 1 ? ' disputa para decidir' : ' disputas para decidir') + ' · ' + dsCont('partes') + ' entre as partes · ' + dsCont('pagarme') + ' esperando a Pagar.me'; }
    if (st.aba === 'analise') { filtros = []; resumo = 'Conversas da equipe com a IA e download dos dados do painel'; }
    if (st.aba === 'match') { filtros = []; resumo = 'Quem entra nas recomendações e o que o algoritmo fez em cada pedido'; }
    if (st.aba === 'visitas') { filtros = []; resumo = VISITAS.filter((v) => v.st === 'confirmada').length + ' visitas confirmadas · ' + VISITAS.filter((v) => v.st === 'pedida').length + ' esperando confirmação · ' + VISITAS.filter((v) => v.valor && v.st === 'realizada' && !(st.visRep || {})[v.id]).length + ' a repassar'; }
    if (!EX) {
      // Resumo só com o que veio do servidor; as listas vêm por página (os mais recentes primeiro).
      const mais = (n, tot) => (tot > n ? ' · mostrando os ' + n + ' mais recentes de ' + tot : '');
      const vazia = { pedidos: PEDIDOS, propostas: PROPS, repasses: REPS, visitas: VISITAS, disputas: DS_BASE }[st.aba];
      if (st.aba === 'pedidos') resumo = PEDIDOS.filter((p) => p.st === 'publicado').length + ' pedidos publicados' + mais(PEDIDOS.length, NR.totalPedidos);
      if (st.aba === 'propostas') { filtros = []; resumo = brl(PROPS.filter((k) => k.st === 'pendente').reduce((t, k) => t + k.valor, 0)) + ' em contratos pendentes · ' + PROPS.filter((k) => k.st === 'andamento').length + ' em andamento' + mais(PROPS.length, NR.totalPropostas); }
      if (st.aba === 'repasses') { const nx = repProntos.filter((r) => r.extra).length, nf = repProntos.length - nx;
        resumo = (nf || !nx ? nf + (nf === 1 ? ' fase pronta' : ' fases prontas') : '') + (nx ? (nf ? ' e ' : '') + nx + (nx === 1 ? ' serviço extra pago' : ' serviços extras pagos') : '') + ' para registrar o repasse (' + brlC(repProntos.reduce((t, r) => t + r.valor, 0)) + '). O repasse é feito na Pagar.me; aqui só se registra.' + (NR.repassesCortados ? ' A fila passa de 300 profissionais: a conta mostra só os 300 primeiros.' : ''); }
      if (st.aba === 'visitas') resumo = VISITAS.filter((v) => v.st === 'confirmada').length + ' confirmadas · ' + VISITAS.filter((v) => v.st === 'pedida').length + ' esperando confirmação · ' + NR.totalContestadas + (NR.totalContestadas === 1 ? ' contestada' : ' contestadas') + mais(VISITAS.length, NR.totalVisitas);
      if (vazia && !vazia.length && NR.carregando) resumo = 'Carregando do servidor…';
      if (NR.erro) resumo = 'Não foi possível carregar tudo do servidor: ' + NR.erro;
    }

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
    const menuDe = (chave, tipo, titulo, acoes) => !EX ? () => {} : (e) => { if (!e) return; if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation();
      const tem = !!(this.state.alertas || {})[chave];
      const alerta = tem ? ['Tirar o alerta', 'some da lista de alertas', D_ALERTA, () => { const a = { ...(this.state.alertas || {}) }; delete a[chave]; this.setState({ alertas: a, cmAviso: 'Alerta tirado: ' + titulo + '.' }); }, false]
        : ['Marcar como alerta', 'vai para as notificações da equipe', D_ALERTA, () => this.setState({ alertas: { ...(this.state.alertas || {}), [chave]: true }, cmAviso: 'Marcado como alerta (' + tipo + '): ' + titulo + '. Na versão final, isso entra nas notificações da equipe.' }), true];
      this.setState({ cm: { ...ondeNoQuadro(e), titulo, acoes: acoes.concat([null, alerta]) } }); };
    const CM = st.cm;
    const fecharCM = () => this.setState({ cm: null });
    const cm = CM ? { aberto: true, titulo: CM.titulo, fechar: fecharCM, fecharMenu: (e) => { if (e && e.preventDefault) e.preventDefault(); fecharCM(); },
      estilo: 'position: fixed; z-index: 61; left: ' + Math.max(8, Math.min(CM.x, CM.w - 276)) + 'px; top: ' + Math.max(8, Math.min(CM.y, CM.h - 24 - 46 * CM.acoes.length)) + 'px; width: 268px; box-sizing: border-box; padding: 6px; display: flex; flex-direction: column; border-radius: 16px; background: rgba(28,30,32,0.96); backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 18px 50px rgba(0,0,0,0.55)',
      itens: CM.acoes.map((a, i) => a ? { divisor: 'display: none', label: a[0], sub: a[1], d: a[2], tinta: a[4] ? '#F87171' : '#D9D5CE', subEstilo: a[1] ? 'font-size: 11px; font-weight: 500; color: #8F8B85' : 'display: none',
        estilo: 'display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 10px; border: 0; border-radius: 10px; background: transparent; font-family: inherit; text-align: left; cursor: pointer; font-size: 13px; font-weight: 600; color: ' + (a[4] ? '#FCA5A5' : '#EDEBE7'),
        pick: () => { this.setState({ cm: null }); if (a[3]) a[3](); } } : { divisor: 'display: block; height: 1px; margin: 5px 6px; background: rgba(255,255,255,0.08)', label: '', sub: '', d: '', tinta: 'transparent', subEstilo: 'display: none', estilo: 'display: none', pick: () => {} }) } : { aberto: false, itens: [] };
    const cmToast = { tem: !!st.cmAviso, texto: st.cmAviso || '', fechar: () => this.setState({ cmAviso: '' }) };
    const D_ABRIR = 'M14 3h7v7M10 14 21 3M21 14v7H3V3h7', D_PED = 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', D_PROP = 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5', D_CONV = 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', D_TEMPO = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', D_MATCH = 'M13 2 4 14h7l-1 8 9-12h-7z', D_COPIA = 'M8 8h12v12H8zM4 16V4h12';
    const pedidos = PEDIDOS.filter((p) => st.fPed === 'todos' || p.st === st.fPed).map((p) => ({ titulo: p.titulo, linha: [p.prof, p.cidade].filter(Boolean).join(' · ') || 'Sem cidade informada', cliente: p.cliente, st: PST[p.st][0], stEstilo: 'display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #D9D5CE', stPonto: ponto(PST[p.st][1]),
      propTxt: !EX ? (p.cham ? p.cham + (p.cham === 1 ? ' convite' : ' convites') : '-') : p.props ? p.props + (p.props === 1 ? ' proposta' : ' propostas') : '-', quando: p.quando, abrir: abrir(p.id), alertaEstilo: alertaEstilo('ped:' + p.id),
      menu: menuDe('ped:' + p.id, 'pedido', p.titulo, [['Abrir pedido', '', D_ABRIR, abrir(p.id)], ['Ver match e propostas', '', D_MATCH, () => this.setState({ aberto: p.id, pdAba: 'match' })], ['Ver conversas', '', D_CONV, () => this.setState({ aberto: p.id, pdAba: 'conversas' })], ['Ver linha do tempo', '', D_TEMPO, () => this.setState({ aberto: p.id, pdAba: 'tempo' })]]) }));
    const propsF = PROPS.filter((k) => st.fProp === 'todos' || k.via === st.fProp);
    // ícones iguais aos do app (src/components/fiel/icones.ts: convites e chat)
    const VIA_D = { Convite: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z', Chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', 'Pedido (match)': 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' };
    const colunas = Object.keys(KST).map((id) => { const [titulo, cor, d, sub] = KST[id]; const cs = propsF.filter((k) => k.st === id).sort((a, b) => ((b.extras || []).length ? 1 : 0) - ((a.extras || []).length ? 1 : 0));
      return { titulo, cor, d, sub, chip: chip(cor, 30), total: String(cs.length), vazioTxt: NR && NR.erros && NR.erros.propostas ? 'Não deu para ler: ' + NR.erros.propostas : 'Nenhuma proposta aqui.', vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: #6F6C67; text-align: center',
        cards: cs.map((k) => { const pago = k.grupos.filter((g) => g[2]).reduce((t, g) => t + g[1], 0); const parcial = id === 'assinada';
          return { alertaEstilo: alertaEstilo('prop:' + k.id), menu: menuDe('prop:' + k.id, 'proposta', k.titulo + ' · ' + k.pro, [['Abrir proposta', '', D_ABRIR, abrir(k.id)]].concat(k.pedido ? [['Abrir o pedido de origem', '', D_PED, () => this.setState({ aberto: k.pedido, pdAba: null })]] : []).concat([['Ver conversas', '', D_CONV, () => this.setState({ aberto: k.id, pmAba: 'conversas' })], ['Ver linha do tempo', '', D_TEMPO, () => this.setState({ aberto: k.id, pmAba: 'tempo' })]])),
            titulo: k.titulo, valor: brl(k.valor), partes: k.pro + ' → ' + k.cli, extraEstilo: (k.extras || []).length ? 'flex: none; display: inline-flex; color: #E8611A' : 'display: none', extraDica: (k.extras || []).map((e) => 'Cobrança extra: ' + e[0] + ' · ' + brl(e[1])).join(' | '), via: k.via, viaD: VIA_D[k.via] || '', viaEstilo: !VIA_D[k.via] ? 'display: none' : 'flex: none; width: 30px; height: 26px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; ' + (k.via === 'Chat' ? 'background: rgba(126,224,176,0.16); box-shadow: inset 0 0 0 1px rgba(126,224,176,0.3); color: #8FE8BC' : 'background: rgba(122,167,255,0.16); box-shadow: inset 0 0 0 1px rgba(122,167,255,0.3); color: #9DBEFF'), quando: k.quando, abrir: abrir(k.id),
            pagoLinhaEstilo: parcial ? 'display: flex; align-items: center; gap: 8px' : 'display: none', pagoBarra: 'display: block; height: 100%; width: ' + Math.round(pago / k.valor * 100) + '%; background: #F5B84B',
            pagoTxt: k.grupos.filter((g) => g[2]).length + ' de ' + k.grupos.length + ' pagos' }; }) }; });
    const CONF = { pronta: ['Pronta para registrar o repasse', '#7EE0B0'], cliente: ['Confirmado pelo cliente', '#7EE0B0'], auto: ['Aprovado sozinho: prazo venceu', '#7AA7FF'], esperando: ['Esperando o cliente confirmar', '#F5B84B'], aguardando: ['Pago · aguardando a entrega da fase', '#9CC7F0'] };
    const repFmt = (r) => { const [stx, cor] = CONF[r.conf]; const esp = r.conf === 'esperando', agu = r.conf === 'aguardando'; const pct = agu ? 0 : esp ? Math.min(100, Math.round((r.passados / r.prazoDias) * 100)) : 100;
      return { alertaEstilo: alertaEstilo('rep:' + r.id), menu: menuDe('rep:' + r.id, 'repasse', r.fase + ' · ' + r.pro, [['Abrir repasse', '', D_ABRIR, abrir(r.id)], ['Ver linha do tempo', '', D_TEMPO, () => this.setState({ aberto: r.id, rmAba: 'tempo', rmConf: false })]]),
        pag: r.pag, pagDica: r.pagDica || (r.pag === 'PU' ? 'Pagamento único' : 'Pagamento ' + r.pag.slice(1) + ' do contrato'), pro: r.pro, ph: r.ph, contrato: r.contrato, fase: r.fase, valor: brlC(r.valor), abrir: abrir(r.id), sigla: r.pro.split(' ').map((w) => w[0]).join('').slice(0, 2),
        fotoPerfil: r.fotoPerfil || null,
        foto: 'width: 40px; height: 40px; flex: none; border-radius: 999px; background: linear-gradient(135deg, rgba(232,97,26,0.35), rgba(122,167,255,0.25)); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; color: #F4F2EE',
        valorEstilo: 'font-size: 24px; font-weight: 700; letter-spacing: -0.01em; color: ' + (r.feito ? '#A9A59F' : esp || agu ? '#D9D5CE' : '#F4F2EE'),
        st: r.feito ? 'Repassado · ' + r.feito.replace('repassado ', '') : stx, stEstilo: 'display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 700; color: ' + (r.feito ? '#7EE0B0' : cor), stIcone: (esp || agu) && !r.feito ? 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' : 'M5 12.5l4.5 4.5L19 7',
        prazoLinhaEstilo: esp && !r.feito ? 'display: flex' : 'display: none', prazoBarra: 'display: block; height: 100%; width: ' + Math.max(4, pct) + '%; background: ' + (pct >= 100 ? '#F87171' : '#F5B84B'),
        prazo: r.prazoTxt ? r.prazoTxt : agu ? 'Pago ' + PAGO_EM[r.id] + ' · fase ainda não entregue; o prazo de ' + r.prazoDias + ' dias começa na entrega' : esp ? 'Entregue ' + r.entregue + ' · prazo de ' + r.prazoDias + ' dias, vence ' + r.vence : 'Entregue ' + r.entregue + ' · ' + (r.conf === 'cliente' ? 'confirmado ' : 'aprovado ') + r.confQuando + ' · prazo era de ' + r.prazoDias + ' dias',
        cardEstilo: 'display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 18px; font-family: inherit; text-align: left; cursor: pointer; color: #EDEBE7; ' + (r.feito ? 'background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); opacity: 0.8' : 'background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08)') }; };
    const repAbertos = repAbertosL.map(repFmt), repFeitosL = REPS.filter((r) => r.feito).sort((a, b) => b.ord - a.ord);
    const visF = VISITAS;
    const visCols = Object.keys(VST).map((id) => { const [titulo, cor, d, sub] = VST[id]; const cs = visF.filter((v) => v.col === id);
      return { titulo, cor, d, sub, chip: chip(cor, 30), total: String(cs.length), vazioTxt: NR && NR.erros && NR.erros.visitas ? 'Não deu para ler: ' + NR.erros.visitas : 'Nenhuma visita aqui.', vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: #6F6C67; text-align: center',
        cards: cs.map((v) => ({ marcaEstilo: alertaEstilo('vis:' + v.id), menu: menuDe('vis:' + v.id, 'visita', 'Visita · ' + v.quando, [['Abrir visita', '', D_ABRIR, abrir(v.id)]].concat((VIS_DET[v.id] || {}).ped ? [['Abrir o pedido', '', D_PED, () => this.setState({ aberto: VIS_DET[v.id].ped, pdAba: null })]] : []).concat((VIS_DET[v.id] || {}).prop ? [['Abrir a proposta', '', D_PROP, () => this.setState({ aberto: VIS_DET[v.id].prop, pmAba: null })]] : []).concat([['Ver linha do tempo', '', D_TEMPO, () => this.setState({ aberto: v.id, vmAba: 'tempo' })]])),
          quando: v.quando, partes: v.pro + ' e ' + v.cli, local: v.local + (id === 'arquivada' ? ' · ' + VST[v.st][0].toLowerCase() : ''), valor: v.valor ? brl(v.valor) : '', valorEstilo: v.valor ? 'flex: none; font-size: 13px; font-weight: 700; color: #EDEBE7' : 'display: none', alerta: { pedida: 'Pedida', confirmada: 'Confirmada', realizada: 'Realizada', cancelada: 'Cancelada', reclamacao: 'Reclamação' }[v.st] + (v.ev.length ? ' · ' + v.ev[v.ev.length - 1][0] : v.alerta ? ' · ' + v.alerta : ''), alertaEstilo: 'font-size: 11.5px; font-weight: 600; color: #8F8B85', abrir: abrir(v.id) })) }; });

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
      // o passo a passo do convite só com os dados dele (lote 2, E8, igual ao Perfil)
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
      const anexos = (() => { const PDF = 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', FOTO = 'M4 6h16v12H4zM8 13l3-3 5 5M15 10h.01', ADT = 'M12 5v14M5 12h14', REC = 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6';
        // contrato real: só o que o servidor diz que existe (o documento assinado); nada de foto ou comprovante inventado
        if (P.real) { const R = P.documento && P.documento.signed ? [['Contrato assinado', 'aceite do cliente ' + (P.assinadaEm || '-'), PDF, '#7EE0B0']] : [];
          return R.map(([nome, meta, d, cor]) => ({ nome, meta, d, cor, chip: 'width: 32px; height: 32px; flex: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(cor, 0.12),
            // lote 4: abre direto as ações do contrato, onde está o arquivo (antes só avisava "painel antigo")
            abrir: () => (P.real.donoId && !painel.revisor ? painel.abrirAntigo({ tipo: 'contrato', donoId: Number(P.real.donoId), contratoId: Number(P.real.id) }) : set({ pmAviso: 'O arquivo do contrato fica nas ações do contrato, que só o dono abre.' })) })); }
        const L = [['Proposta em PDF', 'gerada ' + P.quando + ' · 2 páginas', PDF, '#B5B1AA']];
        if (P.st === 'gerada') L.push(['Fotos do local', '3 fotos que o profissional anexou', FOTO, '#7AA7FF']);
        else L.push(['Fotos do local', '4 fotos que o cliente mandou no pedido', FOTO, '#7AA7FF']);
        if (P.st === 'assinada' || P.st === 'paga' || P.st === 'finalizada') L.unshift(['Contrato assinado', 'aceite do cliente ' + P.quando + ' · PDF com hash', PDF, '#7EE0B0']);
        if (P.st === 'paga' || P.st === 'finalizada' || P.grupos.some((g) => g[2])) L.push(['Comprovante do pagamento', 'Pagar.me · ' + P.grupos.filter((g) => g[2]).length + ' de ' + P.grupos.length + (P.grupos.length === 1 ? ' pagamento' : ' pagamentos'), REC, '#F5B84B']);
        (P.extras || []).forEach(([nome, v, quem, q]) => L.push(['Aditivo: ' + nome, brl0(v) + ' · pedido por ' + quem + ' em ' + q, ADT, '#E8611A']));
        return L.map(([nome, meta, d, cor]) => ({ nome, meta, d, cor, chip: 'width: 32px; height: 32px; flex: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(cor, 0.12),
          abrir: () => set({ pmAviso: 'Abrindo ' + nome.toLowerCase() + '. Na versão final, o arquivo abre numa aba nova, direto do armazenamento.' }) })); })();
      return {
        antPode: !!(P.real && P.real.donoId) && !painel.revisor, antAbrir: () => P.real && painel.abrirAntigo({ tipo: 'contrato', donoId: Number(P.real.donoId), contratoId: Number(P.real.id) }), antTexto: P.real ? 'Cancelar, reembolsar e outras ações com dinheiro ficam nas ações do contrato.' : 'Proposta de exemplo do protótipo. As ações de contrato abrem pelo perfil da pessoa, na proposta, aba Ações.',
        aberto: true, fechar: ctx.fechar, titulo: P.titulo, sub: P.pro + ' → ' + P.cli + ' · ' + (P.via === 'Não enviada' ? 'não enviada' : 'via ' + P.via) + ' · ' + P.quando,
        ocultaEstilo: oculta ? seloP('#F87171') : 'display: none', aviso: st.pmAviso || '',
        abas: ABAS.map(([id, label, d, n]) => { const on = id === aba; return { label, d, on: String(on), pick: () => set({ pmAba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #EDEBE7') : 'display: none' }; }),
        emGeral: aba === 'geral', emTempo: aba === 'tempo', emConversas: aba === 'conversas', emMatch: aba === 'match', emAcoes: aba === 'acoes',
        anexos, anxSub: anexos.length + (anexos.length === 1 ? ' arquivo' : ' arquivos') + (P.st === 'assinada' || P.st === 'paga' || P.st === 'finalizada' ? ' · contrato assinado' : ' · contrato ainda não assinado'),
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
          aberta: false, alternar: () => set({ ncv: [tipo, titulo, sub, msgs, esquerda] }), seta: 'font-size: 18px; color: #8F8B85',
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
      // pedido real: o estado vem do servidor (admin_hidden, inativado_em); as ações gravam pela API (ctx.real)
      const R = ctx.real || null;
      const oculto = R ? !!P.oculto : !!over.oculto, ocultoEm = R ? P.ocultoEm : over.ocultoEm;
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
        { id: 'ocultar', titulo: oculto ? 'Mostrar o pedido de novo' : 'Ocultar o pedido', texto: oculto ? 'Oculto desde ' + (ocultoEm || '-') + '. Os profissionais não veem; a cliente continua vendo.' : 'Some do match e da busca dos profissionais. A cliente continua vendo o pedido dela.', botao: oculto ? 'Mostrar' : 'Ocultar', perigo: !oculto, ok: stAtual !== 'rascunho', trava: 'Rascunho ainda não aparece para ninguém',
          faz: (m, q) => R ? R.ocultar(!oculto, m) : salvaOver({ oculto: !oculto, ocultoEm: q, novoLog: [q, (oculto ? 'Pedido voltou a aparecer no match. Motivo: ' : 'Pedido ocultado do match. Motivo: ') + m] }, oculto ? 'Pedido visível de novo.' : 'Pedido ocultado.') },
        { id: 'encerrar', titulo: encerrado ? 'Reabrir o pedido' : 'Encerrar o pedido', texto: encerrado ? 'Volta a receber propostas e a aparecer no match.' : 'Fica inativado: para de receber propostas. As propostas que já chegaram continuam na conversa.', botao: encerrado ? 'Reabrir' : 'Encerrar', perigo: !encerrado, ok: stAtual !== 'rascunho' && stAtual !== 'fechado', trava: stAtual === 'fechado' ? 'Pedido fechado: já virou contrato' : 'Rascunho ainda não foi publicado',
          faz: (m, q) => R ? (encerrado ? R.reativar(m) : R.inativar(m)) : salvaOver({ encerrado: !encerrado, novoLog: [q, (encerrado ? 'Pedido reaberto pela equipe. Motivo: ' : 'Pedido encerrado pela equipe. Motivo: ') + m] }, encerrado ? 'Pedido reaberto.' : 'Pedido encerrado.') },
        { id: 'apagar', titulo: over.apagado ? 'Pedido apagado' : 'Apagar o pedido em definitivo', texto: over.apagado ? 'Apagado em ' + over.apagadoEm + '. Fica só o registro no histórico da equipe.' : 'Some para todo mundo, inclusive para a cliente, e não dá para desfazer. Use para spam, teste ou pedido duplicado. Para tirar do ar sem apagar, use Ocultar ou Encerrar.', botao: 'Apagar de vez', perigo: true, ok: stAtual !== 'fechado' && !over.apagado, trava: over.apagado ? 'Já apagado' : 'Pedido fechado: virou contrato e não pode ser apagado',
          faz: (m, q) => R ? R.apagar(m) : salvaOver({ apagado: true, apagadoEm: q, novoLog: [q, 'Pedido apagado em definitivo pela equipe. Motivo: ' + m] }, 'Pedido apagado em definitivo.') },
      ];
      return {
        aberto: true, fechar: ctx.fechar, titulo: P.titulo, sub: [P.cliente, P.cidade, P.prof, 'publicado ' + (P.publicadoEm || '-')].filter(Boolean).join(' · '),
        ocultoEstilo: oculto ? seloP('#F87171') : 'display: none', aviso: st.pdAviso || '',
        abas: ABAS.map(([id, label, d, n]) => { const on = id === aba; return { label, d, on: String(on), pick: () => set({ pdAba: id }), conta: n ? String(n) : '', tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA'),
          contaEstilo: n ? 'position: absolute; top: -7px; right: -11px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; ' + (on ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.14); color: #D9D5CE') : 'display: none' }; }),
        emGeral: aba === 'geral', emTempo: aba === 'tempo', emConversas: aba === 'conversas', emMatch: aba === 'match', emAcoes: aba === 'acoes',
        rotulo: ST_APP[stAtual][0], rotuloEstilo: 'font-size: 16px; font-weight: 800; color: ' + ST_APP[stAtual][1],
        rotuloSub: stAtual === 'inativo' ? (over.encerrado || P.inativadoPor === 'equipe' ? 'encerrado pela equipe' : P.inativadoPor === 'inatividade' ? 'inativado por falta de atividade' : 'a cliente inativou') : stAtual === 'rascunho' ? 'ainda não publicado' : 'desde ' + (P.quando || '-'),
        pretende: P.pretende ? brl0(P.pretende) : 'Não informou', nPropostas: String(nProps), nPropSub: nProps ? 'de ' + match.filter((m) => m.escolhido).length + ' profissionais chamados' : 'nenhuma ainda',
        sugeridos: String(P.sug + (over.rodadas || 0) * 3), sugSub: P.cham + (Number(P.cham) === 1 ? ' chamado' : ' chamados') + ' pelo cliente' + (over.rodadas ? ' · +' + over.rodadas * 3 + ' do match rodado de novo' : ''),
        texto: P.texto, tags: [P.prof, P.cidade, P.quando ? 'publicado ' + P.quando : 'não publicado'].filter(Boolean).map((t) => ({ t })),
        passos,
        cliNome: P.cliente, cliSigla: P.cliente.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), cliSub: ['Cliente', P.cidade, 'toque na foto para abrir o perfil'].filter(Boolean).join(' · '), cliHref: ctx.clienteHref || '#',
        eventos: eventos.map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? seloP('#F5B84B') : 'display: none', linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
        conversas: conversas.map(([tipo, titulo, sub, msgs, esquerda], i) => { const ab = st.pdConv === i; return { titulo, sub, cor: KCP[tipo][0], d: KCP[tipo][1],
          chip: 'width: 34px; height: 34px; flex: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: ' + rgbaP(KCP[tipo][0], 0.12),
          aberta: false, alternar: () => set({ ncv: [tipo, titulo, sub, msgs, esquerda] }), seta: 'font-size: 18px; color: #8F8B85',
          msgs: msgs.map(([autor, h, texto]) => { const meu = autor === esquerda; const c = autor === 'IA' ? '#A57CF0' : meu ? '#F3EFD9' : '#7EE0B0';
            return { autor, hora: h, texto, linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 80%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
              bolha: 'padding: 9px 12px; border-radius: 13px; font-size: 13px; line-height: 1.45; color: #EDEBE7; background: ' + rgbaP(c, meu ? 0.06 : 0.12) }; }) }; }),
        semConversaEstilo: conversas.length ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        temMatch: match.length > 0, semMatchEstilo: match.length ? 'display: none' : 'display: block; padding: 18px 6px; font-size: 13px; color: #8F8B85',
        semMatch: stAtual === 'rascunho' ? 'Ainda é rascunho: o match só roda quando a cliente publica.' : 'O match ainda não sugeriu ninguém.',
        // Ofertas da equipe num pedido: routerAdmin.js:141-145 (candidatos, % do cartão, mensagem, editar, remover)
        of: (() => { const OR = ctx.ofReal || null;
          // real: ofertas e candidatos do servidor (GET /admin/demands/:id/ofertas e .../candidatos); nm guarda o user_id
          const L = OR ? OR.lista : (st.ofEq || {})[P.id] || (P.id === 'd1' ? [{ nm: 'Ana Prado', pct: '91', msg: 'Pedido de banheiro perto de você, com fotos e medidas. Vale olhar.', q: 'ontem 17:20' }] : []); const F = st.ofF && st.ofF.ped === P.id ? st.ofF : null;
          const setL = (l) => this.setState({ ofEq: { ...(st.ofEq || {}), [P.id]: l } }); const pctN = F ? Number(String(F.pct).replace(',', '.')) : NaN;
          const ok = F && F.nm && pctN >= 55 && pctN <= 98.5 && F.msg.trim().length >= 5 && F.msg.length <= 1000;
          const CAND = OR ? [] : ['Diego Ramos · Pedreiro · Jandira', 'Ana Prado · Gesso e drywall · São Paulo', 'Bruno Teixeira · Pintor · Guarulhos', 'Renata Costa · Pintora · Osasco', 'Marcos Lima · Eletricista · São Paulo', 'Heitor Campos · Encanador · Osasco'];
          return { form: !!F, abrirTxt: F ? 'Fechar' : '+ Nova oferta', abrirEstilo: 'flex: none; height: 32px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (F ? 'background: rgba(255,255,255,0.06); color: #D9D5CE' : 'background: #F3EFD9; color: #141413'),
            abrir: () => this.setState({ ofF: F ? null : { ped: P.id, nm: '', pct: '85', msg: '', ed: null, c: false } }),
            nm: F ? F.nm : '', pct: F ? F.pct : '', msg: F ? F.msg : '',
            cands: OR ? (F && F.ed != null && L[F.ed] ? [{ v: L[F.ed].nm, t: L[F.ed].nome }] : []).concat(OR.cands) : CAND.filter((t) => !L.some((o) => t.startsWith(o.nm)) || (F && F.ed != null && t.startsWith(F.nm))).map((t) => ({ v: t.split(' · ')[0], t })),
            escolhe: (e) => this.setState({ ofF: { ...F, nm: e && e.target ? e.target.value : '', c: false } }), digPct: (e) => this.setState({ ofF: { ...F, pct: e && e.target ? e.target.value : '', c: false } }), digMsg: (e) => this.setState({ ofF: { ...F, msg: e && e.target ? e.target.value : '', c: false } }),
            falta: !F ? '' : !F.nm ? 'Escolha o profissional.' : !(pctN >= 55 && pctN <= 98.5) ? 'A % vai de 55 a 98,5.' : F.msg.trim().length < 5 ? 'Escreva a mensagem.' : F.msg.length > 1000 ? 'Até 1.000 caracteres.' : F.c ? 'Ele recebe a oferta no app.' : '',
            salvarTxt: F && F.c ? 'Tem certeza? Sim, ' + (F.ed != null ? 'salvar' : 'oferecer') : F && F.ed != null ? 'Salvar oferta' : 'Oferecer',
            salvarEstilo: 'height: 36px; padding: 0 16px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
            salvar: !ok ? () => {} : !F.c ? () => this.setState({ ofF: { ...F, c: true } }) : OR ? () => { this.setState({ ofF: null }); OR.salvar(F.ed != null ? L[F.ed] : null, Number(F.nm), pctN, F.msg.trim()); } : () => { const novo = { nm: F.nm, pct: String(F.pct).replace('.', ','), msg: F.msg.trim(), q: 'agora' }; setL(F.ed != null ? L.map((o, j) => (j === F.ed ? novo : o)) : L.concat([novo])); this.setState({ ofF: null }); },
            lista: L.map((o, i) => { const c = st.ofRem === P.id + i; return { nome: o.nome || o.nm, pct: o.pct ? o.pct + '%' : '-', msg: o.msg, sub: o.sub || 'oferecida ' + o.q + ' pela equipe',
              editar: () => this.setState({ ofF: { ped: P.id, nm: o.nm, pct: o.pct, msg: o.msg, ed: i, c: false } }),
              remTxt: c ? 'Tem certeza? Remover' : 'Remover', remEstilo: 'height: 30px; padding: 0 12px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (c ? 'background: #F87171; color: #141413' : 'background: rgba(248,113,113,0.1); color: #FCA5A5'),
              remover: c ? () => { if (OR) { this.setState({ ofRem: null }); OR.remover(o); return; } setL(L.filter((x, j) => j !== i)); this.setState({ ofRem: null }); } : () => this.setState({ ofRem: P.id + i }) }; }),
            vazioEstilo: L.length ? 'display: none' : 'display: block; font-size: 12.5px; color: #8F8B85' }; })(),
        matchResumo: (() => { const m = ctx.match || []; const esc = m.filter((x) => x.escolhido).length, env = m.filter((x) => x.propId && x.enviada !== false).length; return m.length + ' sugeridos · ' + esc + (esc === 1 ? ' escolhido' : ' escolhidos') + ' pela cliente · ' + env + (env === 1 ? ' enviou' : ' enviaram') + ' proposta'; })(),
        match: (ctx.match || []).slice().sort((a, b) => (b.escolhido ? 2 : 0) + (b.propId ? 1 : 0) - (a.escolhido ? 2 : 0) - (a.propId ? 1 : 0)).map((m) => {
          const esta = m.propId && m.propId === P.propId;
          return { nome: m.nome, ...((o, ab) => ({ temOferta: !!o, ofertaAberta: !!o && ab, ofertaBotao: ab ? 'Fechar oferta' : 'Ver oferta', alternarOferta: () => set({ pdOferta: ab ? null : m.nome }), ofertaTexto: o ? o[0] : '', ofertaInfo: o ? 'Enviada ' + o[1] + ' · ' + o[0].length + ' de 1.000 caracteres · o cliente vê como "Mensagem de ' + m.nome.split(' ')[0] + '"' : '' }))(m.oferta, st.pdOferta === m.nome), sigla: m.nome.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
            sub: m.sub || (m.escolhido ? 'Sugerido pelo match · a cliente escolheu chamar' : 'Sugerido pelo match · a cliente não chamou'),
            nomeEstilo: 'font-size: 13.5px; font-weight: 700; color: ' + (esta ? '#F4B48F' : m.escolhido ? '#F4F2EE' : '#A9A59F'),
            foto: 'width: 34px; height: 34px; flex: none; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #F4F2EE; background: ' + (esta ? 'rgba(232,97,26,0.4)' : m.escolhido ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)'),
            esc: m.escolhido ? 'Escolhido pela cliente' : 'Não chamado', escEstilo: m.escolhido ? seloP('#7EE0B0') : seloP('#6F6C67'),
            prop: m.propId ? (m.enviada === false ? 'Proposta não enviada' : 'Enviou proposta') : m.escolhido ? 'Sem proposta' : '', propEstilo: m.propId ? seloP(m.enviada === false ? '#F5B84B' : '#7AA7FF') : m.escolhido ? seloP('#8F8B85') : 'display: none',
            valor: m.propId ? m.valor : '-', valorEstilo: 'flex: none; min-width: 78px; text-align: right; font-size: 14px; font-weight: 800; color: ' + (m.propId ? '#F4F2EE' : '#55524E'),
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

    // ---------- Modal ----------
    const id = st.aberto; let md = {};
    const base = { textoEstilo: 'display: none', listaEstilo: 'display: none', lista: [], infos: [], texto: '' };
    const KP0 = PROPS.find((x) => x.id === id);
    const KP = KP0 && KP0.real ? (() => { const k = contratoParaModal(this, KP0.real.donoId, KP0, KP0.real.id); return { ...k, st: KP0.st, stModal: k.ticketId ? k.st : null, titulo: KP0.titulo, quando: KP0.quando }; })() : KP0;
    const PD = PEDIDOS.find((x) => x.id === id), RP = REPS.find((x) => x.id === id), VS = VISITAS.find((x) => x.id === id);
    if (PD) { const cor = PST[PD.st][1]; const props = PROPS.filter((k) => k.pedido === PD.id);
      md = { ...base, titulo: PD.titulo, sub: PD.cliente + ' · ' + PD.cidade + ' · ' + PD.prof, st: PST[PD.st][0], stEstilo: selo(cor), chip: chip(cor, 42), cor, d: ATALHOS[0][2],
        texto: PD.texto, textoEstilo: 'margin: 0; font-size: 13.5px; line-height: 1.55; color: #D9D5CE',
        infos: [{ l: 'Cliente pretende pagar', v: PD.pretende ? brl(PD.pretende) : 'não informou' }, { l: 'Sugeridos pelo match', v: PD.sug + ' · ' + PD.cham + ' chamados' }, { l: 'Propostas', v: String(PD.props) }],
        listaTitulo: 'Propostas recebidas', listaEstilo: props.length ? 'display: flex; flex-direction: column; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' : 'display: none',
        lista: props.map((k) => ({ nome: k.pro, sub: k.titulo + ' · ' + k.via, valor: brl(k.valor), st: KST[k.st][0], stEstilo: selo(KST[k.st][1]) })), eventos: linhaTempo(PD.ev, cor) }; }
    const EXTRA_P = !EX ? {} : {
      k1: { enviadaEm: 'hoje 11:40' }, k2: { enviadaEm: 'hoje 10:55' }, k9: { enviadaEm: '29/11 16:00' },
      k4: { enviadaEm: '04/12 16:02', convite: { link: '04/12 16:02', nota: 'Ninguém abriu o link ainda. Se ninguém abrir em 15 dias, a proposta caduca.' } },
      k5: { enviadaEm: '01/12 09:05', assinadaEm: '02/12 13:20', faseSt: ['execucao', 'naoiniciada'], convite: { link: '01/12 09:05', aberto: '01/12 19:40', cadastro: '02/12 13:02', assinada: '02/12 13:20', nota: 'Casa paga em 03/12. O grupo Jardim ainda não foi pago: se passar 30 dias, o contrato entra em espera.' } },
      k6: { enviadaEm: '02/12 18:22', assinadaEm: '04/12 10:01', pagaEm: '04/12 10:05', faseSt: ['concluida', 'execucao'] },
      k7: { enviadaEm: '24/11', assinadaEm: '25/11', pagaEm: '25/11 09:00', faseSt: ['concluida', 'disputa', 'naoiniciada'] },
      k8: { enviadaEm: '19/11', assinadaEm: '20/11', pagaEm: '20/11 10:00' },
    };
    const CONVS = !EX ? {} : {
      k1: [['ia', 'IA de proposta · Diego Ramos', 'hoje 11:02 · gerou esta proposta', [['Diego Ramos', '11:02', 'Reforma do banheiro da Rita, 6 m²: piso, revestimento, louças e box'], ['IA', '11:03', 'Entendi: reforma completa de banheiro de 6 m². Quais fases você faria, na ordem?'], ['Diego Ramos', '11:06', 'Demolição, piso e revestimento, louças e box'], ['IA', '11:08', 'Pronto: 3 fases, R$ 9.400 em um pagamento. Quer enviar no chat do pedido?']], 'Diego Ramos'],
        ['normal', 'Chat · Rita Gomes e Diego Ramos', 'hoje 13:04 · em negociação', [['Rita Gomes', '12:51', 'Oi, consegue vir ver o banheiro amanhã?'], ['Diego Ramos', '12:58', 'Consigo sim, de manhã. A proposta já está no chat.'], ['Rita Gomes', '13:04', 'Fechado, obrigada!']], 'Rita Gomes']],
      k3: [['ia', 'IA de proposta · Lucas Vieira', '05/12 21:10 · travou no anexo do PDF', [['Lucas Vieira', '21:02', 'Armário em L, 4 m, com torre quente. Fabricação e instalação separadas'], ['IA', '21:05', 'Montei 3 fases em 2 pagamentos: Fabricação R$ 7.000 e Instalação R$ 4.800'], ['Lucas Vieira', '21:09', 'Anexa o projeto em PDF'], ['IA', '21:10', 'Não consegui anexar o arquivo. Tente de novo em instantes.']], 'Lucas Vieira']],
      k6: [['normal', 'Chat · Cliente exemplo e Bruno Teixeira', '04/12 10:01 · aceitou', [['Bruno Teixeira', '02/12 18:22', 'Mandei a proposta, com a tinta por sua conta'], ['Cliente exemplo', '04/12 09:58', 'Perfeito, vou aceitar agora']], 'Cliente exemplo']],
      k7: [['normal', 'Chat · Rita Gomes e Bruno Teixeira', '06/12 06:00 · reclamação aberta', [['Rita Gomes', '05/12 20:10', 'A segunda demão ficou manchada perto da janela'], ['Bruno Teixeira', '05/12 21:30', 'Vou ver isso, mas ficou dentro do combinado']], 'Rita Gomes']],
    };
    CONVS.k9 = [['normal', 'Chat · Rita Gomes e Otávio Reis', '29/11 16:20 · sem resposta', [['Otávio Reis', '29/11 16:00', 'Mandei a proposta: troca das telhas quebradas e limpeza da calha'], ['Rita Gomes', '29/11 16:20', 'Vou ver com meu marido e te aviso']], 'Rita Gomes']];
    CONVS.k2 = CONVS.k2 || [['normal', 'Chat · Rita Gomes e Ana Prado', 'hoje 10:58 · em negociação', [['Ana Prado', '10:55', 'Mandei a proposta com o revestimento incluso'], ['Rita Gomes', '10:58', 'Obrigada! Vou comparar e te falo']], 'Rita Gomes']];
    const RESUMO_IA = !EX ? {} : {
      d3: { resumo: [['Escopo', 'quadro de energia novo'], ['Sintoma', 'disjuntor desarma com chuveiro e forno ligados juntos'], ['Imóvel', 'casa térrea em Barueri']], paraOMatch: 'Eletricistas que atendem Barueri; a cliente chamou só o primeiro.', destaque: 'O disjuntor desarma com chuveiro e forno juntos: pode ser quadro subdimensionado, risco elétrico.' },
      d4: { resumo: [['Escopo', 'parede de drywall na sala'], ['Falta', 'medidas e tipo de placa']], paraOMatch: '', destaque: 'Ainda em rascunho: falta a medida da parede e o tipo de placa.' },
      d1: { resumo: [['Escopo', 'troca de piso e revestimento, box novo e louças'], ['Medidas', 'banheiro social de cerca de 5 m²'], ['Quando', 'obra liberada de segunda a sábado'], ['A confirmar na visita', 'estado do contrapiso e da impermeabilização']], paraOMatch: 'Pedreiros e azulejistas com obra de banheiro feita e boa nota, atendendo em São Paulo; os três primeiros têm mais encaixe por já terem fases aprovadas nesse tipo de serviço.', destaque: 'Pretende pagar cerca de R$ 9 mil e quer a obra de segunda a sábado; a impermeabilização só se confirma na visita.' },
      d2: { resumo: [['Escopo', 'pintura interna de paredes e teto'], ['Medidas', 'apartamento de 2 quartos'], ['Material', 'a cliente já tem a tinta']], paraOMatch: 'Pintores com raio de atendimento que cobre Osasco e agenda livre na semana.', destaque: 'A cliente já tem a tinta: a proposta deve cobrar só a mão de obra.' },
      d5: { resumo: [['Escopo', 'achar e consertar a goteira em cima da cozinha'], ['Quando', 'apareceu depois da chuva de domingo'], ['A confirmar na visita', 'telhas quebradas ou calha entupida']], paraOMatch: 'Telhadistas que atendem a zona sul de São Paulo e podem ir ainda esta semana.', destaque: 'Goteira em cima da cozinha desde a chuva de domingo; ela quer alguém ainda esta semana.' },
      d6: { resumo: [['Escopo', 'armário planejado de cozinha em L com torre quente'], ['Medidas', '4 m lineares'], ['A confirmar na visita', 'medidas finais e pontos de elétrica da torre']], paraOMatch: 'Marceneiros de planejados que atendem Osasco; todos os sugeridos foram chamados.', destaque: 'Cozinha em L com torre quente: precisa conferir os pontos de elétrica antes de fabricar.' },
    };
    const NOMES_MATCH = !EX ? [] : ['Profissional exemplo', 'Paulo Mendes', 'Sérgio Alves', 'Tatiane Luz', 'Otávio Reis', 'Vera Campos'];
    // Ofertas (convite do profissional ao pedido): o texto que ele manda ao cliente, de 10 a 1.000 caracteres (app: pedidos.tsx)
    const OFERTAS = !EX ? {} : {
      'd1|Diego Ramos': ['Oi, Rita! Sou pedreiro há 12 anos e faço banheiro completo: demolição, contrapiso, impermeabilização, revestimento e louças. Posso visitar amanhã de manhã para medir e ver o contrapiso. Trabalho de segunda a sábado e deixo tudo limpo no fim do dia.', 'hoje 09:40'],
      'd1|Ana Prado': ['Olá! Sou azulejista e já reformei mais de 30 banheiros em São Paulo. Incluo o revestimento no orçamento e mostro fotos de obras parecidas. Consigo começar na semana que vem.', 'hoje 09:31'],
      'd5|Otávio Reis': ['Boa tarde! Trabalho com telhado há 15 anos. Goteira em cima da cozinha costuma ser telha quebrada ou calha entupida; levo telhas na visita e, se for simples, já resolvo no mesmo dia.', '27/11 10:05'],
      'd2|Bruno Teixeira': ['Olá! Sou pintor, atendo Osasco e tenho agenda nesta semana. Como você já tem a tinta, cobro só a mão de obra e protejo os móveis com lona.', '02/12 15:10'],
      'd6|Lucas Vieira': ['Oi! Faço planejados sob medida há 8 anos. Para a torre quente, preciso conferir os pontos de elétrica na visita antes de fechar o projeto. Mando o 3D em até 2 dias.', '05/12 11:02'],
    };
    const matchDe = (k) => { const ped = PEDIDOS.find((d) => d.id === k.pedido); if (!ped) return { pedido: null, match: [] };
      const ps = PROPS.filter((x) => x.pedido === ped.id); const semResp = Math.max(0, ped.cham - ps.length), naoCham = Math.max(0, ped.sug - ped.cham); let n = 0;
      const match = ps.map((x) => ({ nome: x.pro, oferta: OFERTAS[ped.id + '|' + x.pro], escolhido: true, propId: x.id, enviada: x.st !== 'gerada', valor: brl(x.valor), st: KST[x.st][0], cor: KST[x.st][1] }))
        .concat(Array.from({ length: semResp }, () => ({ nome: NOMES_MATCH[n++], escolhido: true })))
        .concat(Array.from({ length: naoCham }, () => ({ nome: NOMES_MATCH[n++], escolhido: false })));
      return { pedido: { titulo: ped.titulo, cliente: ped.cliente, cidade: ped.cidade, sug: ped.sug, cham: ped.cham, props: ped.props, ...(RESUMO_IA[ped.id] || { resumo: [['Pedido', ped.texto]] }) }, match }; };
    const mtc = KP ? matchDe(KP) : { pedido: null, match: [] };
    // Conversa do contrato real (GET /admin/conversations/:id/messages), no formato das conversas do protótipo.
    const convDoContrato = (k) => { const M = mensagensDaConversa(this, k.convId); if (M.carregando) return ['normal', 'Chat · ' + k.cli + ' e ' + k.pro, 'carregando as mensagens', [], k.cli];
      if (M.erro) return ['normal', 'Chat · ' + k.cli + ' e ' + k.pro, 'não deu para ler: ' + M.erro, [], k.cli];
      return ['normal', 'Chat · ' + (M.nomes.join(' e ') || k.cli + ' e ' + k.pro), M.msgs.length + ' mensagens', M.msgs, M.esquerda || k.cli]; };
    const limpaPM = { pmAba: null, pmAcao: null, pmFase: null, pmMot: '', pmConf: false, pmOc: null, pmOcMot: '', pmOcConf: false, pmAviso: '', pmConv: null };
    // o modal fala na língua do protótipo (enviada, assinada, paga, finalizada): o contrato real leva o estado calculado em dados/detalhes.ts
    const pm = montaPM(KP ? { ...KP, ...(KP.real ? { st: KP.stModal || 'enviada' } : {}), ...(EXTRA_P[KP.id] || {}) } : null, { st, set: (x) => this.setState(x),
      fechar: () => this.setState({ aberto: null, ...limpaPM }),
      conversas: KP ? (CONVS[KP.id] || []) : [], pedido: mtc.pedido, match: mtc.match,
      abrirProposta: (pid) => this.setState({ aberto: pid, ...limpaPM }), verPedido: KP && KP.pedido ? () => this.setState({ aberto: KP.pedido, ...limpaPM, pdAba: null, pdAc: null, pdAviso: '' }) : null, clienteHref: KP && KP.real ? (KP.cliId ? 'Cliente.dc.html?id=' + KP.cliId : 'Pessoas.dc.html') : KP && KP.cli === 'Rita Gomes' ? 'Cliente.dc.html' : 'Pessoas.dc.html',
      ...(KP && KP.real ? { mudarFase: (stepId, para, motivo) => mudarFase(stepId, para, motivo, KP.real.donoId), conversas: KP.convId ? [convDoContrato(KP)].filter(Boolean) : [] } : {}) });
    const IA_PED = !EX ? {} : {
      d1: ['ia', 'IA de pedido · Rita Gomes', 'hoje 08:58 · montou este pedido', [['Rita Gomes', '08:50', 'Quero reformar o banheiro social'], ['IA', '08:51', 'Vamos montar juntas. O que você quer trocar: piso, revestimento, louças, box?'], ['Rita Gomes', '08:54', 'Tudo isso. É um banheiro pequeno, uns 5 m²'], ['IA', '08:55', 'Quanto você pretende gastar? Só a equipe vê; os profissionais não.'], ['Rita Gomes', '08:56', 'Uns 9 mil'], ['IA', '08:58', 'Pronto: pedido montado. Quer publicar?']], 'Rita Gomes'],
      d5: ['ia', 'IA de pedido · Rita Gomes', '27/11 08:02 · montou este pedido', [['Rita Gomes', '27/11 07:55', 'Tem uma goteira em cima da cozinha'], ['IA', '27/11 07:56', 'Desde quando? Apareceu depois de chuva forte?'], ['Rita Gomes', '27/11 07:58', 'Desde a chuva de domingo'], ['IA', '27/11 08:02', 'Pronto: pedido para telhadista montado. Quer publicar?']], 'Rita Gomes'],
      d7: ['ia', 'IA de pedido · Rita Gomes', '04/12 19:09 · não concluiu', [['Rita Gomes', '19:00', 'Quero instalar um ar-condicionado no quarto'], ['IA', '19:01', 'Qual a potência? Se não souber, me diga o tamanho do quarto.'], ['Rita Gomes', '19:05', '12 mil BTUs, já comprei'], ['IA', '19:09', 'Já existe um ponto elétrico exclusivo para o aparelho?']], 'Rita Gomes'],
    };
    const EXTRA_D = !EX ? {} : { d1: { montadoEm: 'hoje 08:58', publicadoEm: 'hoje 09:12', propostaEm: 'hoje 10:55' }, d2: { publicadoEm: '02/12 14:00', propostaEm: '02/12 18:22', fechadoEm: '04/12 10:05' }, d3: { publicadoEm: 'ontem 20:31' }, d5: { montadoEm: '27/11 08:02', publicadoEm: '27/11 08:10', propostaEm: '29/11 16:00' }, d6: { publicadoEm: '05/12 10:20', propostaEm: '05/12 19:44' } };
    const matchPed = (pid) => { const ps = PROPS.filter((x) => x.pedido === pid); return ps.length ? matchDe(ps[0]) : (() => { const ped = PEDIDOS.find((d) => d.id === pid); let n = 0;
      return { pedido: { titulo: ped.titulo, cliente: ped.cliente, cidade: ped.cidade, sug: ped.sug, cham: ped.cham, props: 0, ...(RESUMO_IA[ped.id] || { resumo: [] }) }, match: Array.from({ length: ped.cham }, () => ({ nome: NOMES_MATCH[n++], escolhido: true })).concat(Array.from({ length: Math.max(0, ped.sug - ped.cham) }, () => ({ nome: NOMES_MATCH[n++], escolhido: false }))) }; })(); };
    const limpaPD = { pdAba: null, pdAc: null, pdMot: '', pdConf: false, pdAviso: '', pdConv: null };
    // Pedido real: match, ofertas e resumo do servidor (dados/detalhes.ts); ações pela API, sem nada de dinheiro.
    const PDR = !EX && PD && PD.real ? pedidoDetalhe(this, PD.real.id) : null;
    const pdReal = PDR ? (() => { const A = acoesDoPedido(PD.real.id, PD.real.donoId);
      const rodar = (feito, aviso, depois) => { this.setState({ pdAviso: 'Salvando…' }); feito.then(() => { this.setState({ pdAviso: aviso }); if (depois) depois(); }, (er) => this.setState({ pdAviso: 'Não deu para salvar: ' + errTxt(er) })); };
      const cands = candidatosDaOferta(this, PD.real.id).map((c) => ({ v: String(c.user_id), t: [c.nome || 'Profissional', c.profissao, (c.cidades || [])[0]].filter(Boolean).join(' · ') }));
      return {
        real: {
          ocultar: (ocultar, m) => rodar(A.ocultar(ocultar, m), ocultar ? 'Pedido ocultado.' : 'Pedido visível de novo.'),
          inativar: (m) => rodar(A.inativar(m), 'Pedido encerrado.'),
          reativar: () => rodar(A.reativar(), 'Pedido reaberto.'),
          apagar: (m) => rodar(A.apagar(m), 'Pedido apagado em definitivo.', () => this.setState({ aberto: null, ...limpaPD })),
        },
        ofReal: {
          lista: (PDR.ofertas || []).map((o) => ({ id: o.id, nm: String(o.profissional?.user_id ?? ''), nome: o.profissional?.nome || 'Profissional',
            pct: o.compatibilidade == null ? '' : String(o.compatibilidade).replace('.', ','), msg: o.mensagem || '',
            sub: [o.enviada_em ? 'oferecida ' + fmt.dataHora(o.enviada_em) : '', o.compatibilidade_do_algoritmo ? '% do algoritmo' : '', o.arquivada ? 'a cliente arquivou' : ''].filter(Boolean).join(' · ') })),
          cands,
          salvar: (antiga, uid, pct, msg) => rodar(antiga ? A.mudarOferta(antiga.id, pct, msg) : A.criarOferta(uid, pct, msg), antiga ? 'Oferta salva.' : 'Oferta enviada ao profissional.'),
          remover: (o) => rodar(A.removerOferta(o.id), 'Oferta removida.'),
        },
      }; })() : null;
    const pdMt = PDR ? { pedido: { resumo: PDR.resumo, paraOMatch: '', destaque: '' }, match: PDR.match } : PD ? matchPed(PD.id) : { pedido: null, match: [] };
    const pd = montaPD(PDR ? { ...PD, sug: PDR.sugeridos, cham: PDR.chamados, prof: (PDR.profs || []).join(', '), carregando: PDR.carregando } : PD ? { ...PD, ...(EXTRA_D[PD.id] || {}) } : null, { st, set: (x) => this.setState(x),
      ...(pdReal || {}),
      fechar: () => this.setState({ aberto: null, ...limpaPD }),
      conversas: PD ? [IA_PED[PD.id]].filter(Boolean).concat(PROPS.filter((k) => k.pedido === PD.id).map((k) => (CONVS[k.id] || []).find((c) => c[0] === 'normal')).filter(Boolean)) : [],
      pedido: pdMt.pedido, match: pdMt.match, clienteHref: PD && PD.real ? (PD.real.donoId ? 'Cliente.dc.html?id=' + PD.real.donoId : 'Pessoas.dc.html') : PD && PD.cliente === 'Rita Gomes' ? 'Cliente.dc.html' : 'Pessoas.dc.html',
      abrirProposta: PDR ? null : (pid) => this.setState({ aberto: pid, ...limpaPD, ...limpaPM }) });
    if (KP) { const cor = KST[KP.st][1]; const taxa = taxaDe(KP.valor);
      md = { ...base, titulo: KP.titulo, sub: KP.pro + ' → ' + KP.cli + ' · ' + KP.via, st: KST[KP.st][0], stEstilo: selo(cor), chip: chip(cor, 42), cor, d: KST[KP.st][2],
        infos: [{ l: 'Valor' + ((KP.extras || []).some((e) => situacaoDoExtra(e).conta) ? ' (com extra)' : ''), v: brl(KP.valor + (KP.extras || []).filter((e) => situacaoDoExtra(e).conta).reduce((t, e) => t + e[1], 0)) }, { l: 'Taxa ArqDoor (5%, piso R$ 25)', v: brl(taxa) }, { l: 'Grupos de pagamento', v: KP.grupos.filter((g) => g[2]).length + ' de ' + KP.grupos.length + ' pagos' }],
        listaTitulo: 'Fases e grupos', listaEstilo: 'display: flex; flex-direction: column; padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)',
        lista: (KP.extras || []).map((x) => { const S = situacaoDoExtra(x); return { nome: '+ Serviço extra · ' + x[0], sub: S.sub, valor: brl(x[1]), st: x[4] ? S.st : 'Extra', stEstilo: selo(x[4] ? (x[4].repassado ? '#7EE0B0' : x[4].pago ? '#F5B84B' : '#8F8B85') : '#E8611A') }; }).concat(KP.grupos.map(([g, v, pago]) => ({ nome: 'Grupo · ' + g, sub: 'pagamento de uma vez', valor: brl(v), st: pago ? 'Pago' : 'Não pago', stEstilo: selo(pago ? '#7EE0B0' : '#8F8B85') })))
          .concat(KP.fases.map(([f, v], i) => ({ nome: 'Fase ' + (i + 1) + ' · ' + f, sub: KP.st === 'finalizada' ? 'liberada' : KP.st === 'paga' ? 'em execução' : 'ainda não começou', valor: brl(v), st: KP.st === 'finalizada' ? 'Liberada' : KP.st === 'paga' ? 'Protegida' : '-', stEstilo: KP.st === 'finalizada' ? selo('#7EE0B0') : KP.st === 'paga' ? selo('#7AA7FF') : 'display: none' }))),
        eventos: linhaTempo(KP.ev, cor) }; }
    if (RP) { const f = repFmt(RP); const cor = RP.feito ? '#7EE0B0' : CONF[RP.conf][1];
      md = { ...base, titulo: RP.contrato + ' · ' + RP.fase, sub: RP.pro + ' ' + RP.ph, st: f.st, stEstilo: selo(cor), chip: chip(cor, 42), cor, d: ATALHOS[2][2],
        infos: [{ l: RP.extra ? 'Valor do serviço extra' : 'Valor da fase', v: brlC(RP.valor) }, { l: 'Prazo de confirmação', v: RP.prazoDias + ' dias' + (RP.conf === 'esperando' ? ' · vence ' + RP.vence : '') }, { l: 'Confirmação do cliente', v: RP.conf === 'cliente' ? 'sim, ' + RP.confQuando : RP.conf === 'auto' ? 'não; aprovada pelo prazo ' + RP.confQuando : 'ainda não' }],
        eventos: linhaTempo([[RP.entregue, 'Profissional declarou o fim da fase']].concat(RP.conf === 'esperando' ? [] : [[RP.confQuando, RP.conf === 'cliente' ? 'Cliente confirmou a fase' : 'Prazo venceu; fase aprovada sozinha']]).concat(RP.feito ? [[RP.feito.replace('repassado ', ''), 'Repasse registrado']] : []), cor) }; }
    if (VS) { const cor = VST[VS.st][1];
      md = { ...base, titulo: 'Visita · ' + VS.quando, sub: VS.pro + ' e ' + VS.cli, st: VST[VS.st][0] + (VS.col === 'arquivada' ? ' · arquivada' : ''), stEstilo: selo(cor), chip: chip(cor, 42), cor, d: VST[VS.st][2],
        infos: [{ l: 'Local (aproximado)', v: VS.local }, { l: 'Origem', v: VS.origem }, { l: 'Valor da visita', v: VS.valor ? brl(VS.valor) : 'sem valor' }], eventos: linhaTempo(VS.ev, cor) }; }

    // ---------- Modal do repasse: principal (dados da fase e confirmar repasse) e linha do tempo ----------
    const limpaRM = { rmAba: null, rmConf: false };
    const horaAgora = () => { const d = new Date(), p2 = (x) => String(x).padStart(2, '0'); return 'hoje ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
    // Repasse real: saldo e registros da fase (GET /admin/steps/:id/repasse); registrar só grava o que já foi feito na Pagar.me.
    // Serviço extra pago (linha "rx"): mesma fila e mesmo formulário, registrado como extra (GET/POST /admin/extras/:id/repasse).
    const RPX = !EX && !!(RP && RP.real && RP.real.tipo === 'extra');
    const RPS = !EX && RP && RP.real ? (RPX ? saldoDoExtra(this, RP.real.id) : saldoDaFase(this, RP.real.id)) : null;
    const rm = RP ? (() => {
      const SR = RPS && RPS.d ? RPS.d.saldo : null, REGS = RPS && RPS.d ? RPS.d.registros || [] : [];
      const esp = !RPS && RP.conf === 'esperando', agu = !RPS && RP.conf === 'aguardando', feito = RPS ? !!(SR && SR.encerrada) : !!RP.feito, aba = st.rmAba || 'principal';
      const etapaN = feito ? 3 : agu ? 0 : esp ? 1 : 2;
      const ETAPAS = [['Fase entregue', RP.entregue, 'M5 12.5l4.5 4.5L19 7'], [RP.conf === 'auto' ? 'Aprovada pelo prazo' : 'Cliente confirmou', agu ? '' : esp ? 'vence ' + RP.vence : RP.confQuando, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6'], ['Repassado', feito ? RP.feito.replace('repassado ', '') : '', 'M4 7h13l-3-3M20 17H7l3 3']];
      if (RPS) { ETAPAS[0][1] = ''; ETAPAS[1][0] = 'Aprovada'; ETAPAS[1][1] = ''; ETAPAS[2][1] = feito && SR ? fmt.data(SR.repassado_em || SR.estornado_em) : ''; }
      if (RPX) { ETAPAS[0][0] = 'Extra criado'; ETAPAS[1][0] = 'Pago pelo cliente'; }
      const etapas = ETAPAS.map(([nome, quando, d], i) => { const ok = i < etapaN, vez = i === etapaN;
        return { nome, quando, d, tinta: ok ? '#FFFFFF' : vez ? '#E8611A' : '#6F6C67',
          bola: 'position: relative; z-index: 1; width: 32px; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center; ' + (ok ? 'background: #E8611A' : vez ? 'background: #141617; box-shadow: inset 0 0 0 2px #E8611A' : 'background: #1E2123; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)'),
          linha: i === 0 ? 'display: none' : 'position: absolute; top: 15px; left: -50%; right: 50%; height: 2px; background: ' + (ok ? '#E8611A' : 'rgba(255,255,255,0.1)'),
          nomeEstilo: 'font-size: 12.5px; text-align: center; font-weight: ' + (ok || vez ? '700; color: #F4F2EE' : '500; color: #8F8B85') }; });
      const pct = RPS ? (SR && SR.pago ? Math.min(100, Math.round(((SR.repassado + SR.estornado) / SR.pago) * 100)) : 0) : agu ? 0 : esp ? Math.min(100, Math.round((RP.passados / RP.prazoDias) * 100)) : 100;
      const etapaTxt = RPS ? (!SR ? [RPS.erro ? 'Não deu para ler o saldo: ' + RPS.erro : 'Lendo o saldo da fase…', '#B5B1AA'] : feito ? ['Registro encerrado', '#7EE0B0'] : SR.registros ? ['Registro parcial · falta liberar ' + brlC(SR.a_liberar), '#F5B84B'] : ['Pronta para registrar o repasse', '#7EE0B0']) : feito ? ['Repasse registrado', '#7EE0B0'] : agu ? ['Pago · aguardando a entrega da fase', '#9CC7F0'] : esp ? ['Esperando o cliente confirmar', '#F5B84B'] : RP.conf === 'auto' ? ['Pronta para repassar · prazo venceu sem confirmação', '#7AA7FF'] : ['Pronta para repassar · cliente confirmou', '#7EE0B0'];
      const evs = [[PAGO_EM[RP.id] || '-', 'Cliente pagou ' + (RP.pag === 'PU' ? 'o pagamento único' : 'o pagamento ' + RP.pag.slice(1)) + ' do contrato; pagamento processado na plataforma e valor protegido', '']]
        .concat(agu ? [] : [[RP.entregue, 'Profissional declarou o fim da fase', '']])
        .concat(esp || agu ? [] : [[RP.confQuando, RP.conf === 'cliente' ? 'Cliente confirmou a fase' : 'Prazo de ' + RP.prazoDias + ' dias venceu; fase aprovada sozinha', '']])
        .concat(feito ? [[RP.feito.replace('repassado ', ''), 'Repasse registrado' + (RP.okEquipe && RP.okEquipe.antes ? ' antes do fim do prazo, sem confirmação do cliente' : ''), RP.okEquipe ? 'Equipe' : '']] : []);
      // Repasse por fase com 5 tipos (repasse/regras.js:13-33; POST /steps/:stepId/repasse): só registro, não chama a Pagar.me
      const TIPOS0 = RPX ? [['total', 'Repasse do serviço extra', 'Todo o valor do serviço extra foi para o profissional.']] : [['total', 'Repasse total', 'Todo o valor da fase foi para o profissional.'], ['parcial', 'Repasse parcial', 'Só uma parte foi para o profissional; o resto fica guardado.'], ['estorno', 'Estorno total', 'Todo o valor da fase voltou para o cliente.'], ['estornoParcial', 'Estorno parcial', 'Uma parte voltou para o cliente; o resto fica guardado.'], ['parteResto', 'Parte e resto', 'Uma parte foi para o profissional e o resto voltou para o cliente.']];
      // depois de um registro parcial, o servidor só aceita os tipos parciais
      const TIPOS = RPS && SR && SR.registros ? TIPOS0.filter((t) => t[0] !== 'total' && t[0] !== 'estorno') : TIPOS0;
      const F = st.rpF && st.rpF.id === RP.id ? st.rpF : { id: RP.id, tipo: TIPOS[0][0], valor: '', data: '', idOp: '', mot: '', chave: Date.now().toString(36) };
      const BR = RPS ? (SR ? SR.a_liberar : 0) : RP.valor, BE = RPS ? (SR ? SR.estornavel : 0) : RP.valor;
      // dd/mm -> data (este ano; se cair no futuro, ano passado)
      const dataDe = (t) => { const m = /^(\d{2})\/(\d{2})$/.exec(String(t).trim()); if (!m) return null; const hoje = new Date(), dd = Number(m[1]), mm = Number(m[2]);
        let d = new Date(hoje.getFullYear(), mm - 1, dd, 12); if (d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
        if (d.toDateString() === hoje.toDateString()) return hoje; if (d > hoje) d = new Date(hoje.getFullYear() - 1, mm - 1, dd, 12); return d; };
      const setF = (o) => this.setState({ rpF: { ...F, ...o }, rmConf: false });
      const vN = lerReais(F.valor); const precisaV = F.tipo === 'parcial' || F.tipo === 'estornoParcial' || F.tipo === 'parteResto';
      const limite = F.tipo === 'parcial' ? BR : F.tipo === 'parteResto' && RPS ? Math.min(BR, BE) : BE;
      const vOk = !precisaV || (vN > 0 && (RPS && F.tipo === 'parcial' ? vN <= BR : vN < limite)); const dOk = RPS ? !!dataDe(F.data) : /^\d{2}\/\d{2}$/.test(F.data.trim()); const idOk = F.idOp.trim().length >= 6; const mOk = (!RPS && F.tipo === 'total') || RPX || F.mot.trim().length >= 5;
      const formOk = vOk && dOk && idOk && mOk; const tipoNome = (TIPOS0.find((t) => t[0] === F.tipo) || TIPOS0[0])[1];
      const contaTxt = !precisaV || !vOk ? '' : F.tipo === 'parcial' ? brlC(vN) + ' ao profissional · ' + brlC(BR - vN) + ' continua guardado' : F.tipo === 'estornoParcial' ? brlC(vN) + ' de volta ao cliente · ' + brlC(BE - vN) + ' continua guardado' : brlC(vN) + ' ao profissional · ' + brlC(BE - vN) + ' de volta ao cliente';
      const registrar = (antes) => this.setState({ rmConf: false, rpF: null, repOk: { ...(st.repOk || {}), [RP.id]: { quando: horaAgora(), antes, tipo: tipoNome, id: F.idOp.trim(), data: F.data.trim(), conta: contaTxt } }, repAviso: tipoNome + ' registrado: ' + RP.fase + ' de ' + RP.pro + '.' });
      // gravação real (POST /admin/steps/:id/repasse): só o registro do que a equipe já fez na Pagar.me
      const registrarReal = () => { const quando = dataDe(F.data); if (!quando || !formOk) return;
        this.setState({ rmConf: false, repAviso: 'Salvando…' });
        if (RPX) { registrarRepasseDoExtra(RP.real.id, { motivo: F.mot.trim(), operacao: F.idOp.trim(), feitoEm: quando.toISOString() })
          .then(() => this.setState({ rpF: null, repAviso: 'Repasse do serviço extra registrado: ' + RP.fase.replace(/^Serviço extra · /, '') + ' de ' + RP.pro + '.' }), (er) => this.setState({ repAviso: 'Não deu para registrar: ' + errTxt(er) })); return; }
        registrarRepasse(RP.real.id, F.tipo, { valor: vN, estornoDoResto: F.tipo === 'parteResto' ? Math.round((BE - vN) * 100) / 100 : undefined, motivo: F.mot.trim(), operacao: F.idOp.trim(), feitoEm: quando.toISOString(), chave: 'rp' + RP.real.id + '-' + (F.chave || Date.now().toString(36)) })
          .then(() => this.setState({ rpF: null, repAviso: tipoNome + ' registrado: ' + RP.fase + ' de ' + RP.pro + '.' }), (er) => this.setState({ repAviso: 'Não deu para registrar: ' + errTxt(er) })); };
      const ultimo = REGS.length ? REGS[REGS.length - 1] : null;
      const realOver = () => ({
        valor: brlC(SR ? SR.do_profissional : RP.valor), pagamento: SR ? 'parte do profissional · o cliente pagou ' + brlC(SR.pago) + ' nesta fase' : 'lendo o saldo da fase',
        entregue: 'fase aprovada', entregueSub: RP.prazoTxt || 'fase pronta para repasse', prazo: 'já aprovada',
        vence: SR ? 'falta liberar ' + brlC(SR.a_liberar) : 'lendo o saldo', prazoTxt: SR ? brlC(SR.repassado) + ' repassado · ' + brlC(SR.estornado) + ' estornado' : '',
        prazoBarra: 'display: block; height: 100%; border-radius: 999px; width: ' + Math.max(4, pct) + '%; background: #7EE0B0',
        podeConfirmar: !!(SR && RPS.d.pode_registrar && !feito), jaFeito: feito, travado: !!(SR && !RPS.d.pode_registrar && !feito),
        tipoTxt: (TIPOS.find((t) => t[0] === F.tipo) || TIPOS[0])[2] + (SR ? ' Falta liberar ao profissional: ' + brlC(SR.a_liberar) + ' · pode estornar até ' + brlC(SR.estornavel) + '.' : ''),
        motDica: 'Motivo (obrigatório, fica no histórico)',
        falta: formOk ? '' : !vOk ? 'Valor entre R$ 0 e ' + brlC(limite) + '.' : !dOk ? 'Data dd/mm válida, sem ser no futuro.' : !idOk ? 'Cole o ID da operação na Pagar.me.' : 'Escreva o motivo.',
        feitoTxt: ultimo ? ultimo.rotulo + ' registrado ' + fmt.dataHora(ultimo.feito_em) + (ultimo.pagarme_operacao_id ? ' · ' + ultimo.pagarme_operacao_id : '') + (SR ? ' · ' + brlC(SR.repassado) + ' ao profissional, ' + brlC(SR.estornado) + ' ao cliente' : '') : '',
        podeDesfazer: false, desfazer: () => {},
        confirmar: () => { if (formOk) this.setState({ rmConf: true }); }, confSim: registrarReal,
        confTitulo: 'Registrar ' + tipoNome.toLowerCase() + '?',
        confTexto: 'Confira se ' + (contaTxt || tipoNome.toLowerCase()) + ' já foi feito na Pagar.me (operação ' + (F.idOp.trim() || 'sem ID') + ', em ' + F.data.trim() + '). Este painel só grava o registro; não move dinheiro.',
        eventos: (REGS.length ? REGS.map((r) => [fmt.dataHora(r.feito_em), r.rotulo + (Number(r.valor_repasse) ? ' · ' + brlC(r.valor_repasse) + ' ao profissional' : '') + (Number(r.valor_estorno) ? ' · ' + brlC(r.valor_estorno) + ' ao cliente' : '') + (r.motivo ? '. Motivo: ' + r.motivo : ''), 'Equipe']) : [['', SR ? 'Nenhum registro de repasse ou estorno nesta fase.' : 'Lendo os registros…', '']])
          .map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? 'flex: none; align-self: center; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #F5B84B; background: rgba(245,184,75,0.12)' : 'display: none',
            linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
      });
      const obj = {
        aberto: true, fechar: () => this.setState({ aberto: null, ...limpaRM }),
        titulo: RP.fase, sub: RP.contrato + ' · ' + RP.pro + ' ' + RP.ph, sigla: RP.pro.split(' ').map((w) => w[0]).join('').slice(0, 2),
        abas: [['principal', 'Repasse', 'M4 7h13l-3-3M20 17H7l3 3'], ['tempo', 'Linha do tempo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2']].map(([id, label, d]) => { const on = id === aba; return { label, d, on: String(on), pick: () => this.setState({ rmAba: id }), tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA') }; }),
        emPrincipal: aba === 'principal', emTempo: aba === 'tempo',
        etapas, etapa: etapaTxt[0], etapaEstilo: 'font-size: 15px; font-weight: 800; color: ' + etapaTxt[1],
        valor: brlC(RP.valor), pagamento: 'o que ele recebe, sem as taxas · ' + (RP.pag === 'PU' ? 'pagamento único' : 'pagamento ' + RP.pag.slice(1) + ' do contrato'),
        entregue: agu ? 'ainda não' : RP.entregue, entregueSub: agu ? 'o profissional ainda não declarou o fim' : 'o profissional declarou o fim', prazo: RP.prazoDias + ' dias', vence: agu ? 'começa na entrega' : esp ? 'vence ' + RP.vence : RP.conf === 'cliente' ? 'confirmada ' + RP.confQuando : 'venceu ' + RP.confQuando,
        prazoBarra: 'display: block; height: 100%; border-radius: 999px; width: ' + Math.max(4, pct) + '%; background: ' + (esp ? (pct >= 100 ? '#F87171' : '#F5B84B') : '#7EE0B0'),
        prazoTxt: agu ? 'não começou' : esp ? RP.passados + ' de ' + RP.prazoDias + ' dias' : 'encerrado',
        podeConfirmar: !feito && !agu, jaFeito: feito, travado: agu && !feito,
        tipos: TIPOS.map(([id, label]) => { const on = F.tipo === id; return { label, on: String(on), pick: () => setF({ tipo: id }), estilo: 'border: 0; cursor: pointer; padding: 7px 12px; border-radius: 9px; font-family: inherit; font-size: 12.5px; font-weight: 600; ' + (on ? (id.startsWith('estorno') ? 'background: rgba(248,113,113,0.16); color: #F87171' : 'background: rgba(255,255,255,0.12); color: #F4F2EE') : 'background: rgba(255,255,255,0.03); color: #8F8B85') }; }),
        tipoTxt: (TIPOS0.find((t) => t[0] === F.tipo) || TIPOS0[0])[2] + ' Valor da fase: ' + brlC(RP.valor) + '.',
        pedeValor: precisaV, valorRot: F.tipo === 'estornoParcial' ? 'Valor estornado' : 'Valor ao profissional', fValor: F.valor, fData: F.data, fId: F.idOp, fMot: F.mot,
        digValor: (e) => setF({ valor: e && e.target ? e.target.value : '' }), digData: (e) => setF({ data: e && e.target ? e.target.value : '' }), digId: (e) => setF({ idOp: e && e.target ? e.target.value : '' }), digMot: (e) => setF({ mot: e && e.target ? e.target.value : '' }),
        conta: contaTxt, contaEstilo: contaTxt ? 'font-size: 13px; font-weight: 700; color: #F4F2EE' : 'display: none',
        motDica: F.tipo === 'total' ? 'Motivo (opcional)' : 'Motivo (obrigatório, fica no histórico)',
        falta: formOk ? '' : !vOk ? 'Valor entre R$ 0 e ' + brlC(RP.valor) + '.' : !dOk ? 'Data no formato dd/mm.' : !idOk ? 'Cole o ID da operação na Pagar.me.' : 'Escreva o motivo.',
        btTxt: F.tipo === 'total' ? 'Confirmar repasse' : 'Registrar ' + tipoNome.toLowerCase(),
        btEstilo: 'height: 60px; border: 0; border-radius: 16px; font-family: inherit; font-size: 16px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 10px; ' + (formOk ? 'color: #FFFFFF; cursor: pointer; background: ' + (F.tipo.startsWith('estorno') ? '#E5484D' : '#E8611A') + '; box-shadow: 0 10px 28px rgba(232,97,26,0.3)' : 'color: #6F6C67; cursor: default; background: rgba(255,255,255,0.05)'),
        feitoTxt: feito ? (RP.okEquipe && RP.okEquipe.tipo ? RP.okEquipe.tipo + ' registrado ' + RP.feito.replace('repassado ', '') + ' pela equipe · feito em ' + RP.okEquipe.data + ' · ' + RP.okEquipe.id + (RP.okEquipe.conta ? ' · ' + RP.okEquipe.conta : '') : 'Repasse registrado ' + RP.feito.replace('repassado ', '') + (RP.okEquipe ? ' pela equipe' : '')) : '',
        desfazer: () => { const o = { ...(st.repOk || {}) }; delete o[RP.id]; this.setState({ repOk: o, repAviso: 'Registro desfeito.' }); }, podeDesfazer: !!RP.okEquipe,
        confirmar: () => { if (!formOk) return; if (RP.conf === 'cliente' && F.tipo === 'total') registrar(false); else this.setState({ rmConf: true }); },
        aviso: st.repAviso || '',
        conf: !!st.rmConf, confFechar: () => this.setState({ rmConf: false }), confSim: () => registrar(esp),
        confTitulo: esp ? 'Confirmar o repasse antes do prazo?' : F.tipo === 'total' ? 'Confirmar o repasse?' : 'Registrar ' + tipoNome.toLowerCase() + '?',
        confTexto: esp ? 'O cliente ainda não confirmou esta fase e o prazo só vence ' + RP.vence + '. Pode ser que ele não saiba confirmar no app. Confirme só se você tem certeza de que a fase foi entregue e de que o repasse foi feito na Pagar.me.'
          : 'O prazo de ' + RP.prazoDias + ' dias venceu ' + RP.confQuando + '. Confirme se o repasse de ' + brlC(RP.valor) + ' para ' + RP.pro + ' já foi feito na Pagar.me.',
        eventos: evs.map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? 'flex: none; align-self: center; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #F5B84B; background: rgba(245,184,75,0.12)' : 'display: none',
          linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
      };
      // serviço extra: os mesmos campos, com o texto do extra no lugar do da fase
      const extraOver = () => ({
        pagamento: SR ? 'parte do profissional · o cliente pagou ' + brlC(SR.pago) + ' com a taxa' : 'lendo o serviço extra',
        entregue: 'serviço extra pago', entregueSub: RP.prazoTxt || 'pago pelo cliente',
        vence: SR ? (feito ? 'repassado' : 'falta repassar ' + brlC(SR.a_liberar)) : 'lendo o saldo', prazoTxt: SR ? brlC(SR.repassado) + ' repassado' : '',
        tipoTxt: 'Todo o valor do serviço extra foi para o profissional.' + (SR ? ' Valor: ' + brlC(SR.do_profissional) + '.' : ''),
        motDica: 'Motivo (opcional, fica no histórico)',
        falta: formOk ? '' : !dOk ? 'Data dd/mm válida, sem ser no futuro.' : 'Cole o ID da operação na Pagar.me.',
        btTxt: 'Registrar repasse do extra',
        confTitulo: 'Registrar o repasse do serviço extra?',
        confTexto: 'Confira se o repasse de ' + brlC(SR ? SR.a_liberar : RP.valor) + ' para ' + RP.pro + ' já foi feito na Pagar.me (operação ' + (F.idOp.trim() || 'sem ID') + ', em ' + F.data.trim() + '). Este painel só grava o registro; não move dinheiro.',
        feitoTxt: ultimo ? 'Repasse do serviço extra registrado ' + fmt.dataHora(ultimo.feito_em) + (ultimo.pagarme_operacao_id ? ' · ' + ultimo.pagarme_operacao_id : '') + (ultimo.autor ? ' · por ' + ultimo.autor : '') + ' · ' + brlC(ultimo.valor_repasse) : '',
        eventos: (REGS.length ? REGS.map((r) => [fmt.dataHora(r.feito_em), r.rotulo + ' · ' + brlC(r.valor_repasse) + ' ao profissional' + (r.motivo ? '. Motivo: ' + r.motivo : ''), r.autor || 'Equipe']) : [['', SR ? 'Nenhum repasse registrado neste serviço extra.' : 'Lendo o registro…', '']])
          .map(([quando, texto, quem], i, arr) => ({ quando, texto, quem, quemEstilo: quem ? 'flex: none; align-self: center; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #F5B84B; background: rgba(245,184,75,0.12)' : 'display: none',
            linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
      });
      return RPS ? { ...obj, ...realOver(), ...(RPX ? extraOver() : {}) } : obj;
    })() : { aberto: false, abas: [], etapas: [], eventos: [] };
    // ---------- Modal da visita: principal (IA, endereço, valor, serviço, vínculos) e linha do tempo ----------
    // Visita real: detalhe, histórico e localizações do servidor (GET /admin/visitas/:id). Repasse só leitura.
    const VSD = !EX && VS && VS.real ? visitaDetalhe(this, VS.real.id) : null;
    const RVL = !EX && VS && VS.real ? registroDaVisita(this, VS.real.id) : null;
    const vm = VS ? (() => {
      const D = VIS_DET[VS.id] || { rua: VS.local, end: [], servico: '', ped: null, prop: null, ia: ['', false, []] };
      const cor = VST[VS.st][1], aba = st.vmAba || 'principal', [dest, alerta, linhas] = D.ia;
      const PDv = D.ped ? PEDIDOS.find((x) => x.id === D.ped) : null, KPv = D.prop ? PROPS.find((x) => x.id === D.prop) : null;
      const botao = 'flex: none; display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border: 0; border-radius: 11px; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #141413; background: #F3EFD9';
      const vinculos = [].concat(PDv ? [{ tipo: 'Pedido', nome: PDv.titulo, sub: 'feito por ' + PDv.cliente + ' · ' + PDv.quando, d: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4', botao: 'Abrir pedido', botaoEstilo: botao, abrir: () => this.setState({ aberto: PDv.id, ...limpaPD, vmAba: null }) }] : [])
        .concat(KPv ? [{ tipo: 'Proposta', nome: KPv.titulo, sub: KPv.pro + ' · ' + brl(KPv.valor), d: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5', botao: 'Abrir proposta', botaoEstilo: botao, abrir: () => this.setState({ aberto: KPv.id, ...limpaPM, vmAba: null }) }] : []);
      const linhaEv = (evs) => evs.map(([quando, texto, det], i, arr) => ({ quando, texto, det: det || '', detEstilo: det ? 'font-size: 12px; color: #8F8B85; line-height: 1.45' : 'display: none', linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' }));
      const vmReal = () => { const v = (VSD.v && VSD.v.visita) || null; const H = (VSD.v && VSD.v.historico) || [];
        const pts = ((VSD.v && VSD.v.localizacoes) || []).filter((l) => l.latitude != null && l.longitude != null);
        const QUEM = { cliente: 'cliente', profissional: 'profissional', sistema: 'sistema', painel: 'equipe' };
        const gps = (() => { if (!pts.length) return { temGps: false, semGps: true, semGpsTxt: v && (v.status === 'pending_client_acceptance' || v.status === 'confirmed') ? 'O app começa a guardar a localização quando o profissional sai para a visita.' : 'Sem pontos de localização desta visita.', gpsSub: '' };
          const la = pts.map((l) => l.latitude), lo = pts.map((l) => l.longitude); const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
          const xy = pts.map((l) => [o1 > o0 ? ((l.longitude - o0) / (o1 - o0)) * 90 + 5 : 50, a1 > a0 ? (1 - (l.latitude - a0) / (a1 - a0)) * 90 + 5 : 50]);
          const rad = (g) => (g * Math.PI) / 180; let km = 0;
          for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]]; const h = Math.sin(rad(q.latitude - p.latitude) / 2) ** 2 + Math.cos(rad(p.latitude)) * Math.cos(rad(q.latitude)) * Math.sin(rad(q.longitude - p.longitude) / 2) ** 2; km += 12742 * Math.asin(Math.sqrt(h)); }
          const ult = pts[pts.length - 1];
          return { temGps: true, semGps: false, gpsSub: pts.length + (pts.length === 1 ? ' ponto' : ' pontos') + ' · ' + km.toFixed(1).replace('.', ',') + ' km', gpsAria: 'Trajeto com ' + pts.length + ' pontos',
            gpsLinha: xy.map(([x, y], i) => (i ? 'L' : 'M') + x * 4 + ' ' + y * 1.5).join(' '),
            gpsPontos: xy.map(([x, y], i) => ({ x: String(x * 4), y: String(y * 1.5), r: i === 0 || i === xy.length - 1 ? '7' : '4', cor: i === xy.length - 1 ? '#E8611A' : i === 0 ? '#7EE0B0' : '#7AA7FF' })),
            gpsFatos: [['Primeiro ponto', fmt.dataHora(pts[0].capturada_em || pts[0].created_at)], ['Último ponto', fmt.dataHora(ult.capturada_em || ult.created_at)], ['Combinado', v ? fmt.dataHora(v.scheduled_start) : '-'], ['Distância da obra', ult.distancia_da_obra_m != null ? Math.round(ult.distancia_da_obra_m) + ' m no último ponto' : '-']].map(([l, val]) => ({ l, v: val || '-' })) }; })();
        // Repasse e estorno da visita (07/12/2026): só registro do que foi feito à mão na Pagar.me.
        const repReal = () => {
          const R = RVL && RVL.valor; const contestada = v && v.status === 'disputed';
          // estorno parcial da contestação (07/12/2026): primeiro o estorno, depois o repasse do resto
          const tipo = R && (R.pode_registrar_estorno || (R.estorno && !R.estorno_parcial)) ? 'estorno' : 'repasse';
          const parcial = !!(R && R.estorno_parcial);
          const feito = R && R[tipo]; const pode = !!(R && (tipo === 'estorno' ? R.pode_registrar_estorno : R.pode_registrar_repasse));
          const valorTxt = R ? brlC(tipo === 'estorno' ? R.valor_estorno : R.valor_repasse) : brlC(VS.valor);
          const F = st.visRepF && st.visRepF.id === VS.id ? st.visRepF : { id: VS.id, data: '', idOp: '', c: false };
          const setF = (o) => this.setState({ visRepF: { ...F, ...o, c: false }, visRepAviso: '' });
          const dataOk = /^\d{2}\/\d{2}$/.test(F.data.trim()), idOk = /^[A-Za-z0-9_-]{6,80}$/.test(F.idOp.trim()), fOk = dataOk && idOk;
          const quandoDe = (dd) => { const [d, m] = dd.split('/').map(Number); const h = new Date(); let x = new Date(h.getFullYear(), m - 1, d, 12); if (x > h) x = new Date(h.getFullYear() - 1, m - 1, d, 12); return x; };
          const salvar = () => { this.setState({ visRepF: { ...F, c: false }, visRepAviso: 'Salvando…' });
            const corpo = { pagarme_operacao_id: F.idOp.trim(), feito_em: quandoDe(F.data.trim()).toISOString() };
            (tipo === 'estorno' ? registrarEstornoDaVisita(VS.real.id, corpo) : registrarRepasseDaVisita(VS.real.id, corpo))
              .then(() => this.setState({ visRepF: null, visRepAviso: (tipo === 'estorno' ? 'Estorno' : 'Repasse') + ' registrado.' }), (er) => this.setState({ visRepAviso: 'Não deu para registrar: ' + errTxt(er) })); };
          const aviso = st.visRepAviso || '';
          const status = feito ? (tipo === 'estorno' ? 'Estornado ' : 'Repassado ') + fmt.dataHora(feito.feito_em) + ' · ' + feito.pagarme_operacao_id
            : R && R.repasse_marcado_sem_registro && tipo === 'repasse' ? 'Marcado como repassado ' + fmt.dataHora(R.payout_paid_at) + ' (sem ID)'
            : contestada ? 'Segurado: contestação aberta' : tipo === 'estorno' ? (parcial ? 'Estorno parcial a fazer: ' : 'Estorno a fazer: ') + valorTxt : pode ? 'A repassar ' + valorTxt : RVL && RVL.carregando ? 'Lendo…' : 'Ainda não repassado';
          return {
            temRepasse: !!VS.valor || tipo === 'estorno', repTitulo: tipo === 'estorno' ? (parcial ? 'Estorno parcial ao cliente' : 'Estorno da visita ao cliente') : 'Repasse da visita' + (parcial ? ' (o resto, depois do estorno parcial)' : ''),
            repPendente: pode, repStatus: status,
            repEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + (feito ? '#7EE0B0' : contestada ? '#F59B6A' : '#F5B84B'),
            repData: F.data, repId: F.idOp, digRepData: (e) => setF({ data: e && e.target ? e.target.value : '' }), digRepId: (e) => setF({ idOp: e && e.target ? e.target.value : '' }),
            repFalta: fOk ? (F.c ? 'Clique de novo para registrar ' + valorTxt + '.' : '') : 'Data dd/mm e ID da operação na Pagar.me (6 ou mais letras e números).',
            repBtTxt: F.c ? 'Tem certeza? Sim, registrar' : tipo === 'estorno' ? 'Registrar estorno' : 'Registrar repasse',
            repBtEstilo: 'height: 36px; padding: 0 16px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (fOk ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
            repSalvar: !fOk || aviso === 'Salvando…' ? () => {} : !F.c ? () => this.setState({ visRepF: { ...F, c: true } }) : salvar,
            repNota: aviso || (feito ? 'Registrado por ' + feito.autor + ' em ' + fmt.dataHora(feito.registrado_em) + '.' : tipo === 'estorno' ? (parcial ? 'Estorno parcial pendente: o sistema não estorna. Estorne ' + valorTxt + ' no painel da Pagar.me e registre aqui; o repasse do resto vem depois.' : 'Estorno pendente: o sistema não estorna. Estorne no painel da Pagar.me e registre aqui.')
              : parcial && R.estorno ? 'Estorno parcial de ' + brlC(R.estorno.valor) + ' registrado em ' + fmt.dataHora(R.estorno.feito_em) + ' · ' + R.estorno.pagarme_operacao_id + '.' : ''),
            repNotaEstilo: 'font-size: 12px; color: ' + (/^Não deu/.test(aviso) ? '#F87171' : aviso ? '#7EE0B0' : '#8F8B85') + ((aviso || feito || tipo === 'estorno' || (parcial && R.estorno)) ? '' : '; display: none'),
          }; };
        // Contestação com motivo fixo (07/12/2026): a equipe vê tudo, inclusive o texto de "Outro motivo".
        const C = (VSD.v && VSD.v.contestacao) || null;
        const ct = !C ? [] : [['Motivo', C.motivo_rotulo], ['Texto do cliente (só a equipe lê)', C.texto], ['Prazo', C.prazo_ate ? fmt.dataHora(C.prazo_ate) : ''],
          ['Resposta do profissional', respostaDaContestacao(C)], ['Por que foi à ArqDoor', C.motivo_da_disputa_rotulo],
          ['Estorno combinado', C.estorno_valor != null ? brlC(C.estorno_valor) : ''], ['Resolvida', C.resolvida_em ? fmt.dataHora(C.resolvida_em) + (C.resolvida_por ? ' por ' + C.resolvida_por : '') : '']]
          .filter(([, t]) => t).map(([rotulo, texto]) => ({ rotulo, texto }));
        return { ...gps, temCt: !!C, ct, ctSituacao: C ? C.situacao_rotulo : '',
          rua: VSD.carregando ? 'Lendo…' : (v && v.address) || '-', endLinhas: [], servico: (v && v.notes) || '-',
          vinculos: [], vincNota: !v ? '' : v.demand_invite_id ? 'a visita nasceu de um convite de pedido (convite #' + v.demand_invite_id + ')' : 'sem pedido: a visita foi combinada pela conversa',
          ...repReal(),
          destaque: '', resumo: [{ rotulo: 'Sem resumo', texto: 'o servidor não guarda resumo da IA para visita; o combinado fica na conversa entre os dois.' }],
          // Linha do tempo (07/12/2026): cada evento com quem fez, o detalhe (motivo, valor, ID, prazo)
          // e, em visita antiga, o aviso do que não ficou gravado.
          eventos: linhaEv(H.length
            ? ((VSD.v && VSD.v.historico_aviso) ? [['-', 'Histórico parcial', VSD.v.historico_aviso]] : []).concat(H.map((h) => [fmt.dataHora(h.quando),
                h.o_que + (QUEM[h.quem] ? ' · ' + (h.autor ? h.autor + ' (' + QUEM[h.quem] + ')' : QUEM[h.quem]) : ''), h.detalhe || '']))
            : [['-', VSD.carregando ? 'Lendo o histórico…' : VSD.erro ? 'Não deu para ler: ' + VSD.erro : 'Sem histórico.']]) }; };
      const obj = {
        aberto: true, fechar: () => this.setState({ aberto: null, vmAba: null }),
        titulo: 'Visita · ' + VS.quando, sub: VS.pro + ' e ' + VS.cli, st: VST[VS.st][0] + (VS.col === 'arquivada' ? ' · arquivada' : ''), stEstilo: 'font-weight: 700; color: ' + cor, cor, d: VST[VS.st][2],
        chip: 'width: 46px; height: 46px; flex: none; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)',
        abas: [['principal', 'Visita', VST[VS.st][2]], ['tempo', 'Linha do tempo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2']].map(([id, label, d]) => { const on = id === aba; return { label, d, on: String(on), pick: () => this.setState({ vmAba: id }), tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA') }; }),
        emPrincipal: aba === 'principal', emTempo: aba === 'tempo',
        destaque: dest, destaqueRotulo: alerta ? 'Alerta de desintermediação' : 'O que a IA destaca para a equipe',
        destaqueRotuloEstilo: 'font-size: 11.5px; font-weight: 700; letter-spacing: 0.4px; text-transform: uppercase; color: ' + (alerta ? '#FCA5A5' : '#F4B48F'),
        destaqueEstilo: !dest ? 'display: none' : 'display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 14px; background: ' + (alerta ? 'rgba(248,113,113,0.1); box-shadow: inset 0 0 0 1px rgba(248,113,113,0.4)' : 'rgba(232,97,26,0.08); box-shadow: inset 0 0 0 1px rgba(232,97,26,0.3)'),
        resumo: linhas.map(([rotulo, texto]) => ({ rotulo, texto })),
        rua: D.rua, endLinhas: D.end.map((t) => ({ t })),
        valor: VS.valor ? brl(VS.valor) : 'Sem cobrança', valorSub: VS.valor ? 'combinado entre os dois para a visita' : 'visita combinada sem valor',
        servico: D.servico || '-',
        vinculos, vincNota: PDv ? 'vínculo automático: a conversa começou pelo pedido' : KPv ? 'sem pedido: a conversa não nasceu de um pedido; a proposta saiu dela' : 'sem pedido nem proposta: a conversa não nasceu de um pedido',
        // Trajeto (GET /visitas/:id, localizações) e repasse da visita (routerAdmin.js:166-167, só marca)
        ...(() => { const apagado = false; const G = GPS[VS.id];
          if (!G) return { temGps: false, semGps: true, semGpsTxt: VS.st === 'pedida' || VS.st === 'confirmada' ? 'O app começa a guardar a localização quando o profissional sai para a visita.' : 'Sem pontos de localização desta visita.', gpsSub: '' };
          const pts = G.pts; return { temGps: true, semGps: false, gpsSub: pts.length + ' pontos · ' + G.km + ' km', gpsAria: 'Trajeto com ' + pts.length + ' pontos',
            gpsLinha: pts.map(([x, y], i) => (i ? 'L' : 'M') + x * 4 + ' ' + y * 1.5).join(' '),
            gpsPontos: pts.map(([x, y], i) => ({ x: String(x * 4), y: String(y * 1.5), r: i === 0 || i === pts.length - 1 ? '7' : '4', cor: i === pts.length - 1 ? '#E8611A' : i === 0 ? '#7EE0B0' : '#7AA7FF' })),
            gpsFatos: [['Saiu', G.saiu], ['Chegou', G.chegou], ['Combinado', G.combinado], ['Ficou no local', G.ficou]].map(([l, v]) => ({ l, v })) }; })(),
        ...(() => { const pode = !!VS.valor && (VS.st === 'realizada' || VS.st === 'reclamacao'); const ok = (st.visRep || {})[VS.id]; const F = st.visRepF && st.visRepF.id === VS.id ? st.visRepF : { id: VS.id, data: '', idOp: '', c: false };
          const setF = (o) => this.setState({ visRepF: { ...F, ...o, c: false } }); const fOk = /^\d{2}\/\d{2}$/.test(F.data.trim()) && F.idOp.trim().length >= 6;
          return { temRepasse: pode, repPendente: pode && !ok, repStatus: ok ? 'Repassado ' + ok.data + ' · ' + ok.id : VS.st === 'reclamacao' ? 'Segurado: tem reclamação aberta' : 'A repassar ' + brlC(VS.valor), repEstilo: 'font-size: 12.5px; font-weight: 700; color: ' + (ok ? '#7EE0B0' : VS.st === 'reclamacao' ? '#F59B6A' : '#F5B84B'),
            repData: F.data, repId: F.idOp, digRepData: (e) => setF({ data: e && e.target ? e.target.value : '' }), digRepId: (e) => setF({ idOp: e && e.target ? e.target.value : '' }),
            repFalta: VS.st === 'reclamacao' ? 'Decida a reclamação em Disputas antes de repassar.' : fOk ? (F.c ? 'Clique de novo para registrar.' : '') : 'Data dd/mm e ID da operação.',
            repBtTxt: F.c ? 'Tem certeza? Sim, registrar' : 'Registrar repasse', repBtEstilo: 'height: 36px; padding: 0 16px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (fOk && VS.st !== 'reclamacao' ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
            repSalvar: !fOk || VS.st === 'reclamacao' ? () => {} : !F.c ? () => this.setState({ visRepF: { ...F, c: true } }) : () => this.setState({ visRep: { ...(st.visRep || {}), [VS.id]: { data: F.data.trim(), id: F.idOp.trim() } }, visRepF: null }) }; })(),
        eventos: linhaEv(VS.ev), repNota: '', repNotaEstilo: 'display: none', repTitulo: 'Repasse da visita',
      };
      return VSD ? { ...obj, ...vmReal() } : obj;
    })() : { aberto: false };

    const NCV = st.ncv;
    const NKC = { ia: ['#A57CF0', 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z'], normal: ['#7EE0B0', 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z'], admin: ['#F5B84B', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z'] };
    const nc = NCV ? (() => { const [t, tituloC, subC, msgs, esquerda] = NCV; const cor = (NKC[t] || NKC.normal)[0];
        const ATEN = { 1: ['Média', '#7AA7FF'], 2: ['Alta', '#F5B84B'], 3: ['Urgente', '#F87171'] };
        const key = 'n' + tituloC + '|' + subC, nv = (st.aten || {})[key] || 0, notas = (st.notas || {})[key] || [];
        const R = st.rasc && st.rasc.k === key ? st.rasc : { k: key, texto: '', refs: [] };
        const setR = (p2) => this.setState({ rasc: { ...R, ...p2 } });
        const refTxt = (i) => { const m = msgs[i]; return m[0].split(' ')[0] + ' ' + m[1] + ': ' + (m[2].length > 32 ? m[2].slice(0, 32) + '…' : m[2]); };
        const foco = st.convFoco, notaFoco = st.notaFoco, pode = R.texto.trim().length > 0;
        return {
        aberta: true, fechar: () => this.setState({ ncv: null, convFoco: null, notaFoco: null }),
        titulo: tituloC, cor, d: (NKC[t] || NKC.normal)[1], chip: 'width: 40px; height: 40px; flex: none; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24),
        linha: subC + ' · ' + msgs.length + ' mensagens', status: '', statusEstilo: 'display: none',
        niveis: [[0, 'Nenhuma', '#8F8B85'], [1, ...ATEN[1]], [2, ...ATEN[2]], [3, ...ATEN[3]]].map(([g, label, c2]) => { const on = g === nv;
          return { label, on: String(on), pick: () => this.setState({ aten: { ...(st.aten || {}), [key]: g } }), ponto: g ? 'width: 7px; height: 7px; border-radius: 99px; background: ' + c2 : 'display: none',
            estilo: 'display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (on ? 'background: ' + (g ? rgba(c2, 0.18) : 'rgba(255,255,255,0.1)') + '; color: ' + (g ? c2 : '#F4F2EE') : 'background: transparent; color: #8F8B85') }; }),
        atenNota: nv ? 'Atenção ' + ATEN[nv][0].toLowerCase() + ': entra na Fila de prioridade da visão geral' : 'Nível de atenção da conversa',
        atenNotaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (nv ? ATEN[nv][1] : '#6F6C67'),
        notasConta: notas.length ? notas.length + (notas.length === 1 ? ' anotação' : ' anotações') : '',
        semNotas: notas.length ? 'display: none' : 'padding: 14px 6px; font-size: 12.5px; line-height: 1.5; color: #8F8B85',
        notas: notas.map((a, j) => ({ autor: a.autor, sigla: a.autor.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), quando: a.quando, texto: a.texto, num: 'Nota ' + (j + 1),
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
        msgs: msgs.map(([autor, hora, texto], i) => { const meu = autor === esquerda; const corB = autor === 'IA' ? '#A57CF0' : autor === 'Equipe ArqDoor' ? '#F5B84B' : meu ? '#F3EFD9' : '#7EE0B0';
          const citado = R.refs.includes(i); const marcas = notas.map((a, j) => a.refs.includes(i) ? j : -1).filter((j) => j >= 0);
          return { autor, hora, texto, linhaEstilo: 'display: flex; flex-direction: column; gap: 4px; max-width: 78%; ' + (meu ? 'align-self: flex-start; align-items: flex-start' : 'align-self: flex-end; align-items: flex-end'),
            fileira: 'display: flex; align-items: center; gap: 8px; flex-direction: ' + (meu ? 'row' : 'row-reverse'),
            bolha: 'padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.45; color: #EDEBE7; white-space: pre-wrap; background: ' + rgba(corB, meu ? 0.06 : 0.12) + '; ' + (meu ? 'border-top-left-radius: 4px' : 'border-top-right-radius: 4px') + (foco === i ? '; box-shadow: 0 0 0 2px #E8611A' : ''),
            citar: () => setR({ refs: citado ? R.refs.filter((x) => x !== i) : R.refs.concat([i]) }),
            citarDica: citado ? 'Tirar da anotação' : 'Citar na anotação',
            citarEstilo: 'width: 28px; height: 28px; flex: none; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 14px; cursor: pointer; ' + (citado ? 'color: #141413; background: #E8611A' : 'color: #8F8B85; background: rgba(255,255,255,0.05)'),
            marcasEstilo: marcas.length ? 'display: flex; gap: 4px' : 'display: none',
            marcas: marcas.map((j) => ({ t: 'Nota ' + (j + 1), ver: () => this.setState({ notaFoco: j, convFoco: i }) })) }; }) }; })() : { aberta: false, msgs: [], niveis: [], notas: [], citas: [] };
    // ---------- Rascunhos em andamento e Propostas por link (10/12/2026) ----------
    const pessoaF = /^\d+$/.test(String(st.pessoa || '')) ? String(st.pessoa) : '';
    const qsPessoa = pessoaF ? '&user_id=' + pessoaF : '';
    const SIT_RASC = { em_andamento: ['Em andamento', '#F5B84B'], virou_proposta: ['Virou proposta', '#7EE0B0'], descartado: ['Descartado', '#8F8B85'] };
    const SIT_LINK = { draft: ['Rascunho', '#8F8B85'], active: ['Enviada', '#F5B84B'], accepted: ['Aceita', '#7EE0B0'], cancelled: ['Cancelada', '#F87171'] };
    const fRasc = st.fRasc || 'em_andamento', fLink = st.fLink || 'todas';
    const LR = EX || st.aba !== 'rascunhos' ? null : ler(this, '/admin/negocios/rascunhos?por_pagina=50&situacao=' + fRasc + qsPessoa, (j) => (Array.isArray(j && j.dados) ? j.dados : []));
    const LL = EX || st.aba !== 'links' ? null : ler(this, '/admin/negocios/propostas-por-link?por_pagina=50' + (fLink === 'todas' ? '' : '&situacao=' + fLink) + qsPessoa, (j) => (Array.isArray(j && j.dados) ? j.dados : []));
    const linhaNeg = (titulo, linha, quem, sit, mapa, total, quando, extra) => { const s = mapa[sit] || [sit || '-', '#8F8B85'];
      return { titulo: titulo || 'Sem título', linha, quem: quem || '-', st: s[0], stEstilo: 'display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #D9D5CE', stPonto: ponto(s[1]), total: total ? brl(Number(total)) : '-', extra: extra || '', quando: quando ? fmt.data(quando) : '' }; };
    const rascunhos = (LR && LR.valor ? LR.valor : []).map((r) => linhaNeg(r.titulo, 'Etapa: ' + (r.etapa || '-') + (r.versao ? ' · versão ' + r.versao : ''), r.profissional && r.profissional.nome, r.situacao, SIT_RASC, r.total, r.atualizado_em, ''));
    const links = (LL && LL.valor ? LL.valor : []).map((r) => linhaNeg(r.titulo, (r.fases ? r.fases + (r.fases === 1 ? ' fase' : ' fases') : 'sem fases') + (r.cliente && r.cliente.nome ? ' · cliente ' + r.cliente.nome : ''), r.profissional && r.profissional.nome, r.situacao, SIT_LINK, r.total, r.atualizado_em, r.aceito_em ? 'aceita ' + fmt.data(r.aceito_em) : ''));
    const L_ATUAL = st.aba === 'rascunhos' ? LR : LL;
    const negAviso = !L_ATUAL ? '' : L_ATUAL.carregando ? 'Carregando do servidor…' : L_ATUAL.erro ? 'Não foi possível carregar: ' + L_ATUAL.erro : '';
    if (st.aba === 'rascunhos') { filtros = Object.keys(SIT_RASC).map((id) => { const on = fRasc === id; return { label: SIT_RASC[id][0], conta: on ? String(rascunhos.length) : '', contaEstilo: conta(on), estilo: seg(on), pick: () => this.setState({ fRasc: id }) }; }); resumo = negAviso || (rascunhos.length + (rascunhos.length === 1 ? ' rascunho' : ' rascunhos') + (pessoaF ? ' desta pessoa' : '')); }
    if (st.aba === 'links') { filtros = [['todas', 'Todas']].concat(Object.keys(SIT_LINK).map((k) => [k, SIT_LINK[k][0]])).map(([id, label]) => { const on = fLink === id; return { label, conta: on ? String(links.length) : '', contaEstilo: conta(on), estilo: seg(on), pick: () => this.setState({ fLink: id }) }; }); resumo = negAviso || (links.length + (links.length === 1 ? ' proposta por link' : ' propostas por link') + (pessoaF ? ' desta pessoa' : '')); }
    const negPessoa = { tem: !!pessoaF, texto: 'Filtrando pela conta ' + pessoaF, limpar: () => this.setState({ pessoa: '' }), estilo: pessoaF ? 'display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: #D9D5CE' : 'display: none' };
    return { verRascunhos: st.aba === 'rascunhos', verLinks: st.aba === 'links', rascunhos, links, negPessoa, semRascunho: rascunhos.length ? 'display: none' : 'padding: 18px 8px; font-size: 13px; color: #8F8B85', semLink: links.length ? 'display: none' : 'padding: 18px 8px; font-size: 13px; color: #8F8B85',
      nc, verAnalise: EX && st.aba === 'analise', analise, exportar, painelIA, verDisputas: st.aba === 'disputas', disputas, dsFiltros, dsAviso, verMatch: st.aba === 'match', atalhos, filtros, resumo, filtrosEstilo: filtros.length ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none', verPedidos: st.aba === 'pedidos', verPropostas: st.aba === 'propostas', verRepasses: st.aba === 'repasses', verVisitas: st.aba === 'visitas',
      semPedidoTxt: NR && NR.erros && NR.erros.pedidos ? 'Não deu para ler os pedidos: ' + NR.erros.pedidos : 'Nenhum pedido com esse filtro.',
      semRepasseTxt: NR && NR.erros && NR.erros.repasses ? 'Não deu para ler a fila de repasses: ' + NR.erros.repasses : 'Nada esperando repasse.',
      semDisputaTxt: NR && NR.erros && NR.erros.disputas ? 'Não deu para ler as disputas: ' + NR.erros.disputas : 'Nenhuma disputa com esse filtro.',
      pedidos, semPedido: pedidos.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: #8F8B85', colunas,
      repAbertos, repFeitos: repFeitosL.map(repFmt), semRepasse: repAbertos.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: #8F8B85',
      repFeitosTitulo: 'Já repassados (' + repFeitosL.length + ')', repSeta: 'display: inline-block; font-size: 16px; transition: transform .2s; transform: rotate(' + (st.repVer ? '90' : '0') + 'deg)',
      colProp: EX ? 'Propostas' : 'Convites', temRepFeitos: EX, semDisputa: disputas.length ? 'display: none' : 'display: block; padding: 18px 8px; font-size: 12.5px; color: #8F8B85',
      repFeitosEstilo: st.repVer ? 'display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px' : 'display: none', repAlternar: () => this.setState({ repVer: !st.repVer }),
      visCols, modal: false, md, vm, cm, cmToast, pm, pd, rm, parar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, fechar: () => this.setState({ aberto: null }) };
  }
}
