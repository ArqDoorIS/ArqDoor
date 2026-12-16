// @ts-nocheck
/* Lógica da tela Topbar, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Topbar.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { painel, fmt, AMBIENTE, EM_TESTE } from '../ponte';
import * as V from '../dados/visao';
import * as EQ from '../dados/equipe';
export const definicaoDasProps = {"$preview":{"width":1280,"height":72}};
export default class Component extends DCLogic {
  renderVals() {
    // Ícone puro na cor de cada número, sem borda nem fundo.
    // Números reais (07/12/2026). "Em proteção": pagamentos aprovados de contratos em andamento
    // (aproximação; o valor exato, pago menos repassado, pede rota nova).
    const dono = !painel.revisor;
    // totais da API, não das primeiras páginas (lote 2 da validação do admin, E5)
    const ped = dono ? V.pedidosAbertos(this) : null;
    const ativos = dono ? V.contratosAtivos(this) : null;
    const prot = dono ? V.emProtecao(this) : null;
    const num = (l, f) => !dono ? 'só o dono' : !l || l.carregando ? '…' : l.erro ? '?' : f(l.valor);
    const pilulas = [
      ['Pedidos abertos', num(ped, (v) => String(v)), '#F87171', 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4'],
      ['Contratos ativos', num(ativos, (v) => String(v)), '#F5B84B', 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4'],
      ['Em proteção', num(prot, (v) => (v === null ? '?' : fmt.reais(v))), '#7AA7FF', 'M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z'],
    ].filter(() => dono).map(([label, valor, cor, d]) => ({ label, valor, cor, d }));
    const m = painel.membro || {};
    const quem = { nome: m.nome || m.email || 'Equipe', sigla: fmt.sigla(m.nome || m.email || 'EQ'), papel: m.role === 'reviewer' ? 'Revisor' : 'Dono' };
    const aberto = !!(this.state && this.state.menu);
    // Ambiente: o do servidor em uso (AmbienteDoPainel.tsx). Ir para produção pede confirmação; staging mostra faixa amarela.
    const S = this.state || {}; const amb = AMBIENTE; const stg = amb === 'staging';
    const ambExtra = {
      faixaEstilo: stg ? 'flex: 1 1 100%; padding: 7px 14px; border-radius: 10px; text-align: center; font-size: 12px; font-weight: 800; letter-spacing: 0.4px; color: #141413; background: #F5B84B' : 'display: none',
      faixaTexto: EM_TESTE ? 'STAGING · TESTE DO CÓDIGO DO STAGING (ainda não publicado) · dados de teste' : 'STAGING · dados de teste, nada aqui chega aos clientes',
      ambNome: stg ? 'Staging' : 'Produção', ambAberto: !!S.ambMenu,
      ambEstilo: 'display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 14px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; border: 1px solid ' + (stg ? 'rgba(245,184,75,0.4); background: rgba(245,184,75,0.1); color: #F5B84B' : 'rgba(255,255,255,0.08); background: rgba(255,255,255,0.05); color: #D9D5CE'),
      ambPonto: 'width: 8px; height: 8px; border-radius: 4px; background: ' + (stg ? '#F5B84B' : '#7EE0B0'),
      ambAlternar: () => this.setState({ ambMenu: !S.ambMenu, ambConf: false }), ambFechar: () => this.setState({ ambMenu: false, ambConf: false }),
      ambOpcoes: [['producao', 'Produção', 'Clientes e dinheiro de verdade'], ['staging', 'Staging', 'Dados de teste']].map(([id, label, sub]) => { const on = id === amb; const conf = id === 'producao' && !on && S.ambConf;
        return { label: conf ? 'Tem certeza? Ir para Produção' : label + (on ? ' · atual' : ''), sub,
          estilo: 'display: flex; align-items: center; min-height: 44px; padding: 6px 12px; border: 0; border-radius: 10px; font-family: inherit; font-size: 13px; font-weight: 700; text-align: left; cursor: pointer; ' + (conf ? 'background: #E8611A; color: #141413' : on ? 'background: rgba(255,255,255,0.08); color: #F4F2EE' : 'background: transparent; color: #EDEBE7'),
          pick: on ? () => this.setState({ ambMenu: false }) : id === 'producao' && !S.ambConf ? () => this.setState({ ambConf: true }) : () => { this.setState({ ambMenu: false, ambConf: false }); painel.trocarAmbiente && painel.trocarAmbiente(id); } }; }) };
    // Sino (07/12/2026): avisos da equipe calculados no servidor (/admin/sino), com marca de lido por membro.
    const SN = dono ? EQ.sino(this) : null; const SV = (SN && SN.valor) || { itens: [], naoLidas: 0, falhas: 0 };
    const sinoAberto = !!S.sino; const naoLidas = SV.naoLidas;
    const lerChaves = (chaves) => { if (!chaves.length) return; this.setState({ sinoAviso: '' }); EQ.marcarLidas(chaves).catch((er) => this.setState({ sinoAviso: 'Não deu para marcar: ' + String((er && er.message) || er).slice(0, 160) })); };
    const naoLidasChaves = SV.itens.filter((n) => !n.lida).map((n) => n.chave);
    const sinoVals = {
      sinoRotulo: !dono ? 'Notificações: só o dono' : naoLidas ? naoLidas + (naoLidas === 1 ? ' notificação não lida' : ' notificações não lidas') : 'Notificações da equipe',
      sinoBolinha: naoLidas ? '' : 'display: none', sinoQtd: naoLidas > 99 ? '99+' : String(naoLidas),
      sinoAberto, sinoAria: String(sinoAberto), sinoAlternar: () => dono && this.setState({ sino: !sinoAberto, menu: false }), sinoFechar: () => this.setState({ sino: false }),
      sinoTodasTxt: 'Marcar todas como lidas', sinoTodasLidas: () => lerChaves(naoLidasChaves),
      sinoTodasEstilo: 'height: 28px; padding: 0 10px; border-radius: 8px; border: 0; font-family: inherit; font-size: 11.5px; font-weight: 700; ' + (naoLidasChaves.length ? 'cursor: pointer; background: rgba(255,255,255,0.08); color: #EDEBE7' : 'display: none'),
      sinoAviso: S.sinoAviso || (SN && SN.carregando ? 'Carregando…' : SN && SN.erro ? 'Não deu para ler: ' + SN.erro : !SV.itens.length ? 'Nenhum aviso agora.' : SV.falhas ? 'Parte dos avisos não carregou agora.' : ''),
      sinoAvisoEstilo: 'padding: 0 8px; font-size: 12px; color: #8F8B85; ' + ((S.sinoAviso || (SN && (SN.carregando || SN.erro)) || !SV.itens.length || SV.falhas) ? '' : 'display: none'),
      sinoItens: SV.itens.map((n) => ({ ...n, quando: n.quando ? fmt.dataHora(n.quando) : '', link: n.link || '#',
        abrir: () => { if (!n.lida) lerChaves([n.chave]); this.setState({ sino: false }); },
        ler: () => lerChaves([n.chave]),
        estilo: 'display: flex; align-items: flex-start; gap: 10px; padding: 10px 8px; border-radius: 12px; background: ' + (n.lida ? 'transparent' : 'rgba(255,255,255,0.04)'),
        ponto: 'width: 8px; height: 8px; flex: none; margin-top: 6px; border-radius: 4px; background: ' + (n.lida ? 'transparent' : '#E8611A'),
        lerEstilo: n.lida ? 'display: none' : 'flex: none; height: 26px; padding: 0 8px; border-radius: 8px; border: 0; background: rgba(255,255,255,0.06); color: #B5B1AA; font-family: inherit; font-size: 11px; font-weight: 700; cursor: pointer' })),
    };
    // ehDono: o sino é só do dono (validação do admin, lote 4); o menu da conta não tem mais "Customizar
    // perfil" (sem backend) nem "Abrir o painel antigo" (o novo alcança tudo; a rota do antigo saiu).
    return { ...ambExtra, ...quem, pilulas, aberto, ehDono: dono,
      // só pessoa, por nome ou "#id"; o revisor não tem a Lista de Pessoas (lote 2, E7)
      buscaEstilo: dono ? 'display: flex; align-items: center; gap: 10px; height: 42px; padding: 0 8px 0 14px; border-radius: 999px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); flex: 0 1 340px; min-width: 220px' : 'display: none',
      busca: S.busca || '', digitaBusca: (e) => this.setState({ busca: e.target.value }),
      teclaBusca: (e) => { e.stopPropagation(); if (e.key === 'Enter' && (S.busca || '').trim()) this.ir('Pessoas.dc.html#aba=lista&busca=' + encodeURIComponent((S.busca || '').trim())); },
      ...sinoVals,
      sair: () => { this.setState({ menu: false }); painel.sair && painel.sair(); },
      menuAria: String(aberto), alternar: () => this.setState({ menu: !aberto }), fechar: () => this.setState({ menu: false }), setaEstilo: 'flex: none; transition: transform .2s; transform: rotate(' + (aberto ? '180deg' : '0deg') + ')' };
  }
}
