// @ts-nocheck
/* Lógica da tela Sidebar, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Sidebar.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { painel, comExemplo } from '../ponte';
export const definicaoDasProps = {"ativo":{"editor":"enum","options":["visao","pessoas","negocios","mapa","financeiro","ia","sistema"],"default":"visao"},"altura":{"editor":"number","default":0},"$preview":{"width":96,"height":860}};
export default class Component extends DCLogic {
  renderVals() {
    const ativo = this.props.ativo ?? 'visao';
    const s = {};
    ['visao', 'pessoas', 'negocios', 'mapa', 'financeiro', 'ia', 'sistema'].forEach((id) => {
      const on = id === ativo;
      // Revisor: só Visão geral e Pessoas (verificações); as outras rotas do backend são do dono.
      // O Mapa não tem API (Rafael, 07/12): fora do exemplo, o item levava a "Sem dados ainda" (lote 4).
      const oculto = (painel.revisor && !['visao', 'pessoas'].includes(id)) || (id === 'mapa' && !comExemplo());
      s[id] = {
        item: 'width: 72px; padding: 6px 0 8px; display: flex; flex-direction: column; align-items: center; gap: 5px; border-radius: 18px' + (oculto ? '; display: none' : ''),
        bola: 'width: 46px; height: 46px; border-radius: 23px; display: flex; align-items: center; justify-content: center; ' + (on ? 'background: #F3EFD9; box-shadow: 0 6px 22px rgba(243,239,217,0.22)' : 'background: rgba(255,255,255,0.05)'),
        tinta: on ? '#141413' : '#B5B1AA',
        texto: 'font-size: 10.5px; font-weight: ' + (on ? '700' : '500') + '; color: ' + (on ? '#F4F2EE' : '#8F8B85') + '; text-align: center; line-height: 1.2',
      };
    });
    return { alturaEstilo: 'width: 88px; ' + (this.props.altura ? 'height: ' + this.props.altura + 'px' : 'height: calc(100vh - 40px); min-height: 640px'), s };
  }
}
