/**
 * Validação do admin, lote 1 (15/12/2026, spec 2026-12-validacao-do-admin). O que a tela mostrava
 * diferente do que o servidor grava e avisa às pessoas:
 *   D1 reembolso parcial: repassar `valor_ao_profissional`, não "valor da fase - reembolso";
 *   D2 encerrar contrato: as fases pagas e não executadas (`devolucao`) aparecem para estornar;
 *   D4 "150.50" vira R$ 150,50 e o dinheiro a mover aparece com centavos;
 *   D5 fase reembolsada ou em ajuste não é "liberada ao profissional";
 *   P1 `signature` é a aprovação do cliente; só a fase de assinatura fica fora;
 *   P2 marcar conta de teste só com o servidor do staging;
 *   P3 WhatsApp: o campo mostra o número e o link abre wa.me/55DDDNUMERO;
 *   P4 a data da reclamação vem em createdAt;
 *   P5 punição com validade mostra até quando; vencida não está ativa.
 * Só interceptação, nomes de teste; nada vai à Pagar.me.
 */
import { render, fireEvent, cleanup, act, screen, within, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { ehFaseDeAssinatura, lerReais, reaisComCentavos } from "@/features/admin/utils";
import { disputaReal } from "@/features/admin/remake/dados/negocios";
import { contratoDoServidor, estadoDaFase } from "@/features/admin/remake/dados/detalhes";
import { DetalheDoContrato } from "@/features/admin/components/analise/DetalheDoContrato";
import { MarcarContaDeTeste } from "@/features/admin/components/ContasDeTeste";
import type { AdminOperationalTicket } from "@/features/admin/types";

const { apiRequestMock, servidor } = vi.hoisted(() => ({ apiRequestMock: vi.fn(), servidor: { url: "https://api.arqdoor.com" } }));
vi.mock("@/lib/queryClient", () => ({
  apiRequest: apiRequestMock,
  get API_BASE_URL() { return servidor.url; },
}));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });

beforeEach(() => { esquecerTudo(); window.history.pushState(null, "", "/admin"); apiRequestMock.mockReset(); servidor.url = "https://api.arqdoor.com"; });
afterEach(() => { cleanup(); window.location.hash = ""; });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const botao = (raiz: HTMLElement, texto: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(texto)).slice(-1)[0] as HTMLElement;
const texto = (r: { container: HTMLElement }) => (r.container.textContent || "").replace(/ /g, " ");
const abrir = async (nome: string, props: Record<string, unknown> = {}) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={props} />);
  await espera(); await espera();
  return r;
};
const DIA = 86400000;
const haDias = (n: number) => new Date(Date.now() - n * DIA - 3600000).toISOString();

describe("leitura e escrita de dinheiro", () => {
  it("lerReais aceita vírgula ou ponto como decimal e como milhar (D4)", () => {
    expect(lerReais("150.50")).toBe(150.5);
    expect(lerReais("150,50")).toBe(150.5);
    expect(lerReais("1.500")).toBe(1500);
    expect(lerReais("1.500,50")).toBe(1500.5);
    expect(lerReais("1,500.50")).toBe(1500.5);
    expect(lerReais("R$ 99,6")).toBe(99.6);
    expect(lerReais("300")).toBe(300);
    expect(lerReais("")).toBeNaN();
    expect(lerReais("abc")).toBeNaN();
    expect(lerReais("1.5000")).toBeNaN();
  });

  it("reaisComCentavos nunca arredonda (D4)", () => {
    expect(reaisComCentavos(714.2857).replace(/ /g, " ")).toBe("R$ 714,29");
    expect(reaisComCentavos(99.6)).toBe("R$ 99,60");
    expect(reaisComCentavos(null)).toBe("valor não informado");
  });
});

