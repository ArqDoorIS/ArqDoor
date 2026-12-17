/**
 * Motor das telas do remake do painel (07/12/2026).
 *
 * O protótipo do remake (rascunhos/gabinete/painel-admin-remake/*.dc.html) foi desenhado num
 * formato de canvas: um modelo HTML com {{caminho}}, <sc-for>, <sc-if> e <dc-import>, mais uma
 * classe `Component extends DCLogic` com `renderVals()`. Para ficar fiel ao desenho, o painel
 * usa os mesmos modelos e as mesmas classes, e este arquivo faz o papel do motor do canvas:
 * lê o modelo uma vez, monta a árvore e a desenha em React a cada mudança de estado.
 *
 * Os dados de exemplo do protótipo foram trocados pelos das rotas do backend em cada tela
 * (telas/*.ts e dados/*.ts).
 */
import { createElement, Fragment, useEffect, useLayoutEffect, useReducer, useRef, type ReactNode } from "react";
import { fotoUrl } from "../dados/foto";

/* ---------------------------------------------------------------- árvore */

type No =
  | { t: "texto"; v: string }
  | { t: "el"; tag: string; attrs: [string, string][]; filhos: No[] };

const VAZIOS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

let decodificador: HTMLTextAreaElement | null = null;
const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", hellip: "…" };
function decodificar(s: string): string {
  if (!s.includes("&")) return s;
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    if (ENTIDADES[e] !== undefined) return ENTIDADES[e];
    if (typeof document === "undefined") return m;
    decodificador ??= document.createElement("textarea");
    decodificador.innerHTML = m;
    return decodificador.value;
  });
}

/** Leitor de HTML simples: o modelo do protótipo é bem formado e não passa pelo leitor do navegador
 * (que moveria <sc-for> de dentro de <select> e de tabelas). */
export function lerModelo(html: string): No[] {
  const raiz: No & { t: "el" } = { t: "el", tag: "#raiz", attrs: [], filhos: [] };
  const pilha: (No & { t: "el" })[] = [raiz];
  let i = 0;
  const n = html.length;
  while (i < n) {
    if (html.startsWith("<!--", i)) {
      const f = html.indexOf("-->", i + 4);
      i = f < 0 ? n : f + 3;
      continue;
    }
    if (html[i] === "<" && html[i + 1] === "/") {
      const f = html.indexOf(">", i);
      const tag = html.slice(i + 2, f).trim();
      for (let k = pilha.length - 1; k > 0; k--) {
        if (pilha[k].tag === tag) { pilha.length = k; break; }
      }
      i = f + 1;
      continue;
    }
    if (html[i] === "<" && /[a-zA-Z]/.test(html[i + 1] ?? "")) {
      let j = i + 1;
      while (j < n && /[^\s/>]/.test(html[j])) j++;
      const tag = html.slice(i + 1, j);
      const attrs: [string, string][] = [];
      let autoFechado = false;
      while (j < n) {
        while (j < n && /\s/.test(html[j])) j++;
        if (html[j] === ">") { j++; break; }
        if (html[j] === "/" && html[j + 1] === ">") { autoFechado = true; j += 2; break; }
        let k = j;
        while (k < n && /[^\s=>/]/.test(html[k])) k++;
        const nome = html.slice(j, k);
        j = k;
        while (j < n && /\s/.test(html[j])) j++;
        let valor = "";
        if (html[j] === "=") {
          j++;
          while (j < n && /\s/.test(html[j])) j++;
          const q = html[j];
          if (q === '"' || q === "'") {
            const f = html.indexOf(q, j + 1);
            valor = html.slice(j + 1, f);
            j = f + 1;
          } else {
            let f = j;
            while (f < n && /[^\s>]/.test(html[f])) f++;
            valor = html.slice(j, f);
            j = f;
          }
        }
        if (nome) attrs.push([nome, decodificar(valor)]);
        else j++;
      }
      const el: No & { t: "el" } = { t: "el", tag, attrs, filhos: [] };
      pilha[pilha.length - 1].filhos.push(el);
      if (tag === "style" || tag === "script") {
        const f = html.indexOf("</" + tag, j);
        el.filhos.push({ t: "texto", v: html.slice(j, f) });
        i = html.indexOf(">", f) + 1;
        continue;
      }
      if (!autoFechado && !VAZIOS.has(tag.toLowerCase())) pilha.push(el);
      i = j;
      continue;
    }
    let f = html.indexOf("<", i + 1);
    if (f < 0) f = n;
    pilha[pilha.length - 1].filhos.push({ t: "texto", v: decodificar(html.slice(i, f)) });
    i = f;
  }
  return raiz.filhos;
}

