/**
 * Ponte entre as telas do remake (classes do protótipo) e o painel real: sessão, papel,
 * chamadas ao backend e um cache simples que redesenha a tela quando o dado chega.
 *
 * Regras que valem para TODA chamada do remake (Rafael, 07/12/2026):
 *   - fala com o servidor do ambiente em que o painel está (produção ou staging), como o antigo;
 *   - em dinheiro, o painel novo faz exatamente o que o antigo faz, pelas mesmas rotas. As ações
 *     de dinheiro abrem os componentes do painel antigo (ver AcoesDoPainelAntigo.tsx);
 *   - repasse: como no antigo, o painel só REGISTRA o que foi feito à mão no painel da Pagar.me
 *     (o saque pela API está desligado no servidor). Ficam recusadas antes de sair do navegador
 *     só as rotas que o antigo não usa.
 */
import { API_BASE_URL, apiRequest } from "@/lib/queryClient";
import { ambienteDoServidor, modoDeTeste } from "@/lib/ambienteDoPainel";
import type { DCLogic } from "./dc/runtime";

export type Papel = "owner" | "reviewer";

export interface Membro {
  id: number;
  role: Papel;
  nome?: string | null;
  email?: string | null;
}

const ROTAS_BLOQUEADAS: { metodo: string; padrao: RegExp; motivo: string }[] = [
  { metodo: "POST", padrao: /^\/admin\/visit-transfers\/[^/]+\/pay/, motivo: "o painel não paga repasse de visita; só registra" },
  { metodo: "DELETE", padrao: /^\/admin\/contracts\/[^/]+$/, motivo: "o painel não exclui contrato inteiro" },
  // dinheiro fica fora do painel novo (ordem do Rafael, 07/12/2026): repasse só como registro interno
  { metodo: "POST", padrao: /^\/admin\/transfers\/[^/]+\/pay/, motivo: "o painel novo não paga repasse; só registra" },
  // A decisão da contestação de visita saiu daqui em 07/12/2026: ela não mexe mais na Pagar.me
  // ("Cancelar" só deixa o estorno pendente) e é tomada no card de Disputas do painel novo.
];

/** Ambiente do servidor em uso (o do seletor do painel ou o da compilação). */
export const AMBIENTE = ambienteDoServidor(API_BASE_URL);
/** Atalho de teste do staging (staging.arqdoor.com/admin?testar=1): o código do painel do staging. */
export const EM_TESTE = modoDeTeste();
export const NO_STAGING = AMBIENTE === "staging";

export class ErroDaPonte extends Error {
  status: number;
  constructor(msg: string, status = 0) {
    super(msg);
    this.status = status;
  }
}

export const painel = {
  membro: null as Membro | null,
  /** Quem desenha o painel liga isto: sessão expirada volta à entrada. */
  aoExpirar: () => {},
  get papel(): Papel | null {
    return painel.membro?.role ?? null;
  },
  get revisor(): boolean {
    return painel.membro?.role === "reviewer";
  },
  /** Abre um quadro do painel antigo por cima da tela (ver AcoesDoPainelAntigo.tsx). Quem desenha o painel liga isto. */
  abrirAntigo: (_pedido: PedidoDoAntigo) => {},
};

/**
 * Quadros do painel antigo que o painel novo abre: mesmas rotas, mesmos parâmetros e mesmas
 * confirmações. Desde 15/12/2026 também o que só o antigo tinha e não é dinheiro (spec
 * 2026-12-painel-novo-padrao): punições, conta de teste, impulsionamento, regras do algoritmo,
 * chave e limites da IA, publicações e o atendimento de uma pessoa. Depois, no mesmo dia,
 * Notificações e Pesquisas. Por último, a Análise.
 */
export type PedidoDoAntigo =
  | { tipo: "contrato"; donoId: number; contratoId: number }
  | { tipo: "visitas" }
  | { tipo: "indicacoes" }
  | { tipo: "taxa" }
  | { tipo: "sinapi" }
  | { tipo: "transferencias" }
  | { tipo: "punicoes" }
  | { tipo: "contaDeTeste" }
  | { tipo: "impulsionamento" }
  | { tipo: "algoritmo" }
  | { tipo: "iaChave" }
  | { tipo: "publicacoes" }
  | { tipo: "atendimento"; userId: number }
  | { tipo: "notificacoes" }
  | { tipo: "pesquisas" }
  | { tipo: "analise" }
  | { tipo: "vitrineFila" }
  | { tipo: "vitrineFotos" };

