import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ItemEmDobro, type CasoEmDobro } from "@/features/admin/components/vitrine/FilaDaVitrine";

// pagamento em dobro (H5, Rafael 18/12/2026 18h41)
describe("fila: pagamento em dobro", () => {
  const caso: CasoEmDobro = {
    codigo: "abc123def", status: "aceito", total_cobrado: 46.85, meio: "cartao", pago_em: "2026-12-18T15:00:00Z",
    cliente: { id: 2, nome: "Maria" }, profissional: { id: 1, nome: "Adilson" },
    order: "or_segunda", cobranca: "ch_segunda", valor: 46.85, desde: "2026-12-18T16:00:00Z", dias_esperando: 0,
  };
  it("mostra a cobrança, a Order, o valor e o botão do registro", () => {
    render(<ItemEmDobro c={caso} aoMudar={vi.fn()} />);
    expect(screen.getByText("Pagamento em dobro")).toBeTruthy();
    expect(screen.getByText("ch_segunda")).toBeTruthy();
    expect(screen.getByText("or_segunda")).toBeTruthy();
    expect(screen.getByText("R$ 46,85")).toBeTruthy();
    expect(screen.getByTestId("registrar-dobro-abc123def").textContent).toBe("Estorno da cobrança em dobro registrado");
  });
});
