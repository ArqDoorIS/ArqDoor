/**
 * Painel > Pesquisas (12/12/2026): seletor, resumo, lista por pessoa, janela de perfil e CSV.
 * Os textos das perguntas vêm da definição do backend: uma pesquisa inventada aqui, com outras
 * perguntas, aparece sem código novo de tela.
 */
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { AdminPesquisasSection } from "@/features/admin/components/AdminPesquisasSection";
import { csvDasRespostas, filtrarLinhas, respostaEmTexto, type Definicao, type LinhaDaPesquisa } from "@/features/admin/components/pesquisas/regras";
import { TABS } from "@/features/admin/constants";

const { apiRequestMock, baixarMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn(), baixarMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
vi.mock("@/features/admin/components/baixarArquivo", () => ({ baixarArquivo: baixarMock }));

const ok = (body: unknown) => ({ ok: true, json: async () => body });

const PROFISSIONAL: Definicao = {
  chave: "profissional-2026-12",
  titulo: "Novidade do profissional (dez/2026)",
  publico: "prestador",
  perguntas: [
    { campo: "p1", tipo: "texto", texto: "Que função no app ajudaria mais no seu dia a dia?" },
    { campo: "p2", tipo: "opcao", texto: "O que você quer primeiro no app?", opcoes: [{ id: "rascunho_proposta", rotulo: "Rascunho de proposta" }, { id: "tabela_precos", rotulo: "Minha tabela de preços" }, { id: "outra", rotulo: "Outra coisa" }] },
    { campo: "p3", tipo: "escala", texto: "Isso te ajudaria?", min: 1, max: 5, rotulos: ["Não ajudaria", "Pouco", "Mais ou menos", "Bastante", "Muito"] },
  ],
};
const NOVA: Definicao = {
  chave: "cliente-2027-01",
  titulo: "Cliente: janeiro",
  publico: "contratante",
  perguntas: [{ campo: "p2", tipo: "opcao", texto: "Como achou o profissional?", opcoes: [{ id: "busca", rotulo: "Pela busca" }, { id: "ia", rotulo: "Pela IA" }] }],
};

const linha = (extra: Partial<LinhaDaPesquisa>): LinhaDaPesquisa => ({
  id: 1, user_id: 10, nome: "Ana Eletricista", conta_removida: false, profissao: "Eletricista", cidade: "Salvador", uf: "BA", conta_desde: "2026-10-01T12:00:00Z", verificado: true,
  data: "2026-12-12T15:00:00Z", agora_nao: false, p1: "Agenda das visitas", p2: "tabela_precos", p2_outra: null, p2_posicao: 2, p3: 5, pulou: [], plataforma: "android", versao: "1.4.0", ...extra,
});
const ANA = linha({});
const BRUNO = linha({ id: 2, user_id: 11, nome: "Bruno Pintor", profissao: "Pintor", p1: null, p2: "outra", p2_outra: "controle; de \"material\"", p2_posicao: null, p3: 3, pulou: ["p1"] });
const CARLA = linha({ id: 3, user_id: 12, nome: "Carla Gesseira", profissao: null, agora_nao: true, p1: null, p2: null, p3: null });

const RESPOSTA_PROF = {
  pesquisa: PROFISSIONAL,
  resumo: {
    total: 3, agora_nao: 1, responderam: 2,
    perguntas: {
      p1: { tipo: "texto", respondidas: 1 },
      p2: { tipo: "opcao", respondidas: 2, contagem: [{ id: "rascunho_proposta", rotulo: "Rascunho de proposta", total: 0 }, { id: "tabela_precos", rotulo: "Minha tabela de preços", total: 1 }, { id: "outra", rotulo: "Outra coisa", total: 1 }] },
      p3: { tipo: "escala", respondidas: 2, media: 4, distribuicao: [1, 2, 3, 4, 5].map((n) => ({ nota: n, rotulo: PROFISSIONAL.perguntas[2].rotulos![n - 1], total: n === 3 || n === 5 ? 1 : 0 })) },
    },
  },
  respostas: [ANA, BRUNO, CARLA],
  truncado: false,
  limite: 2000,
};
const RESPOSTA_NOVA = {
  pesquisa: NOVA,
  resumo: { total: 1, agora_nao: 0, responderam: 1, perguntas: { p2: { tipo: "opcao", respondidas: 1, contagem: [{ id: "busca", rotulo: "Pela busca", total: 0 }, { id: "ia", rotulo: "Pela IA", total: 1 }] } } },
  respostas: [linha({ id: 9, user_id: 30, nome: "Dora Cliente", profissao: null, p1: null, p2: "ia", p3: null })],
  truncado: false,
  limite: 2000,
};

beforeEach(() => {
  apiRequestMock.mockReset();
  baixarMock.mockReset();
  apiRequestMock.mockImplementation((_m: string, rota: string) => {
    if (rota === "/admin/pesquisas") return Promise.resolve(ok({ pesquisas: [{ chave: NOVA.chave, titulo: NOVA.titulo, publico: "contratante", total: 1 }, { chave: PROFISSIONAL.chave, titulo: PROFISSIONAL.titulo, publico: "prestador", total: 3 }] }));
    if (rota.startsWith("/admin/pesquisas/profissional-2026-12/respostas")) return Promise.resolve(ok(RESPOSTA_PROF));
    if (rota.startsWith("/admin/pesquisas/cliente-2027-01/respostas")) return Promise.resolve(ok(RESPOSTA_NOVA));
    return Promise.resolve(ok({}));
  });
});

describe("aba Pesquisas", () => {
  it("existe no menu para owner e reviewer", () => {
    expect(TABS.find((t) => t.key === "pesquisas")).toMatchObject({ label: "Pesquisas", papeis: ["owner", "reviewer"] });
  });

  it("abre a última pesquisa: resumo com textos da definição e lista por pessoa", async () => {
    render(<AdminPesquisasSection />);
    const resumo = await screen.findByTestId("resumo-da-pesquisa");
    expect(within(resumo).getByText(/P2 · O que você quer primeiro no app\?/)).toBeInTheDocument();
    expect(within(resumo).getByText("Minha tabela de preços")).toBeInTheDocument();
    expect(within(resumo).getByText("5 · Muito")).toBeInTheDocument();
    expect(within(resumo).getByText("4 de 5")).toBeInTheDocument();
    const lista = screen.getByTestId("lista-da-pesquisa");
    expect(within(lista).getAllByTestId("linha-da-pesquisa")).toHaveLength(3);
    expect(within(lista).getByText("Outra coisa: controle; de \"material\"")).toBeInTheDocument();
    expect(within(lista).getByText("Agora não")).toBeInTheDocument();
  });

  it("respostas escritas por inteiro, com quebra de linha, na lista e no resumo", async () => {
    const longa = "Linha um do texto livre bem comprido para ver se nada corta no meio da frase.\nLinha dois depois da quebra.";
    apiRequestMock.mockImplementation((_m: string, rota: string) => {
      if (rota === "/admin/pesquisas") return Promise.resolve(ok({ pesquisas: [{ chave: PROFISSIONAL.chave, titulo: PROFISSIONAL.titulo, publico: "prestador", total: 2 }] }));
      return Promise.resolve(ok({ ...RESPOSTA_PROF, respostas: [linha({ p1: longa }), BRUNO] }));
    });
    render(<AdminPesquisasSection />);
    const resumo = await screen.findByTestId("resumo-da-pesquisa");
    const escritas = within(resumo).getAllByTestId("escrita-recente").map((e) => e.textContent);
    expect(escritas.some((t) => t?.includes(longa))).toBe(true);
    expect(escritas.some((t) => t?.includes('controle; de "material"'))).toBe(true);
    const celula = within(screen.getByTestId("lista-da-pesquisa")).getByText((_, el) => el?.tagName === "SPAN" && el.textContent === longa);
    expect(celula.className).toContain("whitespace-pre-wrap");
    expect(celula.className).not.toContain("line-clamp");
  });

  it("clicar abre a janela de perfil sem contato", async () => {
    render(<AdminPesquisasSection />);
    fireEvent.click(await screen.findByText("Ana Eletricista"));
    const perfil = await screen.findByTestId("perfil-da-resposta");
    expect(within(perfil).getByText("Eletricista")).toBeInTheDocument();
    expect(within(perfil).getByText("Salvador/BA")).toBeInTheDocument();
    expect(within(perfil).getByText("Agenda das visitas")).toBeInTheDocument();
    expect(within(perfil).getByText("Estava na posição 2 da tela.")).toBeInTheDocument();
  });

  it("filtra Agora não e baixa o CSV do que está na lista", async () => {
    render(<AdminPesquisasSection />);
    await screen.findByTestId("lista-da-pesquisa");
    fireEvent.click(screen.getAllByRole("button", { name: "Agora não" })[0]);
    expect(screen.getAllByTestId("linha-da-pesquisa")).toHaveLength(1);
    fireEvent.click(screen.getByTestId("baixar-csv"));
    expect(baixarMock).toHaveBeenCalledTimes(1);
    const [csv, nome] = baixarMock.mock.calls[0];
    expect(nome).toBe("pesquisa-profissional-2026-12-inicio_a_hoje.csv");
    expect(String(csv).trim().split("\r\n")).toHaveLength(2);
  });

  it("pesquisa nova da definição aparece sem código de tela", async () => {
    render(<AdminPesquisasSection />);
    await screen.findByTestId("resumo-da-pesquisa");
    fireEvent.change(screen.getByTestId("seletor-pesquisa"), { target: { value: "cliente-2027-01" } });
    await waitFor(() => expect(screen.getByText(/P2 · Como achou o profissional\?/)).toBeInTheDocument());
    expect(screen.getAllByText("Pela IA").length).toBeGreaterThan(0);
    expect(screen.getByText("Dora Cliente")).toBeInTheDocument();
    expect(apiRequestMock.mock.calls.some((c) => c[1] === "/admin/pesquisas/cliente-2027-01/respostas")).toBe(true);
  });

  it("o período vai na rota", async () => {
    render(<AdminPesquisasSection />);
    await screen.findByTestId("resumo-da-pesquisa");
    fireEvent.change(screen.getByLabelText("De"), { target: { value: "2026-12-01" } });
    await waitFor(() => expect(apiRequestMock.mock.calls.some((c) => c[1] === "/admin/pesquisas/profissional-2026-12/respostas?de=2026-12-01")).toBe(true));
  });
});

describe("regras", () => {
  it("resposta em texto usa os rótulos e marca o que pulou", () => {
    expect(respostaEmTexto(PROFISSIONAL.perguntas[1], ANA)).toBe("Minha tabela de preços");
    expect(respostaEmTexto(PROFISSIONAL.perguntas[2], ANA)).toBe("5 · Muito");
    expect(respostaEmTexto(PROFISSIONAL.perguntas[0], BRUNO)).toBe("Pulou");
    expect(respostaEmTexto(PROFISSIONAL.perguntas[1], linha({ p2: "sumiu" }))).toBe("sumiu");
  });

  it("filtro por nome, código e tipo", () => {
    expect(filtrarLinhas([ANA, BRUNO, CARLA], "pintor", "todas").map((l) => l.id)).toEqual([2]);
    expect(filtrarLinhas([ANA, BRUNO, CARLA], "#12", "todas").map((l) => l.id)).toEqual([3]);
    expect(filtrarLinhas([ANA, BRUNO, CARLA], "", "responderam").map((l) => l.id)).toEqual([1, 2]);
  });

  it("CSV com BOM, ponto e vírgula, aspas escapadas e colunas da definição", () => {
    const csv = csvDasRespostas(PROFISSIONAL, [ANA, BRUNO, CARLA]);
    expect(csv.startsWith("﻿")).toBe(true);
    const [cab, a, b, c] = csv.slice(1).trim().split("\r\n");
    expect(cab).toContain("O que você quer primeiro no app?;p2: id da opção;p2: posição na tela");
    expect(a).toContain("10;Ana Eletricista;Eletricista;Salvador;BA;");
    expect(a).toContain(";Minha tabela de preços;tabela_precos;2;5 · Muito;5;");
    expect(b).toContain('"Outra coisa: controle; de ""material"""');
    expect(c).toContain(";sim;");
    expect(csv).not.toMatch(/@|telefone|e-mail/i);
  });
});
