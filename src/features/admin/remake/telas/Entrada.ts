// @ts-nocheck
/* Lógica da tela Entrada, portada do protótipo (rascunhos/gabinete/painel-admin-remake/Entrada.dc.html, versão 1796621586-3a5e). */
import { DCLogic } from '../dc/runtime';
import { painel, AMBIENTE } from '../ponte';
import { apiRequest } from '@/lib/queryClient';
export const definicaoDasProps = {"$preview":{"width":1440,"height":900}};
export default class Component extends DCLogic {
  constructor(p) { super(p); this.state = { amb: AMBIENTE, passo: 'senha', email: '', senha: '', verSenha: false, codigo: '', aviso: '', enviando: false, desafio: null }; }
  // Login real: POST /admin/auth/login (aparelho novo recebe código por e-mail) e /admin/auth/verify-device.
  async entrar(reenvio) {
    if (this.state.enviando) return;
    this.setState({ enviando: true, aviso: '' });
    try {
      const r = await apiRequest('POST', '/admin/auth/login', { email: this.state.email.trim(), password: this.state.senha });
      const j = await r.json().catch(() => null);
      if (!r.ok) return this.setState({ aviso: (j && j.message) || 'Não foi possível entrar.' });
      if (j && j.data && j.data.needs_device_verification) {
        return this.setState({ passo: 'codigo', desafio: j.data.challenge, codigo: '', aviso: reenvio ? 'Outro código enviado. O anterior deixa de valer.' : '' });
      }
      painel.entrar && painel.entrar(j && j.data ? j.data : {});
    } catch (e) {
      this.setState({ aviso: 'Não foi possível falar com o servidor.' });
    } finally {
      this.setState({ enviando: false });
    }
  }
  async confirmar() {
    if (this.state.enviando) return;
    this.setState({ enviando: true, aviso: '' });
    try {
      const r = await apiRequest('POST', '/admin/auth/verify-device', { challenge: this.state.desafio, code: this.state.codigo.trim() });
      const j = await r.json().catch(() => null);
      if (!r.ok) return this.setState({ aviso: (j && j.message) || 'Código não confere.' });
      painel.entrar && painel.entrar(j && j.data ? j.data : {});
    } catch (e) {
      this.setState({ aviso: 'Não foi possível falar com o servidor.' });
    } finally {
      this.setState({ enviando: false });
    }
  }
  renderVals() {
    // Login em dois passos: routerAdmin.js:76-79 (e-mail e senha; código por e-mail só em aparelho novo; sair)
    const st = this.state;
    const stg = st.amb === 'staging';
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.email.trim()) && st.senha.length >= 1;
    const codOk = /^\d{6}$/.test(st.codigo.trim());
    const bt = (ok) => 'height: 44px; border: 0; border-radius: 12px; font-family: inherit; font-size: 14px; font-weight: 800; ' + (ok ? 'cursor: pointer; background: #E8611A; color: #141413' : 'cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67');
    return {
      faixaEstilo: stg ? 'padding: 8px 16px; text-align: center; font-size: 12.5px; font-weight: 800; letter-spacing: 0.4px; color: #141413; background: #F5B84B' : 'display: none',
      faixaTxt: 'STAGING · dados de teste, nada aqui chega aos clientes',
      ambientes: [['producao', 'Produção'], ['staging', 'Staging']].map(([id, label0]) => { let label = label0; const on = st.amb === id; if (id === 'producao' && st.prodConf) label = 'Tem certeza? Ir para Produção';
        return { label, on: String(on), pick: () => (id === st.amb ? this.setState({ prodConf: false }) : id === 'producao' ? (st.prodConf ? painel.trocarAmbiente && painel.trocarAmbiente('producao') : this.setState({ prodConf: true })) : painel.trocarAmbiente && painel.trocarAmbiente('staging')),
        estilo: 'flex: 1; border: 0; cursor: pointer; padding: 8px 12px; border-radius: 8px; font-family: inherit; font-size: 13px; font-weight: 700; ' + (on ? (id === 'staging' ? 'background: rgba(245,184,75,0.18); color: #F5B84B' : 'background: rgba(255,255,255,0.12); color: #F4F2EE') : 'background: transparent; color: #8F8B85') }; }),
      ambNome: stg ? 'staging' : 'produção',
      passoSenha: st.passo === 'senha', passoCodigo: st.passo === 'codigo',
      email: st.email, senha: st.senha, codigo: st.codigo, aviso: st.aviso,
      // O olho da senha (17/12/2026, spec 2026-12-olho-na-senha): começa fechado.
      senhaTipo: st.verSenha ? 'text' : 'password', olhoVisivel: !!st.verSenha, olhoEscondido: !st.verSenha,
      olhoRotulo: st.verSenha ? 'Ocultar senha' : 'Mostrar senha', olhoAberto: String(!!st.verSenha),
      alternarOlho: () => this.setState({ verSenha: !this.state.verSenha }),
      avisoEstilo: st.aviso ? 'font-size: 12.5px; color: #FF9B8A' : 'display: none',
      digitaEmail: (e) => this.setState({ email: e.target.value, aviso: '' }), digitaSenha: (e) => this.setState({ senha: e.target.value, aviso: '' }),
      digitaCodigo: (e) => this.setState({ codigo: e.target.value.replace(/\D/g, '').slice(0, 6), aviso: '' }),
      entrarEstilo: bt(emailOk), codigoEstilo: bt(codOk),
      entrar: () => { if (!emailOk) return this.setState({ aviso: 'Preencha e-mail e senha.' }); this.entrar(false); },
      confirmarCodigo: () => { if (!codOk) return this.setState({ aviso: 'O código tem 6 números.' }); this.confirmar(); },
      reenviar: () => this.entrar(true),
      voltar: () => this.setState({ passo: 'senha', aviso: '' }),
      sair: () => { this.setState({ passo: 'senha', senha: '', verSenha: false, codigo: '', aviso: '' }); painel.sair && painel.sair(); },
      parar: (e) => e.stopPropagation(),
    };
  }
}
