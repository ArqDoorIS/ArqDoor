/**
 * Validação do painel admin, lote 2 (frente A): confirmações que faltavam (E3), rótulos e o
 * "Pergunte à IA" com a chave da prévia (E10), o resultado das ações do Match (E2), a estimativa
 * do pedido (E8), números cortados pela paginação (E5) e erro de leitura que virava vazio (E1).
 * Só interceptação, nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { AdminAiSection } from "@/features/admin/components/AdminAiSection";
import { RegrasDoAlgoritmo } from "@/features/admin/components/analise/RegrasDoAlgoritmo";
import { PergunteAIA } from "@/features/admin/components/analise/PergunteAIA";
import { AbaKirios } from "@/features/admin/components/analise/Kirios";
import { janelaDaCategoria } from "@/features/admin/components/analise/Perfis";
import type { Categoria } from "@/features/admin/components/analise/tipos";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });
const agora = new Date().toISOString();

let respostas: Record<string, unknown> = {};
beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  respostas = {};
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    const k = metodo + " " + caminho;
    if (k in respostas) {
      const r = respostas[k] as any;
      if (typeof r === "function") return r();
      return r && r.__status ? ok(r.body, r.__status) : ok(r);
    }
    if (metodo === "GET") return ok({});
    return ok({ success: true });
  });
});
afterEach(() => { cleanup(); window.location.hash = ""; vi.restoreAllMocks(); });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const botoesCom = (raiz: HTMLElement, texto: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(texto)) as HTMLElement[];
const botao = (raiz: HTMLElement, texto: string) => botoesCom(raiz, texto).slice(-1)[0];
/** Só o botão que aparece na tela (as versões do SINAPI deixam os botões escondidos no lugar). */
const visivel = (raiz: HTMLElement, texto: string) => botoesCom(raiz, texto).filter((b) => b.style.display !== "none")[0];
const chamadas = (metodo: string, caminho: string) => apiRequestMock.mock.calls.filter(([m, c]) => m === metodo && c === caminho);
const semPagamento = () => {
  const ruins = apiRequestMock.mock.calls.filter(([m, c]) => m !== "GET" && /\/pay\b|pagarme|\/resolve\b|visit-transfers/.test(String(c)));
  expect(ruins).toEqual([]);
};
const abrir = async (nome: string) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};

/* ------------------------------------------------------------------ E3 */

describe("E3: SINAPI no painel novo pede confirmação e trava enquanto anda", () => {
  const SINAPI = { ativa: { id: 6 }, versoes: [
    { id: 7, mes_referencia: "2026-11-01", status: "checada", enviado_em: agora, enviado_por: "Equipe Teste", composicoes: 4800 },
    { id: 6, mes_referencia: "2026-10-01", status: "ativa", enviado_em: agora, enviado_por: "Equipe Teste", composicoes: 4790, ativada_em: "2026-10-05T10:00:00Z" },
    { id: 5, mes_referencia: "2026-09-01", status: "arquivada", enviado_em: agora, enviado_por: "Equipe Teste", composicoes: 4780, ativada_em: "2026-09-05T10:00:00Z" },
  ] };

  it("ativar: o primeiro clique só pergunta; o segundo grava uma vez só, mesmo clicando de novo", async () => {
    respostas["GET /admin/sinapi"] = SINAPI;
    let soltar: () => void = () => {};
    respostas["POST /admin/sinapi/versoes/7/ativar"] = () => new Promise((r) => { soltar = () => r(ok({ success: true })); });
    window.location.hash = "sec=documentos";
    const r = await abrir("Sistema");
    await waitFor(() => expect(r.container.textContent).toContain("Ativar esta versão"));
    expect(botoesCom(r.container, "Ativar esta versão").filter((b) => b.style.display !== "none")).toHaveLength(1);
    fireEvent.click(visivel(r.container, "Ativar esta versão"));
    await espera();
    expect(chamadas("POST", "/admin/sinapi/versoes/7/ativar")).toHaveLength(0);
    const sim = visivel(r.container, "Tem certeza? Sim, ativar");
    expect(sim).toBeTruthy();
    fireEvent.click(sim);
    fireEvent.click(sim);
    await espera();
    expect(r.container.textContent).toContain("Ativando…");
    fireEvent.click(visivel(r.container, "Ativando…"));
    await espera();
    expect(chamadas("POST", "/admin/sinapi/versoes/7/ativar")).toHaveLength(1);
    await act(async () => { soltar(); });
    await espera();
    expect(r.container.textContent).toContain("SINAPI 11/2026 ativado");
    expect(chamadas("POST", "/admin/sinapi/versoes/7/ativar")).toHaveLength(1);
  });

  it("voltar: pergunta antes e só grava no \"Sim, voltar\"", async () => {
    respostas["GET /admin/sinapi"] = SINAPI;
    window.location.hash = "sec=documentos";
    const r = await abrir("Sistema");
    await waitFor(() => expect(r.container.textContent).toContain("Voltar para 09/2026"));
    fireEvent.click(botao(r.container, "Voltar para 09/2026"));
    await espera();
    expect(chamadas("POST", "/admin/sinapi/voltar")).toHaveLength(0);
    fireEvent.click(botao(r.container, "Tem certeza? Sim, voltar"));
    await espera(); await espera();
    expect(chamadas("POST", "/admin/sinapi/voltar")).toHaveLength(1);
    expect(r.container.textContent).toContain("Voltou para 09/2026");
  });
});

