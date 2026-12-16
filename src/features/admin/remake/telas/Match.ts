// @ts-nocheck
/* Lógica da tela Match, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Match.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { matchReal, profissionaisDoMatch, marcarElegivel } from '../dados/match';
import { painel, ler, comExemplo } from '../ponte';
export const definicaoDasProps = {"abrirPerfil":{"editor":null},"perfis":{"editor":null},"solto":{"editor":null},"$preview":{"width":1360,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { maVista: 'quadro', mx: {}, maAberto: null, maRasc: null, maSobre: '', maAviso: '', mtModo: 'config', mtFil: 'todos', mtAberto: null }; }
  renderVals() {
    const st = this.state;
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const av = (t = 32) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + t / 2 + 'px; background: rgba(122,167,255,0.12); box-shadow: inset 0 0 0 1px rgba(122,167,255,0.22); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #CFDDFF';
    const chip = (cor, t) => 'width: ' + t + 'px; height: ' + t + 'px; flex: none; border-radius: ' + Math.round(t * 0.3) + 'px; display: flex; align-items: center; justify-content: center; background: ' + rgba(cor, 0.12) + '; box-shadow: inset 0 0 0 1px ' + rgba(cor, 0.24);
    const seg = (on) => 'border: 0; cursor: pointer; padding: 6px 12px; border-radius: 7px; font-family: inherit; font-size: 12.5px; font-weight: 600; display: inline-flex; gap: 6px; align-items: center; ' + (on ? 'background: rgba(255,255,255,0.12); color: #F4F2EE' : 'background: transparent; color: #8F8B85');
    const tagEstilo = (cor) => 'flex: none; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; color: ' + cor + '; background: ' + rgba(cor, 0.12);
    const perfis = this.props.perfis || [];
    const temPerfil = (n) => perfis.includes(n);
    const abrirP = (n) => { if (typeof this.props.abrirPerfil === 'function') this.props.abrirPerfil(n); };
    // ---------- Match (provider.match_elegivel; as categorias são só para a equipe se organizar) ----------
    // Fonte única dos profissionais do match (Pessoas e Negócios usam este componente).
    // [nome, ph, profissão, cidade, categoria, motivo, vezes que apareceu para um cliente, nota média, resposta média em min]
    const MA_BASE = [
      ['Diego Ramos', 'PH #75', 'Pedreiro', 'Jandira', 'match', '', 41, 4.8, 25],
      ['Bruno Teixeira', 'PH #83', 'Pintor', 'Guarulhos', 'match', '', 37, 4.6, 40],
      ['Ana Prado', 'PH #78', 'Gesso e drywall', 'São Paulo', 'match', '', 22, 4.9, 18],
      ['Renata Costa', 'PH #82', 'Pintora', 'Osasco', 'match', '', 15, 4.7, 30],
      ['Marcos Lima', 'PH #72', 'Eletricista', 'São Paulo', 'match', '', 12, 4.5, 55],
      ['Júlia Serra', 'PH #85', 'Arquiteta', 'São Paulo', 'match', '', 6, 5, 90],
      ['Heitor Campos', 'PH #81', 'Encanador', 'Osasco', 'match', '', 3, 4.4, 35],
      ['Luana Freitas', 'PH #87', 'Pintora', 'Osasco', 'match', '', 11, 4.8, 28],
      ['Tiago Moura', 'PH #86', 'Pintor', 'Carapicuíba', 'match', '', 8, 4.6, 45],
      ['Caio Ferraz', 'PH #88', 'Pintor', 'Barueri', 'match', '', 5, 4.3, 70],
      ['Fábio Nunes', 'PH #84', 'Pedreiro', 'Santo André', 'fora', 'Sem entrar há 41 dias', 19, 4.1, 120],
      ['Carla Antunes', 'PH #77', 'Pintora', 'Campinas', 'pendencia', 'Falta a verificação do documento', 0, 0, 0],
      ['Paulo Mendes', 'PH #74', 'Azulejista', 'Mauá', 'pendencia', 'Falta a conta de recebimento', 0, 0, 0],
      ['Profissional exemplo', 'PH #68', 'Gesseiro', 'Guarulhos', 'pausado', 'Caso aberto: pagamento por fora (EX-0004)', 9, 4.2, 70],
      ['Lucas Vieira', 'PH #80', 'Marceneiro', 'Barueri', 'pausado', 'Duas obras paradas; conferindo com os clientes', 14, 4.3, 60],
    ];
    const MA_COL = {
      fora: ['Fora do match', '#B5B1AA', 'M6 6l12 12M18 6 6 18', 'A equipe tirou por um motivo geral'],
      match: ['No match', '#7EE0B0', 'M5 12.5l4.5 4.5L19 7', 'Pode aparecer para os clientes'],
      pendencia: ['Pendência', '#F5B84B', 'M12 8v5M12 16h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'Ainda tem coisas para resolver'],
      pausado: ['Pausado', '#F87171', 'M9 5v14M15 5v14', 'Entrega desativada por emergência'],
    };
    // Profissionais reais (GET /admin/algoritmo/elegiveis). Só "No match" e "Fora do match" mudam por aqui.
    const MR = profissionaisDoMatch(this);
    const maPros = MR.lista.map((p) => ({ ...p, chave: String(p.id), ap: null }));
    const apTxt = (n) => n == null ? (MR.carregando ? 'Carregando…' : 'Aparições por cliente: sem dado no painel') : n ? 'Apareceu para ' + n + (n === 1 ? ' cliente' : ' clientes') : 'Ainda não apareceu para clientes';
    // Arrastar (07/12/2026): só "No match" e "Fora do match" são escolha da equipe (PATCH /admin/algoritmo/elegiveis,
    // fica depois de recarregar). "Pendência" e "Pausado" vêm da conta: não aceitam cartão e dizem o porquê.
    const maMover = (chave, destino) => { const x = maPros.find((q) => q.chave === chave); if (!x || destino === x.col) { if (st.maSobre) this.setState({ maSobre: '' }); return; }
      const avisa = (t) => this.setState({ maSobre: '', maAviso: t });
      if (painel.revisor) { avisa('O revisor só consulta.'); return; }
      if (destino === 'pendencia' || destino === 'pausado') { avisa(MA_COL[destino][0] + ' vem da conta (verificação, profissão ou suspensão), não da equipe. Não dá para pôr ' + x.nome + ' aí à mão.'); return; }
      if (x.col === 'pausado') { avisa(x.nome + ' está com a conta suspensa. Reative no perfil antes de mexer no match.'); return; }
      if (destino === 'match' && x.col === 'pendencia') { avisa(x.nome + ' não entra no match enquanto: ' + (x.mot || 'houver pendência na conta').toLowerCase() + '. Resolva no perfil.'); return; }
      const vaiParaPendencia = destino === 'match' && (!x.verificado || !x.temProfissao);
      avisa('Salvando ' + x.nome + '…');
      marcarElegivel(x.id, destino === 'match').then(() => avisa(destino === 'fora' ? x.nome + ' foi para Fora do match e não aparece para os clientes.' : vaiParaPendencia ? x.nome + ' voltou ao match, mas fica em Pendência até ' + (!x.verificado ? 'verificar o documento.' : 'ter profissão reconhecida.') : x.nome + ' foi para No match e pode aparecer para os clientes.'))
        .catch((e) => avisa('Não deu para salvar ' + x.nome + ': ' + ((e && e.message) || 'erro') + '. O cartão ficou onde estava.')); };
    const sw = (on) => ({ swEstilo: 'flex: none; position: relative; width: 40px; height: 22px; padding: 0; border: 0; border-radius: 999px; cursor: pointer; transition: background .2s; background: ' + (on ? '#E8611A' : 'rgba(255,255,255,0.16)'),
      swBola: 'position: absolute; top: 3px; left: ' + (on ? '21px' : '3px') + '; width: 16px; height: 16px; border-radius: 999px; background: #FFFFFF; transition: left .2s', aria: on ? 'true' : 'false' });
    const maItem = (x) => { const [cl, cor] = MA_COL[x.col];
      return { nome: x.nome, ph: x.ph, linha: x.prof + ' · ' + x.cidade, sigla: x.nome.split(' ').map((w) => w[0]).join('').slice(0, 2), avatar: av(30), apTxt: apTxt(x.ap), apNum: x.ap == null ? 'sem dado' : x.ap + (x.ap === 1 ? ' vez' : ' vezes'),
        mot: x.mot, motEstilo: x.mot && x.col !== 'match' ? 'font-size: 11.5px; color: #A9A59F; line-height: 1.4' : 'display: none',
        cat: cl, catEstilo: 'display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #D9D5CE', catPonto: 'width: 8px; height: 8px; flex: none; border-radius: 99px; background: ' + cor,
        arrastar: (e) => { this.maDrag = x.chave; try { if (e && e.dataTransfer) { e.dataTransfer.setData('text/plain', x.chave); e.dataTransfer.effectAllowed = 'move'; } } catch (er) {} },
        soltar: () => { this.maDrag = null; if (st.maSobre) this.setState({ maSobre: '' }); },
        abrir: () => this.setState({ maAberto: x.chave, maRasc: { col: x.col, mot: x.mot || '' } }),
        ...sw(x.col === 'match'), alternar: () => maMover(x.chave, x.col === 'match' ? 'fora' : 'match') }; };
    const maColunas = Object.keys(MA_COL).map((id) => { const [titulo, cor, d, sub] = MA_COL[id]; const cs = maPros.filter((x) => x.col === id).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); const alvo = st.maSobre === id;
      return { titulo, cor, d, sub, chip: chip(cor, 30), total: String(cs.length), cards: cs.map(maItem), vazioEstilo: cs.length ? 'display: none' : 'padding: 14px 6px; font-size: 12px; color: #6F6C67; text-align: center',
        estilo: 'flex: 1 0 260px; box-sizing: border-box; padding: 14px; border-radius: 18px; display: flex; flex-direction: column; gap: 8px; transition: background .15s; ' + (alvo ? 'background: ' + rgba(cor, 0.08) + '; border: 1px solid ' + rgba(cor, 0.5) : 'background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)'),
        sobre: (e) => { if (e && e.preventDefault) e.preventDefault(); if (st.maSobre !== id) this.setState({ maSobre: id }); },
        solta: (e) => { if (e && e.preventDefault) e.preventDefault(); const nome = this.maDrag || (e && e.dataTransfer && e.dataTransfer.getData && e.dataTransfer.getData('text/plain')); this.maDrag = null; if (nome) maMover(nome, id); } }; });
    const maNumeros = Object.keys(MA_COL).map((id) => { const cs = maPros.filter((x) => x.col === id); return { l: MA_COL[id][0], v: String(cs.length), sub: MA_COL[id][3], ponto: 'width: 8px; height: 8px; border-radius: 99px; background: ' + MA_COL[id][1] }; });
    const maVistas = [['quadro', 'Quadro'], ['lista', 'Lista']].map(([id, label]) => ({ label, pick: () => this.setState({ maVista: id }), estilo: seg((st.maVista || 'quadro') === id) }));
    const maLinhas = maPros.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(maItem);
    const MX = maPros.find((x) => x.chave === st.maAberto);
    let ma = {};
    if (MX) { const R = st.maRasc || { col: MX.col, mot: MX.mot }; const setR = (patch) => this.setState({ maRasc: { ...R, ...patch } });
      const mudou = R.col !== MX.col;
      ma = { nome: MX.nome, ph: MX.ph, linha: MX.prof + ' · ' + MX.cidade, apTxt: apTxt(MX.ap), sigla: MX.nome.split(' ').map((w) => w[0]).join('').slice(0, 2), avatar: av(42),
        perfilEstilo: MX.id ? 'height: 36px; padding: 0 14px; flex: none; border-radius: 10px; border: 0; background: rgba(255,255,255,0.06); color: #D9D5CE; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer' : 'display: none',
        abrirPerfil: () => { this.setState({ maAberto: null, maRasc: null }); this.ir('Perfil.dc.html?id=' + MX.id); },
        ...sw(R.col === 'match'), alternar: () => setR({ col: R.col === 'match' ? 'fora' : 'match' }),
        matchSub: R.col === 'match' ? 'Pode aparecer para clientes da região e da profissão dele' : 'Não aparece para nenhum cliente',
        cats: Object.keys(MA_COL).map((id) => ({ label: MA_COL[id][0], pick: () => setR({ col: id }), estilo: seg(R.col === id), ponto: 'width: 7px; height: 7px; border-radius: 99px; background: ' + MA_COL[id][1] })),
        catSub: MA_COL[R.col][3] + '.',
        motivoEstilo: 'display: none', // o backend ainda não guarda o motivo
        motivo: R.mot || '',
        falta: mudou ? '' : 'Nada mudou',
        salvarEstilo: 'height: 38px; padding: 0 18px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' + (mudou ? 'background: #E8611A; color: #FFFFFF' : 'background: rgba(255,255,255,0.08); color: #6F6C67'),
        _ok: mudou, _R: R };
    }
    const maSalvar = () => { if (!MX || !ma._ok) return; const R = ma._R; this.setState({ maAberto: null, maRasc: null }); maMover(MX.chave, R.col); };
    // ---------- Match: eventos (o que o algoritmo fez em cada pedido) ----------
    const mtModo = st.mtModo || 'config';
    // regras do código (services/algoritmo/config.js, de fábrica): até 6 sugestões (3 que mais combinam + 3 outras opções),
    // cliente chama até 3, no máximo 8 chamadas por semana; região = área de atuação de cada profissional (raio dele, em km)
    const MT_REG = { carga: 8, max: 6, grupo: 3, chama: 3, margem: 6, limiar: 2.5, teto: 98.5 };
    const RAIO = { 'Diego Ramos': 20, 'Bruno Teixeira': 35, 'Ana Prado': 25, 'Renata Costa': 20, 'Marcos Lima': 25, 'Júlia Serra': 30, 'Heitor Campos': 30, 'Luana Freitas': 15, 'Tiago Moura': 20, 'Caio Ferraz': 20 };
    const MT_PROS = MA_BASE.map(([nome, ph, prof, cidade, col, , , nota, resp]) => [nome, ph, prof, cidade, col, nota, resp]);
    const normP = (t) => t.toLowerCase().replace(/[ao]$/, '');
    const MT_SIT = { fora: 'fora do match', pendencia: 'com pendência', pausado: 'pausado' };
    // [id, quando, cliente, pedido, profissões aceitas, local, prazo, tamanho, leitura da IA, candidatos {nome: [km, perfil 0-100 ou -1 = IA barrou, texto da IA, chamadas na semana]}, [resultado, texto], linha do tempo [[hora, texto]], [modelo, segundos, custo]]
    const MT = [
      ['MT-0418', 'hoje 14:22', 'Camila Duarte', 'Pintura de 3 cômodos', ['Pintor'], 'Osasco · Jd. Bela Vista', 'começar em até 15 dias', 'cerca de 60 m² de parede', ['Pintura interna', 'Residencial', 'Sem urgência'],
        { 'Renata Costa': [3.1, 88, 'o perfil dela lista "pintura interna de apartamento e casa" e "Osasco e região".', 4], 'Luana Freitas': [5.2, 92, 'serviço principal é "pintura residencial com massa corrida"; pega obras de até 80 m² de parede.', 3], 'Tiago Moura': [6.8, 74, 'lista "pintura interna"; não cita massa corrida.', 2], 'Bruno Teixeira': [31.4, 80, 'lista "pintura interna e textura"; atende Grande São Paulo.', 5], 'Caio Ferraz': [9.6, 62, 'perfil fala de pintura em geral, sem detalhar o tipo de obra.', 1] },
        ['proposta', 'Renata Costa enviou proposta'], [['14:22', 'Pedido publicado'], ['14:22', 'Match rodou em 2,1 s: 5 sugestões'], ['14:23', 'Camila viu as 5 sugestões'], ['14:30', 'Camila chamou Renata Costa, Luana Freitas e Tiago Moura'], ['14:51', 'Renata Costa abriu o pedido'], ['15:40', 'Renata Costa enviou proposta']], ['Haiku 5.5', 2.1, 0.004]],
      ['MT-0417', 'hoje 11:05', 'Rita Gomes', 'Troca do piso da sala', ['Pedreiro', 'Azulejista'], 'Jandira · Centro', 'começar na próxima semana', '20 m² de porcelanato', ['Piso e revestimento', 'Residencial', 'Prazo curto'],
        { 'Diego Ramos': [4.2, 91, 'Perfil cita piso e porcelanato; atende Jandira e Barueri.', 6] },
        ['contrato', 'Cliente escolheu Diego Ramos · contrato pago'], [['11:05', 'Pedido publicado'], ['11:05', 'Match rodou em 1,8 s'], ['11:06', '1 profissional avisado'], ['11:20', 'Diego Ramos enviou proposta'], ['13:42', 'Rita Gomes aceitou e pagou']], ['Haiku 5.5', 1.8, 0.003]],
      ['MT-0416', 'hoje 09:48', 'Otávio Reis', 'Fiação nova da cozinha', ['Eletricista'], 'São Paulo · Pinheiros', 'sem data definida', 'cozinha de 12 m²', ['Elétrica', 'Residencial', 'Sem urgência'],
        { 'Marcos Lima': [6.4, 74, 'Perfil aceita elétrica residencial na zona oeste; não cita cozinha, mas é compatível.', 3] },
        ['visto', 'Visto, sem proposta ainda'], [['09:48', 'Pedido publicado'], ['09:48', 'Match rodou em 2,6 s'], ['09:49', '1 profissional avisado'], ['12:10', 'Marcos Lima abriu o pedido']], ['Haiku 5.5', 2.6, 0.004]],
      ['MT-0415', 'ontem 19:30', 'Ivone Rocha', 'Forro de gesso na sala', ['Gesso e drywall', 'Gesseiro'], 'São Paulo · Mooca', 'começar em até 30 dias', 'sala de 18 m²', ['Gesso', 'Residencial', 'Sem urgência'],
        { 'Ana Prado': [8.9, 93, 'Perfil é exatamente forro e sanca de gesso em São Paulo.', 5] },
        ['proposta', 'Ana Prado enviou proposta'], [['19:30', 'Pedido publicado'], ['19:30', 'Match rodou em 1,9 s'], ['19:31', '1 profissional avisado'], ['20:02', 'Ana Prado enviou proposta']], ['Haiku 5.5', 1.9, 0.003]],
      ['MT-0414', 'ontem 16:12', 'Sérgio Paiva', 'Vazamento no banheiro', ['Encanador'], 'Guarulhos · Vila Galvão', 'urgente, esta semana', 'banheiro social', ['Hidráulica', 'Residencial', 'Urgente'],
        { 'Heitor Campos': [38.2, 70, '', 2] },
        ['ninguem', 'Ninguém entregue: distância'], [['16:12', 'Pedido publicado'], ['16:12', 'Match rodou em 1,2 s'], ['16:12', 'Nenhum profissional passou nos filtros'], ['16:13', 'Pedido foi para a fila de Problemas']], ['Haiku 5.5', 1.2, 0.002]],
      ['MT-0413', 'ontem 10:20', 'Marina Lopes', 'Projeto de reforma do apartamento', ['Arquiteto'], 'São Paulo · Vila Mariana', 'começar em até 60 dias', 'apartamento de 70 m²', ['Projeto', 'Reforma completa', 'Sem urgência'],
        { 'Júlia Serra': [5.3, 85, 'Perfil aceita projetos de reforma de apartamento acima de 50 m².', 2] },
        ['sem', 'Sem resposta em 24 h'], [['10:20', 'Pedido publicado'], ['10:20', 'Match rodou em 3,4 s'], ['10:21', '1 profissional avisado'], ['10:21 de hoje', 'Passou 24 h sem a profissional abrir']], ['Haiku 5.5', 3.4, 0.005]],
      ['MT-0412', '04/12 15:02', 'Otávio Reis', 'Pintura da fachada', ['Pintor'], 'Guarulhos · Centro', 'começar em até 15 dias', 'fachada de 2 andares', ['Pintura externa', 'Altura', 'Sem urgência'],
        { 'Bruno Teixeira': [4.0, -1, 'Barrado: o perfil diz "não faço fachada nem trabalho em altura".', 5], 'Renata Costa': [33.0, 60, '', 4] },
        ['ninguem', 'Ninguém entregue: perfil (IA)'], [['15:02', 'Pedido publicado'], ['15:02', 'Match rodou em 2,8 s'], ['15:02', 'IA barrou o único profissional por perto'], ['15:03', 'Pedido foi para a fila de Problemas']], ['Haiku 5.5', 2.8, 0.004]],
      ['MT-0411', '04/12 09:30', 'Ivone Rocha', 'Muro do quintal', ['Pedreiro'], 'Barueri · Aldeia', 'começar em até 30 dias', 'muro de 12 m', ['Alvenaria', 'Residencial', 'Sem urgência'],
        { 'Diego Ramos': [7.1, 86, 'Perfil cita alvenaria e muros; atende Barueri.', 8] },
        ['ninguem', 'Ninguém entregue: limite da semana'], [['09:30', 'Pedido publicado'], ['09:30', 'Match rodou em 2,0 s'], ['09:30', 'Diego Ramos já tinha 8 chamadas na semana'], ['09:31', 'Pedido foi para a fila de Problemas']], ['Haiku 5.5', 2.0, 0.003]],
    ];
    const MT_RES = { contrato: '#7EE0B0', proposta: '#7EE0B0', visto: '#F5B84B', sem: '#F5B84B', ninguem: '#F87171' };
    const PESOS = [['dist', 'Distância', 30], ['perfil', 'Perfil (IA)', 35], ['aval', 'Avaliação', 15], ['resp', 'Resposta', 10], ['carga', 'Carga', 10]];
    const sig = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);
    // detalhe do pedido de cada evento: endereço, coordenada, intenção (IA do pedido), serviço e resumo da IA
    const MT_DET = {
      'MT-0418': { rua: 'Rua dos Girassóis, 312, casa 2', end: ['Jd. Bela Vista, Osasco · SP', 'CEP 06080-000', 'Referência: portão verde, sobrado de esquina'], geo: [-23.5398, -46.7915], int: ['contratar', 'ate_30_dias', 2, 'quer contratar; começa em até 15 dias e já tem as cores'], servico: 'Pintar sala e dois quartos com massa corrida nas paredes que têm trinca; teto só na sala.', ia: ['A sala tem mofo atrás do armário: quem for precisa tratar antes de pintar.', [['Pontos importantes', 'cerca de 60 m² de parede, massa corrida em duas paredes trincadas'], ['Peculiaridades', 'família mora no imóvel; quer um cômodo por vez'], ['Material', 'a cliente compra a tinta; já escolheu as cores']]] },
      'MT-0417': { rua: 'Rua das Hortênsias, 85', end: ['Centro, Jandira · SP', 'CEP 06600-000'], geo: [-23.5275, -46.9023], int: ['contratar', 'urgente', 2, 'quer contratar; começar na próxima semana'], servico: 'Trocar o piso da sala por porcelanato 60x60, tirando o piso antigo.', ia: ['O contrapiso pode precisar de nivelamento: a cliente citou "piso oco".', [['Pontos importantes', '20 m², porcelanato já comprado'], ['Peculiaridades', 'precisa terminar antes do Natal']]] },
      'MT-0416': { rua: 'Rua dos Pinheiros, 1.200, apto 41', end: ['Pinheiros, São Paulo · SP', 'CEP 05422-000'], geo: [-23.5662, -46.6829], int: ['comparando', null, 1, 'está comparando preços; sem data'], servico: 'Refazer a fiação da cozinha e trocar tomadas para 20 A.', ia: ['O prédio pede síndico avisado antes de mexer no quadro.', [['Pontos importantes', 'cozinha de 12 m², cooktop novo'], ['Peculiaridades', 'obra só em horário comercial']]] },
      'MT-0415': { rua: 'Rua da Mooca, 540, apto 12', end: ['Mooca, São Paulo · SP', 'CEP 03104-000'], geo: [-23.5567, -46.6, ], int: ['contratar', 'ate_30_dias', 2, 'quer contratar; começar em até 30 dias'], servico: 'Forro de gesso na sala com sanca e iluminação embutida.', ia: ['Quer sanca aberta com fita de LED; o projeto de luz não está pronto.', [['Pontos importantes', 'sala de 18 m²'], ['Peculiaridades', 'pé-direito de 2,80 m']]] },
      'MT-0414': { rua: 'Rua dos Ipês, 77', end: ['Vila Galvão, Guarulhos · SP', 'CEP 07071-000'], geo: [-23.4489, -46.5628], int: ['contratar', 'urgente', 2, 'urgente, esta semana'], servico: 'Achar e consertar vazamento no banheiro social.', ia: ['Vazamento está descendo para o vizinho de baixo: urgência real.', [['Pontos importantes', 'banheiro social'], ['Peculiaridades', 'nenhum encanador atende essa região hoje']]] },
      'MT-0413': { rua: 'Rua Domingos de Morais, 900, apto 82', end: ['Vila Mariana, São Paulo · SP', 'CEP 04010-000'], geo: [-23.5891, -46.6346], int: ['so_preco', null, 0, 'só quer ideia de preço; começa em até 60 dias'], servico: 'Projeto de reforma completa do apartamento.', ia: ['O cliente quer só ideia de preço por enquanto.', [['Pontos importantes', 'apartamento de 70 m²'], ['Peculiaridades', 'quer integrar cozinha e sala']]] },
      'MT-0412': { rua: 'Rua das Palmeiras, 140', end: ['Centro, Guarulhos · SP', 'CEP 07010-000'], geo: [-23.4628, -46.5333], int: ['contratar', 'ate_30_dias', 1, 'quer contratar; começar em até 15 dias'], servico: 'Pintar a fachada do sobrado de 2 andares.', ia: ['Precisa de andaime: trabalho em altura.', [['Pontos importantes', 'fachada de 2 andares'], ['Peculiaridades', 'rua estreita, sem vaga para caçamba']]] },
      'MT-0411': { rua: 'Estrada da Aldeia, 310', end: ['Aldeia, Barueri · SP', 'CEP 06440-000'], geo: [-23.5105, -46.8761], int: ['contratar', 'ate_30_dias', 1, 'quer contratar; começar em até 30 dias'], servico: 'Levantar muro de bloco no fundo do quintal.', ia: ['Terreno em declive: o muro precisa de base reforçada.', [['Pontos importantes', 'muro de 12 m'], ['Peculiaridades', 'acesso ao quintal só pela lateral']]] },
    };
    const pontosInt = (int) => (int && (int[0] === 'so_preco' || int[0] === 'comparando')) ? 0 : int && int[1] === 'urgente' ? 1 : int && int[1] === 'ate_30_dias' ? 0.5 : 0;
    // palpite (palpite.js): especialidade, região, preço, avaliação e selo numa escala log entre o pior e o melhor caso
    const PP = { esp: [0, 2.1758, 1.0, 0.3316], nota_k: 1.5, dist_k: 0.03, preco_alto: 0.4011, selo: 1.1429 };
    const F_MAX = PP.esp[1] * Math.exp(PP.nota_k * 0.75) * PP.selo, F_MIN = PP.esp[3] * PP.preco_alto * Math.exp(PP.nota_k * -0.75) * Math.exp(-PP.dist_k * 30) * 0.3776;
    const umaCasa = (x) => Math.round(x * 10) / 10;
    const pontuar = (p, c, E) => { const nivel = c[1] >= 85 ? 1 : c[1] >= 70 ? 2 : 3; const precoAlto = c[1] < 65; const nota = p[5] || 4.25;
      const f = PP.esp[nivel] * Math.exp(PP.nota_k * (nota - 4.25)) * Math.exp(-PP.dist_k * c[0]) * (precoAlto ? PP.preco_alto : 1);
      const base = umaCasa(Math.min(99, Math.max(1, 100 * (Math.log(f) - Math.log(F_MIN)) / (Math.log(F_MAX) - Math.log(F_MIN)))));
      const ader = Math.min(4, Math.round(c[1] / 23)), enc = c[1] >= 85 ? 4 : c[1] >= 70 ? 3 : 2;
      const pts = Math.min(3, Math.max(0, ader - 2) + Math.max(0, enc - 2)); const perfil = pts * 2 / 3; const det = MT_DET[E[0]]; const pint = perfil ? pontosInt(det && det.int) : 0;
      const bonus = umaCasa(Math.min(MT_REG.margem, MT_REG.margem * (perfil + pint) / 3)); const selo = MT_REG.margem * perfil / 2 > MT_REG.limiar;
      return { nivel, precoAlto, nota, base, ader, enc, pint, bonus, selo, total: umaCasa(Math.min(MT_REG.teto, base + bonus)), cliente: umaCasa(80 + 18 * (base - 1) / 98) }; };
    const mtCalc = (E) => { const [, , , , profs, , , , , cands] = E;
      const st0 = MT_PROS.map((p) => p[0]);
      const st1 = MT_PROS.filter((p) => p[4] === 'match');
      const st2 = st1.filter((p) => profs.map(normP).includes(normP(p[2])));
      const st3 = st2.filter((p) => cands[p[0]] && cands[p[0]][0] <= (RAIO[p[0]] || 20));
      const st4 = st3.filter((p) => cands[p[0]][3] < MT_REG.carga);
      const st5 = st4.filter((p) => cands[p[0]][1] !== -1);
      const rank = st5.map((p) => ({ p, ...pontuar(p, cands[p[0]], E) })).sort((a, b) => b.total - a.total);
      const ent = rank.slice(0, MT_REG.max);
      const cai = [
        MT_PROS.filter((p) => p[4] !== 'match').map((p) => [p[0], MT_SIT[p[4]]]),
        st1.filter((p) => !st2.includes(p)).map((p) => [p[0], p[2].toLowerCase()]),
        st2.filter((p) => !st3.includes(p)).map((p) => [p[0], cands[p[0]] ? 'a ' + String(cands[p[0]][0]).replace('.', ',') + ' km; atende até ' + (RAIO[p[0]] || 20) + ' km' : 'fora da área']),
        st3.filter((p) => !st4.includes(p)).map((p) => [p[0], cands[p[0]][3] + ' de ' + MT_REG.carga + ' na semana']),
        st4.filter((p) => !st5.includes(p)).map((p) => [p[0], 'conflito com o "não faço"']),
        rank.slice(MT_REG.max).map((x) => [x.p[0], 'fora das ' + MT_REG.max + ' primeiras']),
      ];
      return { conts: [st0.length, st1.length, st2.length, st3.length, st4.length, st5.length, ent.length], ent, cai }; };
    const ETAPAS = ['Cadastrados', 'No match', 'Na profissão do pedido', 'Na área de atuação dele', 'Abaixo de ' + MT_REG.carga + ' chamadas na semana', 'Sem conflito com o "não faço" (IA)', 'Entregues (até ' + MT_REG.max + ')'];
    const mtFil = st.mtFil || 'todos';
    const mtOk = (E) => mtFil === 'todos' || (mtFil === 'ninguem') === (E[10][0] === 'ninguem');
    const mtCards = MT.filter(mtOk).map((E) => { const [id, quando, cli, pedido, , local, , , , , [rk, rt]] = E; const c = mtCalc(E); const cor = MT_RES[rk];
      return { id, quando, pedido, linha: cli + ' · ' + local, res: rt, resEstilo: tagEstilo(cor) + '; font-size: 11.5px; padding: 3px 9px; white-space: normal; line-height: 1.35',
        passos: c.conts.slice(1).map((n, i) => ({ n: String(n), seta: i ? '→' : '', setaEstilo: i ? 'color: #6F6C67; font-size: 11px' : 'display: none', estilo: 'font-size: 12.5px; font-weight: 700; color: ' + (i === 5 ? (n ? '#E8611A' : '#F87171') : '#D9D5CE'), dica: ETAPAS[i + 1] + ': ' + n })),
        ent: c.ent.map((e) => ({ sigla: sig(e.p[0]), avatar: av(26) + '; margin-right: -6px; font-size: 10.5px; box-shadow: 0 0 0 2px #17191A', nome: e.p[0] })), entTxt: c.ent.length ? (c.ent.length === 1 ? '1 entregue' : c.ent.length + ' entregues') : 'ninguém entregue', entTxtEstilo: 'padding-left: 8px; font-size: 12px; color: ' + (c.ent.length ? '#A9A59F' : '#F87171'),
        borda: 'inset 3px 0 0 ' + cor,
        abrir: () => this.setState({ mtAberto: id, mtAba: null }) }; });
    const mtNumeros = (() => { const cs = MT.map(mtCalc); const com = cs.filter((c) => c.ent.length).length; const prop = MT.filter((E) => ['proposta', 'contrato'].includes(E[10][0])).length;
      return [['Matches feitos', String(MT.length), 'nos últimos 3 dias', '#B5B1AA'], ['Entregaram alguém', String(com), Math.round(com / MT.length * 100) + '% dos pedidos', '#7EE0B0'], ['Viraram proposta', String(prop), Math.round(prop / MT.length * 100) + '% dos pedidos', '#E8611A'], ['Ninguém entregue', String(MT.length - com), 'foram para Problemas', '#F87171']]
        .map(([l, v, sub, cor]) => ({ l, v, sub, ponto: 'width: 8px; height: 8px; border-radius: 99px; background: ' + cor })); })();
    const ME = MT.find((E) => E[0] === st.mtAberto);
    let mt = { regras: [], pedido: [], leitura: [], tempo: [], funil: [], ent: [], perto: [], pesos: [] };
    if (ME) { const [id, quando, cli, pedido, profs, local, prazo, tam, leitura, cands, [rk, rt], tl, [mod, seg2, custo]] = ME; const c = mtCalc(ME); const cor = MT_RES[rk]; const max0 = c.conts[0];
      mt = { id, titulo: pedido, sub: quando + ' · ' + local, cli, cliSigla: sig(cli), cliAvatar: av(30), abrirCli: temPerfil(cli) ? () => abrirP(cli) : () => {}, cliEstilo: 'display: flex; align-items: center; gap: 9px; padding: 0; border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; ' + (temPerfil(cli) ? 'cursor: pointer' : 'cursor: default'),
        res: rt, resEstilo: 'font-weight: 700; color: ' + cor, chip: chip(cor, 42), cor,
        regras: [],
        pedido: [['Profissão', profs.join(' ou ')], ['Local', local], ['Tamanho', tam], ['Prazo', prazo]].map(([l, v]) => ({ l, v })),
        leitura: leitura.map((t) => ({ t })),
        tempo: tl.map(([h, t], i) => ({ h, t, ponto: 'width: 9px; height: 9px; flex: none; margin-top: 4px; border-radius: 99px; background: ' + (i === tl.length - 1 ? cor : 'rgba(255,255,255,0.25)'), linha: 'flex: 1; width: 1px; min-height: 14px; background: ' + (i === tl.length - 1 ? 'transparent' : 'rgba(255,255,255,0.1)') })),
        funil: ETAPAS.map((l, i) => { const n = c.conts[i]; const caiu = i ? c.cai[i - 1] : []; const ultimo = i === ETAPAS.length - 1;
          return { l, n: String(n), barra: 'display: block; height: 100%; width: ' + Math.max(n ? 3 : 0, n / max0 * 100) + '%; border-radius: 6px; background: ' + (ultimo ? (n ? '#E8611A' : '#F87171') : rgba('#E8611A', 0.18 + i * 0.07)),
            menos: caiu.length ? '-' + caiu.length : '', menosEstilo: caiu.length ? 'width: 34px; flex: none; text-align: right; font-size: 12px; font-weight: 700; color: #F87171' : 'width: 34px; flex: none',
            caiu: caiu.map(([n2, m]) => ({ t: n2 + ' · ' + m, abrir: temPerfil(n2) ? () => abrirP(n2) : () => {}, estilo: 'padding: 2px 8px; border: 0; border-radius: 999px; font-family: inherit; font-size: 11px; color: #B5B1AA; background: rgba(255,255,255,0.05); ' + (temPerfil(n2) ? 'cursor: pointer' : 'cursor: default') })),
            caiuEstilo: caiu.length ? 'display: flex; flex-wrap: wrap; gap: 4px; padding: 0 0 4px 0; margin-left: 242px' : 'display: none',
            rotEstilo: 'width: 230px; flex: none; font-size: 12.5px; font-weight: ' + (ultimo ? '700; color: #F4F2EE' : '500; color: #D9D5CE') }; }),
        pesos: PESOS.map(([, l, w]) => ({ t: l + ' ' + w + '%' })),
        temEnt: c.ent.length > 0, semEnt: c.ent.length === 0,
        ent: [],
        perto: [2, 3, 4].map((k) => c.cai[k].map(([n, m]) => [k, n, m])).flat().filter(([, n]) => cands[n]).map(([k, n, m]) => { const cd = cands[n] || [];
          const detalhe = k === 2 ? 'Atende até ' + (RAIO[n] || 20) + ' km da base dele; a obra fica a ' + String(cd[0]).replace('.', ',') + ' km.' : k === 3 ? 'Já tinha ' + cd[3] + ' chamadas na semana; o limite é ' + MT_REG.carga + '.' : cd[2];
          return { nome: n, sigla: sig(n), avatar: av(30), motivo: m.charAt(0).toUpperCase() + m.slice(1), detalhe, abrir: temPerfil(n) ? () => abrirP(n) : () => {} }; }),
        ia: mod + ' · ' + seg2.toFixed(1).replace('.', ',') + ' s · US$ ' + custo.toFixed(3).replace('.', ',') }; }
    if (ME) { const [id, quando, cli, , profs, local, prazo, tam, , cands] = ME; const c = mtCalc(ME); const aba = st.mtAba || 'principal';
      const D = MT_DET[id] || { rua: local, end: [], geo: null, int: [null, null, 1, ''], servico: '', ia: ['', []] };
      const NIV = [['Fraca', '#F87171'], ['Média', '#F5B84B'], ['Forte', '#7EE0B0']][D.int[2]];
      const vai = (a2) => () => this.setState({ mtAba: a2 });
      const seloEst = (s) => s ? 'padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #7EE0B0; background: rgba(126,224,176,0.12)' : 'display: none';
      const num = (x) => String(x).replace('.', ',');
      const pro = (e, i) => { const nm = e.p[0]; const cd = cands[nm]; const ok = temPerfil(nm);
        return { pos: String(i + 1), nome: nm, ph: e.p[1], sigla: sig(nm), avatar: av(36), linha: e.p[2] + ' · ' + e.p[3] + ' · ' + num(cd[0]) + ' km', abrir: ok ? () => abrirP(nm) : () => {},
          nomeEstilo: 'flex: 1; display: flex; align-items: center; gap: 10px; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; ' + (ok ? 'cursor: pointer' : 'cursor: default'),
          selo: e.selo ? 'Combina com seu perfil' : '', seloEstilo: seloEst(e.selo),
          base: num(e.base) + '%', bonus: '+' + num(e.bonus), final: num(e.total) + '%',
          fatores: [['Especialidade', (4 - e.nivel) / 3, 'nível ' + e.nivel + ' de 4'], ['Região', Math.max(0.05, 1 - cd[0] / (RAIO[nm] || 20)), num(cd[0]) + ' de ' + (RAIO[nm] || 20) + ' km'], ['Avaliação', e.nota / 5, num(e.nota) + ' de 5'], ['Preço', e.precoAlto ? 0.3 : 0.75, e.precoAlto ? 'acima da faixa' : 'dentro da faixa'], ['Histórico', 0.08, 'peso 0 até 6 contratos']]
            .map(([l, x, v]) => ({ l, v, barra: 'display: block; height: 100%; width: ' + Math.round(Math.max(0.04, Math.min(1, x)) * 100) + '%; border-radius: 999px; background: rgba(232,97,26,' + (0.35 + x * 0.55).toFixed(2) + ')' })),
          notasIA: [['Aderência', e.ader + ' de 4'], ['Encaixe da obra', e.enc + ' de 4'], ['"Não faço"', 'sem conflito'], ['Intenção', '+' + num(e.pint)], ['Cliente vê', num(e.cliente) + '%'], ['Selo', e.selo ? 'sim' : 'não']].map(([l, v]) => ({ l, v })),
          ia: cd[2] || 'sem trecho do perfil ligando ao pedido.', doCodigo: true, daEquipe: false, recTag: '', recEstilo: 'display: none',
          // Ajuste por par: routerAdmin.js:265-267 (% mostrada 55 a 98,5, tirar selo, tirar bônus, sempre com motivo)
          ...(() => { const k = id + '|' + nm; const A = (st.mtPar || {})[k] || {}; const F = st.mtParF && st.mtParF.k === k ? st.mtParF : null;
            const pN = F ? Number(String(F.pct).replace(',', '.')) : NaN; const ok = F && (F.tipo !== 'pct' || (pN >= 55 && pN <= 98.5)) && F.mot.trim().length >= 5;
            const notas = [A.pct ? 'cliente vê ' + A.pct + '%' : '', A.semSelo ? 'selo tirado' : '', A.semBonus ? 'bônus da IA tirado' : ''].filter(Boolean);
            const btn = (on) => 'height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font-family: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; ' + (on ? 'background: #F3EFD9; color: #141413' : 'background: rgba(255,255,255,0.06); color: #D9D5CE');
            return { parNota: notas.length ? 'Ajustado pela equipe: ' + notas.join(' · ') + (A.mot ? ' · ' + A.mot : '') : 'Ajustes deste par (só neste pedido)', parCor: notas.length ? '#7AA7FF' : '#8F8B85',
              parAcoes: [['pct', '% mostrada', true], ['selo', 'Tirar selo', e.selo && !A.semSelo], ['bonus', 'Tirar bônus', e.bonus > 0 && !A.semBonus]].filter((x) => x[2]).map(([t, label]) => ({ label, estilo: btn(F && F.tipo === t), pick: () => this.setState({ mtParF: F && F.tipo === t ? null : { k, tipo: t, pct: A.pct || '', mot: '', c: false } }) })),
              parForm: !!F, parPedePct: !!F && F.tipo === 'pct', parPct: F ? F.pct : '', parMot: F ? F.mot : '',
              parDigPct: (ev) => this.setState({ mtParF: { ...F, pct: ev && ev.target ? ev.target.value : '', c: false } }), parDigMot: (ev) => this.setState({ mtParF: { ...F, mot: ev && ev.target ? ev.target.value : '', c: false } }),
              parSalvarTxt: F && F.c ? 'Tem certeza? Sim' : 'Aplicar', parSalvarEstilo: 'height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; ' + (ok ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
              parSalvar: !ok ? () => {} : !F.c ? () => this.setState({ mtParF: { ...F, c: true } }) : () => this.setState({ mtParF: null, mtPar: { ...(st.mtPar || {}), [k]: { ...A, mot: F.mot.trim(), ...(F.tipo === 'pct' ? { pct: String(F.pct).replace('.', ',') } : F.tipo === 'selo' ? { semSelo: true } : { semBonus: true }) } } }),
              ...(A.semSelo ? { selo: '', seloEstilo: 'display: none' } : {}), ...(A.semBonus ? { bonus: '+0', final: num(e.base) + '%' } : {}) }; })(),
          posEstilo: 'width: 26px; height: 26px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 800; color: #141413; background: #F3EFD9' }; };
      // Recomendado pela equipe (POST /algoritmo/liberacoes; tirar = POST /algoritmo/liberacoes/:id/remover)
      const recs = (st.mtRec || {})[id] || []; const rf = st.mtRecF && st.mtRecF.id === id ? st.mtRecF : null;
      const naLista = c.ent.map((e) => e.p[0]).concat(recs.map((r) => r.nm));
      const setRec = (l) => this.setState({ mtRec: { ...(st.mtRec || {}), [id]: l } });
      const recPro = (r, i) => { const b = MA_BASE.find((x) => x[0] === r.nm) || [r.nm, '', '', '']; const ok = temPerfil(r.nm); const conf = st.mtRecTira === r.nm;
        return { pos: 'E', nome: r.nm, ph: b[1], sigla: sig(r.nm), avatar: av(36), linha: b[2] + ' · ' + b[3] + ' · por ' + r.quem + ' em ' + r.quando, abrir: ok ? () => abrirP(r.nm) : () => {},
          nomeEstilo: 'flex: 1; display: flex; align-items: center; gap: 10px; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; ' + (ok ? 'cursor: pointer' : 'cursor: default'),
          selo: '', seloEstilo: 'display: none', recTag: 'Liberado pela equipe', recEstilo: tagEstilo('#7AA7FF'),
          posEstilo: 'width: 26px; height: 26px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #7AA7FF; background: rgba(122,167,255,0.14)',
          doCodigo: false, daEquipe: true, recMotivo: r.mot, fatores: [], notasIA: [], base: '', bonus: '', final: '', ia: '',
          tirarTxt: conf ? 'Tem certeza? Sim, tirar' : 'Desfazer liberação',
          tirarEstilo: 'flex: none; height: 32px; padding: 0 12px; border-radius: 9px; border: 0; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; ' + (conf ? 'background: rgba(248,113,113,0.16); color: #F87171' : 'background: rgba(255,255,255,0.06); color: #D9D5CE'),
          tirar: conf ? () => this.setState({ mtRecTira: null, mtRec: { ...(st.mtRec || {}), [id]: recs.filter((x) => x.nm !== r.nm) } }) : () => this.setState({ mtRecTira: r.nm }) }; };
      const recOk = !!(rf && rf.nm && (rf.mot || '').trim().length >= 5);
      const recCampos = {
        recAbrir: () => this.setState({ mtRecF: rf ? null : { id, nm: '', mot: '', conf: false } }), recForm: !!rf,
        recNm: rf ? rf.nm : '', recMot: rf ? rf.mot : '',
        recOpcoes: MA_BASE.filter((x) => x[4] === 'match' && profs.some((pf) => x[2].toLowerCase().startsWith(pf.toLowerCase().slice(0, 5))) && !naLista.includes(x[0])).concat(MA_BASE.filter((x) => x[4] === 'match' && !naLista.includes(x[0]) && !profs.some((pf) => x[2].toLowerCase().startsWith(pf.toLowerCase().slice(0, 5)))))
          .map((x) => ({ v: x[0], t: x[0] + ' · ' + x[2] + ' · ' + x[3] })),
        recEscolhe: (e) => this.setState({ mtRecF: { ...rf, nm: e && e.target ? e.target.value : '', conf: false } }),
        recMotivo: (e) => this.setState({ mtRecF: { ...rf, mot: e && e.target ? e.target.value : '', conf: false } }),
        recFalta: !rf ? '' : !rf.nm ? 'Escolha o profissional.' : !recOk ? 'Escreva o motivo (5 letras ou mais).' : rf.conf ? 'Ele passa a ver este pedido e pode mandar proposta. A lista da cliente não muda.' : '',
        recCancelar: () => this.setState({ mtRecF: null }),
        recSalvarTxt: rf && rf.conf ? 'Tem certeza? Sim, liberar' : 'Liberar',
        recSalvarEstilo: 'height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; ' + (recOk ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67'),
        recSalvar: !recOk ? () => {} : !rf.conf ? () => this.setState({ mtRecF: { ...rf, conf: true } }) : () => { setRec(recs.concat([{ nm: rf.nm, mot: rf.mot.trim(), quem: 'Rafael', quando: 'hoje' }])); this.setState({ mtRecF: null }); } };
      const lista = c.ent.map(pro);
      const listaRec = recs.map(recPro);
      Object.assign(mt, {
        quando, profissao: profs.join(' ou '),
        abas: [['principal', 'Principal', 'M3 10l9-7 9 7v10H3zM9 20v-6h6v6'], ['entregues', 'Entregues', 'M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6'], ['funil', 'Funil da IA', 'M3 4h18l-7 8v7l-4 2v-9z'], ['tempo', 'Linha do tempo', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2']].map(([a2, label, d]) => { const on = a2 === aba; return { label, d, on: String(on), pick: vai(a2), tinta: on ? '#E8611A' : '#8F8B85',
          estilo: 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: ' + (on ? '#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)' : 'transparent'),
          textoEstilo: 'max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: ' + (on ? '700; color: #D4551A' : '500; color: #B5B1AA') }; }),
        emPrincipal: aba === 'principal', emEntregues: aba === 'entregues', emFunil: aba === 'funil', emTempo: aba === 'tempo',
        cliAvatar: av(40) + '; font-size: 13px',
        ficha: [['Tamanho', tam], ['Prazo', prazo], ['Local', local]].map(([l, v]) => ({ l, v })),
        intNivel: NIV[0], intEstilo: 'font-size: 14px; font-weight: 700; color: ' + NIV[1], intTexto: D.int[3],
        intBarras: [0, 1, 2].map((k) => ({ estilo: 'width: 7px; height: ' + (10 + k * 4) + 'px; align-self: flex-end; border-radius: 2px; background: ' + (k <= D.int[2] ? NIV[1] : 'rgba(255,255,255,0.12)') })),
        rua: D.rua, endLinhas: D.end.map((t) => ({ t })),
        mapsHref: D.geo ? 'https://www.google.com/maps?q=' + D.geo[0] + ',' + D.geo[1] : 'https://www.google.com/maps',
        coordTxt: D.geo ? D.geo[0].toFixed(4).replace('.', ',') + ' · ' + D.geo[1].toFixed(4).replace('.', ',') : '',
        servico: D.servico, destaque: D.ia[0], resumo: D.ia[1].map(([rotulo, texto]) => ({ rotulo, texto })),
        verIntencao: true, verLocal: true, verResumoIA: true,
        gradeDoPedido: 'display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; padding: 20px', pedidoEstilo: 'display: flex; flex-direction: column; gap: 6px; padding-left: 18px; border-left: 1px solid rgba(255,255,255,0.06)',
        top: lista.slice(0, 3).map((x) => ({ ...x, avatar: av(34), linha: x.linha.split(' · ').slice(0, 1).concat(x.linha.split(' · ').slice(2)).join(' · '), final: x.final,
          cartao: 'flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; padding: 14px; border: 0; border-radius: 16px; font-family: inherit; text-align: left; cursor: pointer; color: inherit; background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)' })),
        maisN: lista.length > 3 ? '+' + (lista.length - 3) : '', maisTxt: lista.length > 3 ? (lista.length - 3 === 1 ? 'profissional' : 'profissionais') : '',
        maisEstilo: lista.length > 3 ? 'width: 120px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border: 1px dashed rgba(255,255,255,0.16); border-radius: 16px; font-family: inherit; cursor: pointer; background: transparent' : 'display: none',
        verEntregues: vai('entregues'), verFunil: vai('funil'),
        escolhidosNota: c.ent.length ? c.ent.length + (c.ent.length === 1 ? ' perfil entregue' : ' perfis entregues') + ' à cliente' : '',
        semEntTxt: 'Veja no funil onde cada um ficou de fora.',
        diretrizes: [['Regras duras', ['No match e com a profissão do pedido', 'Na área de atuação dele (raio de cada um)', 'Não bloqueou o cliente', 'Menos de ' + MT_REG.carga + ' chamadas nos últimos 7 dias']],
          ['Palpite do código', ['Especialidade (nível 1 a 4)', 'Distância dentro da área', 'Preço contra a estimativa', 'Avaliação e histórico (peso 0 até 6 contratos)']],
          ['IA de escolha', ['Lê só o texto do perfil e do pedido, sem nome nem nota', 'Aderência e encaixe, de 0 a 4', 'Conflito com o "não faço" tira da lista', 'Bônus de 0 a +' + MT_REG.margem + '; nunca baixa a %']],
          ['A lista', ['Até ' + MT_REG.max + ' sugestões: ' + MT_REG.grupo + ' que mais combinam + ' + MT_REG.grupo + ' outras opções', 'Selo "Combina com seu perfil" quando o bônus do perfil passa de ' + num(MT_REG.limiar), 'O cliente vê a % na escala de 80 a 98', 'O cliente chama até ' + MT_REG.chama]]]
          .map(([t, itens], i) => ({ n: String(i + 1), t, itens: itens.map((x) => ({ t: x })) })),
        grupos: [['Os que mais combinam', 'as ' + MT_REG.grupo + ' primeiras da lista' + (listaRec.length ? ' + ' + listaRec.length + ' da equipe' : ''), listaRec.concat(lista.slice(0, MT_REG.grupo)), true], ['Outras opções', 'da ' + (MT_REG.grupo + 1) + 'ª à ' + MT_REG.max + 'ª', lista.slice(MT_REG.grupo), false]].filter((g) => g[3] || g[2].length).map(([titulo, sub, pros, primeiro]) => ({ titulo, sub, pros, primeiro })),
        ...recCampos,
        tempo: mt.tempo.map((v, i, arr) => ({ ...v, linha: i === arr.length - 1 ? 'display: none' : 'flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)' })),
      }); }
    const mtExtra = {
      mtModos: [['config', 'Configurações', 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4'], ['eventos', 'Eventos de match', 'M13 2 4 14h7l-1 8 9-12h-7z']].map(([id, label, d]) => { const on = mtModo === id;
        return { label, d, on: on ? 'true' : 'false', pick: () => this.setState({ mtModo: id }), estilo: 'height: 34px; border: 0; cursor: pointer; padding: 0 14px; border-radius: 7px; font-family: inherit; font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 8px; transition: background .2s ease, color .2s ease; ' + (on ? 'background: rgba(232,97,26,0.16); color: #E8611A' : 'background: transparent; color: #8F8B85') }; }),
      mtModosEstilo: 'display: flex; gap: 4px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)',
      mtFiltros: [['todos', 'Todos', MT.length], ['ninguem', 'Ninguém entregue', MT.filter((E) => E[10][0] === 'ninguem').length]].map(([id, label, n]) => ({ label, conta: String(n), pick: () => this.setState({ mtFil: id }), estilo: seg(mtFil === id), contaEstilo: 'font-size: 11px; font-weight: 600; color: ' + (mtFil === id ? '#B5B1AA' : '#6F6C67') })),
      mtFiltrosEstilo: mtModo === 'eventos' ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none',
      mtConfig: mtModo === 'config', mtEventos: mtModo === 'eventos', mtCards, mtModal: !!ME, mt, mtFechar: () => this.setState({ mtAberto: null, mtAba: null }) };

    // Kirios: a % prevê quem fecha? (routerAdmin.js:220; analise/Kirios.tsx). É código, não IA.
    const KR = [['55 a 70%', 4, 61], ['70 a 80%', 9, 74], ['80 a 90%', 17, 96], ['90 a 98,5%', 29, 58]];
    // Fora do exemplo: calibração real (GET /admin/analise/kirios, 5 faixas: cartões mostrados e % que fechou).
    const KRR = comExemplo() ? null : ler(this, '/admin/analise/kirios?dias=90', (j) => (Array.isArray(j && j.calibracao) ? j.calibracao : []));
    const kr = KRR ? { sub: 'De cada faixa da % mostrada, quantos cartões viraram contrato · últimos 90 dias',
      faixas: (KRR.valor || []).filter((f) => f.cartoes).map((f) => ({ l: f.faixa, v: f.fechou_pct == null ? '-' : f.fechou_pct + '%', n: f.cartoes + (f.cartoes === 1 ? ' cartão' : ' cartões'), barra: 'display: block; height: 100%; border-radius: 6px; width: ' + Math.max(3, Number(f.fechou_pct || 0)) + '%; background: rgba(232,97,26,0.7)' })),
      leitura: KRR.carregando ? 'Carregando…' : KRR.erro ? 'Não deu para ler: ' + KRR.erro : (KRR.valor || []).some((f) => f.cartoes) ? 'Quanto maior a %, mais fecha: a % está separando bem. Se as barras ficarem parecidas, a % deixou de prever e o cálculo precisa de revisão.' : 'Sem dados ainda: nenhum cartão mostrado nos últimos 90 dias.' } : { sub: 'De cada faixa da % mostrada, quantos dos chamados viraram contrato · últimos 90 dias',
      faixas: KR.map(([l, pc, n]) => ({ l, v: pc + '%', n: n + ' chamados', barra: 'display: block; height: 100%; border-radius: 6px; width: ' + Math.max(3, pc / 35 * 100) + '%; background: rgba(232,97,26,' + (0.35 + pc / 50).toFixed(2) + ')' })),
      leitura: 'Quanto maior a %, mais fecha: a % está separando bem. Se as barras ficarem parecidas, a % deixou de prever e o cálculo precisa de revisão.' };
    const solto = this.props.solto !== false;
    // Eventos de match com dados reais (dados/match.ts). Enquanto carrega, a lista fica vazia.
    const R = matchReal(this, st, { av, sig, tagEstilo, chip, rgba, seg, revisor: painel.revisor });
    let mtNumerosR = mtNumeros;
    let mtErro = '';
    if (R && R.erro) {
      // Erro de leitura não vira lista vazia nem números zerados (lote 2, E1).
      Object.assign(mtExtra, { mtCards: [], mtFiltros: [], mtModal: false });
      mtNumerosR = [];
      mtErro = 'Não deu para ler: ' + R.erro;
    } else if (R) {
      Object.assign(mtExtra, { mtCards: R.mtCards, mtFiltros: R.mtFiltros, mtModal: R.mtModal, mt: R.mt || { regras: [], pedido: [], leitura: [], tempo: [], funil: [], ent: [], perto: [], pesos: [] } });
      mtNumerosR = R.mtNumeros;
    } else {
      Object.assign(mtExtra, { mtCards: [], mtModal: false });
      // Sem os eventos reais (carregando ou sem rota para quem vê): nada de número do exemplo.
      if (!comExemplo()) { Object.assign(mtExtra, { mtFiltros: [] }); mtNumerosR = []; }
    }
    return { kr, ...mtExtra, mtErro, maNumerosVis: mtModo === 'eventos' ? mtNumerosR : maNumeros,
      fundo: solto ? '#0B0C0D' : 'transparent', respiro: solto ? '24px' : '0',
      maNumeros, maColunas, maLinhas, maVistas, ma, maModal: !!MX, maSalvar, maFechar: () => this.setState({ maAberto: null, maRasc: null }),
      maMotivo: (e) => this.setState({ maRasc: { ...(st.maRasc || {}), mot: e && e.target ? e.target.value : '' } }),
      maVistaEstilo: (st.mtModo || 'config') === 'config' ? 'display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.04)' : 'display: none',
      maQuadroEstilo: (st.maVista || 'quadro') === 'quadro' ? 'display: flex; gap: 14px; align-items: flex-start; overflow-x: auto; padding-bottom: 12px' : 'display: none',
      maListaEstilo: st.maVista === 'lista' ? 'border-radius: 18px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); padding: 14px 16px; display: flex; flex-direction: column' : 'display: none',
      maAviso: st.maAviso || '', maAvisoEstilo: st.maAviso ? 'position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 60; max-width: min(640px, calc(100% - 40px)); padding: 12px 16px; border-radius: 12px; background: #1E2123; box-shadow: 0 8px 30px rgba(0,0,0,0.45), inset 0 0 0 1px ' + (/^Não deu/.test(st.maAviso) ? 'rgba(248,113,113,0.5)' : 'rgba(245,184,75,0.4)') + '; font-size: 13px; font-weight: 600; color: ' + (/^Não deu/.test(st.maAviso) ? '#F87171' : '#F4F2EE') : 'display: none', maFecharAviso: () => this.setState({ maAviso: '' }),
      maRodape: (st.maVista === 'lista' ? 'Em ordem alfabética. O botão liga e desliga o match; tocar no nome abre os detalhes.' : 'Arraste o card entre No match e Fora do match, ou toque nele para mudar. Pendência e Pausado vêm da conta (verificação, profissão reconhecida ou suspensão).') + (MR.erro ? ' Erro ao carregar: ' + String((MR.erro && MR.erro.message) || MR.erro) + '.' : ''),
    };
  }
}