/* ---------------------------------------------------------------- valores */

type Escopo = Record<string, unknown>[];

function valorDoCaminho(expr: string, escopo: Escopo): unknown {
  const e = expr.trim();
  if (e === "true") return true;
  if (e === "false") return false;
  if (e === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(e)) return Number(e);
  if (/^'.*'$/.test(e) || /^".*"$/.test(e)) return e.slice(1, -1);
  const partes = e.split(".");
  let atual: unknown;
  let achou = false;
  for (let k = escopo.length - 1; k >= 0; k--) {
    if (Object.prototype.hasOwnProperty.call(escopo[k], partes[0])) { atual = escopo[k][partes[0]]; achou = true; break; }
  }
  if (!achou) return undefined;
  for (let k = 1; k < partes.length; k++) {
    if (atual == null) return undefined;
    atual = (atual as Record<string, unknown>)[partes[k]];
  }
  return atual;
}

const SO_EXPR = /^\{\{([^}]*)\}\}$/;
function avaliar(texto: string, escopo: Escopo): unknown {
  const m = SO_EXPR.exec(texto);
  if (m) return valorDoCaminho(m[1], escopo);
  if (!texto.includes("{{")) return texto;
  return texto.replace(/\{\{([^}]*)\}\}/g, (_x, e: string) => {
    const v = valorDoCaminho(e, escopo);
    return v == null || v === false ? "" : String(v);
  });
}

/* ---------------------------------------------------------------- estilos e atributos */

const cacheDeEstilo = new Map<string, Record<string, string>>();
function lerEstilo(css: string): Record<string, string> {
  const c = cacheDeEstilo.get(css);
  if (c) return c;
  const o: Record<string, string> = {};
  let prof = 0;
  let ini = 0;
  const partes: string[] = [];
  for (let k = 0; k < css.length; k++) {
    const ch = css[k];
    if (ch === "(") prof++;
    else if (ch === ")") prof--;
    else if (ch === ";" && prof === 0) { partes.push(css.slice(ini, k)); ini = k + 1; }
  }
  partes.push(css.slice(ini));
  for (const p of partes) {
    const d = p.indexOf(":");
    if (d < 0) continue;
    const nome = p.slice(0, d).trim();
    const valor = p.slice(d + 1).trim().replace(/\s*!important$/, "");
    if (!nome || valor === "") continue;
    const chave = nome.startsWith("--") ? nome : nome.replace(/^-(webkit|moz|ms)-/, (_m, v: string) => v[0].toUpperCase() + v.slice(1) + "-").replace(/-([a-z])/g, (_m, l: string) => l.toUpperCase());
    o[chave] = valor;
  }
  if (cacheDeEstilo.size > 5000) cacheDeEstilo.clear();
  cacheDeEstilo.set(css, o);
  return o;
}

const NOMES_REACT: Record<string, string> = {
  class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength",
  minlength: "minLength", colspan: "colSpan", rowspan: "rowSpan", inputmode: "inputMode", autocomplete: "autoComplete",
  autofocus: "autoFocus", spellcheck: "spellCheck", contenteditable: "contentEditable", crossorigin: "crossOrigin",
  enterkeyhint: "enterKeyHint", autocapitalize: "autoCapitalize", autocorrect: "autoCorrect",
  "xlink:href": "xlinkHref", "xml:space": "xmlSpace",
};
function nomeReact(nome: string): string {
  if (NOMES_REACT[nome]) return NOMES_REACT[nome];
  if (nome.startsWith("aria-") || nome.startsWith("data-")) return nome;
  if (/^on[A-Z]/.test(nome)) return nome;
  return nome.includes("-") ? nome.replace(/-([a-z])/g, (_m, l: string) => l.toUpperCase()) : nome;
}

