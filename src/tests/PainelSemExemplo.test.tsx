/**
 * Painel novo sem dados de exemplo (Rafael, 07/12/2026): em staging e produção, Negócios e
 * Financeiro mostram só o que vem das rotas que já existem; onde não há dado, "sem dados ainda".
 * O exemplo do protótipo (Rita Gomes, R$ 165,2 mil...) só aparece no `npm run dev` com ?demo.
 * Tudo por interceptação: nada chama o servidor nem a Pagar.me, e os nomes são de teste.
 */
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { comExemplo, esquecerTudo, painel } from "@/features/admin/remake/ponte";
import { disputaReal, ehDisputa, pedidoReal, propostaReal, repassesReais, visitaReal } from "@/features/admin/remake/dados/negocios";
import { formaDe, seriePorDia } from "@/features/admin/remake/dados/financeiro";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const ontem = new Date(Date.now() - 86400000).toISOString();
const CLIENTE = { id: 5, name: "Cliente Teste A" };
const PROFISSIONAL = { id: 50, name: "Profissional Teste B" };

/** Nomes e números do protótipo que não podem aparecer fora do exemplo. */
const DO_EXEMPLO = ["Rita Gomes", "Cliente exemplo", "Camila Duarte", "Ivone Rocha", "Diego Ramos", "Marcos Lima", "Bruno Teixeira", "R$ 165,2 mil", "Profissional exemplo"];

const RESPOSTAS: [RegExp, unknown][] = [
  [/^\/admin\/listings\?type=demand/, { data: [{ id: 11, title: "Trocar o piso da cozinha", description: "Piso de 12 m²", price: 3000, status: "pendente", created_at: ontem, invites_count: 2, endereco: { cidade: "Cidade Teste" }, author: { user_id: 5, name: "Cliente Teste A" } }], pagination: { total: 1 } }],
  [/^\/admin\/dashboard\?section=contratos/, { data: { tickets: [{ id: 700, status: "em andamento", total_price: 2400, created_at: ontem, provider: PROFISSIONAL, contractor: CLIENTE }], meta: { pagination: { tickets: { total: 1 } } } } }],
  [/^\/admin\/dashboard\?section=transferencias/, { data: { transfers: [{ provider: PROFISSIONAL, contracts: [{ ticket_id: 700, provider: PROFISSIONAL, steps: [
    { id: 2, title: "Assentar o piso", price: 855, group_label: "Grupo 1", updated_at: ontem, payout_reason: "Cliente pagou e aprovou a entrega." },
    { id: 3, title: "Rejunte", price: 300, group_label: "Etapa avulsa", updated_at: ontem, payout_reason: "Cliente pagou e aprovou a entrega." },
  ] }] }] } }],
  [/^\/admin\/visitas\?status=contestadas/, { itens: [] }],
  [/^\/admin\/visitas\?pagina=1/, { itens: [{ id: 9, status: "confirmed", scheduled_start: ontem, total_price: 120, cliente: CLIENTE, profissional: PROFISSIONAL }], total: 1, contestacoes_abertas: 0 }],
  [/^\/admin\/reclamacoes/, { data: [
    { id: 31, ticket_id: 700, step_id: 2, cliente_id: 5, situacao: "com_a_arqdoor", disputa: true, motivo_da_disputa: "discordo", texto: "O piso ficou desnivelado", resposta_texto: "Está dentro da norma", decisao: null, created_at: ontem, fase: { titulo: "Assentar o piso", valor: 900 }, cliente: { id: 5, nome: "Cliente Teste A" }, profissional: { id: 50, nome: "Profissional Teste B" } },
    { id: 32, ticket_id: 700, step_id: 3, situacao: "com_o_profissional", disputa: false, texto: "Ainda entre as partes", decisao: null, created_at: ontem, fase: { titulo: "Rejunte", valor: 300 } },
  ] }],
  [/^\/admin\/dashboard\?section=pagamentos/, { data: { payments: { items: [
    { id: 81, ticket_id: 700, step_id: 2, status: "PAID", status_bucket: "paid", amount: 1500, method: "PIX", paid_at: ontem, created_at: ontem, provider: PROFISSIONAL, contractor: CLIENTE },
    { id: 82, ticket_id: 700, step_id: 3, status: "REFUSED", status_bucket: "failed", amount: 300, method: "CREDIT_CARD", paid_at: null, created_at: ontem, provider: PROFISSIONAL, contractor: CLIENTE },
  ] }, meta: { pagination: { payments: { total: 2, total_pages: 1 } } } } }],
  [/^\/admin\/fees-report/, { data: { summary: { total_fees_steps: 75, total_fees_additional: 0, total_fees: 75 }, top_providers: [{ provider_id: 7, name: "Profissional Teste B", total_fee: 75, steps_count: 1 }],
    monthly_histogram: [{ month: "2026-12", total_fee: 75, steps_count: 1 }], fee_rate: 0.05, fee_cap: 1500 } }],
];

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async (_metodo: string, caminho: string) => {
    const r = RESPOSTAS.find(([re]) => re.test(caminho));
    return ok(r ? r[1] : {});
  });
});
afterEach(() => cleanup());

