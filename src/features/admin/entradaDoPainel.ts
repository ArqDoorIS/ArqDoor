/**
 * Escolha entre o painel novo e o antigo (spec 2026-12-painel-novo-padrao, Vitor, 15/12/2026).
 *
 * O painel novo é o padrão, com o login dele. O antigo abre só com `?painel=antigo` na rota (o
 * item "Painel antigo" do menu do novo leva para lá), para o que o novo ainda não tem. Nada fica
 * guardado no aparelho: tirou o `?painel=antigo`, volta o novo.
 */

/** Até 15/12 a escolha ficava guardada no aparelho nesta chave; agora só confundiria. */
const CHAVE_ANTIGA = "painel_remake";

export function painelAntigoPedido(busca: string = window.location.search): boolean {
  try {
    localStorage.removeItem(CHAVE_ANTIGA);
  } catch {
    /* sem localStorage: nada a apagar */
  }
  return new URLSearchParams(busca).get("painel") === "antigo";
}

/** Endereço do painel novo a partir de onde se está (`/admin` ou a raiz do admin.arqdoor.com). */
export function enderecoDoPainelNovo(caminho: string = window.location.pathname): string {
  return caminho || "/";
}

/** O antigo não tem login: sem sessão, a pessoa vai para a entrada do painel novo. */
export function abrirEntradaDoPainelNovo(): void {
  window.location.replace(enderecoDoPainelNovo());
}
