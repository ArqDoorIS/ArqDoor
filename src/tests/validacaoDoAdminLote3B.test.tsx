/**
 * Validação do admin, lote 3, frente B (15/12/2026, spec 2026-12-validacao-do-admin):
 *   B1  Disputas: "Confirmar visita feita" diz o valor que o profissional recebe (original_price, sem a taxa).
 *   B2  Perfil > Habilitação: documento recusado mostra o motivo da recusa.
 *   B3  Cliente > Pagamentos: meio de pagamento normalizado ("PIX" e "pix" viram "Pix").
 *   B4  Perfil: conta suspensa mostra o motivo e a data da suspensão.
 *   B5  Punição com prazo: o último dia sai do dia em São Paulo, não do dia em UTC.
 *   B6  Cliente: "Fora do algoritmo" não é oferecido (o servidor recusa em conta de cliente).
 *   B7  Pessoas > Lista: sem a coluna "Sessões", que a lista da API não traz.
 *   B8  Termos e Avaliações: "prestador" é Profissional e "contratante" é Cliente.
 *   B21 Transferências: os números do alto somam a fila inteira, não só a página aberta.
 * Só interceptação, nomes de teste; nada vai à Pagar.me.
 */
import { render, fireEvent, cleanup, act, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { AcoesDoPainelAntigo } from "@/features/admin/remake/AcoesDoPainelAntigo";
import { AdminTransfersSection } from "@/features/admin/components/AdminTransfersSection";
import { acoesDaConta } from "@/features/admin/remake/dados/perfil";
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

/** Rotas da pessoa 5 (profissional) ou 6 (cliente). */
const rotasDaPessoa = (o: { id?: number; conta?: Record<string, unknown>; documentos?: unknown[]; contratos?: unknown[] } = {}) => {
  const id = o.id ?? 5;
  apiRequestMock.mockImplementation(async (_m: string, c: string) => {
    if (c.startsWith(`/admin/users/${id}/profile`)) return ok({ data: { account: { id, name: id === 5 ? "Pro Teste" : "Cli Teste", type: id === 5 ? "prestador" : "contratante", suspended: false, ...(o.conta || {}) }, provider: {}, location: {} } });
    if (c.startsWith(`/admin/users/${id}/punicoes`)) return ok({ punicoes: [] });
    if (c.startsWith(`/admin/users/${id}/denuncias`)) return ok({ denuncias: [] });
    if (c.startsWith(`/admin/users/${id}/operations`)) return ok({ data: { conversations: [{ conversation_id: 1, is_negotiation: false, contracts: o.contratos ?? [] }] } });
    if (c.startsWith("/admin/documents")) return ok({ data: { documents: o.documentos ?? [] } });
    return ok({});
  });
};

/* ------------------------------------------------------------------ B1 */

describe("B1: concluir visita diz o valor sem a taxa", () => {
  // cliente pagou R$ 110,00 (R$ 100,00 da visita + R$ 10,00 de taxa); o repasse é o original_price
  const visita = { id: 63, status: "disputed", payment_status: "paid", total_price: 110, original_price: 100, scheduled_start: "2026-12-04T13:00:00Z",
    completion_disputed_at: "2026-12-05T10:00:00Z", completion_dispute_reason: "Ele não terminou a avaliação", cliente: { id: 6, name: "Cli Teste" }, profissional: { id: 5, name: "Pro Teste" } };

  it("\"Confirmar visita feita\" diz que o profissional recebe R$ 100,00, não os R$ 110,00 que o cliente pagou", async () => {
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
      if (metodo === "GET" && caminho.startsWith("/admin/visitas?status=contestadas")) return ok({ itens: [visita], total: 1 });
      return ok({});
    });
    window.location.hash = "aba=disputas";
    const r = await abrirTela("Negocios");
    await clicar(botaoCom(r, "Confirmar visita feita"));
    const t = texto(r);
    expect(t).toContain("A visita conta como feita e o profissional recebe R$ 100,00 (o valor da visita sem a taxa).");
    expect(t).not.toContain("R$ 110,00 seguem para o profissional");
  });
});

