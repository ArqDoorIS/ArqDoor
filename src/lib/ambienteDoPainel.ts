/**
 * Ambiente do painel admin: PRODUÇÃO ou STAGING (15/11/2026).
 *
 * O site é compilado para UM servidor (VITE_API_URL): o de produção fala com
 * api.arqdoor.com e o de staging com api.staging.arqdoor.com. O painel precisa operar os
 * dois, então nele (e só nele) quem escolhe o servidor é o seletor "Produção | Staging",
 * guardado neste navegador. O resto do site continua no servidor da compilação.
 *
 * Os dois ambientes ficam separados de verdade:
 *   - bancos diferentes: conta, contrato e pagamento de um não existem no outro;
 *   - login separado: o cookie `admin_token` é host-only (backend src/utils/authCookies.js),
 *     então o login em api.staging.arqdoor.com não vale em api.arqdoor.com e vice-versa;
 *   - a troca recarrega a página, para nenhum dado de um ambiente ficar na tela do outro.
 *
 * O servidor de staging já aceita o painel de admin.arqdoor.com (CORS fixo no backend,
 * src/server.js), e admin.arqdoor.com e api.staging.arqdoor.com são o mesmo "site"
 * (arqdoor.com), então o cookie SameSite=Lax do admin vai junto.
 *
 * Um endereço só (Vitor, 15/12/2026): o painel é admin.arqdoor.com, com o seletor. Quem abre
 * staging.arqdoor.com/admin vai para admin.arqdoor.com?ambiente=staging; quem abre
 * arqdoor.com/admin vai para admin.arqdoor.com?ambiente=producao. O `?ambiente=` vira a escolha
 * guardada e sai do endereço. No Staging, o admin.arqdoor.com roda o código do painel que está
 * em produção (com os dados do staging). Para ver no navegador o código do painel que ainda está
 * só no staging, há o atalho de teste (`modoDeTeste`, abaixo).
 * Spec: specs/features/2026-12-painel-um-endereco.
 */
export type AmbienteDoPainel = "producao" | "staging";

export const SERVIDOR_DO_AMBIENTE: Record<AmbienteDoPainel, string> = {
  producao: "https://api.arqdoor.com",
  staging: "https://api.staging.arqdoor.com",
};

const CHAVE = "painel_ambiente";
const CHAVE_TESTE = "painel_testar";

/**
 * Atalho de teste (Vitor, 15/12/2026): staging.arqdoor.com/admin?testar=1 abre ali mesmo o painel
 * com o código do staging, para conferir tela nova antes de produção. Só no host do staging; fica
 * ligado na aba (sessionStorage), para recarregar e navegar sem perder. Nele o ambiente fica preso
 * em Staging: código ainda não publicado nunca fala com os dados de produção. Sem o atalho, o
 * staging.arqdoor.com/admin continua indo para admin.arqdoor.com.
 */
export function modoDeTeste(local: Pick<Location, "hostname" | "search"> | undefined = typeof window !== "undefined" ? window.location : undefined): boolean {
  if (!local || !/^staging\.arqdoor\.com$/i.test(local.hostname)) return false;
  try {
    if (new URLSearchParams(local.search).get("testar") === "1") {
      sessionStorage.setItem(CHAVE_TESTE, "1");
      return true;
    }
    return sessionStorage.getItem(CHAVE_TESTE) === "1";
  } catch {
    return false;
  }
}

/** Está no painel? (admin.arqdoor.com, ou /admin em qualquer host) */
export function estaNoPainel(local: Pick<Location, "hostname" | "pathname"> | undefined = typeof window !== "undefined" ? window.location : undefined): boolean {
  if (!local) return false;
  return local.hostname.startsWith("admin.") || local.pathname === "/admin" || local.pathname.startsWith("/admin/");
}

/** `?ambiente=staging` ou `?ambiente=producao` no endereço (vindo de um redirecionamento). */
export function escolhaDoEndereco(busca: string = typeof window !== "undefined" ? window.location.search : ""): AmbienteDoPainel | null {
  const v = new URLSearchParams(busca).get("ambiente");
  return v === "producao" || v === "staging" ? v : null;
}

