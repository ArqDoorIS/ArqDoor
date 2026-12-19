/**
 * Folha que sobe de baixo (app: cardapio-checkout/Folha.tsx): o fundo escurece em 200 ms, a
 * folha sobe com mola e fecha arrastando para baixo pela alça ou pelo título. Com "reduzir
 * movimento", abre e fecha no lugar. `centro`: no computador vira janela centralizada de 390 px.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, X } from "lucide-react";
import { K, T, Toque, useMovimentoReduzido } from "./pecas";

export function Folha({ aberta, aoFechar, aoFechada, titulo, aoVoltar, alta, children, testID, centro, semCabecalho }: {
  aberta: boolean;
  aoFechar: () => void;
  aoFechada?: () => void;
  titulo: string;
  aoVoltar?: () => void;
  alta?: boolean;
  children: ReactNode;
  testID?: string;
  /** no computador, janela centralizada de 390 px (janela do item) */
  centro?: boolean;
  semCabecalho?: boolean;
}) {
  const parado = useMovimentoReduzido();
  const [montada, setMontada] = useState(aberta);
  const [em, setEm] = useState(false); // na posição de aberta
  const [fechando, setFechando] = useState(false);
  const [arrasto, setArrasto] = useState<number | null>(null);
  const inicio = useRef<{ y: number; t: number } | null>(null);

  useEffect(() => {
    if (aberta) {
      setMontada(true); setFechando(false);
      if (parado) { setEm(true); return; }
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setEm(true)));
      return () => cancelAnimationFrame(id);
    }
    if (!montada) return;
    setEm(false); setFechando(true);
    if (parado) { setMontada(false); aoFechada?.(); return; }
    const t = setTimeout(() => { setMontada(false); setFechando(false); aoFechada?.(); }, 240);
    return () => clearTimeout(t);
  }, [aberta]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
    window.addEventListener("keydown", esc);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = antes; };
  }, [aberta, aoFechar]);

  if (!montada) return null;
  const y = arrasto != null ? Math.max(0, arrasto) : 0;
  const veu = arrasto != null ? Math.max(0, 1 - y / 500) : em ? 1 : 0;

  const segurar = (e: React.PointerEvent) => { inicio.current = { y: e.clientY, t: performance.now() }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); };
  const mover = (e: React.PointerEvent) => { if (!inicio.current) return; const d = e.clientY - inicio.current.y; if (d > 6 || arrasto != null) setArrasto(d); };
  const soltar = (e: React.PointerEvent) => {
    if (!inicio.current) return;
    const d = e.clientY - inicio.current.y; const v = (d / Math.max(1, performance.now() - inicio.current.t)) * 1000;
    inicio.current = null; setArrasto(null);
    if (d > 90 || v > 700) aoFechar();
  };

  return (
    <div data-testid={testID} style={{ position: "fixed", inset: 0, zIndex: 40 }}>
      <div className="veu" style={{ opacity: veu, position: "fixed" }} onClick={aoFechar} aria-label="Fechar" />
      <div
        role="dialog" aria-modal="true" aria-label={titulo}
        className={`folha${fechando ? " fechando" : ""}${arrasto != null ? " arrastando" : ""}${centro ? " janela-item centro" : ""}${centro && !em ? " fechado" : ""}`}
        style={{
          position: "fixed", bottom: 0, left: "50%", width: "min(100%, 480px)", marginLeft: "calc(min(100%, 480px) / -2)",
          top: alta ? 48 : undefined, maxHeight: alta ? undefined : "calc(100dvh - 24px)",
          display: "flex", flexDirection: "column", backgroundColor: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22,
          boxShadow: "0 -8px 30px rgba(31,27,24,0.18)", paddingBottom: 16,
          transform: `translateY(${em ? y : 110}${em ? "px" : "%"})`,
        }}
      >
        <div onPointerDown={segurar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} style={{ touchAction: "none", flex: "none" }}>
          <div className="alca" style={{ alignSelf: "center", width: 36, height: 4, borderRadius: 4, backgroundColor: K.linha, margin: "10px auto 6px" }} />
          {!semCabecalho && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, paddingLeft: aoVoltar ? 12 : 20, paddingRight: 16, paddingBottom: 8 }}>
              {aoVoltar ? (
                <Toque onPress={aoVoltar} rotulo="Voltar" vibra={false} testID="folha-voltar" style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
                  <ChevronLeft size={22} color={K.tinta} strokeWidth={2} />
                </Toque>
              ) : null}
              <T peso="medium" as="h2" style={{ flex: 1, fontSize: 20, color: K.tinta }}>{titulo}</T>
              <Toque onPress={aoFechar} rotulo="Fechar" vibra={false} testID="folha-fechar" style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: K.fundo, alignItems: "center", justifyContent: "center" }}>
                <X size={18} color={K.tinta} strokeWidth={2} />
              </Toque>
            </div>
          )}
        </div>
        <div style={{ flex: alta ? 1 : undefined, minHeight: 0, overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}