/* ------------------------------------------------------------------ B2 */

describe("B2: documento recusado mostra o motivo", () => {
  const doc = (o: Record<string, unknown>) => ({ id: 1, type: "rg", label: "RG", status: "recusado", created_at: "2026-12-12T10:00:00Z", user: { id: 5, name: "Pro Teste", type: "prestador" }, ...o });

  it("Habilitação mostra \"Recusado\" com o motivo que a pessoa lê no app", async () => {
    rotasDaPessoa({ documentos: [doc({ rejection_reason: "Foto cortada, falta o verso" })] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Habilitação");
    expect(texto(r)).toContain("Recusado: \"Foto cortada, falta o verso\" · aguardando novo envio");
  });

  it("sem o motivo (API antiga), continua o texto de antes", async () => {
    rotasDaPessoa({ documentos: [doc({})] });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Habilitação");
    expect(texto(r)).toContain("Recusado · aguardando novo envio");
  });
});

/* ------------------------------------------------------------------ B3 */

describe("B3: meio de pagamento normalizado", () => {
  const passo = (id: number, pagamentoId: number, method: string) => ({
    id, title: "Fase " + id, price: 500, is_financially_cleared: true, status: "Em andamento", is_signature_step: false,
    latest_payment: { id: pagamentoId, paid_at: "2026-12-10T12:00:00Z", amount: 500, method },
  });
  const contrato = { id: 11, status: "em andamento", total_price: 1500, created_at: "2026-12-01T12:00:00Z", groups: [], reclamacoes: [],
    provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" },
    steps: [passo(2, 81, "PIX"), passo(3, 82, "pix"), passo(4, 83, "CREDIT_CARD")] };

  it("\"PIX\" e \"pix\" aparecem os dois como Pix; \"CREDIT_CARD\" como Cartão de crédito", async () => {
    rotasDaPessoa({ id: 6, contratos: [contrato] });
    const r = await abrirTela("Cliente", { id: 6 });
    await aba(r, "Pagamentos");
    const t = texto(r);
    expect(t.match(/valor cobrado · Pix/g)).toHaveLength(2);
    expect(t).toContain("valor cobrado · Cartão de crédito");
    expect(t).not.toContain("PIX");
    expect(t).not.toContain("CREDIT_CARD");
  });
});

/* ------------------------------------------------------------------ B4 */

describe("B4: suspensão com o motivo", () => {
  it("a faixa de conta suspensa mostra a data e o motivo que a pessoa vê", async () => {
    rotasDaPessoa({ conta: { suspended: true, suspended_at: "2026-12-14T13:00:00Z", suspended_reason: "Pediu pagamento fora da plataforma" } });
    const r = await abrirTela("Perfil", { id: 5 });
    const t = texto(r);
    expect(t).toContain("Conta suspensa");
    expect(t).toContain("motivo: Pediu pagamento fora da plataforma");
    expect(t).toContain("desde 14/12");
    expect(t).not.toContain("veja o motivo no painel antigo");
    await clicar(screen.getByLabelText("Mais ações: suspender ou excluir a conta"));
    expect(texto(r)).toContain("Motivo mostrado à pessoa: \"Pediu pagamento fora da plataforma\".");
  });
});

/* ------------------------------------------------------------------ B5 */

describe("B5: prazo da punição no dia de São Paulo", () => {
  const prazoEnviado = async (agoraIso: string) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(agoraIso));
    apiRequestMock.mockImplementation(async () => ok({ success: true }, 201));
    await acoesDaConta(5).aplicarPunicao({ nivel: "congelada", motivo: "Motivo de teste", nota: "", dias: "7" });
    const post = apiRequestMock.mock.calls.find((c) => c[0] === "POST");
    return (post?.[2] as { valido_ate: string }).valido_ate;
  };

  it("às 21h30 de 15/12 em São Paulo (já 16/12 em UTC), 7 dias vão até 22/12", async () => {
    expect(await prazoEnviado("2026-12-16T00:30:00Z")).toBe("2026-12-22");
  });

  it("de manhã continua igual", async () => {
    expect(await prazoEnviado("2026-12-15T13:00:00Z")).toBe("2026-12-22");
  });
});