describe("fase de assinatura x fase aprovada (P1)", () => {
  it("is_signature_step manda; sem ele, a reserva da API (título com assinatura e preço zero)", () => {
    expect(ehFaseDeAssinatura({ is_signature_step: false, title: "Pintura", price: 1050 })).toBe(false);
    expect(ehFaseDeAssinatura({ is_signature_step: true, title: "Assinatura do contrato (PDF)", price: 0 })).toBe(true);
    expect(ehFaseDeAssinatura({ title: "Assinatura do contrato (PDF)", price: 0 })).toBe(true);
    expect(ehFaseDeAssinatura({ title: "Pintura", price: 1050 })).toBe(false);
  });

  it("o contrato mostra a fase aprovada pelo cliente e tira só a de assinatura", () => {
    const k = {
      id: 11, status: "em andamento", total_price: 1575, created_at: haDias(10),
      steps: [
        { id: 1, title: "Assinatura do contrato (PDF)", price: 0, signature: true, is_signature_step: true, status: "Concluido" },
        { id: 2, title: "Pintura", price: 1050, original_price: 1000, fee_amount: 50, signature: true, is_signature_step: false, status: "Concluido", is_financially_cleared: true },
        { id: 3, title: "Acabamento", price: 525, original_price: 500, fee_amount: 25, signature: false, is_signature_step: false, status: "em andamento", is_financially_cleared: true },
      ],
      groups: [], reclamacoes: [{ id: 7, step_id: 3, createdAt: haDias(2), texto: "Reclamação de teste", situacao: "com_o_profissional" }],
    };
    const c = contratoDoServidor(k, null) as { fases: [string, number][]; recebeReal: number; ev: string[][] };
    expect(c.fases.map((f) => f[0])).toEqual(["Pintura", "Acabamento"]);
    expect(c.recebeReal).toBe(1500);
    // P4: a reclamação entra na linha do tempo pela data createdAt
    expect(c.ev.some((e) => e[1].startsWith("Reclamação aberta: Reclamação de teste"))).toBe(true);
  });
});

describe("estado da fase pelo repasse (D5)", () => {
  it("reembolsada e em ajuste não viram concluída", () => {
    expect(estadoDaFase({ status: "Recusado", payout_status: "reembolsado" }, [], true)).toBe("reembolsada");
    expect(estadoDaFase({ status: "Concluido", payout_status: "ajuste" }, [], true)).toBe("ajuste");
    expect(estadoDaFase({ status: "Concluido", payout_status: "parcial" }, [], true)).toBe("ajuste");
    expect(estadoDaFase({ status: "Concluido", payout_status: "pago" }, [], true)).toBe("concluida");
  });
});

describe("disputa lida da API (D1, D2, P4)", () => {
  it("usa createdAt, valor_ao_profissional e as fases a devolver", () => {
    const d = disputaReal({
      id: 9, ticket_id: 11, createdAt: haDias(3), decisao: "reembolso_parcial", valor_reembolso: 300, valor_ao_profissional: 714.29,
      fase: { id: 2, titulo: "Pintura", valor: 1050, valor_do_profissional: 1000 },
      devolucao: { fases: [{ id: 4, titulo: "Acabamento", valor: 525 }], total: 525 },
    }) as { aberta: string; dias: number; valorPro: number; naoExec: [string, number][]; ini: { aoPro: number } };
    expect(d.aberta).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(d.dias).toBe(3);
    expect(d.valorPro).toBe(1000);
    expect(d.ini.aoPro).toBe(714.29);
    expect(d.naoExec).toEqual([["Acabamento", 525]]);
  });
});

