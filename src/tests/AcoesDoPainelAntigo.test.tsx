/**
 * Painel novo em produção (07/12/2026): as ações de dinheiro abrem os componentes do painel antigo.
 * Prova por interceptação (nada chama o servidor nem a Pagar.me): a mesma ação feita pelo painel
 * antigo e pelo novo manda a mesma chamada, com os mesmos parâmetros; o repasse não aparece no novo.
 */
import { render, screen, fireEvent, waitFor, within, cleanup } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { DetalheDoContrato } from "@/features/admin/components/analise/DetalheDoContrato";
import { AcoesDoPainelAntigo } from "@/features/admin/remake/AcoesDoPainelAntigo";
import type { AdminOperationalTicket } from "@/features/admin/types";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const PARTICIPANTE = (id: number, name: string, type: "prestador" | "contratante") => ({ id, name, type, masked_email: null, is_admin: false, perfil_completo: true, city: null, state: null, perfil: null, banner: null });
/** Cliente reclamou do piso; o profissional propôs R$ 300 de desconto e o cliente aceitou. */
const RECLAMACAO = {
  id: 31, step_id: 2, ticket_id: 700, cliente_id: 5, profissional_id: 50, texto: "O piso ficou desnivelado perto da porta",
  aberta_por: "cliente" as const, situacao: "com_a_arqdoor" as const, prazo_ate: null, disputa: false, motivo_da_disputa: null,
  resposta: "desconto" as const, resposta_valor: 300, resposta_texto: "Posso dar um desconto", respondida_em: "2026-11-18T10:00:00Z",
  cliente_aceitou: true, cliente_respondeu_em: "2026-11-18T12:00:00Z", decisao: null, valor_reembolso: null, valor_ao_profissional: null,
  decisao_motivo: null, decidida_em: null, reembolso_feito_em: null, repasse_feito_em: null, continuar: null, contrato_encerrado_em: null,
  nota_cliente: null, comentario_cliente: null, nota_profissional: null, comentario_profissional: null, created_at: "2026-11-17T10:00:00Z",
};
const OPERACOES = { data: {
  user: PARTICIPANTE(5, "Ana Lima", "contratante"),
  summary: { conversations_count: 1, contracts_count: 1, active_contracts_count: 1, running_payments_count: 0, paid_payments_count: 1, financially_cleared_steps_count: 1, concluded_steps_count: 1, ready_payout_steps_count: 0, ready_payout_total: 0 },
  generated_at: "2026-11-19T03:00:00Z",
  conversations: [{
    conversation_id: 40, created_at: "2026-11-15T10:00:00Z", updated_at: "2026-11-18T10:00:00Z", is_negotiation: true, is_admin_thread: false, message_count: 3,
    last_message_preview: "Posso começar segunda", last_message_at: "2026-11-18T10:00:00Z",
    participants: [PARTICIPANTE(5, "Ana Lima", "contratante"), PARTICIPANTE(50, "Carlos Pinto", "prestador")],
    active_contracts_count: 1, ready_payout_steps_count: 0, ready_payout_total: 0,
    contracts: [{
      id: 700, status: "em andamento", conversation_id: 40, created_at: "2026-11-16T10:00:00Z", updated_at: "2026-11-18T10:00:00Z", total_price: 2400, total_date: 10,
      payment_preference: "per_step", payment_status: "partial_steps", allow_grouped_payment: false, provider_receiving_method: "escrow", provider_receiving_account_label: null,
      provider: PARTICIPANTE(50, "Carlos Pinto", "prestador"), contractor: PARTICIPANTE(5, "Ana Lima", "contratante"),
      running_payments_count: 0, paid_payments_count: 1, failed_payments_count: 0, financially_cleared_steps_count: 1, concluded_steps_count: 1, ready_payout_steps_count: 0, ready_payout_total: 0,
      latest_document: null,
      groups: [
        { key: "b", label: "Banheiro", order: 2, steps_count: 1, financially_cleared_steps_count: 0, concluded_steps_count: 0, payout_ready_steps_count: 0, total_amount: 900, ready_payout_total: 0 },
        { key: "a", label: "Cozinha", order: 1, steps_count: 2, financially_cleared_steps_count: 2, concluded_steps_count: 1, payout_ready_steps_count: 0, total_amount: 2400, ready_payout_total: 0 },
      ],
      reclamacoes: [RECLAMACAO],
      steps: [
        { id: 1, title: "Demolição", status: "Concluido", price: 1200, signature: true, confirm_freelancer: true, confirm_contractor: true, is_financially_cleared: true, payout_ready: false, payout_reason: "", payment_status_bucket: "paid", payout_status: "pago", group_id: null, group_sequence: null, group_key: "a", group_label: "Grupo 1", group_order: 1, created_at: null, updated_at: null, start_date: null, end_date: null, started_at: null, latest_payment: null },
        { id: 2, title: "Assentar piso", status: "Recusado", price: 1200, signature: false, confirm_freelancer: true, confirm_contractor: false, is_financially_cleared: true, payout_ready: false, payout_reason: "", payment_status_bucket: "paid", group_id: null, group_sequence: null, group_key: "a", group_label: "Grupo 1", group_order: 1, created_at: null, updated_at: null, start_date: null, end_date: null, started_at: null, latest_payment: null },
        { id: 3, title: "Louças", status: "Pendente", price: 900, signature: false, confirm_freelancer: false, confirm_contractor: false, is_financially_cleared: false, payout_ready: false, payout_reason: "", payment_status_bucket: "other", group_id: null, group_sequence: null, group_key: "b", group_label: "Grupo 2", group_order: 2, created_at: null, updated_at: null, start_date: null, end_date: null, started_at: null, latest_payment: null },
      ],
    }],
  }],
} };

