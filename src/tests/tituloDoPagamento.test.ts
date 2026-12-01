import { describe, expect, it } from "vitest";
import { tituloDoPagamento } from "@/features/convite/tituloDoPagamento";

describe("tituloDoPagamento", () => {
  it("não repete o nome padrão", () => {
    expect(tituloDoPagamento(0, "Pagamento 1")).toBe("Pagamento 1");
    expect(tituloDoPagamento(0, "pagamento")).toBe("Pagamento 1");
  });
  it("junta o nome próprio", () => {
    expect(tituloDoPagamento(1, "Casa")).toBe("Pagamento 2 · Casa");
    expect(tituloDoPagamento(2, "")).toBe("Pagamento 3");
  });
});