/**
 * O ambiente escolhido neste navegador (null = nunca escolheu: vale o da compilação).
 * No painel, o `?ambiente=` do endereço manda e fica guardado (o token anti-CSRF do outro
 * servidor sai, como na troca pelo seletor).
 */
export function ambienteEscolhido(noPainel = estaNoPainel(), doEndereco = noPainel ? escolhaDoEndereco() : null, teste = noPainel && modoDeTeste()): AmbienteDoPainel | null {
  // no atalho de teste do staging, sempre o servidor do staging
  if (teste) return "staging";
  try {
    if (doEndereco) {
      if (localStorage.getItem(CHAVE) !== doEndereco) {
        localStorage.setItem(CHAVE, doEndereco);
        sessionStorage.removeItem("csrf_token");
      }
      return doEndereco;
    }
    const v = localStorage.getItem(CHAVE);
    return v === "producao" || v === "staging" ? v : null;
  } catch {
    return null;
  }
}

/** De que ambiente é um endereço de servidor. */
export function ambienteDoServidor(url: string): AmbienteDoPainel {
  return /staging/i.test(url) ? "staging" : "producao";
}

/**
 * O servidor que o site usa: no painel, o do ambiente escolhido; fora dele (ou sem
 * escolha), o da compilação.
 */
export function servidorDoSite(daCompilacao: string, noPainel = estaNoPainel(), escolhido = ambienteEscolhido()): string {
  if (noPainel && escolhido) return SERVIDOR_DO_AMBIENTE[escolhido];
  return daCompilacao;
}

/**
 * O endereço único do painel para quem abriu /admin em outro host do domínio
 * (staging.arqdoor.com/admin, arqdoor.com/admin, www.arqdoor.com/admin). null = fica onde está:
 * admin.<domínio>, computador de quem desenvolve, outro domínio ou fora do /admin.
 */
export function enderecoUnicoDoPainel(local: Pick<Location, "hostname" | "pathname" | "search" | "hash"> | undefined = typeof window !== "undefined" ? window.location : undefined): string | null {
  if (!local) return null;
  const host = local.hostname.toLowerCase();
  if (!/(^|\.)arqdoor\.com$/.test(host) || host.startsWith("admin.")) return null;
  if (!(local.pathname === "/admin" || local.pathname.startsWith("/admin/"))) return null;
  // atalho de teste: o painel do staging fica no staging
  if (modoDeTeste(local)) return null;
  const q = new URLSearchParams(local.search);
  q.set("ambiente", /^staging\./.test(host) ? "staging" : "producao");
  return `https://admin.${host.replace(/^(www|staging)\./, "")}/?${q.toString()}${local.hash || ""}`;
}

/** Tira o `?ambiente=` do endereço depois de guardado (o recarregar não depende mais dele). */
export function tirarEscolhaDoEndereco() {
  if (typeof window === "undefined" || !escolhaDoEndereco()) return;
  const q = new URLSearchParams(window.location.search);
  q.delete("ambiente");
  const busca = q.toString();
  window.history.replaceState(window.history.state, "", window.location.pathname + (busca ? "?" + busca : "") + window.location.hash);
}

/** Troca o ambiente do painel e recarrega a página (o login de cada um é separado). */
export function trocarAmbienteDoPainel(novo: AmbienteDoPainel) {
  // no atalho de teste, ir para Produção sai do atalho e vai para o endereço único
  if (novo !== "staging" && modoDeTeste()) {
    try { sessionStorage.removeItem(CHAVE_TESTE); } catch { /* sem armazenamento */ }
    window.location.assign("https://admin." + window.location.hostname.replace(/^staging\./i, "") + "/?ambiente=" + novo);
    return;
  }
  try {
    localStorage.setItem(CHAVE, novo);
    // o token anti-CSRF guardado é do servidor de antes
    sessionStorage.removeItem("csrf_token");
  } catch {
    /* sem armazenamento: segue no da compilação */
  }
  window.location.reload();
}

