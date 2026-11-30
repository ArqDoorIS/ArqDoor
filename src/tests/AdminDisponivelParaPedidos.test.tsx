import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DisponivelParaPedidos } from "@/features/admin/components/AdminUsersSection";

// Pedido do Rafael (30/11/2026): o painel mostra se o profissional está disponível para pedidos.
describe("DisponivelParaPedidos", () => {
  it("prestador com o switch ligado: Recebendo pedidos", () => {
    render(<DisponivelParaPedidos user={{ type: "prestador", available_for_orders: true }} />);
    expect(screen.getByText("Recebendo pedidos")).toBeInTheDocument();
  });

  it("prestador com o switch desligado: Não recebe pedidos", () => {
    render(<DisponivelParaPedidos user={{ type: "prestador", available_for_orders: false }} />);
    expect(screen.getByText("Não recebe pedidos")).toBeInTheDocument();
  });

  it("cliente ou sem o campo: nada", () => {
    const { container } = render(<DisponivelParaPedidos user={{ type: "contratante", available_for_orders: true }} />);
    expect(container).toBeEmptyDOMElement();
    const sem = render(<DisponivelParaPedidos user={{ type: "prestador" }} />);
    expect(sem.container).toBeEmptyDOMElement();
  });
});
