/**
 * Peças da Vitrine do cliente no site, portadas uma a uma de
 * arqdoor-mobile/src/features/cardapio-checkout/pecas.tsx (171a6fb): mesmas cores, tamanhos,
 * textos e animações (as do Reanimated viraram CSS em cliente.css, com as mesmas durações).
 */
import { useEffect, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import { ChevronLeft, TriangleAlert } from "lucide-react";

/** paleta v8 (regras: design-sem-cara-de-ia, "Vida e cor, no estilo Stripe") */
export const K = {
  acao: "#c94a0e",
  borda: "#e8611a",
  claro: "#fff1e8",
  faixa: "#fff4ec",
  tinta: "#1f1b18",
  sub: "#3a332e",
  sub2: "#6b625b",
  fundo: "#f4f1ee",
  linha: "#e0d9d3",
  linha2: "#d9d1ca",
  linha3: "#ece6e1",
  verde: "#2e7d43",
  verdeTexto: "#1d5a2c",
  verdeFundo: "#e9f5ec",
  ambar: "#fff1cc",
  ambarBorda: "#d99a00",
  ambarIcone: "#8a5a00",
  pix: "#32BCAD",
  sombra: "0 1px 2px rgba(31,27,24,0.06), 0 4px 14px rgba(31,27,24,0.05)",
};

export type Peso = "regular" | "medium" | "semibold";
const PESO: Record<Peso, number> = { regular: 400, medium: 500, semibold: 600 };

/** Texto do app: Poppins, peso pelo nome. */
export function T({ children, peso = "regular", style, as = "span", ...resto }: { children?: ReactNode; peso?: Peso; style?: CSSProperties; as?: "span" | "p" | "h1" | "h2" | "h3" | "div" } & Record<string, unknown>) {
  const El = as as "span";
  return <El style={{ fontWeight: PESO[peso], ...(as === "span" ? {} : { display: "block" }), ...style }} {...resto}>{children}</El>;
}

/** reduzir movimento do sistema ou ?parado na URL (modo demo dos prints) */
export function useMovimentoReduzido() {
  const [r] = useState(() => {
    if (typeof window === "undefined") return false;
    if (new URLSearchParams(window.location.search).has("parado")) return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  });
  return r;
}

/** vibração leve (toque), de sucesso ou de erro; só onde o navegador deixa (Android) */
export function vibrar(tipo: "leve" | "sucesso" | "erro" = "leve") {
  try {
    const v = (navigator as unknown as { vibrate?: (p: number | number[]) => boolean }).vibrate;
    if (!v) return;
    if (tipo === "leve") v.call(navigator, 10);
    else if (tipo === "sucesso") v.call(navigator, [0, 14, 70, 22]);
    else v.call(navigator, [0, 30, 40, 30]);
  } catch { /* sem vibração */ }
}

/** botão com escala 0,97 em 100 ms e vibração leve */
export function Toque({ onPress, children, style, fora, desligado, rotulo, papel, vibra = true, testID, selecionado, tipo = "button" }: {
  onPress?: () => void; children: ReactNode; style?: CSSProperties; fora?: CSSProperties; desligado?: boolean; rotulo?: string;
  papel?: "radio" | "checkbox" | "link" | "tab"; vibra?: boolean; testID?: string; selecionado?: boolean; tipo?: "button" | "submit";
}) {
  return (
    <button
      type={tipo}
      className="toque"
      data-testid={testID}
      style={fora}
      role={papel}
      aria-label={rotulo}
      aria-checked={papel === "radio" || papel === "checkbox" ? !!selecionado : undefined}
      aria-selected={papel === "tab" ? !!selecionado : undefined}
      disabled={desligado}
      onClick={() => { if (vibra) vibrar("leve"); onPress?.(); }}
    >
      <span className="toque-in" style={{ display: "flex", ...style }}>{children}</span>
    </button>
  );
}

/** botão principal (laranja), secundário (branco com borda) ou claro (laranja claro) */
export function Botao({ texto, valor, onPress, tipo = "principal", desligado, altura = 54, icone, testID }: {
  texto: string; valor?: ReactNode; onPress?: () => void; tipo?: "principal" | "secundario" | "claro"; desligado?: boolean; altura?: number; icone?: ReactNode; testID?: string;
}) {
  const fundo = tipo === "principal" ? K.acao : tipo === "claro" ? K.claro : "#fff";
  const corT = tipo === "principal" ? "#fff" : tipo === "claro" ? K.acao : K.tinta;
  return (
    <Toque testID={testID} onPress={onPress} desligado={desligado} rotulo={typeof valor === "string" ? `${texto}, ${valor}` : texto} fora={{ width: "100%" }}
      style={{ height: altura, borderRadius: 12, backgroundColor: fundo, opacity: desligado ? 0.45 : 1, border: tipo === "secundario" ? `1px solid ${K.linha2}` : tipo === "claro" ? `1.5px solid ${K.borda}` : "none", flexDirection: "row", alignItems: "center", justifyContent: valor ? "space-between" : "center", padding: "0 18px", gap: 8 }}>
      {icone}
      <T peso="medium" style={{ fontSize: 16, color: corT }}>{texto}</T>
      {valor ? (typeof valor === "string" ? <T peso="medium" style={{ fontSize: 16, color: corT }}>{valor}</T> : valor) : null}
    </Toque>
  );
}

/** entra subindo 10 px e aparecendo; `i` escalona 40 ms por item */
export function Entra({ i = 0, children, style, className = "" }: { i?: number; children: ReactNode; style?: CSSProperties; className?: string }) {
  return <div className={`entra ${className}`} style={{ animationDelay: `${Math.min(i, 8) * 40}ms`, ...style }}>{children}</div>;
}

/** cartão branco com sombra suave (sem borda cinza) */
export function Cartao({ children, style, i = 0, testID }: { children: ReactNode; style?: CSSProperties; i?: number; testID?: string }) {
  return (
    <Entra i={i}>
      <div data-testid={testID} style={{ backgroundColor: "#fff", borderRadius: 14, boxShadow: K.sombra, display: "flex", flexDirection: "column", ...style }}>{children}</div>
    </Entra>
  );
}

/** troca de passo: desliza 24 px (do lado certo) e aparece, 220 ms */
export function Troca({ direcao, children, style }: { direcao: 1 | -1; children: ReactNode; style?: CSSProperties }) {
  return <div className={direcao === 1 ? "troca-1" : "troca--1"} style={style}>{children}</div>;
}

/** aparece em 250 ms depois de `atraso` */
export function Aparece({ atraso = 0, children, style }: { atraso?: number; children: ReactNode; style?: CSSProperties }) {
  return <div className="aparece" style={{ animationDelay: `${atraso}ms`, ...style }}>{children}</div>;
}

/** número que rola até o valor novo em 200 ms (cúbica de saída) */
export function useValorRolando(alvo: number, ms = 200) {
  const parado = useMovimentoReduzido();
  const [v, setV] = useState(alvo);
  const atual = useRef(alvo);
  useEffect(() => {
    if (parado || atual.current === alvo) { atual.current = alvo; setV(alvo); return; }
    const de = atual.current; const t0 = performance.now();
    let id = 0;
    const passo = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const x = de + (alvo - de) * e;
      atual.current = x; setV(x);
      if (k < 1) id = requestAnimationFrame(passo);
      else { atual.current = alvo; setV(alvo); }
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [alvo, ms, parado]);
  return v;
}

export const reais = (v: number, centavos = true) =>
  "R$ " + (centavos ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("pt-BR"));

/** valor em reais que rola; o texto dá um pulinho para cima quando muda */
export function ValorRolando({ valor, centavos = true, tamanho = 16, peso = "medium", cor = K.tinta, testID }: { valor: number; centavos?: boolean; tamanho?: number; peso?: Peso; cor?: string; testID?: string }) {
  const v = useValorRolando(valor);
  const [n, setN] = useState(0);
  const prim = useRef(true);
  useEffect(() => {
    if (prim.current) { prim.current = false; return; }
    setN((x) => x + 1);
  }, [valor]);
  return (
    <span key={n} className={n ? "pulinho" : undefined} style={{ display: "inline-block" }}>
      <T peso={peso} className="num" data-testid={testID} style={{ fontSize: tamanho, color: cor, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{reais(v, centavos)}</T>
    </span>
  );
}

/** barra de 3 px que enche (largura, 300 ms, ease-out) */
export function BarraDoTopo({ passo }: { passo: number }) {
  const [w, setW] = useState(Math.max(0, passo - 1) / 3);
  useEffect(() => { const id = requestAnimationFrame(() => setW(passo / 3)); return () => cancelAnimationFrame(id); }, [passo]);
  return (
    <div style={{ height: 3, backgroundColor: K.linha3 }}>
      <div className="barra-enche" style={{ height: 3, width: `${w * 100}%`, backgroundColor: K.acao, borderTopRightRadius: 2, borderBottomRightRadius: 2 }} />
    </div>
  );
}

export function Topo({ titulo, passo, aoVoltar }: { titulo: string; passo: number; aoVoltar: () => void }) {
  return (
    <div className="vc-topo-fixo" style={{ backgroundColor: "#fff", zIndex: 2 }}>
      <div style={{ height: 56, display: "flex", alignItems: "center", paddingLeft: 4, paddingRight: 16 }}>
        <Toque onPress={aoVoltar} rotulo="Voltar" vibra={false} fora={{ width: 44 }} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }} testID="voltar">
          <ChevronLeft size={22} color={K.tinta} strokeWidth={2} />
        </Toque>
        <T peso="medium" as="h1" style={{ flex: 1, textAlign: "center", fontSize: 17, color: K.tinta }}>{titulo}</T>
        <T style={{ width: 44, textAlign: "right", fontSize: 14, color: K.sub }}>{passo} de 3</T>
      </div>
      <BarraDoTopo passo={passo} />
    </div>
  );
}

/** rodapé branco fixo com uma linha opcional em cima do botão */
export function Rodape({ linha, children }: { linha?: ReactNode; children: ReactNode }) {
  return (
    <div className="vc-fixo" style={{ backgroundColor: "#fff", padding: "10px 16px 16px", display: "flex", flexDirection: "column", gap: 8, boxShadow: "0 -1px 0 #ece6e1, 0 -6px 16px rgba(31,27,24,0.04)" }}>
      {linha}
      {children}
    </div>
  );
}

/** aviso crítico âmbar (o único uso do âmbar) */
export function AvisoAmbar({ titulo, children, icone, testID }: { titulo: ReactNode; children?: ReactNode; icone?: ReactNode; testID?: string }) {
  return (
    <div role="alert" data-testid={testID} style={{ display: "flex", gap: 12, padding: 14, borderRadius: 12, backgroundColor: K.ambar, border: `1.5px solid ${K.ambarBorda}` }}>
      <div style={{ paddingTop: 1, flex: "none" }}>{icone ?? <TriangleAlert size={20} color={K.ambarIcone} strokeWidth={1.8} />}</div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        {typeof titulo === "string" ? <T peso="medium" style={{ fontSize: 15, lineHeight: "21px", color: K.tinta }}>{titulo}</T> : titulo}
        {typeof children === "string" ? <T style={{ fontSize: 14, lineHeight: "21px", color: K.tinta }}>{children}</T> : children}
      </div>
    </div>
  );
}

/** campo com rótulo em cima; `direita` desenha algo dentro, à direita (ex.: "Mostrar") */
export function Campo({ rotulo, direita, altura = 52, erro, estilo, testID, aoEnviar, ...props }: InputHTMLAttributes<HTMLInputElement> & { rotulo: string; direita?: ReactNode; altura?: number; erro?: boolean; estilo?: CSSProperties; testID?: string; aoEnviar?: () => void }) {
  const [foco, setFoco] = useState(false);
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, ...estilo }}>
      <T style={{ fontSize: 14, color: K.tinta }}>{rotulo}</T>
      <div style={{ height: altura, borderRadius: 12, border: `1.5px solid ${erro ? "#b3261e" : foco ? K.borda : K.linha2}`, backgroundColor: "#fff", display: "flex", alignItems: "center" }}>
        <input
          aria-label={rotulo}
          data-testid={testID}
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && aoEnviar) { e.preventDefault(); aoEnviar(); } }}
          style={{ flex: 1, minWidth: 0, height: "100%", padding: "0 14px", fontSize: 17, color: K.tinta, fontFamily: "Poppins, sans-serif", border: 0, outline: "none", background: "transparent", borderRadius: 12 }}
          {...props}
        />
        {direita}
      </div>
    </label>
  );
}

