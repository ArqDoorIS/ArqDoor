import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { carregarTela, registro } from "@/features/admin/remake/registro";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const agora = new Date().toISOString();
const TERMOS_TXT = "# Termos de uso da Arqdoor\n\n## 1. Quem somos\n" + "Texto real dos termos. ".repeat(12);
const GET: Record<string, unknown> = {
  "/admin/members": { data: [
    { id: 1, user_id: 10, role: "owner", active: true, last_login_at: agora, user: { id: 10, name: "Dona Real", email: "dona@teste.com" } },
    { id: 2, user_id: 11, role: "reviewer", active: true, last_login_at: null, user: { id: 11, name: "Revisora Real", email: "rev@teste.com" } },
  ] },
  "/admin/members/sessions": { data: [{ id: 5, admin_member_id: 1, ip: "1.2.3.4", user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X) Chrome/120", last_seen_at: agora }] },
  "/admin/termos": { atual: { versao: 2, conteudo: TERMOS_TXT, resumo: "Segunda versão real" }, versoes: [{ versao: 2, resumo: "Segunda versão real", publicada_em: agora, aceites: 3 }, { versao: 1, resumo: "Primeira real", publicada_em: agora, aceites: 1 }], total_contas: 9, limites: { minimo: 200 } },
  "/admin/textos-do-app": { textos: [{ chave: "aviso_pagamento", rotulo: "Aviso de pagamento", titulo: "Pagamento", texto: "Texto atual", padrao: { titulo: "Pagamento", texto: "Padrão" }, personalizado: false }] },
  "/admin/avaliacoes-do-app?pagina=1": { total: 1, media: 4, distribuicao: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 }, avaliacoes: [{ nota: 4, comentario: "Comentário real do app", plataforma: "android", em: agora, pessoa: { nome: "Cliente Real", tipo: "client" } }] },
  "/admin/referrals": { data: [{ id: 33, status: "qualified", code: "REAL33", referrer: { name: "Indicador Real" }, referred: { name: "Indicado Real" }, fee_amount: 100, reward_amount: 25, created_at: agora }] },
  "/admin/audit-log?page=1&pageSize=200": { data: { items: [{ admin_email: "dona@teste.com", action: "termos.publicar", target_type: "termos_versao", target_id: 2, created_at: agora }], pagination: { total: 1 } } },
  "/admin/erros?pagina=1": { total: 1, novos: 1, erros: [{ id: 7, origem: "app", rota: "/rota/real", mensagem: "falha real", ocorrencias: 2, status: "novo", ultima_em: agora }] },
  "/admin/devices": { data: [{ id: 4, label: "Chrome no Mac", ip: "1.2.3.4", last_seen_at: agora, created_at: agora }] },
  "/admin/telemetria": { telemetria_ligada: true },
  "/admin/visitas?pagina=1": { itens: [] },
  "/admin/impulsionamento/config": { ativa: { versao: 0, params: { base: { inicial: 40, teto: 90 }, faixas: [{ ate: 3000, pontos: 1 }, { ate: null, pontos: 4 }], multiplicadores: { geral: 1 }, punicoes: { por_reclamacao: 1, por_reembolso: 2 }, lancamento: { previsto_para: "2027-04-30", bonus_por_cliente: 2, bonus_maximo: 20 } } }, versoes: [] },
  "/admin/algoritmo/config": { ativa: { versao: 0, params: {} }, versoes: [] },
  "/admin/sinapi": { ativa: null, versoes: [] },
  "/admin/platform-settings": { data: { platform_fee_percent: 7, platform_fee_min: 30, platform_fee_cap: 0, gateway_fee_percent: 3.99, gateway_fixed_fee: 0.99, platform_min_margin_percent: 1.5, referral_fee_share_percent: 25 } },
  "/admin/analise/posthog": { ligado: true, projeto_id: "123", host: "https://us.posthog.com" },
};

function servidor() {
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (metodo !== "GET") return ok({ success: true, data: { count: 4, window_days: 30 } });
    if (caminho in GET) return ok(GET[caminho]);
    if (caminho.startsWith("/admin/termos/pessoas")) return ok({ total: 1, pessoas: [{ user_id: 50, nome: "Aceitou Real", tipo: "client", aceito_em: agora }] });
    return { ok: false, status: 404, json: async () => ({ message: "rota inesperada " + caminho }) };
  });
}

