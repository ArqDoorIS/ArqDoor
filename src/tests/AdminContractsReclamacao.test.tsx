// Reclamação de fase na aba Contratos (teste de 29/11): selo, atalho e filtro.
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AdminContractsSection } from "@/features/admin/components/AdminContractsSection";
import type { AdminTicketRow } from "@/features/admin/types";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const falha = (status: number, message: string) => ({ ok: false, status, json: async () => ({ success: false, message }) });

const contrato = (id: number): AdminTicketRow => ({
  id, status: "em andamento", conversation_id: 40, provider_id: 9, created_at: null, updated_at: null,
  payment_preference: "per_step", payment_status: null, allow_grouped_payment: false, total_price: 2400, total_date: 0,
  steps_count: 2, signed_documents_count: 1, has_signed_document: true, latest_signed_at: null, latest_document: null,
  running_payments_count: 0, paid_payments_count: 0, running_payments_amount: 0,
  provider: { id: 50, name: "Carlos Pinto" } as AdminTicketRow["provider"],
  contractor: { id: 5, name: `Cliente ${id}` } as AdminTicketRow["contractor"],
  is_negotiation: false,
});

const RECLAMACAO = {
  id: 31, step_id: 2, ticket_id: 700, cliente_id: 5, profissional_id: 50, texto: "O piso ficou desnivelado perto da porta",
  aberta_por: "cliente", situacao: "com_o_profissional", prazo_ate: "2026-12-02T10:00:00Z", disputa: false, motivo_da_disputa: null,
  resposta: null, resposta_valor: null, resposta_texto: null, respondida_em: null, cliente_aceitou: null, cliente_respondeu_em: null,
  decisao: null, valor_reembolso: null, valor_ao_profissional: null, decisao_motivo: null, decidida_em: null, reembolso_feito_em: null,
  repasse_feito_em: null, continuar: null, contrato_encerrado_em: null, nota_cliente: null, comentario_cliente: null,
  nota_profissional: null, comentario_profissional: null, created_at: "2026-11-29T10:00:00Z",
  fase: { id: 2, titulo: "Assentar piso", valor: 1200 }, cliente: { id: 5, nome: "Ana Lima" }, profissional: { id: 50, nome: "Carlos Pinto" },
};

describe("AdminContractsSection com reclamações", () => {
  beforeEach(() => apiRequestMock.mockReset());

  it("mostra selo e atalho no contrato com reclamação, e filtra só esses", async () => {
    apiRequestMock.mockImplementation((_m: string, rota: string) =>
      Promise.resolve(String(rota).startsWith("/admin/reclamacoes") ? ok({ data: [RECLAMACAO] }) : ok({ data: { conversations: [] } })));
    render(<AdminContractsSection tickets={[contrato(700), contrato(701)]} />);
    expect(await screen.findByText("Reclamação aberta")).toBeInTheDocument();
    expect(screen.getByTestId("reclamacao-no-contrato")).toHaveTextContent('Reclamação de "Assentar piso"');
    expect(screen.getByTestId("contratos-com-reclamacao")).toHaveTextContent("1 contrato com reclamação aberta");
    expect(screen.getByText("Contrato #701")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mostrar só esses" }));
    expect(screen.queryByText("Contrato #701")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("reclamacao-no-contrato"));
    const janela = await screen.findByRole("dialog");
    expect(within(janela).getByText(/Contrato 700 · reclamação de "Assentar piso"/)).toBeInTheDocument();
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/users/5/operations", undefined, undefined, 90000));
  });

  it("sem o papel dono, avisa em vez de esconder", async () => {
    apiRequestMock.mockImplementation(() => Promise.resolve(falha(403, "Acesso restrito ao dono")));
    render(<AdminContractsSection tickets={[contrato(700)]} />);
    expect(await screen.findByTestId("reclamacoes-sem-acesso")).toHaveTextContent("só da conta dona");
    expect(screen.getByText("Contrato #700")).toBeInTheDocument();
  });
});