const semExemplo = () => DO_EXEMPLO.forEach((n) => expect(document.body.textContent).not.toContain(n));

describe("dados reais nas estruturas do protótipo", () => {
  it("só mostra exemplo no npm run dev com ?demo", () => {
    expect(comExemplo()).toBe(false);
    window.history.pushState(null, "", "/admin?demo=dono");
    expect(comExemplo()).toBe(true);
  });

  it("converte pedido, contrato, repasse, visita e reclamação sem inventar campo", () => {
    expect(pedidoReal({ id: 1, title: "T", status: "cancelada", author: { user_id: 3, name: "X" } }).st).toBe("inativo");
    expect(pedidoReal({ id: 1, title: "T", status: "pendente", inativado_em: null }).st).toBe("publicado");
    expect(propostaReal({ id: 4, status: "concluída", total_price: 10 }).st).toBe("concluida");
    const [r] = repassesReais([{ provider: { id: 9, name: "P" }, contracts: [{ ticket_id: 4, steps: [{ id: 1, title: "F", price: 10, group_label: "Grupo 2" }] }] }]);
    expect(r).toMatchObject({ pag: "P2", conf: "pronta", valor: 10, contrato: "Contrato #4" });
    expect(visitaReal({ id: 2, status: "disputed" }).st).toBe("reclamacao");
    expect(ehDisputa({ situacao: "com_o_profissional" })).toBe(false);
    expect(ehDisputa({ situacao: "com_a_arqdoor" })).toBe(true);
    const d = disputaReal({ id: 3, ticket_id: 4, decisao: "reembolso_parcial", valor_reembolso: 100, reembolso_feito_em: "2026-12-01", repasse_feito_em: null, fase: { valor: 300 } });
    expect(d.ini).toMatchObject({ decisao: "reembolso_parcial", val: 100, reemb: true, rep: false });
    expect(formaDe("PIX")).toBe("pix");
    expect(formaDe("CREDIT_CARD")).toBe("cartao");
    const s = seriePorDia([{ status_bucket: "paid", amount: 50, paid_at: new Date().toISOString() }, { status_bucket: "failed", amount: 99, created_at: new Date().toISOString() }], 7);
    expect(s.reduce((t, x) => t + x.v, 0)).toBe(50);
  });
});

