import { describe, expect, it } from "vitest";
import { linhaDosOpcionais, secoesDaLista, unitarioCom, type ItemDaLista } from "@/features/vitrine/cliente/Listagem";

const item = (id: number, categoria: string | null, opcionais: ItemDaLista["opcionais"] = []): ItemDaLista =>
  ({ id, nome: `Item ${id}`, descricao: null, unidade: "unidade", preco_vitrine: 43.5, disponivel: true, foto: null, categoria, opcionais });

describe("Vitrine: seções e opcionais na listagem", () => {
  it("agrupa por categoria na ordem em que aparecem; sem categoria vira Serviços", () => {
    const s = secoesDaLista([item(1, "Tomadas"), item(2, "Iluminação"), item(3, "Tomadas"), item(4, null)]);
    expect(s.map((x) => [x.nome, x.itens.map((i) => i.id)])).toEqual([["Tomadas", [1, 3]], ["Iluminação", [2]], ["Serviços", [4]]]);
  });

  it("preço por unidade soma só os opcionais marcados", () => {
    const i = item(1, null, [{ id: 1, nome: "Caixa 4x2 nova", preco_vitrine: 16.5 }, { id: 2, nome: "Tomada dupla", preco_vitrine: 11 }]);
    expect(unitarioCom(i)).toBe(43.5);
    expect(unitarioCom(i, [1])).toBe(60);
    expect(unitarioCom(i, [1, 2])).toBe(71);
  });

  it("linha do item no carrinho: N× com os opcionais", () => {
    const i = item(1, null, [{ id: 1, nome: "Caixa 4x2 nova", preco_vitrine: 16.5 }, { id: 2, nome: "Tomada dupla", preco_vitrine: 11 }]);
    expect(linhaDosOpcionais(2, i, [])).toBeNull();
    expect(linhaDosOpcionais(2, i, [1])).toBe("2× · com caixa 4x2 nova");
    expect(linhaDosOpcionais(3, i, [1, 2])).toBe("3× · com caixa 4x2 nova e tomada dupla");
  });
});