/** brilho de "carregando" que corre da esquerda para a direita */
export function Esqueleto({ style }: { style?: CSSProperties }) {
  return <div className="esqueleto" style={style} aria-hidden />;
}

/** tremida de erro: 6 px, 3 vezes, 300 ms */
export function useTremida() {
  const [n, setN] = useState(0);
  const tremer = () => { vibrar("erro"); setN((x) => x + 1); };
  return { chave: n, classe: n ? "tremida" : "", tremer };
}

/** aviso curto que desce do topo (ex.: "Código copiado") */
export function AvisoRapido({ texto, aberto }: { texto: string; aberto: boolean }) {
  return (
    <div aria-live="polite" className="aviso-rapido" style={{ position: "fixed", top: 12, left: 24, right: 24, display: "flex", justifyContent: "center", zIndex: 60, pointerEvents: "none", opacity: aberto ? 1 : 0, transform: aberto ? "none" : "translateY(-16px)" }}>
      <div style={{ padding: "10px 16px", borderRadius: 999, backgroundColor: K.tinta }}>
        <T peso="medium" style={{ fontSize: 14, color: "#fff" }}>{texto}</T>
      </div>
    </div>
  );
}

export function useAvisoRapido() {
  const [aviso, setAviso] = useState<{ t: string; on: boolean }>({ t: "", on: false });
  const tm = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mostrar = (t: string) => {
    if (tm.current) clearTimeout(tm.current);
    setAviso({ t, on: true });
    tm.current = setTimeout(() => setAviso((a) => ({ ...a, on: false })), 1800);
  };
  useEffect(() => () => { if (tm.current) clearTimeout(tm.current); }, []);
  return { aviso, mostrar };
}

/** linha de erro vermelha */
export function Erro({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return <T role="alert" data-testid="erro" style={{ fontSize: 13, color: "#b3261e" }}>{texto}</T>;
}
