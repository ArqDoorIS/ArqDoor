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
import { registrarRepasseDoExtra, contratoDoServidor, textoSemMatch } from "@/features/admin/remake/dados/detalhes";
import { corpoDoCadastro } from "@/features/admin/remake/dados/perfil";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";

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

/* ------------------------------------------------------------------ telas do painel novo */

const texto = (r: { container: HTMLElement }) => limpo(r.container.textContent);
const abrirTela = async (nome: string, props: Record<string, unknown> = {}) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={props} />);
  await espera(); await espera();
  return r;
};
const clicar = async (el: Element | null | undefined) => { fireEvent.click(el as HTMLElement); await espera(); };
const botaoCom = (r: { container: HTMLElement }, t: string) => Array.from(r.container.querySelectorAll("button")).filter((b) => limpo(b.textContent).replace(/\s+/g, " ").includes(t)).slice(-1)[0];
const aba = (r: { container: HTMLElement }, nome: string) => clicar(botaoCom(r, nome));
const visivel = (el: HTMLElement | undefined) => !!el && el.style.display !== "none";
const spanCom = (r: { container: HTMLElement }, t: string) => Array.from(r.container.querySelectorAll("span")).find((x) => (x.textContent || "").trim() === t) as HTMLElement | undefined;

/** Rotas da pessoa 5 (profissional) ou 6 (cliente); `falha` lista as rotas que respondem 500. */
const rotasDaPessoa = (o: { id?: number; tipo?: string; suspensa?: boolean; punicoes?: unknown[]; contratos?: unknown[]; falha?: string[]; aoPedir?: (m: string, c: string, corpo: unknown) => unknown } = {}) => {
  const id = o.id ?? 5;
  apiRequestMock.mockImplementation(async (m: string, c: string, corpo: unknown) => {
    const extra = o.aoPedir?.(m, c, corpo);
    if (extra) return extra;
    if ((o.falha || []).some((f) => c.startsWith(f))) return ok({ message: "Falha de teste" }, 500);
    if (c.startsWith(`/admin/users/${id}/profile`)) return ok({ data: { account: { id, name: id === 5 ? "Pro Teste" : "Cli Teste", type: o.tipo ?? (id === 5 ? "prestador" : "contratante"), suspended: !!o.suspensa }, provider: {}, location: {} } });
    if (c.startsWith(`/admin/users/${id}/punicoes`)) return ok({ punicoes: o.punicoes ?? [] });
    if (c.startsWith(`/admin/users/${id}/denuncias`)) return ok({ denuncias: [] });
    if (c.startsWith(`/admin/users/${id}/operations`)) return ok({ data: { conversations: [{ conversation_id: 1, is_negotiation: false, contracts: o.contratos ?? [] }] } });
    if (c.startsWith("/admin/documents")) return ok({ data: { documents: [] } });
    return ok({});
  });
};
const DIA = 86400000;
const haDias = (n: number) => new Date(Date.now() - n * DIA - 3600000).toISOString();
const contrato = (origem?: string) => ({
  id: 11, status: "em andamento", total_price: 1000, created_at: haDias(10), groups: [], reclamacoes: [], ...(origem ? { origem } : {}),
  provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" },
  steps: [{ id: 2, title: "Pintura", price: 1000, signature: true, is_signature_step: false, status: "Em andamento" }],
});

/* ------------------------------------------------------------------ E8 */