describe("Negócios sem exemplo", () => {
  it("lista pedidos, contratos, repasses, visitas e disputas reais e abre o quadro do painel antigo", async () => {
    const abrirAntigo = vi.fn();
    painel.abrirAntigo = abrirAntigo;
    await carregarTela("Negocios");
    render(<TelaDC nome="Negocios" registro={registro} props={{}} />);

    expect(await screen.findByText("Trocar o piso da cozinha")).toBeTruthy();
    expect(screen.getAllByText("Cliente Teste A").length).toBeGreaterThan(0);
    expect(screen.getByText("2 convites")).toBeTruthy();
    expect(screen.queryByText("Análise com IA")).toBeNull();
    semExemplo();

    fireEvent.click(screen.getByText("Propostas"));
    expect(await screen.findByText("Contrato #700")).toBeTruthy();
    expect(screen.getByText("Em andamento")).toBeTruthy();
    semExemplo();

    fireEvent.click(screen.getByText("Repasses"));
    expect(await screen.findByText(/2 fases prontas para registrar o repasse/)).toBeTruthy();
    expect(screen.getByText(/Assentar o piso/)).toBeTruthy();
    expect(screen.queryByText(/Já repassados/)).toBeNull();
    semExemplo();

    fireEvent.click(screen.getByText("Visitas"));
    expect(await screen.findByText(/1 confirmadas/)).toBeTruthy();
    semExemplo();

    fireEvent.click(screen.getByText("Disputas"));
    expect(await screen.findByText(/1 disputa para decidir/)).toBeTruthy();
    expect(screen.getByText("O piso ficou desnivelado")).toBeTruthy();
    expect(screen.queryByText("Ainda entre as partes")).toBeNull();
    semExemplo();
    fireEvent.click(screen.getByText("Abrir o contrato"));
    expect(abrirAntigo).toHaveBeenCalledWith({ tipo: "contrato", donoId: 5, contratoId: 700 });
  });

  it("aba Análise com IA pelo endereço cai em Pedidos fora do exemplo", async () => {
    window.history.pushState(null, "", "/admin?tela=negocios#aba=analise");
    await carregarTela("Negocios");
    render(<TelaDC nome="Negocios" registro={registro} props={{}} />);
    expect(await screen.findByText("Trocar o piso da cozinha")).toBeTruthy();
    expect(screen.queryByText(/Conversas da equipe com a IA/)).toBeNull();
  });
});

describe("Financeiro sem exemplo", () => {
  it("Geral e Pagamentos vêm do servidor; gasto e parcelas ficam sem dados", async () => {
    await carregarTela("Financeiro");
    render(<TelaDC nome="Financeiro" registro={registro} props={{}} />);

    expect(await screen.findByText(/1 pagamentos aprovados, R\$ 1\.500/)).toBeTruthy();
    expect(screen.getByText(/Sem dados ainda: o gasto operacional/)).toBeTruthy();
    expect(screen.getAllByText("Profissional Teste B").length).toBeGreaterThan(0);
    expect(screen.queryByText(/por número de parcelas/)).toBeNull();
    semExemplo();

    fireEvent.click(screen.getAllByText("Pagamentos").find((e) => e.closest("button"))!);
    expect(await screen.findByText("Recusado")).toBeTruthy();
    expect(screen.getAllByText("Cliente Teste A").length).toBe(2);
    semExemplo();
    expect(apiRequestMock.mock.calls.every(([m]) => m === "GET")).toBe(true);
  });
});

describe("telas sem rota ficam vazias", () => {
  it("SemDados mostra o aviso honesto e nenhum exemplo", async () => {
    await carregarTela("SemDados");
    render(<TelaDC nome="SemDados" registro={registro} props={{ titulo: "Mapa", ativo: "mapa" }} />);
    expect(await screen.findByText(/Sem dados ainda: esta tela ainda não está ligada ao servidor/)).toBeTruthy();
    semExemplo();
  });

  it.each([["Perfil", "Caminho de Diego Ramos"], ["Cliente", "Caminho de Rita Gomes"]])("%s esconde o mapa do caminho de exemplo", async (nome, titulo) => {
    await carregarTela(nome);
    const { container } = render(<TelaDC nome={nome} registro={registro} props={{ id: 5 }} />);
    const h2 = Array.from(container.querySelectorAll("h2")).find((h) => h.textContent === titulo);
    expect(h2).toBeTruthy();
    expect((h2!.closest("section") as HTMLElement).style.display).toBe("none");
  });
});
