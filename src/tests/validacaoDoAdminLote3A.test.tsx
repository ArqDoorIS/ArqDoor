/**
 * Validação do painel admin, lote 3 (frente A): teto de IA por conta com 0 (B9), Haiku com piso de
 * Sonnet (B10), status do SINAPI (B12), dispositivos da equipe para o dono (B13), rótulos de Caminhos
 * (B14), Perfis vazio (B15), reticências do PostHog (B16), textos do Kirios (B18), projeto do
 * PostHog nos links (B19) e a prévia da conversa no modo demonstração (B20).
 * Só interceptação e nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, waitFor, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { AdminAiAjustesSection } from "@/features/admin/components/AdminAiAjustesSection";
import { AdminAnaliseSection } from "@/features/admin/components/AdminAnaliseSection";
import { AbaCaminhos, janelaDaFaixa, janelaDoBloco } from "@/features/admin/components/analise/Caminhos";
import { AbaPerfis } from "@/features/admin/components/analise/Perfis";
import { AbaKirios } from "@/features/admin/components/analise/Kirios";
import * as comum from "@/features/admin/components/analise/comum";
import type { Caminhos } from "@/features/admin/components/analise/tipos";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });
const agora = new Date().toISOString();

let respostas: Record<string, unknown> = {};
beforeEach(() => {
  esquecerTudo();
  // a configuração do PostHog fica guardada no módulo; o código antigo não tinha o que esquecer
  (comum as { esquecerConfigPH?: () => void }).esquecerConfigPH?.();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  respostas = {};
  apiRequestMock.mockImplementation(async (metodo: string, caminho: string) => {
    const k = metodo + " " + caminho;
    if (k in respostas) return ok(respostas[k]);
    const prefixo = Object.keys(respostas).find((x) => x.endsWith("*") && k.startsWith(x.slice(0, -1)));
    if (prefixo) return ok(respostas[prefixo]);
    if (metodo === "GET") return ok({});
    return ok({ success: true });
  });
});
afterEach(() => { cleanup(); window.location.hash = ""; window.history.pushState(null, "", "/admin"); vi.restoreAllMocks(); });
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const texto = () => document.body.textContent || "";
const botoesCom = (raiz: HTMLElement, t: string) => Array.from(raiz.querySelectorAll("button")).filter((b) => b.textContent?.includes(t)) as HTMLElement[];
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
const digitar = (el: Element, valor: string) => fireEvent.input(el, { target: { value: valor } });

/* ------------------------------------------------------------------ IA (B9, B10) */

const hojeISO = new Date().toISOString().slice(0, 10);
const PAINEL = { painel: {
  dias: 30, hoje: hojeISO,
  conversas: { total: 1, com_resultado: 1, por_tipo: {}, por_dia: {}, por_hora_hoje: [] },
  pessoas_por_tipo: {},
  teste: { conversas: 0, custo_usd: 0, hoje: 0, mensagens_hoje: 0, criaram_conta: 0, limite_mensagens_dia: 600, ligado_no_painel: false, forcado_desligado: false, ativo: false },
  padroes: { cliente: { dia: 1, mes: 10 }, profissional: { dia: 2, mes: 20 } },
  contas: [{ id: 50, nome: "Profissional Teste", tipo: "profissional", gasto_dia: 0.3, gasto_mes: 4, individual: null }],
} };
const fichaDaProposta = (modelo: string | null) => ({ ajustes: [{ tipo: "proposta", nome: "Proposta com IA (profissional)", onde: "Monta a proposta", padrao: "INSTRUÇÕES DO CÓDIGO", piso_sonnet: true,
  padroes: { esforco: "high", max_tokens: 16000, teto_diario_usd: null, max_rodadas: 6 },
  ajuste: { ligada: true, instrucoes: null, extra: null, exemplos: null, modelo, esforco: null, max_tokens: null, limite_por_hora: null, teto_diario_usd: null, max_rodadas: null }, historico: [] }] });
const servidorDaIA = (modelo: string | null = null) => {
  respostas["GET /admin/ai-uso*"] = { uso: { dias: 30, tipos: [], por_dia: [], por_dia_tipo: {} } };
  respostas["GET /admin/ai-painel*"] = PAINEL;
  respostas["GET /admin/ai-settings/ajustes"] = fichaDaProposta(modelo);
  respostas["GET /admin/ai-conversas*"] = { total: 0, conversas: [] };
};