describe("E8: de onde veio o contrato", () => {
  it("a origem da API vira Pedido (match), Convite ou Chat; sem origem, Chat", () => {
    const via = (origem?: string) => contratoDoServidor(origem ? { ...contrato(), origem } : contrato(), { conversation_id: 1 }).via;
    expect(via("pedido")).toBe("Pedido (match)");
    expect(via("convite")).toBe("Convite");
    expect(via("chat")).toBe("Chat");
    expect(via()).toBe("Chat");
  });

  it("\"o match não participou\" só quando não veio de pedido", () => {
    expect(textoSemMatch("Pedido (match)")).not.toContain("não participou");
    expect(textoSemMatch("Pedido (match)")).toContain("pedido público");
    expect(textoSemMatch("Convite")).toContain("o match não participou");
    expect(textoSemMatch("Chat")).toContain("o match não participou");
  });

  it("no Perfil, contrato de pedido mostra Pedido (match) e não diz que o match ficou de fora", async () => {
    rotasDaPessoa({ contratos: [contrato("pedido")] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Pedidos e contratos");
    expect(r.container.querySelector('[title="Pedido (match)"]')).toBeTruthy();
    await clicar(botaoCom(r, "Pintura") || Array.from(r.container.querySelectorAll("button")).find((b) => /Cli Teste/.test(b.textContent || "")));
    await aba(r, "Match");
    const t = texto(r);
    expect(t).toContain("Veio de um pedido público, pelo match");
    expect(t).not.toContain("o match não participou");
  });

  it("o motivo da alteração do cadastro vai no corpo do PATCH", async () => {
    expect(corpoDoCadastro({ nome: "Novo" }, "  CPF errado  ")).toEqual({ account: { name: "Novo" }, motivo: "CPF errado" });
    expect(corpoDoCadastro({ nome: "Novo" }, "")).toEqual({ account: { name: "Novo" } });

    const patches: unknown[] = [];
    rotasDaPessoa({ aoPedir: (m, c, corpo) => { if (m === "PATCH") { patches.push({ c, corpo }); return ok({ ok: true }); } return null; } });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Dados e Histórico");
    await clicar(botaoCom(r, "Alterar dados"));
    fireEvent.input(screen.getByLabelText("Nome"), { target: { value: "Pro Teste Novo" } });
    fireEvent.input(screen.getByLabelText("Motivo da alteração"), { target: { value: "A pessoa pediu pelo suporte" } });
    await espera();
    await clicar(botaoCom(r, "Salvar alterações"));
    expect(patches).toEqual([{ c: "/admin/users/5/profile", corpo: { account: { name: "Pro Teste Novo" }, motivo: "A pessoa pediu pelo suporte" } }]);
  });

  it("reativar que o servidor recusa mostra o erro na tela", async () => {
    const posts: string[] = [];
    rotasDaPessoa({ suspensa: true, aoPedir: (m, c) => { if (m === "POST" && c.endsWith("/suspend")) { posts.push(c); return ok({ message: "Revogue o banimento em Punições" }, 409); } return null; } });
    const r = await abrirTela("Perfil", { id: 5 });
    await clicar(screen.getByLabelText("Mais ações: suspender ou excluir a conta"));
    await clicar(botaoCom(r, "Reativar conta"));
    await clicar(botaoCom(r, "Sim, reativar"));
    await espera();
    expect(posts).toEqual(["/admin/users/5/suspend"]);
    expect(texto(r)).toContain("Não reativou: Revogue o banimento em Punições");
  });

  it("conta banida pela aba de punições troca o botão de reativar por um aviso que leva às Punições", async () => {
    const posts: string[] = [];
    rotasDaPessoa({
      suspensa: true, punicoes: [{ id: 9, nivel: "banida", motivo: "Golpe de teste", created_at: haDias(2) }],
      aoPedir: (m, c) => { if (m === "POST") { posts.push(c); return ok({}); } return null; },
    });
    const r = await abrirTela("Perfil", { id: 5 });
    await clicar(screen.getByLabelText("Mais ações: suspender ou excluir a conta"));
    expect(texto(r)).toContain("Esta conta está banida");
    expect(texto(r)).toContain("revogue o banimento em Denúncias e punições");
    expect(botaoCom(r, "Reativar conta")).toBeUndefined();
    await clicar(botaoCom(r, "Ir para Denúncias e punições"));
    expect(texto(r)).toContain("Denúncias recebidas");
    expect(posts).toEqual([]);
  });
});

/* ------------------------------------------------------------------ E1 */

describe("E1: erro de leitura não vira vazio", () => {
  it("Perfil: punições que não carregaram mostram o erro e travam Aplicar punição", async () => {
    rotasDaPessoa({ falha: ["/admin/users/5/punicoes"] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Denúncias e punições");
    const t = texto(r);
    expect(t).toContain("Não deu para ler as punições: Falha de teste");
    expect(t).not.toContain("Conta normal");
    expect(visivel(spanCom(r, "Nenhuma punição aplicada."))).toBe(false);
    const aplicar = botaoCom(r, "Aplicar punição") as HTMLElement;
    expect(aplicar.getAttribute("aria-disabled")).toBe("true");
    await clicar(aplicar);
    expect(texto(r)).toContain("Aplicar punição está travado");
    expect(texto(r)).not.toContain("Tem certeza?");
  });

  it("Perfil: denúncias que não carregaram mostram \"?\" e o erro, não \"nenhuma denúncia\"", async () => {
    rotasDaPessoa({ falha: ["/admin/users/5/denuncias"] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Denúncias e punições");
    const t = texto(r);
    expect(t).toContain("Não deu para ler as denúncias: Falha de teste");
    expect(t).toContain("Sem punição ativa · ? denúncias");
    expect(visivel(spanCom(r, "Nenhuma denúncia contra ele."))).toBe(false);
  });

  it("Perfil: contratos que não carregaram mostram o erro em Repasses e travam excluir", async () => {
    rotasDaPessoa({ falha: ["/admin/users/5/operations"] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Repasses");
    expect(texto(r)).toContain("Não deu para ler: Falha de teste");
    expect(texto(r)).toContain("Já repassados (?)");
    expect(visivel(spanCom(r, "Nada esperando repasse."))).toBe(false);
    await clicar(screen.getByLabelText("Mais ações: suspender ou excluir a conta"));
    await clicar(botaoCom(r, "Excluir conta"));
    expect(texto(r)).toContain("Sem ler, não dá para saber se algum está aberto");
  });

  it("Perfil: documentos que não carregaram não viram \"Não enviado\"", async () => {
    rotasDaPessoa({ falha: ["/admin/documents"] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Habilitação");
    expect(texto(r)).toContain("Não deu para ler: Falha de teste");
  });

  it("Cliente: sem ler os contratos, Pagamentos mostra \"?\" e o erro, não R$ 0,00", async () => {
    rotasDaPessoa({ id: 6, falha: ["/admin/users/6/operations"] });
    const r = await abrirTela("Cliente", { id: 6 });
    // a aba também mostra "?" no número
    await clicar(Array.from(r.container.querySelectorAll("button")).find((x) => ["Pagamentos?", "?Pagamentos"].includes((x.textContent || "").replace(/\s+/g, ""))));
    const t = texto(r);
    expect(t).toContain("Pagou no total?Não deu para ler: Falha de teste");
    expect(t).not.toContain("R$ 0,00");
    expect(t).not.toContain("nenhuma fase em disputa");
  });

  it("Cliente: punições que não carregaram travam Aplicar punição", async () => {
    rotasDaPessoa({ id: 6, falha: ["/admin/users/6/punicoes"] });
    const r = await abrirTela("Cliente", { id: 6 });
    await aba(r, "Denúncias e punições");
    expect(texto(r)).toContain("Não deu para ler as punições: Falha de teste");
    expect((botaoCom(r, "Aplicar punição") as HTMLElement).getAttribute("aria-disabled")).toBe("true");
  });
});
