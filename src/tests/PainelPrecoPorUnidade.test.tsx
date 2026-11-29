/**
 * Painel da fase 7 da spec de unidades e conversão de preço (D43, D51, D53): conta aberta do pedido
 * por parte, a conta do par lado a lado e o profissional contra o SINAPI. Sem cores contra o
 * SINAPI: só o par abaixo da tolerância fica destacado.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

import { ContaDoPar, PartesDoPedido, PrecoDoProfissional, textoDaEquipe, type RetratoDoPar } from "@/features/admin/components/analise/ContaDoPar";
import { ContaDoPreco } from "@/features/admin/components/analise/HistoricoDeListas";

const ok = (body: unknown) => ({ ok: true, json: async () => body });
const retrato = (extra: Partial<RetratoDoPar> = {}): RetratoDoPar => ({
  versao: 2, modelo: "diaria", pessoas: 5, equipe_resposta: "de 4 a 6, depende da obra", cobertura: { itens: 2, de: 3, pct: 67 },
  partes: [
    { id: "p1", tipo: "pintura_parede", unidade: "m2", entrou: true, por: "diaria", referencia: 410, valor_sinapi: 410, faixa: { minimo: 200, ideal: 250, maximo: 300 }, dias: 1, dias_origem: "sinapi" },
    { id: "p3", tipo: "porta", unidade: "un", entrou: false, por: null, referencia: null, valor_sinapi: null, faixa: null, dias: 0.5, dias_origem: "ia" },
  ],
  dias: 1.5, referencia: 570, faixa: { minimo: 300, ideal: 375, maximo: 450, piso: null }, estimativa: 900, regra: "cliente", posicao: "acima", razao: 1.18, aviso: false, orcamento_cliente: 900, orcamento_bem_acima: false,
  ...extra,
});

describe("conta do par lado a lado (7.3)", () => {
  it("modelo, equipe com a resposta dele, faixa convertida, razão sem cor e cobertura", () => {
    render(<ContaDoPar r={retrato()} />);
    const c = screen.getByTestId("conta-do-par");
    expect(c).toHaveTextContent(/diária/);
    expect(c).toHaveTextContent(/5 pessoas \("de 4 a 6, depende da obra"\)/);
    expect(c).toHaveTextContent(/1,18× o SINAPI/);
    expect(c).toHaveTextContent(/A conta cobre 2 de 3 itens \(67%\)/);
    expect(c).toHaveTextContent(/porta \(fora\)/);
    expect(screen.queryByTestId("par-abaixo")).toBeNull();
    expect(screen.queryByTestId("orcamento-bem-acima")).toBeNull();
  });

  it("só o par abaixo da tolerância é destacado; orçamento bem acima aparece como informação", () => {
    render(<ContaDoPar r={retrato({ aviso: true, posicao: "abaixo", orcamento_bem_acima: true })} />);
    expect(screen.getByTestId("par-abaixo")).toHaveTextContent("abaixo da tolerância");
    expect(screen.getByTestId("orcamento-bem-acima")).toBeInTheDocument();
  });

  it("sem resposta da equipe: conta como sozinho", () => {
    expect(textoDaEquipe({ pessoas: null, equipe_resposta: null })).toBe("sem resposta, conta como sozinho");
    expect(textoDaEquipe({ pessoas: 1, equipe_resposta: null })).toBe("1 pessoa");
  });
});

describe("conta aberta do pedido por parte (7.1)", () => {
  it("cada parte com quantidade, origem, conta, SINAPI e dias; cobertura no topo", () => {
    render(<PartesDoPedido cobertura={{ itens: 1, de: 2 }} partes={[
      { id: "p1", tipo: "rodape", rotulo: "rodapé da sala", unidade: "m", quantidade: 13.2, origem: "calculadora", conta: "rodapé 2 × (3 + 4) = 14 m, menos a porta de 0,8 m = 13,2 m", confirmada: true, composicoes: [{ codigo: "98689", quantidade: 13.2 }], valor_sinapi: 160, dias: 1, dias_brutos: 0.8, dias_origem: "sinapi", caracteristicas: null },
      { id: "p2", tipo: "porta", rotulo: "consertar a porta", unidade: "un", quantidade: 1, origem: "cliente", conta: null, confirmada: true, composicoes: [], valor_sinapi: null, dias: 0.5, dias_brutos: 0.5, dias_origem: "ia", caracteristicas: "porta de madeira de abrir, 80 cm" },
    ]} />);
    expect(screen.getByTestId("partes-do-pedido")).toHaveTextContent("SINAPI cobre 1 de 2 itens");
    const linhas = screen.getAllByTestId("parte-do-pedido");
    expect(linhas[0]).toHaveTextContent(/13,2 m/);
    expect(linhas[0]).toHaveTextContent(/conta da calculadora/);
    expect(linhas[0]).toHaveTextContent(/confirmada/);
    expect(linhas[1]).toHaveTextContent(/porta de madeira de abrir, 80 cm/);
  });

  it("a ContaDoPreco mostra as partes quando a estimativa é v2", () => {
    render(<ContaDoPreco e={{ versao_sinapi: null, uf: "SP", composicoes: [], metragem: null, dias: 1, valor_sinapi: 160, orcamento_cliente: 600, peso_cliente: 0.5, valor: 600, regra: "cliente", confianca: "alta", calculado_em: "2026-11-29T12:00:00Z", versao_estimativa: 2, orcamento_por_unidade: { valor: 30, unidade: "m" }, cobertura_sinapi: { itens: 1, de: 1 }, partes: [{ id: "p1", tipo: "rodape", rotulo: "rodapé", unidade: "m", quantidade: 20, origem: "cliente", conta: null, confirmada: true, composicoes: [], valor_sinapi: 160, dias: 1, dias_brutos: 0.8, dias_origem: "sinapi", caracteristicas: null }] }} />);
    expect(screen.getByTestId("partes-do-pedido")).toBeInTheDocument();
    expect(screen.getByTestId("conta-do-preco")).toHaveTextContent(/Cliente disse R\$\s?30,00 por m(?!²)/);
  });
});

describe("profissional contra o SINAPI (7.2)", () => {
  it("cabeçalho com a média e a faixa da razão; linha abaixo da tolerância destacada; calculado agora marcado", async () => {
    apiRequestMock.mockImplementation(() => Promise.resolve(ok({
      profissional: { id: 9, modelo: "etapas", equipe: { pessoas: 2, resposta: "eu e meu filho" } },
      resumo: { pedidos: 2, com_razao: 2, razao_media: 1.18, razao_min: 0.92, razao_max: 1.4, cobertura_media: 80 },
      linhas: [
        { pedido: { id: 1, titulo: "Pintura" }, em: "2026-11-29T10:00:00Z", valor_sinapi: 410, faixa: { minimo: 500, ideal: 600, maximo: 700 }, razao: 1.46, estimativa: 355, regra: "media", posicao: "abaixo", cobertura: { itens: 1, de: 1, pct: 100 }, modelo: "etapas", destaque: true, calculado_agora: false },
        { pedido: { id: 2, titulo: "Rodapé" }, em: null, valor_sinapi: 160, faixa: { minimo: 150, ideal: 180, maximo: 200 }, razao: 0.92, estimativa: 300, regra: "cliente", posicao: "acima", cobertura: { itens: 1, de: 2, pct: 50 }, modelo: "etapas", destaque: false, calculado_agora: true },
      ],
    })));
    render(<PrecoDoProfissional id={9} />);
    expect(await screen.findByTestId("resumo-do-preco")).toHaveTextContent(/Em média 1,18× o SINAPI \(de 0,92× a 1,4×\), 2 pedidos · cobertura média 80% · equipe: eu e meu filho/);
    const linhas = screen.getAllByTestId("linha-do-preco");
    expect(linhas[0]).toHaveTextContent("abaixo da tolerância");
    expect(linhas[1]).toHaveTextContent("calculado agora");
    expect(linhas[1]).not.toHaveTextContent("abaixo da tolerância");
    expect(apiRequestMock.mock.calls[0].slice(0, 2)).toEqual(["GET", "/admin/algoritmo/profissional/9/preco"]);
  });
});
