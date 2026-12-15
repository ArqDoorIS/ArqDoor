/**
 * Bolinha indicadora de presenca (spec 2026-10-presenca-no-chat).
 *
 * Online: #4caf50 (success do app). Quem nao esta online: cinza #A39A92, o mesmo `textoFraco`
 * do app (Vitor, 14/12/2026: "quando um usuario ta deslogado a bolinha deve ficar cinza"). O
 * "Disponivel" continua fora do chat e quem saiu aparece como "Ativo ha X" no texto do topo.
 *
 * O elemento e decorativo (aria-hidden); o texto que carrega o estado fica
 * no rotulo adjacente (StatusPresenca ou similar).
 */

import { EstadoPresenca } from "@/lib/presenca";

interface PresencaDotProps {
  presenca: EstadoPresenca;
  /** Tamanho do circulo em pixels. Padrao: 10. */
  tamanho?: number;
}

export function PresencaDot({ presenca, tamanho = 10 }: PresencaDotProps) {
  const cor = presenca.online ? "#4caf50" : "#A39A92";

  return (
    <span
      aria-hidden="true"
      data-presenca={presenca.online ? "online" : "offline"}
      style={{
        display: "inline-block",
        width: tamanho,
        height: tamanho,
        borderRadius: "50%",
        backgroundColor: cor,
        flexShrink: 0,
        border: "1.5px solid white",
      }}
    />
  );
}
