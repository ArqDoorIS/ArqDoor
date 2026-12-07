// @ts-nocheck
/* Lógica da tela Online, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Online.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { comExemplo } from '../ponte';
import { linhaDaPresenca, presencaAoVivo } from '../dados/presenca';
export const definicaoDasProps = {"$preview":{"width":1440,"height":1000}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { aba: 'todos' }; }
  renderVals() {
    const st = this.state;
    // Fora do ?demo: presença ao vivo do backend (dados/presenca.ts). O exemplo do protótipo fica só no ?demo.
    const PR = comExemplo() ? null : presencaAoVivo(this);
    const P = PR ? [...PR.online, ...PR.recentes].map(linhaDaPresenca) : [
      ['Diego Ramos', 'DR', 'PH #75', 'Profissional · Jandira', 'Propostas', '07:20', '14 min', 'Android · app 2.0.0', true],
      ['Visitante sem conta', '?', 'teste da IA', 'Sem conta · São Paulo', 'Chat com IA', '07:38', '16 min', 'Navegador · iPhone', true],
      ['Carla Antunes', 'CA', 'PH #77', 'Profissional · Campinas', 'Habilitação', '07:45', '9 min', 'Android · app 2.0.0', true],
      ['Marcos Lima', 'ML', 'PH #72', 'Profissional · São Paulo', 'Conversas', '07:51', '3 min', 'Android · app 1.9.4', true],
      ['Cliente exemplo', 'CE', 'PH #70', 'Cliente · Osasco', 'Pedido de Osasco', '07:30', '24 min', 'Android · app 2.0.0', true],
      ['Visitante sem conta', '?', 'teste da IA', 'Sem conta · Barueri', 'Chat com IA', '07:47', '7 min', 'Navegador · Android', true],
      ['Profissional exemplo', 'PE', 'PH #68', 'Profissional · Guarulhos', 'Início', '07:52', '2 min', 'Android · app 2.0.0', true],
      ['Ana Souza', 'AS', 'PH #76', 'Profissional · Santo André', 'Perfil', '07:53', '1 min', 'Android · app 2.0.0', true],
      ['Paulo Mendes', 'PM', 'PH #74', 'Profissional · Mauá', 'Catálogo', '07:54', 'agora', 'Android · app 2.0.0', true],
      ['Rita Gomes', 'RG', 'PH #73', 'Cliente · São Paulo', 'saiu às 07:40', '07:12', '28 min', 'Navegador · Windows', false],
      ['Visitante sem conta', '?', 'teste da IA', 'Sem conta · Osasco', 'saiu às 07:33', '07:29', '4 min', 'Navegador · iPhone', false],
    ].map(([nome, sigla, ph, papel, tela, inicio, dur, aparelho, vivo]) => ({ nome, sigla, ph, papel, tela, inicio, dur, aparelho, vivo, href: 'Perfil.dc.html' }));
    const on = P.filter((p) => p.vivo).length;
    const filtros = { todos: () => true, profissionais: (p) => p.papel.startsWith('Profissional'), clientes: (p) => !p.papel.startsWith('Profissional') };
    const abas = [['todos', 'Todos'], ['profissionais', 'Profissionais'], ['clientes', 'Clientes e visitantes']].map(([id, label]) => ({
      label, pick: () => this.setState({ aba: id }),
      estilo: 'border: 0; cursor: pointer; padding: 8px 16px; border-radius: 999px; font-family: inherit; font-size: 13px; font-weight: 600; ' + (id === st.aba ? 'background: #F3EFD9; color: #141413' : 'background: transparent; color: #B5B1AA'),
    }));
    const linhas = P.filter(filtros[st.aba]).map((p) => ({ ...p, classe: p.vivo ? 'vivo' : '', cor: p.vivo ? '#F87171' : '#6F6C67', estado: p.vivo ? 'Online' : 'Desconectado' }));
    const resumo = !PR ? on + ' pessoas no app agora. Abra uma para ver as sessões e as ações de cada uma.'
      : PR.erro && !PR.carregou ? 'Não deu para ler a presença agora: ' + PR.erro
      : !PR.carregou ? 'Carregando quem está online...'
      : (on === 1 ? '1 pessoa' : on + ' pessoas') + ' no app ou no site agora' + (PR.conectado ? ', ao vivo.' : ' (sem conexão ao vivo; mostrando a última leitura).');
    const vazio = PR && PR.carregou && !linhas.length ? 'Ninguém online agora e ninguém saiu nas últimas 24 horas.' : '';
    return { abas, linhas, resumo, vazio, temVazio: !!vazio };
  }
}
