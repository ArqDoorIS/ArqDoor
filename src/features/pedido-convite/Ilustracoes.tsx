/**
 * Ilustrações do "Como funciona" da página do link do pedido (19/12/2026). Desenho plano, na
 * paleta da página (areia, laranja, tinta), sem foto e sem texto dentro.
 */
const L = "var(--laranja)";
const LS = "var(--ilusSuave)";
const T = "var(--tinta2)";
const B = "white";

/** 1. Aceitar e conversar: celular com balões de conversa. */
export function IlustracaoConversa() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="22" y="12" width="28" height="50" rx="6" fill={B} stroke={T} strokeWidth="1.6" />
      <rect x="31" y="15" width="10" height="2.4" rx="1.2" fill={T} />
      <rect x="26" y="23" width="15" height="7" rx="3.5" fill={LS} />
      <rect x="31" y="33" width="15" height="7" rx="3.5" fill={L} />
      <rect x="26" y="43" width="12" height="7" rx="3.5" fill={LS} />
      <circle cx="53" cy="20" r="8" fill={L} />
      <path d="M49.5 20.2l2.4 2.4 4.6-4.8" fill="none" stroke={B} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 2. A IA monta a proposta: folha com linhas e o brilho da IA. */
export function IlustracaoProposta() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="17" y="14" width="34" height="44" rx="5" fill={B} stroke={T} strokeWidth="1.6" />
      <rect x="22" y="21" width="16" height="3" rx="1.5" fill={T} />
      <rect x="22" y="29" width="24" height="2.4" rx="1.2" fill={LS} />
      <rect x="22" y="35" width="20" height="2.4" rx="1.2" fill={LS} />
      <rect x="22" y="41" width="22" height="2.4" rx="1.2" fill={LS} />
      <rect x="22" y="48" width="12" height="4" rx="2" fill={L} />
      <path d="M52 22c.9 4.2 2.8 6.1 7 7-4.2.9-6.1 2.8-7 7-.9-4.2-2.8-6.1-7-7 4.2-.9 6.1-2.8 7-7z" fill={L} />
      <path d="M59 40c.45 2.1 1.4 3.05 3.5 3.5-2.1.45-3.05 1.4-3.5 3.5-.45-2.1-1.4-3.05-3.5-3.5 2.1-.45 3.05-1.4 3.5-3.5z" fill={L} opacity=".55" />
    </svg>
  );
}

/** 3. Recebe a cada parte: escudo do pagamento protegido e moedas. */
export function IlustracaoPagamento() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <path d="M30 13l15 5.5v11c0 10-6.4 16.4-15 19.5-8.6-3.1-15-9.5-15-19.5v-11L30 13z" fill={B} stroke={T} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24 30.5l4.3 4.3 8-8.3" fill="none" stroke={L} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="50" cy="56" rx="10" ry="3.4" fill={LS} />
      <rect x="40" y="48" width="20" height="8" fill={LS} />
      <ellipse cx="50" cy="48" rx="10" ry="3.4" fill={L} />
      <ellipse cx="50" cy="44" rx="10" ry="3.4" fill={LS} />
      <rect x="40" y="36" width="20" height="8" fill={LS} />
      <ellipse cx="50" cy="36" rx="10" ry="3.4" fill={L} />
    </svg>
  );
}