export function rotaBloqueada(metodo: string, caminho: string): string | null {
  const m = metodo.toUpperCase();
  for (const r of ROTAS_BLOQUEADAS) if (r.metodo === m && r.padrao.test(caminho)) return r.motivo;
  return null;
}

/** Chamada ao backend; devolve o JSON. Erros viram ErroDaPonte com a mensagem do servidor. */
export async function api<T = any>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  if (import.meta.env.DEV && demoLigado()) return respostaDeDemo(metodo, caminho, corpo) as Promise<T>;
  const bloqueio = rotaBloqueada(metodo, caminho);
  if (bloqueio) throw new ErroDaPonte("Bloqueado no remake: " + bloqueio + ".");
  const r = await apiRequest(metodo, caminho, corpo);
  const j = await r.json().catch(() => null);
  if (r.status === 401) {
    painel.aoExpirar();
    throw new ErroDaPonte("Sessão expirada.", 401);
  }
  if (!r.ok) throw new ErroDaPonte((j && (j.message || j.erro || j.error)) || "Erro " + r.status, r.status);
  return j as T;
}

/* ---------------------------------------------------------------- cache */

type Entrada = {
  estado: "carregando" | "ok" | "erro"; bruto?: any; erro?: string; quando: number; ouvintes: Set<DCLogic>; revalidando?: boolean;
  /** Cada tela lê o mesmo caminho do seu jeito: o JSON fica guardado e cada forma é calculada à parte. */
  formas: Map<string, { de: any; valor?: any; erro?: string }>;
};
const cache = new Map<string, Entrada>();
/**
 * Dado lido há mais que isto é relido quando a tela usa de novo, em segundo plano: o valor antigo
 * fica na tela até o novo chegar (lote 2 da validação do admin, E1, 15/12/2026). Antes a Visão geral
 * mostrava o dado da primeira leitura a sessão inteira.
 */
export const RELER_DEPOIS_MS = 2 * 60 * 1000;

export interface Leitura<T> {
  carregando: boolean;
  ok: boolean;
  erro: string | null;
  valor: T | undefined;
}

function buscar(ent: Entrada, caminho: string) {
  api("GET", caminho)
    .then((j) => {
      ent.bruto = j;
      ent.estado = "ok";
      ent.erro = undefined;
    })
    .catch((err: unknown) => {
      // Numa releitura, o valor anterior continua na tela.
      if (!ent.revalidando) { ent.estado = "erro"; ent.erro = err instanceof Error ? err.message : String(err); }
    })
    .finally(() => {
      ent.revalidando = false;
      ent.quando = Date.now();
      ent.ouvintes.forEach((o) => { if (o.__vivo) o.__redesenhar(); else ent.ouvintes.delete(o); });
    });
}

function forma(e: Entrada, caminho: string, transformar?: (j: any) => any): { valor?: any; erro?: string } {
  if (e.bruto === undefined && e.estado !== "ok") return {};
  if (!transformar) return { valor: e.bruto };
  const chave = transformar.toString();
  let f = e.formas.get(chave);
  if (!f || f.de !== e.bruto) {
    f = { de: e.bruto };
    try {
      f.valor = transformar(e.bruto);
    } catch (err) {
      f.erro = "Resposta inesperada do servidor";
      console.error("[remake] transformar", caminho, err);
    }
    e.formas.set(chave, f);
  }
  return f;
}

/**
 * Lê `caminho` (GET) uma vez e guarda. Quem chama dentro de renderVals() é redesenhado quando
 * o dado chega. `transformar` recebe o JSON e devolve o que a tela usa.
 */
export function ler<T = any>(quem: DCLogic | null, caminho: string, transformar?: (j: any) => T): Leitura<T> {
  let e = cache.get(caminho);
  if (!e) {
    e = { estado: "carregando", quando: Date.now(), ouvintes: new Set(), formas: new Map() };
    cache.set(caminho, e);
    buscar(e, caminho);
  }
  if (quem) e.ouvintes.add(quem);
  if (e.estado === "ok" && !e.revalidando && Date.now() - e.quando > RELER_DEPOIS_MS) {
    e.revalidando = true;
    buscar(e, caminho);
  }
  if (e.estado !== "ok") return { carregando: e.estado === "carregando", ok: false, erro: e.erro ?? null, valor: undefined };
  const f = forma(e, caminho, transformar);
  if (f.erro) return { carregando: false, ok: false, erro: f.erro, valor: undefined };
  return { carregando: false, ok: true, erro: null, valor: f.valor as T | undefined };
}