const hojeISO = new Date().toISOString().slice(0, 10);
const IA_PAINEL = { painel: {
  dias: 30, hoje: hojeISO,
  conversas: { total: 2, com_resultado: 1, por_tipo: { proposta: { total: 2, com_resultado: 1, com_erro: 0, custo_usd: 0.2 } }, por_dia: { [hojeISO]: 2 }, por_hora_hoje: [] },
  pessoas_por_tipo: {},
  teste: { conversas: 1, custo_usd: 0.1, hoje: 1, mensagens_hoje: 2, criaram_conta: 0, limite_mensagens_dia: 600, ligado_no_painel: true, forcado_desligado: false, ativo: true },
  padroes: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } },
  contas: [],
} };
const IA_AJUSTES = { ajustes: [{ tipo: "proposta", nome: "Proposta com IA (profissional)", onde: "Monta a proposta", padrao: "INSTRUÇÕES DO CÓDIGO", padroes: { esforco: "high", max_tokens: 16000, teto_diario_usd: null, max_rodadas: 6 },
  ajuste: { ligada: true, instrucoes: null, extra: null, exemplos: null, modelo: null, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null, max_rodadas: null }, historico: [] }] };
const servidorDaIA = (falhaProposta = false) => {
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    if (metodo === "PUT" && caminho === "/admin/ai-settings/ajustes/proposta" && falhaProposta) return ok({ message: "Falha de teste" }, 500);
    if (metodo !== "GET") return ok({ success: true });
    if (caminho.startsWith("/admin/ai-uso")) return ok({ uso: { dias: 30, tipos: [], por_dia: [], por_dia_tipo: {} } });
    if (caminho.startsWith("/admin/ai-painel")) return ok(IA_PAINEL);
    if (caminho.startsWith("/admin/ai-settings/ajustes")) return ok(IA_AJUSTES);
    if (caminho.startsWith("/admin/ai-conversas")) return ok({ total: 0, conversas: [] });
    return ok({});
  });
};
const chaveDa = (nome: string) => screen.getByText(nome).parentElement!.querySelector('button[role="switch"]') as HTMLElement;

describe("E3: IAs e teste sem conta no painel novo pedem confirmação nos dois sentidos", () => {
  it("desligar o teste sem conta e ligar o pedido por link só gravam no \"Sim\"", async () => {
    servidorDaIA();
    window.location.hash = "aba=ajustes";
    const r = await abrir("IA");
    await waitFor(() => expect(r.container.textContent).toContain("Teste sem conta"));
    fireEvent.click(chaveDa("Teste sem conta"));
    await espera();
    expect(apiRequestMock.mock.calls.some(([m]) => m === "PUT")).toBe(false);
    expect(r.container.textContent).toContain("Desligado, quem ainda não tem conta volta ao roteiro sem IA.");
    fireEvent.click(botao(r.container, "Tem certeza? Sim, desligar"));
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-settings", { teste_sem_conta: false });

    fireEvent.click(chaveDa("Cliente manda o pedido por link"));
    await espera();
    expect(apiRequestMock).not.toHaveBeenCalledWith("PUT", "/admin/ai-settings", { convite_pedido_link: true });
    const cartao = chaveDa("Cliente manda o pedido por link").closest("div") as HTMLElement;
    expect(cartao.textContent).toContain("Tem certeza? Sim, ligar");
    fireEvent.click(botao(cartao, "Cancelar"));
    await espera();
    expect(r.container.textContent).not.toContain("Tem certeza? Sim, ligar");
    expect(apiRequestMock).not.toHaveBeenCalledWith("PUT", "/admin/ai-settings", { convite_pedido_link: true });
  });

  it("o erro de uma IA aparece só nela, não em todas", async () => {
    servidorDaIA(true);
    window.location.hash = "aba=ajustes";
    const r = await abrir("IA");
    await waitFor(() => expect(r.container.textContent).toContain("IA da proposta"));
    fireEvent.click(chaveDa("IA da proposta"));
    await espera();
    const sim = botoesCom(r.container, "Tem certeza? Sim")[0];
    if (sim) fireEvent.click(sim);
    await espera(); await espera();
    const t = r.container.textContent || "";
    expect(t).toContain("Não salvou: Falha de teste");
    expect(t.split("Não salvou").length - 1).toBe(1);
    const cartao = screen.getByText("IA da proposta").closest("div") as HTMLElement;
    expect(cartao.textContent).toContain("Não salvou: Falha de teste");
  });
});

