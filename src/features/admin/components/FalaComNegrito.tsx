import { Fragment } from "react";

/**
 * A fala da IA com o **negrito** desenhado, como no balão do app (02/12/2026). A IA usa
 * negrito de propósito (services/ai/formatoDaFala no backend) e o app desenha; aqui no painel
 * os asteriscos apareciam crus. Só o negrito: quebra de linha fica com o whitespace-pre-wrap
 * de quem usa, e o .txt baixado continua com o texto como veio.
 */
const NEGRITO = /^\*\*[^*\n]+\*\*$/;
export const partesDoNegrito = (texto: string) =>
  texto.split(/(\*\*[^*\n]+\*\*)/g).filter(Boolean).map((p) =>
    NEGRITO.test(p) ? { negrito: true, texto: p.slice(2, -2) } : { negrito: false, texto: p });

export function FalaComNegrito({ texto }: { texto: string }) {
  return (
    <>
      {partesDoNegrito(String(texto ?? "")).map((p, i) => (p.negrito ? <strong key={i} className="font-semibold">{p.texto}</strong> : <Fragment key={i}>{p.texto}</Fragment>))}
    </>
  );
}