/* ------------------------------------------------------------------ B6 */

describe("B6: Fora do algoritmo só para profissional", () => {
  const niveisDoModal = () => limpo(screen.getByRole("dialog", { name: "Aplicar punição" }).textContent);

  it("na conta de cliente, Aplicar punição não oferece Fora do algoritmo", async () => {
    rotasDaPessoa({ id: 6 });
    const r = await abrirTela("Cliente", { id: 6 });
    await aba(r, "Denúncias e punições");
    await clicar(botaoCom(r, "Aplicar punição"));
    const t = niveisDoModal();
    expect(t).toContain("Aviso");
    expect(t).toContain("Conta congelada");
    expect(t).not.toContain("Fora do algoritmo");
  });

  it("no profissional continua oferecendo", async () => {
    rotasDaPessoa({ id: 5 });
    const r = await abrirTela("Perfil", { id: 5 });
    await aba(r, "Denúncias e punições");
    await clicar(botaoCom(r, "Aplicar punição"));
    expect(niveisDoModal()).toContain("Fora do algoritmo");
  });
});

/* ------------------------------------------------------------------ B7 */

describe("B7: lista de Pessoas sem a coluna Sessões", () => {
  it("a tabela não tem a coluna que ficava sempre vazia", async () => {
    apiRequestMock.mockImplementation(async (_m: string, c: string) => {
      if (c.startsWith("/admin/analise/pessoas/colunas")) return ok({ total: 1, por_coluna: { pronto: 1 } });
      if (c.startsWith("/admin/analise/pessoas?papel=profissional")) return ok({ total: 1, pessoas: [{ id: 5, nome: "Pro Teste", papel: "profissional", etapa: "Esperando o 1º convite", coluna: "pronto", cidade: "Cidade A", uf: "SP" }] });
      if (c.startsWith("/admin/analise/pessoas?papel=cliente")) return ok({ total: 0, pessoas: [] });
      return ok({});
    });
    const r = await abrirTela("Pessoas");
    await aba(r, "Lista");
    const cabecalho = Array.from(r.container.querySelectorAll("th")).map((th) => limpo(th.textContent).trim());
    expect(cabecalho).toContain("Último acesso");
    expect(cabecalho).not.toContain("Sessões");
    expect(texto(r)).toContain("Pro Teste");
  });
});

/* ------------------------------------------------------------------ B8 */

