/**
 * Desenhos da Vitrine do cliente: o símbolo da Arqdoor (o mesmo vetor do app,
 * components/estetica/SimboloArqDoor.tsx), o logo do Pix, a tomada do checkout e os ícones dos
 * itens sem foto (os do Claude Design, marca opção 2 da v4).
 */
import { createElement, type ReactNode } from "react";
import { iconeDoItem, iconePeloNome } from "./pacote-de-icones";
import { K } from "./pecas";

const CAIXA = { x: 4, y: 4, w: 732, h: 392 } as const;

export function SimboloArqDoor({ largura, cor = "#e8611a" }: { largura: number; cor?: string }) {
  const altura = (largura * CAIXA.h) / CAIXA.w;
  return (
    <svg width={largura} height={altura} viewBox={`${CAIXA.x} ${CAIXA.y} ${CAIXA.w} ${CAIXA.h}`} aria-hidden="true" style={{ display: "block", flex: "none" }}>
      <rect x={4} y={4} width={465} height={110} fill={cor} />
      <rect x={469} y={63} width={211} height={10} fill={cor} />
      <polygon points="284,114 298,114 328,147 314,147" fill={cor} />
      <rect x={116} y={147} width={465} height={111} fill={cor} />
      <polygon points="421,258 434,258 460,286 446,286" fill={cor} />
      <rect x={271} y={286} width={465} height={110} fill={cor} />
      <rect x={116} y={340} width={155} height={10} fill={cor} />
    </svg>
  );
}

export function LogoPix({ tam = 24 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
      <g fill={K.pix}>
        <path d="M12 2.5l4.2 4.2-2.4 2.4a2.5 2.5 0 0 0-3.6 0L7.8 6.7z" />
        <path d="M12 21.5l-4.2-4.2 2.4-2.4a2.5 2.5 0 0 0 3.6 0l2.4 2.4z" />
        <path d="M2.5 12l4.2-4.2 2.4 2.4a2.5 2.5 0 0 0 0 3.6l-2.4 2.4z" />
        <path d="M21.5 12l-4.2 4.2-2.4-2.4a2.5 2.5 0 0 0 0-3.6l2.4-2.4z" />
      </g>
    </svg>
  );
}

function Traco({ children, tam = 26, larg = 1.7, cor = "currentColor" }: { children: ReactNode; tam?: number; larg?: number; cor?: string }) {
  return (
    <svg aria-hidden="true" width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={larg} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  );
}

/** a tomada do passo 1 (app: IconeTomada) */
export function IconeTomada({ cor = K.tinta }: { cor?: string }) {
  return <Traco tam={24} larg={1.8} cor={cor}><rect x={5} y={3} width={14} height={18} rx={4} /><path d="M10 9v2M14 9v2M10 15h4" /></Traco>;
}

/** lâmpada do passo 1 (lucide Lightbulb) */
export function IconeLuz({ cor = K.tinta }: { cor?: string }) {
  return <Traco tam={24} larg={1.8} cor={cor}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></Traco>;
}

/** Ícone do item sem foto: o que a IA escolheu do pacote (pacote-de-icones.ts, igual ao do app) ou, sem escolha, pelo nome (Rafael, 19/12/2026, 13h19). */
export const tipoDoItem = iconePeloNome;

export function IconeDoItem({ nome, icone, tam = 26 }: { nome: string; icone?: string | null; tam?: number }) {
  const { nos } = iconeDoItem({ nome, icone });
  return (
    <svg aria-hidden="true" width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {nos.map(([tag, a], k) => createElement(tag, { key: `${tag}-${k}`, ...a }))}
    </svg>
  );
}
