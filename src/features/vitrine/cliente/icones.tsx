/**
 * Desenhos da Vitrine do cliente: o símbolo da Arqdoor (o mesmo vetor do app,
 * components/estetica/SimboloArqDoor.tsx), o logo do Pix, a tomada do checkout e os ícones dos
 * itens sem foto (os do Claude Design, marca opção 2 da v4).
 */
import type { ReactNode } from "react";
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

/** Ícone do item sem foto, pelo nome (os desenhos da v4); sem palavra conhecida, a chave. */
export function tipoDoItem(nome: string): "interruptor" | "tomada" | "luz" | "pendente" | "chuveiro" | "geral" {
  const n = nome.toLowerCase();
  if (n.includes("interruptor")) return "interruptor";
  if (n.includes("pendente")) return "pendente";
  if (n.includes("chuveiro")) return "chuveiro";
  if (/luz|lumin|l[aâ]mpada|plafon|ilumina/.test(n)) return "luz";
  if (n.includes("tomada") || n.includes("fio") || /el[eé]tric/.test(n)) return "tomada";
  return "geral";
}

export function IconeDoItem({ nome, tam = 26 }: { nome: string; tam?: number }) {
  switch (tipoDoItem(nome)) {
    case "interruptor": return <Traco tam={tam}><rect x="4" y="4" width="16" height="16" rx="4" /><rect x="9" y="7" width="6" height="10" rx="2" /></Traco>;
    case "tomada": return <Traco tam={tam}><path d="M3 12h5a3 3 0 0 0 3-3V5" /><path d="M21 12h-5a3 3 0 0 0-3 3v4" /><circle cx="11" cy="4" r="1" /><circle cx="13" cy="20" r="1" /></Traco>;
    case "pendente": return <Traco tam={tam}><path d="M12 3v6" /><path d="M6 15a6 6 0 0 1 12 0z" /><path d="M10 18a2 2 0 0 0 4 0" /></Traco>;
    case "luz": return <Traco tam={tam}><path d="M12 3v6" /><path d="M6 15a6 6 0 0 1 12 0z" /><path d="M10 18a2 2 0 0 0 4 0" /></Traco>;
    case "chuveiro": return <Traco tam={tam}><path d="M5 20V8a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4" /><path d="M12 9h6" /><path d="M13 13v1M15 13v1M17 13v1M14 16v1M16 16v1" /></Traco>;
    default: return <Traco tam={tam}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></Traco>;
  }
}
