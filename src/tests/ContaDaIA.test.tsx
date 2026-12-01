/**
 * Painel > Análise > Algoritmo (fase 4 da spec 2026-11-sugestoes-com-ia, itens 1.e e 1.g): a conta
 * e o motivo de cada par que foi à IA de escolha, inclusive os que ficaram fora da lista, e a %
 * com uma casa decimal.
 */
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { ContaDaIA, DetalheDaLista, pct, type ContaIA } from "@/features/admin/components/analise/HistoricoDeListas";

const conta = (extra: Partial<ContaIA> = {}): ContaIA => ({
  lote_id: "c1", status: "ok", aderencia: 4, encaixe_obra: 3, conflito_nao_faz: "nenhum", fracao_do_escopo: "toda",
  conexoes: [{ campo: "servicos", trecho_perfil: "reboco de muro", trecho_pedido: "reboco" }], motivo: "faz exatamente reboco de muro",
  pontos: 3, bonus: 6, selo: true, base: 88.2, final: 94.2, mostrado: 94.2, excluido_pela_ia: false, ficha: { id: "c1", servicos: ["reboco de muro"] }, modelo: "claude-haiku-5-5", ms: 4200, ...extra,
});
const ok = (body: unknown) => ({ ok: true, json: async () => body });

describe("conta da IA de escolha no painel", () => {
  beforeEach(() => apiRequestMock.mockReset());

  it("mostra notas, conexão, pontos, bônus, base e final, e a ficha ao lado", () => {
    render(<ContaDaIA c={conta()} />);
    const el = screen.getByTestId("conta-da-ia");
    expect(el.textContent).toMatch(/aderência 4\/4/);
    expect(el.textContent).toMatch(/"reboco de muro" ↔ "reboco"/);
    expect(el.textContent).toMatch(/3 ponto\(s\) · bônus \+6 · código 88,2% → final 94,2%/);
    expect(el.textContent).toMatch(/Combina com seu perfil/);
    fireEvent.click(screen.getByText("ver a ficha que foi à IA"));
    expect(el.textContent).toMatch(/"servicos"/);
  });

  it("erro ou timeout da IA: diz que vale a regra e não mostra notas", () => {
    render(<ContaDaIA c={conta({ status: "timeout", aderencia: null, encaixe_obra: null, conexoes: [], pontos: 0, bonus: 0, selo: false, final: 88.2, mostrado: 88.2 })} />);
    expect(screen.getByTestId("conta-da-ia").textContent).toMatch(/passou do prazo: vale a regra/);
    expect(screen.getByTestId("conta-da-ia").textContent).not.toMatch(/aderência/);
  });

  it("D35: mostra a parte do perfil e a da urgência, com o que o cliente respondeu", () => {
    render(<ContaDaIA c={conta({ bonus: 6, final: 97, mostrado: 97, base: 91, bonus_partes: { perfil: 2, intencao: 1, urgencia: "urgente", intencao_do_cliente: "contratar" } })} />);
    const partes = screen.getByTestId("partes-do-bonus").textContent;
    expect(partes).toMatch(/perfil 2\/2 \+ urgência 1\/1 \(cliente: urgente, quer contratar\)/);
    expect(screen.getByTestId("conta-da-ia").textContent).toMatch(/bônus \+6 · código 91% → final 97%/);
  });

  it("avaliação antiga, sem as partes: não mostra a linha da urgência", () => {
    render(<ContaDaIA c={conta()} />);
    expect(screen.queryByTestId("partes-do-bonus")).toBeNull();
  });

  it("% com uma casa em pt-BR", () => {
    expect(pct(92.5)).toBe("92,5%");
    expect(pct(98)).toBe("98%");
    expect(pct(null)).toBe("—");
  });

  it("na lista do pedido, quem foi à IA e ficou de fora aparece com o motivo", async () => {
    apiRequestMock.mockResolvedValue(ok({
      pedido: { id: 60, titulo: "Reboco", resumo: null, status: "pendente", profissoes: ["pedreiro"], cliente: { id: 1, nome: "Ana" }, criado_em: null },
      config_versao: 0, candidatos: 10, elegiveis: 4, criada_em: null, excluidos: [], excluidos_por_motivo: {},
      ia: { status: "ok", modelo: "claude-haiku-5-5", ms: 5300, n: 4, em: "2026-11-28T23:00:00Z" },
      sugeridos: [{ posicao: 1, grupo: "principal", profissional: { id: 3, nome: "Pro 3", profissao: "Pedreiro" }, real: 80, mostrado: 94.2, chance: 0.1, porque: null, chamado_em: null, respondeu: false, oferta_compatibilidade: null, fechou: false, ia: conta() }],
      avaliacoes_ia: [
        { ...conta(), profissional: { id: 3, nome: "Pro 3", profissao: "Pedreiro" }, na_lista: true, fora_porque: null },
        { ...conta({ conflito_nao_faz: "direto", excluido_pela_ia: true, selo: false, bonus: 0, pontos: 0 }), profissional: { id: 7, nome: "Pro 7", profissao: "Pedreiro" }, na_lista: false, fora_porque: "a IA viu conflito com o que ele não faz" },
      ],
    }));
    render(<DetalheDaLista demandId={60} />);
    expect((await screen.findByTestId("ia-da-lista")).textContent).toMatch(/4 candidato\(s\) · claude-haiku-5-5 · 5,3 s/);
    expect(screen.getByText("94,2%")).toBeTruthy();
    const cortados = screen.getByTestId("cortados-pela-ia");
    expect(cortados.textContent).toMatch(/Pro 7/);
    expect(cortados.textContent).toMatch(/conflito com o que ele não faz/);
  });
});
