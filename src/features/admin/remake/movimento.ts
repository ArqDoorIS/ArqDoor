/**
 * Movimento do painel novo (pedido do Rafael, 07/12/2026): modal que surge com o fundo
 * escurecendo e desfocando aos poucos, blocos que entram em sequência de cima para baixo,
 * bolinha do switch que corre e leve escala ao apertar. Tudo entre 150 e 300 ms; quem pede
 * "reduzir movimento" no sistema não vê nada disso.
 */
import { useEffect, type RefObject } from "react";

export const CSS_DO_MOVIMENTO = `
@keyframes dc-fundo-entra { from { opacity: 0; backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); } to { opacity: 1; } }
@keyframes dc-modal-entra { from { opacity: 0; translate: 0 12px; scale: 0.98; } to { opacity: 1; translate: 0 0; scale: 1; } }
@media (prefers-reduced-motion: no-preference) {
  .dc-painel [data-dc="fundo"] { animation: dc-fundo-entra 260ms ease-out both; }
  .dc-painel [data-dc="modal"] { animation: dc-modal-entra 240ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .dc-painel [role="switch"], .dc-painel [role="switch"] span { transition: left 200ms ease, background-color 200ms ease, box-shadow 200ms ease; }
  .dc-painel button, .dc-painel a, .dc-painel .lin, .dc-painel [role="tab"] { transition: background-color 180ms ease, box-shadow 180ms ease, color 180ms ease, scale 150ms ease; }
  .dc-painel button:not(:disabled):active, .dc-painel a:active, .dc-painel .lin:active, .dc-painel [role="tab"]:active { scale: 0.97; }
  .dc-painel [role="switch"]:active { scale: 1; }
}
`;

const MAX_BLOCOS = 40;
const DURACAO = 260;
const ATRASO_MAX = 220;

function semMovimento(): boolean {
  return typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Desce nos blocos grandes até achar os blocos que o olho lê como "linhas" da tela. */
function juntarBlocos(no: HTMLElement, prof: number, saida: HTMLElement[]) {
  if (saida.length >= MAX_BLOCOS) return;
  const tag = no.tagName;
  if (tag === "STYLE" || tag === "SCRIPT" || tag === "NAV" || no.dataset.dc) return;
  const r = no.getBoundingClientRect();
  if (r.width < 40 || r.height < 16) return;
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  const filhos = Array.from(no.children).filter((f): f is HTMLElement => f instanceof HTMLElement);
  if (prof < 6 && filhos.length >= 2 && r.height > window.innerHeight * 0.55) {
    for (const f of filhos) juntarBlocos(f, prof + 1, saida);
    return;
  }
  if (prof < 6 && filhos.length === 1 && r.height > window.innerHeight * 0.55) {
    juntarBlocos(filhos[0], prof + 1, saida);
    return;
  }
  saida.push(no);
}

function animar(nos: HTMLElement[]) {
  const blocos: HTMLElement[] = [];
  for (const n of nos) juntarBlocos(n, 0, blocos);
  if (!blocos.length) return;
  const topos = blocos.map((b) => b.getBoundingClientRect().top);
  const menor = Math.min(...topos);
  blocos.forEach((b, i) => {
    const atraso = Math.min(Math.max(0, topos[i] - menor) * 0.3, ATRASO_MAX);
    try {
      b.animate(
        [{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0" }],
        { duration: DURACAO, delay: atraso, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
      );
    } catch {
      /* navegador sem animação: segue sem */
    }
  });
}

/**
 * Observa a área do painel: o que entra (tela nova, aba nova, lista que chegou) aparece em
 * sequência, as linhas de cima um pouco antes das de baixo. Modais têm a própria animação.
 */
export function usarEntradaEmSequencia(raiz: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el || semMovimento() || typeof el.animate !== "function" || typeof MutationObserver === "undefined") return;
    // Roda dentro do aviso do MutationObserver, antes do navegador pintar: nada pisca visível.
    const obs = new MutationObserver((muds) => {
      const novos: HTMLElement[] = [];
      for (const m of muds) m.addedNodes.forEach((n) => { if (n instanceof HTMLElement && n.isConnected) novos.push(n); });
      if (!novos.length) return;
      animar(novos.filter((n) => !novos.some((o) => o !== n && o.contains(n))));
    });
    obs.observe(el, { childList: true, subtree: true });
    animar(Array.from(el.children).filter((f): f is HTMLElement => f instanceof HTMLElement));
    return () => obs.disconnect();
  }, [raiz]);
}
