// @ts-nocheck
/* Tela sem dados (07/12/2026): fora do `npm run dev` com ?demo, as telas do protótipo que ainda não
 * têm rota no backend (Perfis online, Mapa, IA e regras, Sistema) mostram só isto, sem exemplo. */
import { DCLogic } from '../dc/runtime';
export const definicaoDasProps = {"titulo":{"editor":"text","default":""},"ativo":{"editor":"text","default":"visao"},"texto":{"editor":"text","default":""},"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  renderVals() {
    return {
      titulo: this.props.titulo || 'Sem dados',
      ativo: this.props.ativo || 'visao',
      texto: this.props.texto || 'Sem dados ainda: esta tela ainda não está ligada ao servidor. Nada aqui é exemplo nem é salvo.',
    };
  }
}