describe("Negócios > Disputas, na tela", () => {
  const parcial = {
    id: 9, ticket_id: 11, step_id: 2, situacao: "resolvida", createdAt: haDias(3), decisao: "reembolso_parcial", decisao_motivo: "Motivo de teste",
    valor_reembolso: 300, valor_ao_profissional: 714.29, reembolso_feito_em: haDias(1), repasse_feito_em: null, continuar: null,
    fase: { id: 2, titulo: "Pintura", valor: 1050, valor_do_profissional: 1000 }, cliente: { id: 6, nome: "Cli Teste" }, profissional: { id: 4, nome: "Pro Teste" }, devolucao: null,
  };
  const encerrar = {
    id: 10, ticket_id: 12, step_id: 5, situacao: "resolvida", createdAt: haDias(5), decisao: "sem_reembolso", decisao_motivo: "Motivo de teste",
    valor_reembolso: null, valor_ao_profissional: null, continuar: false, contrato_encerrado_em: null,
    fase: { id: 5, titulo: "Fundação", valor: 800, valor_do_profissional: 760 }, cliente: { id: 6, nome: "Cli Teste" }, profissional: { id: 4, nome: "Pro Teste" },
    devolucao: { fases: [{ id: 6, titulo: "Acabamento", valor: 525 }], total: 525 },
  };
  const responder = (lista: unknown[]) => apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (metodo === "GET" && caminho.startsWith("/admin/reclamacoes")) return ok({ success: true, data: lista });
    if (metodo === "GET") return ok({});
    return ok({ success: true });
  });

  it("D1: o repasse do reembolso parcial é o que o servidor avisou ao profissional, com centavos", async () => {
    responder([parcial]);
    window.location.hash = "aba=disputas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Falta na Pagar.me"));
    await espera();
    const t = texto(r);
    expect(t).toContain("Repassar R$ 714,29 ao profissional");
    expect(t).toContain("Marcar repasse feito (R$ 714,29)");
    expect(t).not.toContain("R$ 750");
    // P4: a data de abertura aparece
    expect(t).toMatch(/Aberta em \d{2}\/\d{2}\/\d{4} · há 3 dias/);
  });

  it("D2: encerrar contrato lista as fases pagas e não executadas para estornar", async () => {
    responder([encerrar]);
    window.location.hash = "aba=disputas";
    const r = await abrir("Negocios");
    fireEvent.click(botao(r.container, "Falta na Pagar.me"));
    await espera();
    expect(texto(r)).toContain("Encerrar contrato (devolver R$ 525,00)");
    fireEvent.click(botao(r.container, "Encerrar contrato"));
    await espera();
    const t = texto(r);
    expect(t).toContain("Devolva na Pagar.me as fases pagas e não executadas: Acabamento (R$ 525,00)");
    expect(t).not.toContain("Não há fase paga e não executada");
  });
});

describe("Perfil, na tela", () => {
  const futura = new Date(Date.now() + 10 * DIA).toISOString();
  const passada = new Date(Date.now() - 2 * DIA).toISOString();
  const rotas = (punicoes: unknown[]) => apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
    if (caminho.startsWith("/admin/users/5/profile")) return ok({ data: { account: { id: 5, name: "Pro Teste", type: "prestador", phone: "11987654321" }, provider: {}, location: {} } });
    if (caminho.startsWith("/admin/users/5/punicoes")) return ok({ punicoes });
    if (caminho.startsWith("/admin/users/5/operations")) return ok({ data: { conversations: [{ conversation_id: 1, is_negotiation: false, contracts: [{
      id: 11, status: "em andamento", total_price: 1050, created_at: haDias(10), groups: [], reclamacoes: [],
      provider: { id: 5, name: "Pro Teste" }, contractor: { id: 6, name: "Cli Teste" },
      steps: [
        { id: 1, title: "Assinatura do contrato (PDF)", price: 0, signature: true, is_signature_step: true, status: "Concluido" },
        { id: 2, title: "Pintura", price: 1050, original_price: 1000, signature: true, is_signature_step: false, status: "Concluido",
          is_financially_cleared: true, payout_ready: true, ready_payout_amount: 1000, payout_reason: "Pronta para repasse ao prestador" },
      ],
    }] }] } });
    return ok({});
  });
  const aba = async (r: { container: HTMLElement }, nome: string) => {
    const b = Array.from(r.container.querySelectorAll("button")).find((x) => (x.textContent || "").replace(/\s+/g, " ").includes(nome)) as HTMLElement;
    fireEvent.click(b);
    await espera();
  };

  it("P3: o link do WhatsApp abre wa.me/55 + número, uma vez só", async () => {
    rotas([]);
    const r = await abrir("Perfil", { id: 5 });
    const links = Array.from(r.container.querySelectorAll('a[href*="wa.me"]')).map((a) => a.getAttribute("href"));
    expect(links.length).toBeGreaterThan(0);
    for (const l of links) expect(l).toBe("https://wa.me/5511987654321");
    await aba(r, "Dados e Histórico");
    expect(texto(r)).toContain("(11) 98765-4321");
    expect(texto(r)).not.toContain("https://wa.me");
  });

  it("P1 e D3: a fase aprovada aparece em Repasses, com a parte do profissional", async () => {
    rotas([]);
    const r = await abrir("Perfil", { id: 5 });
    await aba(r, "Repasses");
    const t = texto(r);
    expect(t).toContain("Pintura");
    // o aviso de vazio fica no HTML, escondido quando há repasse
    const vazio = Array.from(r.container.querySelectorAll("span")).find((s) => s.textContent?.includes("Nada esperando repasse")) as HTMLElement;
    expect(vazio.style.display).toBe("none");
    expect(t).toMatch(/R\$ ?1\.000/);
    expect(t).not.toMatch(/R\$ ?1\.050/);
  });

  it("P5: punição com prazo mostra até quando; a vencida não fica ativa", async () => {
    rotas([
      { id: 1, nivel: "congelada", motivo: "Motivo de teste", valido_ate: futura, created_at: haDias(1) },
    ]);
    let r = await abrir("Perfil", { id: 5 });
    await aba(r, "Denúncias e punições");
    expect(texto(r)).toMatch(/Vale até \d{2}\/\d{2}\/\d{4}/);
    expect(texto(r)).not.toContain("até revogar");
    cleanup(); esquecerTudo();

    rotas([
      { id: 2, nivel: "congelada", motivo: "Motivo de teste", valido_ate: passada, created_at: haDias(5) },
    ]);
    r = await abrir("Perfil", { id: 5 });
    await aba(r, "Denúncias e punições");
    expect(texto(r)).toContain("Sem punição ativa");
    expect(texto(r)).toContain("venceu");
    // a vencida não tem o selo de ativa nem o botão de revogar
    expect(Array.from(r.container.querySelectorAll("button")).some((b) => /Revogar/.test(b.textContent || ""))).toBe(false);
  });
});