describe("E3: quadros do painel antigo pedem confirmação antes de gravar", () => {
  const resposta = (data: unknown) => ({ ok: true, json: async () => ({ success: true, data }) });
  const base = { enabled: false, model: "claude-sonnet-5-5", models: ["claude-sonnet-5-5"], has_key: true, key_last4: "WXYZ", ready: false, updated_by: null, updated_at: null, teste_sem_conta: false, teste_sem_conta_ativo: false, teste_sem_conta_forcado_desligado: false };

  it("IA: ligar no app e ligar o teste sem conta, cancelados na confirmação, não gravam", async () => {
    apiRequestMock.mockReset();
    apiRequestMock.mockResolvedValue(resposta(base));
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<AdminAiSection />);
    fireEvent.click(await screen.findByText("Ligar no app"));
    fireEvent.click(screen.getByText("Ligar teste sem conta"));
    await espera();
    expect(confirmar).toHaveBeenCalledTimes(2);
    expect(confirmar.mock.calls[1][0]).toMatch(/gasta dinheiro/);
    expect(apiRequestMock.mock.calls.filter(([m]) => m === "PUT")).toEqual([]);
  });

  it("Regras do algoritmo: salvar cancelado na confirmação não grava", async () => {
    const REGRAS = { max_sugestoes: 6, por_grupo: 3, limite_chamados: 3, max_chamadas_semana: 8, piso_cliente: 55, teto_cliente: 98.5, usar_sinais_na_chance: false, exigir_selo: false, n_candidatos_ia: 20 };
    const PARAMS = { palpite: { selo: 1.5 }, intencao: {}, regras: REGRAS, preco: {} };
    const V1 = { versao: 1, params: PARAMS, motivo: "inicial", criado_por: "teste", criado_em: "2026-11-28T10:00:00Z" };
    respostas["GET /admin/algoritmo/config"] = { ativa: V1, padrao: PARAMS, limites: { palpite: { selo: [0.1, 10] }, intencao: {}, regras: { n_candidatos_ia: [5, 80], max_sugestoes: [1, 12] }, preco: {} }, versoes: [V1] };
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<RegrasDoAlgoritmo />);
    const caixa = await screen.findByTestId("regras-do-algoritmo");
    fireEvent.change(screen.getByLabelText("Candidatos que vão à IA"), { target: { value: "30" } });
    fireEvent.change(screen.getByPlaceholderText(/Motivo da mudança/), { target: { value: "Teste de confirmação" } });
    fireEvent.click(screen.getByRole("button", { name: /Salvar como versão 2/ }));
    await espera();
    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining("versão 2"));
    expect(chamadas("PUT", "/admin/algoritmo/config")).toHaveLength(0);
    expect(caixa).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ E10 */

describe("E10: rótulos honestos", () => {
  it("Concentração diz os 10 profissionais que mais recebem, não 10%", async () => {
    respostas["GET /admin/analise/kirios?dias=90"] = {
      dias: 90,
      versao: { nome: "Kirios Teste", ligado: false, fonte_do_match: "admin", fase: "arranque", contratos_reais: 1, minimo_para_selecao: 100, transicao_em: 700 },
      acerto: { cartoes: 10, contratos: 1, auc: 0.7, auc_dentro_do_pedido: 0.6, intervalo: null, sem_dado: null },
      calibracao: [], funil_por_faixa: [], posicao: [],
      mercado: { pedidos: 10, liquidez_48h_pct: 50, ofertas_por_pedido: 2, pedidos_sem_oferta: 1, retomadas: null, profissionais_ativos: 30, profissionais_sem_oferta_pct: 20, concentracao_top10_pct: 38, sairam: null },
      sinais: [], semanas: [], registro: [],
    };
    render(<AbaKirios />);
    expect(await screen.findByText("Concentração")).toBeTruthy();
    expect(document.body.textContent).toContain("das ofertas nos 10 profissionais que mais recebem");
    expect(document.body.textContent).not.toContain("10% que mais recebem");
  });

  it("perfil: \"Fecharam (previsões conferidas)\", sem a janela de 90 dias que não existe", () => {
    const c = { id: "indeciso", n: 2, chance_media_pct: 30, fecham_pct: 25, valor_tipico: null, tracos_comuns: [], origens: [], acao_mais_comum: null, pessoas: [] } as unknown as Categoria;
    render(<>{janelaDaCategoria(c, "cliente", 20, () => {})!.corpo}</>);
    expect(document.body.textContent).toContain("Fecharam (previsões conferidas)");
    expect(document.body.textContent).not.toContain("Fecham em 90 dias");
  });
});

describe("E10: Pergunte à IA confirma com a chave da prévia", () => {
  let n = 0;
  const servidorDaPergunta = (confirmar: (corpo: any) => unknown) => {
    n = 0;
    apiRequestMock.mockImplementation(async (metodo: string, caminho: string, corpo?: any) => {
      if (caminho === "/admin/analise/perguntar") {
        if (!corpo?.confirmar) { n += 1; return ok({ success: true, previa: true, chave: "chave-" + n, custo_estimado_usd: 0.05 }); }
        return confirmar(corpo);
      }
      return ok({});
    });
  };
  const respondeu = () => ok({ success: true, resposta: "Resposta de teste sobre os números.", sabe: true, fontes: [], custo_usd: 0.04 });
  const perguntar = async (texto: string) => {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: texto } });
    fireEvent.click(screen.getByRole("button", { name: /Perguntar/ }));
    await espera(); await espera();
  };
  const confirmacoes = () => apiRequestMock.mock.calls.filter(([, c, corpo]) => c === "/admin/analise/perguntar" && (corpo as any)?.confirmar);

  it("manda a chave da prévia na confirmação", async () => {
    servidorDaPergunta(respondeu);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<PergunteAIA />);
    await espera();
    await perguntar("Quem devo ligar hoje?");
    await waitFor(() => expect(confirmacoes()).toHaveLength(1));
    expect(confirmacoes()[0][2]).toMatchObject({ pergunta: "Quem devo ligar hoje?", confirmar: true, chave: "chave-2" });
    expect(await screen.findByText(/Resposta de teste/)).toBeTruthy();
  });

  it("prévia com mais de 100 s: refaz a prévia e confirma com a chave nova", async () => {
    servidorDaPergunta(respondeu);
    const real = Date.now.bind(Date);
    let desloca = 0;
    vi.spyOn(Date, "now").mockImplementation(() => real() + desloca);
    vi.spyOn(window, "confirm").mockImplementation(() => { desloca += 101 * 1000; return true; });
    render(<PergunteAIA />);
    await espera();
    await perguntar("Por que a liquidez caiu?");
    await waitFor(() => expect(confirmacoes()).toHaveLength(1));
    expect(n).toBe(3);
    expect(confirmacoes()[0][2]).toMatchObject({ chave: "chave-3" });
  });

  it("409 (prévia vencida): mostra a mensagem e oferece refazer, sem perder a pergunta", async () => {
    let vezes = 0;
    servidorDaPergunta(() => (++vezes === 1 ? ok({ message: "A prévia do custo venceu (vale 2 minutos)." }, 409) : respondeu()));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<PergunteAIA />);
    await espera();
    await perguntar("Onde o funil do cliente mais perde gente?");
    expect(await screen.findByText(/A prévia do custo venceu/)).toBeTruthy();
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Onde o funil do cliente mais perde gente?");
    fireEvent.click(screen.getByRole("button", { name: "Refazer a prévia do custo" }));
    await espera(); await espera();
    await waitFor(() => expect(confirmacoes()).toHaveLength(2));
    expect(confirmacoes()[1][2]).toMatchObject({ chave: "chave-3" });
    expect(await screen.findByText(/Resposta de teste/)).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ Match: E2, E8, E5, E1 */

const LISTA = (over: Record<string, unknown> = {}) => ({ demand_id: 90, titulo: "Pintura de teste", cliente: { id: 6, nome: "Cli Teste" }, status: "pendente", criada_em: agora, candidatos: 10, elegiveis: 5, sugeridos: 1, chamados: 1, responderam: 0, fecharam: 0, primeiros: [{ nome: "Pro Teste" }], ...over });
const DETALHE = (over: Record<string, unknown> = {}, pedido: Record<string, unknown> = {}) => ({
  pedido: { id: 90, titulo: "Pintura de teste", resumo: "Pintar a sala", status: "pendente", profissoes: ["Pintor"], cliente: { id: 6, nome: "Cli Teste" }, criado_em: agora, ...pedido },
  estimativa: null, config_versao: 1, candidatos: 10, elegiveis: 5, criada_em: agora,
  sugeridos: [{ posicao: 1, profissional: { id: 50, nome: "Pro Teste", profissao: "Pintor" }, mostrado: 92, calculado: 92, ia: { selo: true, bonus: 3, base: 89, aderencia: 3, encaixe_obra: 3 } }],
  liberacoes: [],
  ...over,
});
const abrirEvento = async (r: { container: HTMLElement }, titulo = "Pintura de teste") => {
  fireEvent.click(botao(r.container, "Eventos de match"));
  await espera();
  fireEvent.click(botao(r.container, titulo));
  await espera(); await espera();
};

describe("E2: Match mostra o resultado das ações", () => {
  it("tirar selo com 409 mostra a mensagem da API e o formulário continua aberto", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 1, listas: [LISTA()] };
    respostas["GET /admin/algoritmo/listas/90"] = DETALHE();
    respostas["GET /admin/algoritmo/elegiveis"] = { profissionais: [] };
    respostas["POST /admin/algoritmo/pares/90/50/tirar-selo"] = { __status: 409, body: { message: "O selo deste par já foi tirado." } };
    const r = await abrir("Match");
    await abrirEvento(r);
    fireEvent.click(botao(r.container, "Entregues"));
    await espera();
    fireEvent.click(botao(r.container, "Tirar selo"));
    await espera();
    fireEvent.input(r.container.querySelector('input[aria-label="Motivo"]') as Element, { target: { value: "selo errado no teste" } });
    await espera();
    fireEvent.click(botao(r.container, "Aplicar"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim"));
    await espera(); await espera();
    expect(chamadas("POST", "/admin/algoritmo/pares/90/50/tirar-selo")).toHaveLength(1);
    expect(r.container.textContent).toContain("O selo deste par já foi tirado.");
    expect(r.container.textContent).toContain("Não deu para tirar o selo");
    expect((r.container.querySelector('input[aria-label="Motivo"]') as HTMLInputElement).value).toBe("selo errado no teste");
    semPagamento();
  });

  it("tirar bônus que deu certo avisa na tela", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 1, listas: [LISTA()] };
    respostas["GET /admin/algoritmo/listas/90"] = DETALHE();
    respostas["GET /admin/algoritmo/elegiveis"] = { profissionais: [] };
    const r = await abrir("Match");
    await abrirEvento(r);
    fireEvent.click(botao(r.container, "Entregues"));
    await espera();
    fireEvent.click(botao(r.container, "Tirar bônus"));
    await espera();
    fireEvent.input(r.container.querySelector('input[aria-label="Motivo"]') as Element, { target: { value: "bônus sem motivo" } });
    await espera();
    fireEvent.click(botao(r.container, "Aplicar"));
    await espera();
    fireEvent.click(botao(r.container, "Tem certeza? Sim"));
    await espera(); await espera();
    expect(chamadas("POST", "/admin/algoritmo/pares/90/50/tirar-bonus")).toHaveLength(1);
    expect(r.container.textContent).toContain("Pronto: bônus da IA tirado de Pro Teste neste pedido.");
    expect(r.container.querySelector('input[aria-label="Motivo"]')).toBeNull();
  });

  it("\"Liberar\" só aparece em pedido pendente", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 1, listas: [LISTA({ status: "em andamento" })] };
    respostas["GET /admin/algoritmo/listas/90"] = DETALHE({}, { status: "em andamento" });
    respostas["GET /admin/algoritmo/elegiveis"] = { profissionais: [] };
    const r = await abrir("Match");
    await abrirEvento(r);
    fireEvent.click(botao(r.container, "Entregues"));
    await espera();
    expect(r.container.textContent).toContain("Pro Teste");
    expect(r.container.textContent).not.toContain("Liberar pedido para o profissional");
  });
});