const contrato = (op: typeof OPERACOES) => op.data.conversations[0].contracts[0] as unknown as AdminOperationalTicket;
/** Chamadas que mudam algo (tudo menos GET), na ordem. */
const mudancas = () => apiRequestMock.mock.calls.filter((c) => c[0] !== "GET").map((c) => [c[0], c[1], c[2]]);

function servidor(op: typeof OPERACOES) {
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation((metodo: string, rota: string) => {
    if (metodo === "GET" && rota === "/admin/users/5/operations") return Promise.resolve(ok(op));
    return Promise.resolve(ok({ success: true, data: {} }));
  });
}

/** Decide a reclamação da fase "Assentar piso" com reembolso parcial, como no painel antigo. */
async function reembolsoParcial() {
  const piso = (await screen.findAllByTestId("fase"))[1];
  fireEvent.click(within(piso).getByRole("button", { name: /Reembolso parcial/ }));
  const caixa = within(piso).getByRole("group", { name: /Confirmar: Reembolso parcial/ });
  fireEvent.change(within(caixa).getByPlaceholderText(/cliente confirmou/), { target: { value: "Desconto aceito pelos dois" } });
  fireEvent.click(within(caixa).getByRole("button", { name: "Confirmar" }));
  await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/reclamacoes/31/decidir", expect.anything()));
  await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/message", expect.objectContaining({ userId: 50 })));
}

describe("ações de dinheiro do painel novo", () => {
  beforeEach(() => servidor(OPERACOES));

  it("decidir reclamação: o painel novo manda a mesma chamada, com os mesmos parâmetros, que o antigo", async () => {
    render(<DetalheDoContrato t={contrato(OPERACOES)} donoId={5} />);
    await reembolsoParcial();
    const doAntigo = mudancas();
    cleanup();
    servidor(OPERACOES);
    render(<AcoesDoPainelAntigo pedido={{ tipo: "contrato", donoId: 5, contratoId: 700 }} fechar={() => {}} />);
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/users/5/operations", undefined, undefined, 90000));
    await reembolsoParcial();
    expect(mudancas()).toEqual(doAntigo);
    expect(doAntigo[0]).toEqual(["POST", "/admin/reclamacoes/31/decidir", { decisao: "reembolso_parcial", motivo: "Desconto aceito pelos dois", valor_reembolso: 300 }]);
  });

  it("repasse: o antigo mostra Registrar repasse; o novo não mostra botão de repasse", async () => {
    const op = JSON.parse(JSON.stringify(OPERACOES));
    const k = op.data.conversations[0].contracts[0];
    k.ready_payout_total = 1200; k.ready_payout_steps_count = 1;
    k.steps[0].payout_ready = true; k.steps[0].payout_status = "pendente";
    servidor(op);
    render(<DetalheDoContrato t={k} donoId={5} />);
    expect(await screen.findAllByRole("button", { name: /Registrar repasse/ })).not.toHaveLength(0);
    cleanup();
    servidor(op);
    render(<AcoesDoPainelAntigo pedido={{ tipo: "contrato", donoId: 5, contratoId: 700 }} fechar={() => {}} />);
    await screen.findAllByTestId("fase");
    expect(screen.queryByRole("button", { name: /repasse/i })).toBeNull();
    expect(apiRequestMock).not.toHaveBeenCalledWith("POST", expect.stringMatching(/\/admin\/(transfers|steps\/\d+\/repasse)/), expect.anything());
  });

  it("abre visitas, indicações e taxa com os componentes do painel antigo", async () => {
    apiRequestMock.mockImplementation(() => Promise.resolve(ok({ success: true, data: [], itens: [], total: 0, pagina: 1, por_pagina: 20, contestacoes_abertas: 0 })));
    for (const tipo of ["visitas", "indicacoes", "taxa"] as const) {
      const { unmount } = render(<AcoesDoPainelAntigo pedido={{ tipo }} fechar={() => {}} />);
      expect(screen.getByTestId("acoes-do-painel-antigo")).toHaveTextContent("O repasse é feito só no painel da Pagar.me");
      unmount();
    }
    const rotas = apiRequestMock.mock.calls.map((c) => c[1] as string);
    expect(rotas.some((r) => r.startsWith("/admin/visit"))).toBe(true);
    expect(rotas.some((r) => r.startsWith("/admin/referrals"))).toBe(true);
    expect(rotas.some((r) => r.startsWith("/admin/platform-settings"))).toBe(true);
  });
});