/* ---------- ambiente de um envio em massa (20/11/2026) ---------- */
/**
 * Em que ambiente cai um envio do painel (comunicado, notificação personalizada). Quem decide
 * quem recebe é o SERVIDOR, não a página: cada ambiente tem o seu banco, com as suas contas.
 * Por isso o ambiente sai do endereço da API em uso (o da compilação, VITE_API_URL, ou o do
 * seletor "Produção | Staging"), sem variável nova:
 *   - servidor local (localhost, 127.0.0.1, rede da casa) -> LOCAL;
 *   - servidor com "staging" no nome (api.staging.arqdoor.com) -> TESTE;
 *   - qualquer outro -> PRODUÇÃO. Na dúvida vale o aviso mais forte.
 * No caso normal bate com o domínio da página (arqdoor.com, staging.arqdoor.com, localhost).
 * Quando não bate, vale o servidor: o painel em localhost sem VITE_API_URL fala com
 * api.arqdoor.com (o padrão do queryClient) e manda para gente de verdade.
 */
export type AmbienteDoEnvio = "producao" | "teste" | "local";

export const NOME_DO_AMBIENTE: Record<AmbienteDoEnvio, string> = { producao: "PRODUÇÃO", teste: "TESTE", local: "LOCAL" };

const HOST_LOCAL = [
  /^localhost$/i, /\.localhost$/i, /\.local$/i, /^0\.0\.0\.0$/, /^\[?::1\]?$/,
  /^127(\.\d{1,3}){3}$/, /^10(\.\d{1,3}){3}$/, /^192\.168(\.\d{1,3}){2}$/, /^172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}$/,
];

/** O host é do computador de quem desenvolve (ou da rede da casa)? */
export function ehHostLocal(host: string): boolean {
  return HOST_LOCAL.some((r) => r.test(host));
}

const paginaAtual = () => (typeof window !== "undefined" ? window.location.href : "http://localhost/");

/** O endereço do servidor como URL (um caminho relativo é o próprio site). null = não deu para ler. */
function urlDoServidor(servidor: string, pagina: string): URL | null {
  try {
    return new URL(servidor || "/", pagina);
  } catch {
    return null;
  }
}

/** O host do servidor, com a porta, para mostrar na confirmação ("api.arqdoor.com"). */
export function hostDoServidor(servidor: string, pagina = paginaAtual()): string {
  return urlDoServidor(servidor, pagina)?.host || servidor || "servidor desconhecido";
}

export function ambienteDoEnvio(servidor: string, pagina = paginaAtual()): AmbienteDoEnvio {
  const url = urlDoServidor(servidor, pagina);
  if (!url) return "producao";
  if (ehHostLocal(url.hostname)) return "local";
  return ambienteDoServidor(url.hostname) === "staging" ? "teste" : "producao";
}

/** A frase do ambiente na confirmação do envio. */
export function explicacaoDoAmbiente(servidor: string, pagina = paginaAtual()): string {
  const ambiente = ambienteDoEnvio(servidor, pagina);
  const host = hostDoServidor(servidor, pagina);
  if (ambiente === "teste") return `Ambiente de teste (staging): só as contas do staging recebem. Servidor ${host}.`;
  if (ambiente === "local") return `Servidor no seu computador: só as contas do banco local recebem. Servidor ${host}.`;
  const doPainel = urlDoServidor("/", pagina);
  const painelLocal = doPainel ? ehHostLocal(doPainel.hostname) : false;
  return `${painelLocal ? "O painel está no seu computador, mas fala com o servidor de produção. " : ""}Chega em pessoas reais. Servidor ${host}.`;
}

/** O fim do botão final: "Enviar para 1.234 contas em PRODUÇÃO". */
export const noAmbiente = (servidor: string, pagina = paginaAtual()) => `em ${NOME_DO_AMBIENTE[ambienteDoEnvio(servidor, pagina)]}`;