describe("B9: teto de IA por conta aceita 0 (a IA da conta fica parada), como a API", () => {
  it("padrão por tipo de conta: 0 grava; acima de 1.000 dólares é recusado com o motivo", async () => {
    servidorDaIA();
    window.location.hash = "aba=ajustes";
    const r = await abrir("IA");
    await waitFor(() => expect(texto()).toContain("Limite padrão"));
    expect(texto()).toContain("0 deixa a IA parada para esse tipo de conta");
    const [clienteDia] = Array.from(r.container.querySelectorAll('input[aria-label="Gasto máximo por dia"]'));
    digitar(clienteDia, "1500");
    await espera();
    expect(texto()).toContain("Valor inválido: de 0 a 1.000 dólares");
    digitar(clienteDia, "0");
    await espera();
    expect(texto()).not.toContain("Valor inválido");
    fireEvent.click(botoesCom(r.container, "Confirmar alteração")[0]);
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-tetos-por-conta", expect.objectContaining({ cliente: { dia: 0, mes: 10 }, profissional: { dia: 2, mes: 20 } }));
    semPagamento();
  });

  it("teto próprio de uma pessoa: 0 no dia e no mês grava", async () => {
    servidorDaIA();
    window.location.hash = "aba=ajustes";
    const r = await abrir("IA");
    await waitFor(() => expect(texto()).toContain("Profissional Teste"));
    fireEvent.click(botoesCom(r.container, "Profissional Teste")[0]);
    await espera();
    fireEvent.click(r.container.querySelector('button[aria-label="Limite próprio"]') as Element);
    await espera();
    expect(texto()).toContain("0 deixa a IA desta conta parada");
    const dia = Array.from(r.container.querySelectorAll('input[aria-label="Gasto máximo por dia"]')).slice(-1)[0];
    const mes = Array.from(r.container.querySelectorAll('input[aria-label="Gasto máximo por mês"]')).slice(-1)[0];
    digitar(dia, "0"); digitar(mes, "0,00");
    await espera();
    expect(texto()).not.toContain("Valor inválido");
    fireEvent.click(botoesCom(r.container, "Confirmar alteração").slice(-1)[0]);
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-conta/50/teto", expect.objectContaining({ dia_usd: 0, mes_usd: 0 }));
  });
});