describe("B8: Termos e Avaliações com o papel certo", () => {
  const agora = new Date().toISOString();
  const servidor = () => apiRequestMock.mockImplementation(async (metodo: string, c: string) => {
    if (metodo !== "GET") return ok({ success: true });
    if (c === "/admin/members") return ok({ data: [] });
    if (c === "/admin/termos") return ok({ atual: { versao: 2, conteudo: "# Termos\n\n## 1. Quem somos\nTexto.", resumo: "Versão de teste" }, versoes: [{ versao: 2, resumo: "Versão de teste", publicada_em: agora, aceites: 2 }], total_contas: 2 });
    if (c.startsWith("/admin/termos/pessoas")) return ok({ total: 2, pessoas: [
      { user_id: 50, nome: "Pro Aceitou", tipo: "prestador", aceito_em: agora },
      { user_id: 51, nome: "Cli Aceitou", tipo: "contratante", aceito_em: agora },
    ] });
    if (c === "/admin/textos-do-app") return ok({ textos: [] });
    if (c.startsWith("/admin/avaliacoes-do-app")) return ok({ total: 2, media: 4.5, distribuicao: { 4: 1, 5: 1 }, avaliacoes: [
      { nota: 5, comentario: "Comentário do profissional", plataforma: "android", em: agora, pessoa: { nome: "Pro Avaliou", tipo: "prestador" } },
      { nota: 4, comentario: "Comentário do cliente", plataforma: "android", em: agora, pessoa: { nome: "Cli Avaliou", tipo: "contratante" } },
    ] });
    return ok({});
  });
  const linhaCom = (r: { container: HTMLElement }, nome: string) => limpo(Array.from(r.container.querySelectorAll("span")).find((s) => (s.textContent || "").includes(nome) && s.children.length >= 2)?.textContent);

  it("quem aceitou os termos: prestador é Profissional, contratante é Cliente", async () => {
    servidor();
    const r = await abrirTela("Sistema");
    await clicar(botaoCom(r, "Termos de uso"));
    // abre a versão: a lista de quem aceitou fica no quadro dela
    await clicar(botaoCom(r, "Versão de teste"));
    await espera();
    expect(linhaCom(r, "Pro Aceitou")).toContain("Profissional");
    expect(linhaCom(r, "Cli Aceitou")).toContain("Cliente");
  });

  it("avaliações: prestador é Profissional, contratante é Cliente, nenhum vira \"Conta\"", async () => {
    servidor();
    const r = await abrirTela("Sistema");
    await clicar(botaoCom(r, "Textos e avaliações"));
    await espera();
    const t = texto(r);
    expect(t).toContain("Profissional · Pro Avaliou");
    expect(t).toContain("Cliente · Cli Avaliou");
    expect(t).not.toContain("Conta · Pro Avaliou");
  });
});

/* ------------------------------------------------------------------ B21 */

describe("B21: Transferências somam a fila inteira", () => {
  const PRO = { id: 50, name: "Pro Teste", type: "prestador", masked_email: null, is_admin: false, perfil_completo: true, city: null, state: null, perfil: null, banner: null };
  // página 1 de 2: R$ 5.015.100,00 nesta página; a fila inteira tem R$ 5.016.961,00
  const transfers = [{
    provider_id: 40, provider: PRO, active_contracts_count: 1, contracts_count: 1, ready_steps_count: 3, ready_extras_count: 0, ready_total: 5015100,
    contracts: [],
  }];
  const resumo = { prestadores: 9, etapas: 12, extras: 1, a_liberar: 5016961 };
  // os três cartões do alto (Prestadores prontos, Etapas liberadas, A liberar)
  const cartoes = () => limpo(screen.getByText("Prestadores prontos").closest("div.grid")?.textContent);

  it("o quadro aberto pelo painel novo usa o total da API, não a soma da página", async () => {
    apiRequestMock.mockImplementation(async (metodo: string, rota: string) => {
      if (metodo === "GET" && rota.startsWith("/admin/dashboard?section=transferencias")) {
        return ok({ data: { transfers, summary: { transferencias: resumo }, meta: { pagination: { transfers: { page: 1, page_size: 8, total: 9, total_pages: 2 } } } } });
      }
      return ok({});
    });
    render(<AcoesDoPainelAntigo pedido={{ tipo: "transferencias" }} fechar={() => {}} />);
    await screen.findByText("Prestadores prontos");
    const t = cartoes();
    expect(t).toContain("R$ 5.016.961,00");
    expect(t).not.toContain("R$ 5.015.100,00");
    expect(t).toMatch(/Prestadores prontos.*9/);
    expect(t).toMatch(/Etapas liberadas.*12/);
    expect(t).not.toContain("nesta página");
    expect(limpo(document.body.textContent)).toContain("Página 1 de 2");
  });

  it("sem o total da API (servidor antigo), soma a página e diz \"nesta página\"", () => {
    render(<AdminTransfersSection transfers={transfers as never} onPayTransfer={async () => {}} payingTicketId={null} payTransferError={null} />);
    const t = cartoes();
    expect(t).toContain("R$ 5.015.100,00");
    expect(t).toContain("Falta repassar ao profissional (nesta página)");
  });
});