/** Marca o fundo escuro e a caixa de cada modal para a animação de abertura (movimento.css). */
const cacheDoFixo = new Map<string, string | null>();
function papelDoFixo(css: string): string | null {
  if (!css.includes("fixed")) return null;
  let r = cacheDoFixo.get(css);
  if (r !== undefined) return r;
  const st = lerEstilo(css);
  r = null;
  if (st.position === "fixed") {
    if (st.inset === "0" && st.backdropFilter) r = "fundo";
    else if (st.inset !== "0" && st.boxShadow && st.zIndex && Number(st.zIndex) >= 30) r = "modal";
  }
  if (cacheDoFixo.size > 2000) cacheDoFixo.clear();
  cacheDoFixo.set(css, r);
  return r;
}

const SEM_ESPACO = new Set(["table", "thead", "tbody", "tfoot", "tr", "select", "colgroup", "svg", "g", "defs", "linearGradient", "radialGradient"]);

/* ---------------------------------------------------------------- navegação */

/** Quem desenha as telas (PainelRemake) troca isto para navegar sem recarregar a página. */
/** Quem tem o registro (registro.ts) liga isto: o motor pede a tela que ainda não chegou. */
export const carregador: { carregar: ((nome: string) => Promise<void>) | null } = { carregar: null };

export const navegacao = {
  ir: (href: string) => { window.location.href = href; },
};

/* ---------------------------------------------------------------- desenho */

export type Registro = Record<string, { modelo: No[]; Classe: typeof DCLogic; props: Record<string, { default?: unknown }> }>;

interface Contexto {
  registro: Registro;
}