describe("Pessoas, botão direito (P2)", () => {
  const rotas = () => apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
    if (caminho.startsWith("/admin/analise/pessoas?papel=profissional")) return ok({ total: 1, pessoas: [
      { id: 21, nome: "Pro Teste Menu", papel: "profissional", coluna: "hab", etapa: "Esperando o 1º convite", motivo_coluna: "teste" },
    ] });
    if (caminho.startsWith("/admin/analise/pessoas")) return ok({ total: 0, pessoas: [] });
    return ok({});
  });
  const menuDaPessoa = async () => {
    const r = await abrir("Pessoas");
    const linha = Array.from(r.container.querySelectorAll(".lin")).find((x) => x.textContent?.includes("Pro Teste Menu")) as HTMLElement;
    expect(linha, "linha da pessoa").toBeTruthy();
    fireEvent.contextMenu(linha);
    await espera();
    return Array.from(r.container.querySelectorAll('[role="menuitem"]')).map((b) => b.textContent || "");
  };

  it("em produção, o menu não oferece marcar como conta de teste", async () => {
    rotas();
    const itens = await menuDaPessoa();
    expect(itens.some((t) => t.includes("Abrir perfil"))).toBe(true);
    expect(itens.some((t) => t.includes("Marcar como conta de teste"))).toBe(false);
  });

  it("com o servidor do staging, o item aparece e avisa que é só no staging", async () => {
    servidor.url = "https://api.staging.arqdoor.com";
    rotas();
    const itens = await menuDaPessoa();
    expect(itens.some((t) => t.includes("Marcar como conta de teste") && t.includes("só no staging"))).toBe(true);
  });
});