describe("E8: estimativa do pedido no Match", () => {
  it("{ valor: 1200 } mostra R$ 1.200, não \"sem estimativa\"", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 1, listas: [LISTA()] };
    respostas["GET /admin/algoritmo/listas/90"] = DETALHE({ estimativa: { valor: 1200 } });
    respostas["GET /admin/algoritmo/elegiveis"] = { profissionais: [] };
    const r = await abrir("Match");
    await abrirEvento(r);
    expect(r.container.textContent).toMatch(/R\$\s1\.200/);
    expect(r.container.textContent).not.toContain("sem estimativa");
  });

  it("com SINAPI, orçamento do cliente e confiança, mostra tudo ao lado do valor", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 1, listas: [LISTA()] };
    respostas["GET /admin/algoritmo/listas/90"] = DETALHE({ estimativa: { valor: 1200, valor_sinapi: 1000, orcamento_cliente: 1500, regra: "sinapi", confianca: "media", metragem: { min: 20, max: 30 }, dias: 3 } });
    respostas["GET /admin/algoritmo/elegiveis"] = { profissionais: [] };
    const r = await abrir("Match");
    await abrirEvento(r);
    expect(r.container.textContent).toMatch(/R\$\s1\.200 · SINAPI R\$\s1\.000 · orçamento do cliente R\$\s1\.500 · confiança média/);
  });
});