/**
 * Esquece leituras (todas que começam com o prefixo) e busca de novo. O que já estava na tela
 * continua lá até o dado novo chegar, para nada sumir e voltar (o "pisca" de 07/12).
 */
export function esquecer(prefixo: string) {
  const avisar = new Set<DCLogic>();
  cache.forEach((e, k) => {
    if (!k.startsWith(prefixo) || e.estado === "carregando" || e.revalidando) return;
    if (e.estado === "ok") {
      e.revalidando = true;
      buscar(e, k);
      return;
    }
    e.ouvintes.forEach((o) => avisar.add(o));
    cache.delete(k);
  });
  avisar.forEach((o) => { if (o.__vivo) o.__redesenhar(); });
}

export function esquecerTudo() {
  cache.clear();
}

/**
 * Leitura que deu erro é tentada de novo na próxima vez que uma tela pedir. Chamado a cada troca de
 * tela: antes, uma leitura com erro ficava com erro até sair do painel (lote 2, E1, 15/12/2026).
 */
export function tentarDeNovoOsErros() {
  cache.forEach((e, k) => { if (e.estado === "erro") cache.delete(k); });
}

/* ---------------------------------------------------------------- formatos */

export const fmt = {
  reais(v: unknown, centavos = false): string {
    const n = Number(v);
    if (!Number.isFinite(n)) return "R$ 0";
    const x = centavos ? n / 100 : n;
    return x.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 });
  },
  data(v: unknown): string {
    if (!v) return "";
    const d = new Date(String(v));
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  },
  dataHora(v: unknown): string {
    if (!v) return "";
    const d = new Date(String(v));
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  },
  relativo(v: unknown): string {
    if (!v) return "nunca";
    const d = new Date(String(v)).getTime();
    if (!Number.isFinite(d)) return "";
    const s = Math.round((Date.now() - d) / 1000);
    if (s < 60) return "agora";
    if (s < 3600) return "há " + Math.round(s / 60) + " min";
    if (s < 86400) return "há " + Math.round(s / 3600) + " h";
    const dias = Math.round(s / 86400);
    if (dias < 30) return "há " + dias + (dias === 1 ? " dia" : " dias");
    return fmt.data(v);
  },
  sigla(nome: unknown): string {
    const p = String(nome || "?").trim().split(/\s+/).filter(Boolean);
    return ((p[0]?.[0] ?? "?") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
  },
  /** Código PH da pessoa, como no protótipo. */
  ph(id: unknown): string {
    return "PH" + String(id ?? "").padStart(4, "0");
  },
  soDigitos(v: unknown): string {
    return String(v ?? "").replace(/\D/g, "");
  },
  whats(tel: unknown): string {
    const d = fmt.soDigitos(tel);
    if (!d) return "";
    return "https://wa.me/" + (d.startsWith("55") && d.length > 11 ? d : "55" + d);
  },
};

/* ---------------------------------------------------------------- só no npm run dev */

/**
 * Dados de exemplo do protótipo (nomes e números inventados): só no `npm run dev` com ?demo na
 * barra de endereço. Staging e produção nunca mostram exemplo (Rafael, 07/12/2026): onde não há
 * rota ou dado real, a tela mostra "sem dados ainda" ou esconde o bloco.
 */
export function comExemplo(): boolean {
  return Boolean(import.meta.env.DEV) && demoLigado();
}

function demoLigado(): boolean {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).has("demo");
}

/**
 * Com ?demo=dono no `npm run dev`, as leituras vêm de dados/demo/<caminho>.json (fora do git),
 * para conferir o desenho com dados no formato do backend sem login. Escritas só aparecem no console.
 */
async function respostaDeDemo(metodo: string, caminho: string, corpo?: unknown): Promise<unknown> {
  const arquivos = import.meta.glob("./dados/demo/*.json", { import: "default" }) as Record<string, () => Promise<unknown>>;
  if (metodo.toUpperCase() !== "GET") {
    const bloqueio = rotaBloqueada(metodo, caminho);
    if (bloqueio) throw new ErroDaPonte("Bloqueado no remake: " + bloqueio + ".");
    console.info("[demo] " + metodo + " " + caminho, corpo);
    return { ok: true, data: {} };
  }
  const nome = caminho.split("?")[0].replace(/^\//, "").replace(/[^a-zA-Z0-9]+/g, "_");
  const f = arquivos["./dados/demo/" + nome + ".json"];
  if (!f) throw new ErroDaPonte("demo: sem dados/demo/" + nome + ".json", 404);
  await new Promise((r) => setTimeout(r, 150));
  return f();
}