describe("quadro do contrato do painel antigo (D3, revisão)", () => {
  const pessoa = (id: number, name: string, type: "prestador" | "contratante") => ({ id, name, type, masked_email: null, is_admin: false, perfil_completo: true, city: null, state: null, perfil: null, banner: null });
  const contratoCom = (fase: Record<string, unknown>, k: Record<string, unknown> = {}) => ({
    id: 700, status: "em andamento", conversation_id: 40, created_at: haDias(10), updated_at: haDias(1), total_price: 1050, total_date: 10,
    payment_preference: "per_step", payment_status: "paid", allow_grouped_payment: false, provider_receiving_method: "escrow", provider_receiving_account_label: null,
    provider: pessoa(50, "Pro Teste", "prestador"), contractor: pessoa(5, "Cli Teste", "contratante"),
    running_payments_count: 0, paid_payments_count: 1, failed_payments_count: 0, financially_cleared_steps_count: 1, concluded_steps_count: 0,
    ready_payout_steps_count: 0, ready_payout_total: 0, latest_document: null, groups: [], reclamacoes: [],
    steps: [{ id: 2, title: "Pintura", price: 1050, original_price: 1000, fee_amount: 50, signature: false, is_signature_step: false, confirm_freelancer: true, confirm_contractor: false,
      is_financially_cleared: true, payout_ready: false, payout_reason: "", payment_status_bucket: "paid", group_id: null, status: "Em Andamento", delivered_at: haDias(5), ...fase }],
    ...k,
  }) as unknown as AdminOperationalTicket;

  it("liberar a fase avisa ao profissional a parte dele, sem a taxa, e ao cliente o que ele pagou", async () => {
    apiRequestMock.mockImplementation(async () => ok({ success: true, data: {} }));
    render(<DetalheDoContrato t={contratoCom({})} donoId={5} />);
    const fase = (await screen.findAllByTestId("fase"))[0];
    fireEvent.click(within(fase).getByRole("button", { name: /Liberar: os dois concordaram/ }));
    const caixa = within(fase).getByRole("group", { name: /Confirmar: Liberar: os dois concordaram/ });
    const aviso = (quem: string) => ((within(caixa).getByLabelText(quem) as HTMLTextAreaElement).value || "").replace(/\u00a0/g, " ");
    expect(aviso("Aviso para o profissional")).toContain("O valor de R$ 1.000,00 foi liberado para você.");
    expect(aviso("Aviso para o cliente")).toContain("O valor de R$ 1.050,00 foi liberado para o profissional.");
    expect((caixa.textContent || "").replace(/\u00a0/g, " ")).toContain("R$ 1.000,00 fica pronto para repassar ao profissional");
  });

  it("o botão de registrar e o quadro Dinheiro mostram o mesmo valor do profissional", async () => {
    apiRequestMock.mockImplementation(async () => ok({ success: true, data: {} }));
    const t = contratoCom({ status: "Concluido", confirm_contractor: true, payout_ready: true, ready_payout_amount: 1000 }, { ready_payout_steps_count: 1, ready_payout_total: 1000 });
    const r = render(<DetalheDoContrato t={t} donoId={5} />);
    await screen.findAllByTestId("fase");
    const txt = (r.container.textContent || "").replace(/\u00a0/g, " ");
    expect(txt).toContain("Registrar repasse de R$ 1.000,00");
    expect(txt).toMatch(/Pronto para repassarR\$ 1\.000(?!,|\d)/);
    // o valor da fase (com a taxa) continua como valor da fase; só o pronto é do profissional
    expect(txt).not.toContain("Pronto para repassarR$ 1.050");
  });
});