describe("B10: Haiku numa IA com piso de Sonnet não é trocado em silêncio", () => {
  it("a ficha mostra o modelo que vale e a configuração recusa Haiku com o motivo", async () => {
    servidorDaIA("claude-haiku-5-5");
    window.location.hash = "aba=diretrizes";
    const r = await abrir("IA");
    await waitFor(() => expect(texto()).toContain("Proposta com IA"));
    expect(texto()).toContain("Sonnet 5.5 (Haiku não vale nesta IA)");
    fireEvent.click(botoesCom(r.container, "Proposta com IA")[0]);
    await espera();
    const ficha = screen.getByRole("dialog", { name: "Diretriz da IA" });
    // modelo e esforço ficam na Visão geral da ficha, que abre primeiro
    expect(texto()).toContain("Esta IA não usa Haiku: o mínimo dela é Sonnet");
    expect(texto()).toContain("não vale nesta IA: vira Sonnet");
    const opcao = (grupo: string, rotulo: string) => Array.from(ficha.querySelectorAll(`[role="group"][aria-label="${grupo}"] button`)).find((b) => b.textContent?.startsWith(rotulo)) as HTMLElement;
    // muda outra coisa com Haiku ainda escolhido: não grava
    fireEvent.click(opcao("Esforço", "Médio"));
    await espera();
    for (const b of botoesCom(ficha, "Confirmar alteração")) fireEvent.click(b);
    await espera();
    expect(chamadas("PUT", "/admin/ai-settings/ajustes/proposta")).toHaveLength(0);
    // com Sonnet, grava
    fireEvent.click(opcao("Modelo", "Sonnet"));
    await espera();
    expect(texto()).not.toContain("Esta IA não usa Haiku");
    for (const b of botoesCom(ficha, "Confirmar alteração")) fireEvent.click(b);
    await espera(); await espera();
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/ai-settings/ajustes/proposta", expect.objectContaining({ modelo: "claude-sonnet-5-5" }));
  });

  it("no quadro antigo, Haiku numa IA com piso de Sonnet mostra o aviso", async () => {
    respostas["GET /admin/ai-settings/ajustes"] = fichaDaProposta("claude-haiku-5-5");
    render(<AdminAiAjustesSection />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Esta IA não usa Haiku: o mínimo dela é Sonnet");
  });
});

/* ------------------------------------------------------------------ Sistema (B12, B13) */

describe("B12: status do SINAPI com o nome que a API manda", () => {
  it("\"reprovada\" aparece como checagem que não passou, não como arquivo que não deu para ler", async () => {
    respostas["GET /admin/sinapi"] = { ativa: null, versoes: [
      { id: 9, mes_referencia: "2026-11-01", status: "reprovada", enviado_em: agora, enviado_por: "Equipe Teste", composicoes: 4800 },
      { id: 8, mes_referencia: "2026-10-01", status: "erro", enviado_em: agora, enviado_por: "Equipe Teste", composicoes: 0 },
    ] };
    window.location.hash = "sec=documentos";
    await abrir("Sistema");
    await waitFor(() => expect(texto()).toContain("11/2026"));
    expect(texto()).toContain("Checagem não passou");
    expect(texto().split("Não deu para ler").length - 1).toBe(1);
  });
});

// B13 (Vitor, 15/12/2026: "pode deixar o dono ver os aparelhos da equipe"): o Sistema (só do dono)
// lê os aparelhos de toda a equipe; revogar continua só o próprio.
describe("B13: o dono vê os aparelhos da equipe e revoga só os seus", () => {
  it("lista os aparelhos de cada membro, e só os do dono logado têm Revogar", async () => {
    respostas["GET /admin/devices/equipe"] = { data: [
      { id: 4, label: "Navegador do dono", ip: "10.0.0.1", last_seen_at: agora, created_at: agora, meu: true, membro: { id: 1, papel: "owner", nome: "Dono Teste", ativo: true } },
      { id: 5, label: "Celular do revisor", ip: "10.0.0.2", last_seen_at: agora, created_at: agora, meu: false, membro: { id: 2, papel: "reviewer", nome: "Revisora Teste", ativo: true } },
    ] };
    window.location.hash = "sec=dispositivos";
    const r = await abrir("Sistema");
    await waitFor(() => expect(texto()).toContain("Celular do revisor"));
    expect(texto()).toContain("Navegador do dono");
    expect(texto()).toContain("Dispositivos da equipe");
    expect(texto()).toContain("Revisora Teste (revisor)");
    expect(texto()).toContain("Você revoga só os seus");
    expect(chamadas("GET", "/admin/devices")).toHaveLength(0);
    // um botão de revogar por aparelho do dono; nenhum no do revisor
    expect(botoesCom(r.container, "Revogar").length).toBe(1);
  });
});

/* ------------------------------------------------------------------ Análise (B14, B15, B16, B18, B19) */

const MAPA: Caminhos = {
  papel: "profissional", dias: 30, total: 7, etapas: ["Como chegou o pedido", "Resultado"], alvos: ["fechou"], rotulo_alvo: "fechar",
  nos: { convite: { coluna: 0, nome: "Cliente convidou" }, fechou: { coluna: 1, nome: "Fechou" }, perdeu: { coluna: 1, nome: "Cliente recusou", parou: true } },
  liga: [["convite", "fechou", 3], ["convite", "perdeu", 4]], sub: {}, voltas: {}, detalhes: { fechou: { tempo: "2 dias desde a etapa anterior (mediana)" } },
  pessoas_no: {}, pessoas_liga: {}, pessoas: {},
} as unknown as Caminhos;

describe("B14: rótulos de Caminhos dizem o que o número conta", () => {
  it("o total do profissional é de profissionais e o do depois de fechar é de clientes", async () => {
    respostas["GET /admin/analise/caminhos?papel=cliente&dias=30"] = { ...MAPA, papel: "cliente", total: 9 };
    respostas["GET /admin/analise/caminhos?papel=profissional&dias=30"] = MAPA;
    respostas["GET /admin/analise/caminhos?papel=pos&dias=30"] = { ...MAPA, papel: "pos", total: 5 };
    render(<AbaCaminhos dias={30} abrir={() => {}} investigar={() => {}} />);
    await waitFor(() => expect(texto()).toContain("5 clientes com contrato pago"));
    fireEvent.click(screen.getByRole("button", { name: /Profissional/ }));
    await waitFor(() => expect(texto()).toContain("7 profissionais que receberam pedido"));
    expect(texto()).not.toMatch(/pedidos que chegaram a eles|contratos pagos/);
  });

  it("o tempo é o de chegar ao bloco (desde a etapa anterior), não o tempo dentro dele", () => {
    render(<>{janelaDoBloco(MAPA, "fechou", () => {})!.corpo}{janelaDaFaixa(MAPA, 0, () => {})!.corpo}</>);
    expect(texto()).toContain("Tempo para chegar aqui");
    expect(texto()).toContain("Tempo para chegar ao próximo");
    expect(texto()).toContain("até Fechou");
    expect(texto()).not.toMatch(/Tempo nesta etapa|Tempo no bloco seguinte/);
  });
});

describe("B15: Perfis sem ninguém analisado diz que não há", () => {
  it("as categorias com 0 pessoas não viram cartões vazios", async () => {
    respostas["GET /admin/analise/perfis?papel=cliente"] = { papel: "cliente", media_geral_fecha_pct: null, categorias: [
      { id: "decidido_com_pressa", n: 0, chance_media_pct: null, fecham_pct: null, valor_tipico: null, tracos_comuns: [], origens: [], acao_mais_comum: null, pessoas: [] },
      { id: "indeciso", n: 0, chance_media_pct: null, fecham_pct: null, valor_tipico: null, tracos_comuns: [], origens: [], acao_mais_comum: null, pessoas: [] },
    ] };
    render(<AbaPerfis abrir={() => {}} investigar={() => {}} />);
    expect(await screen.findByText(/Ninguém analisado ainda/)).toBeInTheDocument();
    expect(texto()).not.toContain("Decidido com pressa");
  });
});

describe("B16: PostHog sem reticências em dobro", () => {
  it("a chave aparece com as reticências que o servidor já manda, uma vez só", async () => {
    respostas["GET /admin/analise/posthog"] = { ligado: true, projeto_id: "4242", host: "https://us.posthog.com", chave_final: "…abcd" };
    render(<AdminAnaliseSection />);
    fireEvent.click(await screen.findByRole("button", { name: "Ligar o PostHog" }));
    await waitFor(() => expect(texto()).toContain("ligado (chave …abcd)"));
    expect(texto()).not.toMatch(/……|\.\.\.…/);
  });
});

describe("B18: Kirios lê os números do servidor", () => {
  it("versão, simulação, mínimo de contratos e semanas vêm dos dados", async () => {
    respostas["GET /admin/analise/kirios?dias=90"] = {
      dias: 90,
      versao: { nome: "Kirios Beta 2", ligado: true, fonte_do_match: "misto", fase: "arranque", contratos_reais: 10, minimo_para_selecao: 150, transicao_em: 900, simulacao: { auc_arranque: 0.7, auc_com_dado_real: 0.81 } },
      acerto: { cartoes: 20, contratos: 3, auc: 0.6, auc_dentro_do_pedido: null, intervalo: null, sem_dado: null },
      calibracao: [], funil_por_faixa: [], posicao: [],
      mercado: { pedidos: 4, liquidez_48h_pct: null, ofertas_por_pedido: null, pedidos_sem_oferta: 0, retomadas: null, profissionais_ativos: 2, profissionais_sem_oferta_pct: null, concentracao_top10_pct: null, sairam: null },
      sinais: [], registro: [],
      semanas: [{ inicio: "2026-11-23", cartoes: 1, contratos: 0, auc: null }, { inicio: "2026-11-30", cartoes: 2, contratos: 1, auc: null }, { inicio: "2026-12-07", cartoes: 3, contratos: 0, auc: null }],
    };
    render(<AbaKirios />);
    await waitFor(() => expect(texto()).toContain("versão Beta 2"));
    expect(texto()).toContain("Na simulação, a versão Beta 2 teve 0,70 de acerto geral no arranque e 0,81 com ~900 contratos reais.");
    expect(texto()).toContain("só depois de 150 contratos reais");
    expect(texto()).toContain("(últimas 3)");
    expect(texto()).not.toMatch(/Alpha 1\.1|0,75|0,78|~700|100 contratos reais|últimas 12/);
  });
});

describe("B19: o link do PostHog usa o projeto da configuração", () => {
  it("projeto e endereço vêm de GET /admin/analise/posthog, lido uma vez", async () => {
    respostas["GET /admin/analise/posthog"] = { ligado: true, projeto_id: "4242", host: "https://eu.posthog.com/" };
    render(<><comum.EtiquetaPH id={5} /><comum.EtiquetaPH id={6} leve /></>);
    await waitFor(() => expect(screen.getByText("PH #5").closest("a")).toHaveAttribute("href", "https://eu.posthog.com/project/4242/person/5"));
    expect(screen.getByText("PH #6").closest("a")).toHaveAttribute("href", "https://eu.posthog.com/project/4242/person/6");
    expect(chamadas("GET", "/admin/analise/posthog")).toHaveLength(1);
  });
});

/* ------------------------------------------------------------------ B20 */

describe("B20: conversas da IA no modo demonstração", () => {
  it("a prévia é a última fala, sem a função chamar a si mesma", async () => {
    window.history.pushState(null, "", "/admin?demo=dono");
    window.location.hash = "aba=conversas";
    await abrir("IA");
    await waitFor(() => expect(texto()).toContain("Visitante a71c e a IA"));
    expect(texto()).toContain("IA: Te mostro em 5 passos rápidos");
  });
});
