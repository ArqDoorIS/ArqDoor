/**
 * Custos fixos dentro do preço (Rafael, 19/12/2026): o checkout não tem linha "Taxa de serviço".
 * Pedido antigo, com taxa maior que zero, ainda mostra a linha. Fila do painel: no cartão
 * parcelado, um prazo de repasse por parcela, mês a mês.
 */
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { BlocoDoTotal } from "@/features/vitrine/cliente/Passos";

describe("BlocoDoTotal sem a taxa de serviço", () => {
  it("taxa zero: só o total (e o desconto do Pix quando houver)", () => {
    render(<BlocoDoTotal taxa={0} desconto={3.31} total={131.69} />);
    expect(screen.queryByText("Taxa de serviço")).toBeNull();
    expect(screen.queryByTestId("taxa-info")).toBeNull();
    expect(screen.getByText("Desconto no Pix")).toBeTruthy();
    expect(screen.getByText("Total")).toBeTruthy();
  });
  it("pedido antigo com taxa: a linha continua", () => {
    render(<BlocoDoTotal taxa={4.82} total={135.32} />);
    expect(screen.getByText("Taxa de serviço")).toBeTruthy();
  });
});

describe("cotação do carrinho", () => {
  it("chama a rota pública da cotação com os itens e opcionais", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ itens: [], soma_itens: 0, taxa_servico: 0, total: 0, opcoes: { pix: { total: 0, desconto_pix: 0 }, cartao: { total: 0 }, parcelado: [] } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const { cotarCarrinho } = await import("@/features/vitrine/api");
    await cotarCarrinho("adilson-7k2m9x", [{ id: 1, quantidade: 2, opcionais: [3] }]);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/vitrine\/publica\/adilson-7k2m9x\/cotacao$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ itens: [{ id: 1, quantidade: 2, opcionais: [3] }] });
    vi.unstubAllGlobals();
  });
});
