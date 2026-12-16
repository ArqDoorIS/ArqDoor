/**
 * Entrada do painel do admin. Até 15/12/2026 a escolha entre o painel antigo e o novo ficava
 * guardada no aparelho; de 15 a 16/12 o antigo abria com ?painel=antigo. Desde 16/12 só existe o
 * novo (validação do admin, lote 4), e a chave velha é apagada para não sobrar lixo no aparelho.
 */
const CHAVE_ANTIGA = "painel_remake";

export function esquecerEscolhaAntiga(): void {
  try {
    localStorage.removeItem(CHAVE_ANTIGA);
  } catch {
    /* sem localStorage: nada a apagar */
  }
}
