// @ts-nocheck
/* Componente de mapa do remake. Sem API de mapa (ordem do Rafael, 07/12/2026): todo lugar com
 * mapa mostra só "sem API", na mesma altura do mapa do protótipo (MapaBase.dc.html). */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"altura":{"editor":"number","default":380},"filtro":{"editor":"enum","options":["tudo","obra","pro","nenhum"],"default":"tudo"},"limpo":{"editor":"boolean","default":false},"foco":{"editor":"text","default":""},"$preview":{"width":1200,"height":380}};
export default class Component extends DCLogic {
  renderVals() {
    const altura = Number(this.props.altura) || 380;
    return {
      caixa: 'position: relative; width: 100%; height: ' + altura + 'px; box-sizing: border-box; border-radius: 14px; overflow: hidden; display: flex; align-items: center; justify-content: center; font-family: \'Plus Jakarta Sans\', system-ui, sans-serif; background: #0C0F11; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06)',
    };
  }
}