describe("repasses do Perfil e desmarcar em produção (revisão)", () => {
  it("fase já repassada mostra o que foi registrado ao profissional", async () => {
    apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
      if (caminho.startsWith("/admin/users/5/profile")) return ok({ data: { account: { id: 5, name: "Pro Teste", type: "prestador" }, provider: {}, location: {} } });
      if (caminho.startsWith("/admin/users/5/operations")) return ok({ data: { conversations: [{ conversation_id: 1, contracts: [{
        id: 11, status: "em andamento", total_price: 1050, created_at: haDias(10), groups: [], reclamacoes: [],
        steps: [{ id: 2, title: "Pintura", price: 1050, original_price: 1000, signature: true, is_signature_step: false, status: "Concluido", is_financially_cleared: true,
          payout_status: "pago", payout_paid_at: haDias(1), payout_recorded_amount: 714.29, payout_left_amount: 0 }],
      }] }] } });
      return ok({});
    });
    const r = await abrir("Perfil", { id: 5 });
    const b = Array.from(r.container.querySelectorAll("button")).find((x) => (x.textContent || "").includes("Repasses")) as HTMLElement;
    fireEvent.click(b);
    await espera();
    const t = texto(r);
    expect(t).toContain("R$ 714,29");
    expect(t).not.toMatch(/R\$ ?1\.000/);
  });

  it("contrato todo pago fica em Paga: o grupo da fase de assinatura não conta como pagamento", async () => {
    apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
      if (caminho.startsWith("/admin/users/5/profile")) return ok({ data: { account: { id: 5, name: "Pro Teste", type: "prestador" }, provider: {}, location: {} } });
      if (caminho.startsWith("/admin/users/5/operations")) return ok({ data: { conversations: [{ conversation_id: 1, contracts: [{
        id: 12, status: "em andamento", total_price: 3678.67, created_at: haDias(10), reclamacoes: [],
        groups: [
          { key: "group-33", label: "Pagamento 1", order: 1, steps_count: 1, financially_cleared_steps_count: 1, total_amount: 1261.25 },
          { key: "group-34", label: "Pagamento 2", order: 2, steps_count: 1, financially_cleared_steps_count: 1, total_amount: 2417.42 },
          { key: "step-175", label: "Assinatura", order: 999, steps_count: 1, financially_cleared_steps_count: 0, total_amount: 0 },
        ],
        steps: [
          { id: 175, title: "Assinatura do contrato (PDF)", price: 0, signature: true, is_signature_step: true, status: "Concluido", is_financially_cleared: false },
          { id: 176, title: "Demolição", price: 1261.25, original_price: 1200, signature: false, is_signature_step: false, status: "Em Andamento", is_financially_cleared: true },
          { id: 177, title: "Revestimento", price: 2417.42, original_price: 2300, signature: false, is_signature_step: false, status: "Pendente", is_financially_cleared: true },
        ],
      }] }] } });
      return ok({});
    });
    const r = await abrir("Perfil", { id: 5 });
    const b = Array.from(r.container.querySelectorAll("button")).find((x) => (x.textContent || "").includes("Pedidos e contratos")) as HTMLElement;
    fireEvent.click(b);
    await espera();
    const t = texto(r).replace(/\s+/g, " ");
    expect(t).toMatch(/Assinada ?0 Cliente aceitou/);
    expect(t).toMatch(/Paga ?1 Todos os pagamentos feitos; obra em andamento Contrato #12/);
    expect(t).toContain("2 de 2 pagos");
  });

  it("Pagamentos do cliente numera as fases sem a fase de assinatura", async () => {
    apiRequestMock.mockImplementation(async (_m: string, caminho: string) => {
      if (caminho.startsWith("/admin/users/6/profile")) return ok({ data: { account: { id: 6, name: "Cli Teste", type: "contratante" }, location: {} } });
      if (caminho.startsWith("/admin/users/6/operations")) return ok({ data: { conversations: [{ conversation_id: 1, contracts: [{
        id: 13, status: "concluída", total_price: 3678.67, created_at: haDias(10), reclamacoes: [], groups: [],
        steps: [
          { id: 175, title: "Assinatura do contrato (PDF)", price: 0, signature: true, is_signature_step: true, status: "Concluido", is_financially_cleared: false },
          { id: 176, title: "Demolição", price: 1261.25, signature: true, is_signature_step: false, status: "Concluido", is_financially_cleared: true },
          { id: 177, title: "Revestimento", price: 2417.42, signature: true, is_signature_step: false, status: "Concluido", is_financially_cleared: true },
        ],
      }] }] } });
      return ok({});
    });
    const r = await abrir("Cliente", { id: 6 });
    const b = Array.from(r.container.querySelectorAll("button")).find((x) => (x.textContent || "").trim() === "Pagamentos") as HTMLElement;
    fireEvent.click(b);
    await espera();
    const t = texto(r);
    expect(t).toContain("Fase 1 · Demolição");
    expect(t).toContain("Fase 2 · Revestimento");
    expect(t).not.toContain("Fase 3");
  });

  it("em produção, conta já marcada como teste mostra o botão de tirar a marca; conta comum não mostra marcar", async () => {
    apiRequestMock.mockImplementation(async () => ok({ success: true }));
    const marcada = render(<MarcarContaDeTeste userId={9} teste />);
    expect(marcada.container.querySelector("button")).not.toBeNull();
    cleanup();
    const comum = render(<MarcarContaDeTeste userId={9} teste={false} />);
    expect(comum.container.querySelector("button")).toBeNull();
    await waitFor(() => expect(apiRequestMock).not.toHaveBeenCalled());
  });
});
