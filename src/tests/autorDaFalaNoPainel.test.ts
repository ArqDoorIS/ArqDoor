// Painel > IA > conversa (E1 da reforma da IA, 08/12/2026): a linha de cartão aberto na
// conversa aparece como "Cartão", não com o nome da pessoa.
import { describe, expect, it } from "vitest";
import { autorDaFala } from "../features/admin/remake/dados/ia";

describe("autor da fala no painel", () => {
  it("IA, cartão e pessoa", () => {
    expect(autorDaFala("ia", "Ana")).toBe("IA");
    expect(autorDaFala("cartao", "Ana")).toBe("Cartão");
    expect(autorDaFala("eu", "Ana")).toBe("Ana");
  });
});