function desenhar(nos: No[], escopo: Escopo, ctx: Contexto, chave: string, pai: string): ReactNode[] {
  const saida: ReactNode[] = [];
  nos.forEach((no, idx) => {
    const k = chave + "." + idx;
    if (no.t === "texto") {
      if (SEM_ESPACO.has(pai) && !no.v.trim()) return;
      const v = avaliar(no.v, escopo);
      if (v == null || v === false) return;
      saida.push(typeof v === "string" || typeof v === "number" ? String(v) : String(v));
      return;
    }
    const { tag, attrs, filhos } = no;
    if (tag === "helmet" || tag === "script") return;
    if (tag === "sc-if") {
      const val = attrs.find(([a]) => a === "value");
      const v = val ? avaliar(val[1], escopo) : false;
      if (v && !(Array.isArray(v) && v.length === 0 && false)) saida.push(createElement(Fragment, { key: k }, ...desenhar(filhos, escopo, ctx, k, pai)));
      return;
    }
    if (tag === "sc-for") {
      const lista = avaliar(attrs.find(([a]) => a === "list")?.[1] ?? "", escopo);
      const como = attrs.find(([a]) => a === "as")?.[1] ?? "item";
      if (Array.isArray(lista)) {
        lista.forEach((item, j) => {
          saida.push(createElement(Fragment, { key: k + ":" + j }, ...desenhar(filhos, [...escopo, { [como]: item, $index: j }], ctx, k + ":" + j, pai)));
        });
      }
      return;
    }
    if (tag === "dc-import") {
      const props: Record<string, unknown> = {};
      let nome = "";
      for (const [a, v] of attrs) {
        if (a === "name") { nome = v; continue; }
        if (a.startsWith("hint-")) continue;
        props[a.replace(/-([a-z])/g, (_m, l: string) => l.toUpperCase())] = avaliar(v, escopo);
      }
      saida.push(createElement(TelaDC, { key: k, nome, props, registro: ctx.registro }));
      return;
    }
    const props: Record<string, unknown> = { key: k };
    let temMudanca = false;
    let valor: unknown;
    let temValor = false;
    // Link para outra tela do painel ("Negocios.dc.html#aba=x"): navega sem recarregar. Junta com o
    // onClick do próprio elemento em qualquer ordem dos atributos; antes, um onClick depois do href
    // tirava a navegação e o navegador abria "/Negocios.dc.html" (o "não encontrado" do sino, 07/12).
    let telaDoLink: string | null = null;
    for (const [a, bruto] of attrs) {
      if (a.startsWith("hint-")) continue;
      const v = avaliar(bruto, escopo);
      if (a === "style") {
        if (typeof v === "string" && v.trim()) {
          props.style = lerEstilo(v);
          const papel = papelDoFixo(v);
          if (papel) props["data-dc"] = papel;
        }
        continue;
      }
      if (/^on[A-Z]/.test(a)) {
        if (typeof v !== "function") continue;
        if (a === "onInput" && (tag === "input" || tag === "textarea")) { props.onChange = v; temMudanca = true; continue; }
        if (a === "onChange") temMudanca = true;
        props[a] = v;
        continue;
      }
      if (a === "value") { valor = v; temValor = true; continue; }
      if (a === "href" && typeof v === "string" && /\.dc\.html/.test(v)) {
        props.href = v;
        telaDoLink = v;
        continue;
      }
      const nome = nomeReact(a);
      if (v === false || v == null) {
        if (nome === "disabled" || nome === "checked" || nome === "hidden" || nome === "selected" || nome === "open") props[nome] = false;
        continue;
      }
      props[nome] = v === true ? true : v;
      if ((nome === "disabled" || nome === "checked" || nome === "readOnly" || nome === "hidden") && typeof v === "string") props[nome] = v !== "false";
    }
    if (telaDoLink) {
      const destino = telaDoLink;
      const doElemento = typeof props.onClick === "function" ? (props.onClick as (e: MouseEvent) => void) : null;
      props.onClick = (e: MouseEvent) => {
        if (doElemento) doElemento(e);
        if (e.metaKey || e.ctrlKey || e.button !== 0) return;
        e.preventDefault();
        navegacao.ir(destino);
      };
    }
    if (temValor) {
      const vv = valor == null ? "" : valor;
      if (tag === "option") props.value = vv;
      else if (temMudanca) props.value = vv;
      else if (tag === "input" || tag === "textarea" || tag === "select") props.defaultValue = vv;
      else props.value = vv;
    }
    if (tag === "style") {
      props.dangerouslySetInnerHTML = { __html: filhos.map((f) => (f.t === "texto" ? f.v : "")).join("") };
      saida.push(createElement("style", props));
      return;
    }
    const kids = desenhar(filhos, escopo, ctx, k, tag);
    // Avatar: um <span> que só mostra {{x.sigla}} (ou {{x.ini}}) ganha a foto de {{x.fotoPerfil}} por cima, se houver.
    // Se a imagem falhar, ela some e as iniciais voltam a aparecer (07/12/2026).
    if (tag === "span" && filhos.length === 1 && filhos[0].t === "texto") {
      const am = /^\s*\{\{\s*([\w.]+)\.(sigla|ini)\s*\}\}\s*$/.exec(filhos[0].v);
      const url = am ? fotoUrl(valorDoCaminho(am[1] + ".fotoPerfil", escopo)) : "";
      if (url) {
        const est = (props.style as Record<string, unknown>) || {};
        props.style = { ...est, position: est.position === "absolute" || est.position === "fixed" ? est.position : "relative", overflow: "hidden" };
        kids.push(createElement("img", {
          key: k + ":foto", src: url, alt: "", loading: "lazy", referrerPolicy: "no-referrer",
          onError: (e: { currentTarget: HTMLImageElement }) => { e.currentTarget.style.display = "none"; },
          style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" },
        }));
      }
    }
    if (tag === "textarea") {
      saida.push(createElement(tag, props));
      return;
    }
    saida.push(createElement(tag, props, ...kids));
  });
  return saida;
}

/** Estilos do <helmet> de cada modelo, juntados uma vez por tela. */
function estilosDoModelo(modelo: No[]): string {
  const css: string[] = [];
  const visitar = (nos: No[], dentro: boolean) => {
    for (const no of nos) {
      if (no.t !== "el") continue;
      if (no.tag === "helmet") visitar(no.filhos, true);
      else if (dentro && no.tag === "style") css.push(no.filhos.map((f) => (f.t === "texto" ? f.v : "")).join(""));
    }
  };
  visitar(modelo, false);
  return css.join("\n");
}