describe("E5 e E1: números e erros do Match", () => {
  it("as porcentagens dizem que são dos N mais recentes quando a página não traz tudo", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { total: 45, listas: [LISTA(), LISTA({ demand_id: 91, titulo: "Piso de teste", sugeridos: 0, chamados: 0 }), LISTA({ demand_id: 92, titulo: "Forro de teste", responderam: 1 })] };
    const r = await abrir("Match");
    fireEvent.click(botao(r.container, "Eventos de match"));
    await espera();
    const t = r.container.textContent || "";
    expect(t).toContain("45");
    expect(t).toContain("67% nos 3 mais recentes");
    expect(t).not.toContain("% dos pedidos");
  });

  it("erro ao ler os eventos mostra \"Não deu para ler\" no lugar da lista vazia", async () => {
    respostas["GET /admin/algoritmo/listas?pagina=1"] = { __status: 500, body: { message: "Falha de leitura de teste" } };
    const r = await abrir("Match");
    fireEvent.click(botao(r.container, "Eventos de match"));
    await espera();
    expect(r.container.textContent).toContain("Não deu para ler: Falha de leitura de teste");
    expect(r.container.textContent).not.toContain("Matches feitos");
  });

  it("erro ao ler a calibração (Kirios) não vira \"Sem dados ainda\"", async () => {
    respostas["GET /admin/analise/kirios?dias=90"] = { __status: 500, body: { message: "Kirios fora do ar no teste" } };
    const r = await abrir("Match");
    await waitFor(() => expect(r.container.textContent).toContain("Não deu para ler: Kirios fora do ar no teste"));
    expect(r.container.textContent).not.toContain("Sem dados ainda: nenhum cartão");
  });
});

describe("E5: contador de erros do Sistema", () => {
  it("abertos = novos (de todos) + total dos investigando, não a página 1", async () => {
    const pagina = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, origem: "app", tipo: "erro", mensagem: "falha " + i, rota: "/x", ocorrencias: 1, status: i < 25 ? "novo" : i < 28 ? "investigando" : "resolvido", ultima_em: agora }));
    respostas["GET /admin/erros?pagina=1"] = { total: 80, novos: 40, pagina: 1, erros: pagina };
    respostas["GET /admin/erros?status=investigando&pagina=1"] = { total: 7, novos: 40, pagina: 1, erros: pagina.filter((x) => x.status === "investigando") };
    const r = await abrir("Sistema");
    await espera();
    const sec = Array.from(r.container.querySelectorAll("button")).find((b) => b.querySelector("span")?.textContent === "Auditoria de erros") as HTMLElement;
    await waitFor(() => expect(sec.textContent).toBe("Auditoria de erros47"));
  });
});