const texto = () => document.body.textContent || "";
const clicar = (t: string | RegExp) => {
  const el = screen.getAllByText(t).find((x) => x.closest("button,[onclick],[role=button]")) || screen.getAllByText(t)[0];
  fireEvent.click(el.closest("button") || el);
};

describe("painel novo: Sistema com dado real", () => {
  beforeEach(async () => { cleanup(); esquecerTudo(); apiRequestMock.mockReset(); servidor(); await carregarTela("Sistema"); });

  it("Equipe mostra os membros e sessões do servidor, sem os nomes do protótipo", async () => {
    render(<TelaDC nome="Sistema" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Dona Real"));
    expect(texto()).toContain("Revisora Real");
    expect(texto()).not.toMatch(/revisor2@arqdoor|Vitor|10\.0\.0\.12/);
  });

  it("mudar papel chama PATCH /admin/members/:id", async () => {
    render(<TelaDC nome="Sistema" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Revisora Real"));
    const gerir = screen.getAllByText("Gerenciar");
    await act(async () => fireEvent.click(gerir[1]));
    await act(async () => fireEvent.click(screen.getAllByRole("radio", { name: "Dono" }).slice(-1)[0]));
    await act(async () => clicar(/Tem certeza\? Dono/));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PATCH", "/admin/members/2", { role: "owner" }));
  });

  it("Termos, avaliações, indicações, auditoria e erros vêm do servidor", async () => {
    render(<TelaDC nome="Sistema" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Dona Real"));
    await act(async () => clicar("Termos de uso"));
    await waitFor(() => expect(texto()).toContain("Segunda versão real"));
    expect(texto()).not.toContain("Pagamento protegido e IA");
    await act(async () => clicar("Textos e avaliações"));
    await waitFor(() => expect(texto()).toContain("Comentário real do app"));
    expect(texto()).toContain("Aviso de pagamento");
    expect(texto()).not.toContain("Achei o eletricista");
    await act(async () => clicar("Indicações"));
    await waitFor(() => expect(texto()).toContain("Indicador Real"));
    expect(texto()).not.toContain("Carlos M.");
    await act(async () => clicar("Marcar como paga"));
    await act(async () => clicar(/Tem certeza\? Sim, paga/));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/referrals/33/mark-paid", undefined));
    await act(async () => clicar("Auditoria"));
    await waitFor(() => expect(texto()).toContain("publicou os termos"));
    expect(texto()).not.toContain("ligou o Teste sem conta");
    await act(async () => clicar("Auditoria de erros"));
    await waitFor(() => expect(texto()).toContain("/rota/real"));
  });

  it("Taxa é só leitura com os valores reais e nenhuma rota de dinheiro é chamada", async () => {
    render(<TelaDC nome="Sistema" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Dona Real"));
    await act(async () => clicar("Taxa da plataforma"));
    await waitFor(() => expect(texto()).toContain("7%"));
    expect(apiRequestMock.mock.calls.some((c) => c[0] !== "GET" && /platform-settings|transfers|pay/.test(c[1]))).toBe(false);
  });

  it("Impulsionamento salva pela rota com os params no formato do backend", async () => {
    render(<TelaDC nome="Sistema" registro={registro} props={{}} />);
    await waitFor(() => expect(texto()).toContain("Dona Real"));
    await act(async () => clicar("Impulsionamento"));
    await waitFor(() => expect((screen.getAllByDisplayValue("40")[0] as HTMLInputElement).value).toBe("40"));
    const base = screen.getAllByDisplayValue("40")[0];
    await act(async () => fireEvent.input(base, { target: { value: "45" } }));
    const mot = screen.getByLabelText("Motivo da nova versão");
    await act(async () => fireEvent.input(mot, { target: { value: "Teste de motivo" } }));
    await act(async () => clicar("Salvar nova versão"));
    await act(async () => clicar(/Tem certeza\? Sim, publicar/));
    await waitFor(() => expect(apiRequestMock.mock.calls.some((c) => c[0] === "PUT" && c[1] === "/admin/impulsionamento/config")).toBe(true));
    const corpo = apiRequestMock.mock.calls.find((c) => c[0] === "PUT" && c[1] === "/admin/impulsionamento/config")![2];
    expect(corpo.params.base).toEqual({ inicial: 45, teto: 90 });
    expect(corpo.params.lancamento.previsto_para).toBe("2027-04-30");
    expect(corpo.motivo).toBe("Teste de motivo");
  });
});
