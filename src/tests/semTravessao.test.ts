/**
 * Regra do projeto: nenhum travessão (U+2014), meia-risca (U+2013) nem sinal de menos (U+2212, desde
 * 16/12/2026, lote 4 da validação do admin) no código do site, inclusive
 * em texto de tela, valor vazio e comentário. Valor vazio é "-", intervalo é "a", separador em
 * frase vira dois-pontos, vírgula ou parênteses. Ficam de fora os testes (o texto dos Termos vem da
 * API e o teste compara com ele).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const RAIZ = join(__dirname, "..");
const PROIBIDOS = /[\u2013\u2014\u2212]/;

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return nome === "tests" ? [] : arquivos(caminho);
    return /\.(ts|tsx|html|css)$/.test(nome) && !/\.test\./.test(nome) ? [caminho] : [];
  });
}

describe("sem travessão no site", () => {
  it("nenhum arquivo de src tem travessão, meia-risca ou sinal de menos", () => {
    const comTravessao = arquivos(RAIZ)
      .flatMap((f) =>
        readFileSync(f, "utf-8")
          .split("\n")
          .map((linha, i) => (PROIBIDOS.test(linha) ? `${relative(RAIZ, f)}:${i + 1}` : null))
          .filter(Boolean)
      );
    expect(comTravessao).toEqual([]);
  });
});