/* ---------------------------------------------------------------- base da lógica */

export class DCLogic<P = Record<string, unknown>, S = Record<string, unknown>> {
  props: P & Record<string, unknown>;
  state: S & Record<string, unknown>;
  /** Avisado pelo motor: redesenha a tela. */
  __redesenhar: () => void = () => {};
  __vivo = true;
  constructor(props: P) {
    this.props = (props ?? {}) as P & Record<string, unknown>;
    this.state = {} as S & Record<string, unknown>;
  }
  setState(parcial: Partial<S> | ((s: S) => Partial<S>)) {
    const p = typeof parcial === "function" ? (parcial as (s: S) => Partial<S>)(this.state) : parcial;
    this.state = { ...this.state, ...(p as object) } as S & Record<string, unknown>;
    if (this.__vivo) this.__redesenhar();
  }
  /** Navega para outra tela do painel (troca o "Pessoas.dc.html#..." do protótipo). */
  ir(href: string) { navegacao.ir(href); }
  /** Chamado quando a tela sai (o protótipo não tinha; telas com relógio usam). */
  aoSair() {}
  renderVals(): Record<string, unknown> { return {}; }
}

/* ---------------------------------------------------------------- componente */

/**
 * Estilos do <helmet> de cada tela. Entram antes do desenho aparecer (useLayoutEffect) e ficam
 * na página: tirar e pôr de novo a cada troca de tela fazia a tela piscar sem estilo e
 * reiniciava as animações dos gráficos (07/12/2026).
 */
function usarEstilos(nome: string, css: string) {
  useLayoutEffect(() => {
    if (!css) return;
    const id = "dc-estilo-" + nome;
    if (document.getElementById(id)) return;
    const el = document.createElement("style");
    el.id = id;
    el.textContent = css;
    document.head.appendChild(el);
  }, [nome, css]);
}

const cacheDeCss = new WeakMap<No[], string>();

export function TelaDC({ nome, props, registro }: { nome: string; props?: Record<string, unknown>; registro: Registro }) {
  const def = registro[nome];
  const [, redesenhar] = useReducer((x: number) => x + 1, 0);
  const inst = useRef<DCLogic | null>(null);
  const completas: Record<string, unknown> = {};
  if (def) {
    for (const [k, d] of Object.entries(def.props ?? {})) {
      if (k.startsWith("$")) continue;
      if (d && typeof d === "object" && "default" in d) completas[k] = d.default;
    }
  }
  Object.assign(completas, props ?? {});
  if (def && !inst.current) {
    inst.current = new def.Classe(completas);
  }
  if (inst.current) {
    inst.current.props = completas;
    inst.current.__redesenhar = redesenhar;
  }
  useEffect(() => {
    const i = inst.current;
    if (!i) return;
    i.__vivo = true;
    return () => { i.__vivo = false; i.aoSair(); };
  }, []);
  let css = "";
  if (def) {
    css = cacheDeCss.get(def.modelo) ?? estilosDoModelo(def.modelo);
    cacheDeCss.set(def.modelo, css);
  }
  usarEstilos(nome, css);
  // Tela que ainda não chegou (download em andamento): pede e redesenha quando vier.
  // Só mostra erro se o download falhar de verdade.
  const [falhou, marcarFalha] = useReducer((_x: boolean, v: boolean) => v, false);
  useEffect(() => {
    if (def || !carregador.carregar) return;
    let vivo = true;
    carregador.carregar(nome).then(() => { if (vivo) redesenhar(); }).catch(() => { if (vivo) marcarFalha(true); });
    return () => { vivo = false; };
  }, [def, nome]);
  if (!def || !inst.current) {
    if (falhou || !carregador.carregar) return createElement("div", { style: { color: "#F87171", padding: 20 } }, "Não foi possível abrir esta parte do painel (" + nome + "). Recarregue a página.");
    return createElement("div", { "aria-busy": true, style: { minHeight: 40 } });
  }
  const vals = inst.current.renderVals() ?? {};
  return createElement(Fragment, null, ...desenhar(def.modelo, [vals as Record<string, unknown>], { registro }, nome, "#raiz"));
}
