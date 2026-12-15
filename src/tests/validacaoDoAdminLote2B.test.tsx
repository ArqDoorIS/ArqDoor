/**
 * Validação do admin, lote 2, frente B (15/12/2026, spec 2026-12-validacao-do-admin):
 *   E9 Transferências: o "pronto para repasse" soma os serviços extras pagos, mas o quadro só
 *      listava as fases; agora lista os extras com "Registrar repasse", com o mesmo corpo do painel novo.
 *   E9 Notificações: a busca de pessoa acha as contas de teste e as fora dos dados (incluir_teste=1);
 *      a das Punições continua sem elas.
 *   E8 Origem do contrato, motivo da alteração do cadastro e reativar conta banida.
 *   E1 Perfil e Cliente: erro de leitura não vira vazio.
 * Só interceptação, nomes de teste; nada vai à Pagar.me.
 */
import { render, fireEvent, cleanup, act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { AdminTransfersSection } from "@/features/admin/components/AdminTransfersSection";
import { BuscaDePessoa } from "@/features/admin/components/AdminPunicoesSection";
import { EnviarTeste } from "@/features/admin/components/notificacoes/Secoes";
import { registrarRepasseDoExtra } from "@/features/admin/remake/dados/detalhes";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.arqdoor.com" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });

beforeEach(() => { esquecerTudo(); window.history.pushState(null, "", "/admin"); apiRequestMock.mockReset(); });
afterEach(() => { cleanup(); window.location.hash = ""; vi.useRealTimers(); });
const espera = (ms = 30) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const limpo = (t: string | null | undefined) => (t || "").replace(/ /g, " ");

/* ------------------------------------------------------------------ E9 transferências */

describe("E9: Transferências lista os serviços extras pagos", () => {
  const PRO = { id: 50, name: "Pro Teste", type: "prestador", masked_email: null, is_admin: false, perfil_completo: true, city: null, state: null, perfil: null, banner: null };
  const CLI = { ...PRO, id: 5, name: "Cli Teste", type: "contratante" };
  // contrato só com um extra pago: antes o quadro mostrava R$ 190 e a lista vazia
  const transfers = [{
    provider_id: 40, provider: PRO, active_contracts_count: 1, contracts_count: 1, ready_steps_count: 0, ready_extras_count: 1, ready_total: 190,
    contracts: [{
      ticket_id: 700, conversation_id: 40, status: "em andamento", created_at: null, updated_at: null, total_price: 1000, payment_preference: "per_step",
      contractor: CLI, provider_receiving_method: "escrow", provider_receiving_account_label: null,
      provider_bank_name: null, provider_bank_agency: null, provider_bank_account: null, provider_bank_document: null, provider_pix_key: null,
      ready_steps_count: 0, ready_extras_count: 1, ready_total: 190, steps: [],
      extras: [{ id: 81, title: "Troca de tomada", description: "Tomada da cozinha", price: 190, do_profissional: 190, pago: 199.5, taxa: 9.5,
        updated_at: "2026-12-14T10:00:00Z", payout_reason: "Serviço extra pago pelo cliente. Faça o repasse na Pagar.me e registre aqui." }],
    }],
  }];

  const abrirRegistro = async () => {
    apiRequestMock.mockImplementation(async () => ok({ success: true, data: {} }, 201));
    const aoRegistrar = vi.fn();
    const r = render(<AdminTransfersSection transfers={transfers as never} onPayTransfer={async () => {}} payingTicketId={null} payTransferError={null} onRegistrado={aoRegistrar} />);
    return { r, aoRegistrar };
  };

  it("o extra aparece na lista com o valor do profissional e o botão de registrar", async () => {
    const { r } = await abrirRegistro();
    const linhas = screen.getAllByTestId("extra-a-repassar");
    expect(linhas).toHaveLength(1);
    expect(limpo(linhas[0].textContent)).toContain("Serviço extra · Troca de tomada");
    expect(limpo(linhas[0].textContent)).toContain("R$ 190,00");
    expect(screen.getByRole("button", { name: "Registrar repasse" })).toBeInTheDocument();
    expect(limpo(r.container.textContent)).toContain("0 etapa(s) e 1 serviço(s) extra(s) a registrar");
  });

  it("registra com o ID da operação, a data e o motivo, depois de confirmar", async () => {
    const { aoRegistrar } = await abrirRegistro();
    fireEvent.click(screen.getByRole("button", { name: "Registrar repasse" }));
    const revisar = screen.getByRole("button", { name: "Revisar registro" });
    // sem o ID da operação, não dá para seguir
    expect(revisar).toBeDisabled();
    expect(screen.getByText(/Cole o ID da operação na Pagar.me/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Id da operação na Pagar.me"), { target: { value: "tran_abc123" } });
    fireEvent.change(screen.getByLabelText("Motivo ou nota"), { target: { value: "Repasse do extra" } });
    fireEvent.click(screen.getByRole("button", { name: "Revisar registro" }));
    // passo de confirmação: nada foi enviado ainda
    expect(screen.getByText("Registrar o repasse do serviço extra?")).toBeInTheDocument();
    expect(limpo(screen.getByText(/Este painel só grava o registro/).textContent)).toContain("operação tran_abc123");
    expect(apiRequestMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar registro" }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/extras/81/repasse", {
      pagarme_operacao_id: "tran_abc123", feito_em: expect.any(String), motivo: "Repasse do extra",
    }));
    await screen.findByText("Repasse do serviço extra registrado: Troca de tomada.");
    expect(aoRegistrar).toHaveBeenCalled();
  });

  it("data no futuro trava o registro", async () => {
    await abrirRegistro();
    fireEvent.click(screen.getByRole("button", { name: "Registrar repasse" }));
    fireEvent.change(screen.getByLabelText("Id da operação na Pagar.me"), { target: { value: "tran_abc123" } });
    fireEvent.change(screen.getByLabelText("Data da operação"), { target: { value: "2099-01-01T10:00" } });
    expect(screen.getByRole("button", { name: "Revisar registro" })).toBeDisabled();
    expect(screen.getByText("A data não pode ser no futuro.")).toBeInTheDocument();
  });

  it("manda o mesmo corpo que o painel novo manda para o mesmo extra", async () => {
    await abrirRegistro();
    fireEvent.click(screen.getByRole("button", { name: "Registrar repasse" }));
    fireEvent.change(screen.getByLabelText("Id da operação na Pagar.me"), { target: { value: "tran_abc123" } });
    fireEvent.change(screen.getByLabelText("Motivo ou nota"), { target: { value: "Repasse do extra" } });
    fireEvent.click(screen.getByRole("button", { name: "Revisar registro" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar registro" }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledTimes(1));
    const [metodoAntigo, rotaAntiga, corpoAntigo] = apiRequestMock.mock.calls[0];
    apiRequestMock.mockClear();
    await registrarRepasseDoExtra(81, { motivo: "Repasse do extra", operacao: "tran_abc123", feitoEm: corpoAntigo.feito_em });
    const [metodoNovo, rotaNova, corpoNovo] = apiRequestMock.mock.calls[0];
    expect([metodoAntigo, rotaAntiga]).toEqual([metodoNovo, rotaNova]);
    expect(corpoAntigo).toEqual(corpoNovo);
  });
});

/* ------------------------------------------------------------------ E9 notificações */

describe("E9: busca de pessoa das Notificações acha as contas de teste", () => {
  const rotasDaBusca = () => apiRequestMock.mock.calls.map((c) => String(c[1])).filter((r) => r.startsWith("/admin/analise/pessoas"));
  beforeEach(() => {
    apiRequestMock.mockImplementation(async () => ok({ pessoas: [{ id: 9, nome: "Conta Teste", papel: "cliente" }] }));
  });

  it("o envio de teste das Notificações pede incluir_teste=1", async () => {
    render(<EnviarTeste enviar={async () => ({})} />);
    fireEvent.change(screen.getByLabelText("Buscar pessoa"), { target: { value: "Conta Teste" } });
    await espera(420);
    expect(rotasDaBusca()).toEqual(["/admin/analise/pessoas?pagina=1&busca=Conta%20Teste&incluir_teste=1"]);
    expect(await screen.findByTestId("pessoa-achada")).toHaveTextContent("Conta Teste");
  });

  it("a busca das Punições continua sem as contas de teste", async () => {
    render(<BuscaDePessoa escolher={() => {}} />);
    fireEvent.change(screen.getByLabelText("Buscar pessoa"), { target: { value: "Conta Teste" } });
    await espera(420);
    expect(rotasDaBusca()).toEqual(["/admin/analise/pessoas?pagina=1&busca=Conta%20Teste"]);
  });
});
