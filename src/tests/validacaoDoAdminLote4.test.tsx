/**
 * Validação do painel admin, lote 4 (16/12/2026): sobras do painel antigo e do protótipo que
 * apareciam no uso real. Vitor: "não quero por exemplo essa opção de abrir painel antigo".
 * Só interceptação e nomes de teste. Nenhuma chamada vai para rota de pagamento.
 */
import { render, fireEvent, cleanup, act, screen, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo, painel, type PedidoDoAntigo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));
const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });
const agora = new Date().toISOString();

let respostas: Record<string, unknown> = {};
const abrirAntigoOriginal = painel.abrirAntigo;
let abrirAntigo: ReturnType<typeof vi.fn<(p: PedidoDoAntigo) => void>>;
beforeEach(() => {
  esquecerTudo();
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
  painel.membro = { id: 1, role: "owner", nome: "Dona Teste", email: "dona@teste.local" };
  abrirAntigo = vi.fn<(p: PedidoDoAntigo) => void>();
  painel.abrirAntigo = abrirAntigo;
});
afterEach(() => {
  cleanup();
  window.location.hash = "";
  window.history.pushState(null, "", "/admin");
  painel.abrirAntigo = abrirAntigoOriginal;
  painel.membro = null;
  vi.restoreAllMocks();
});
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const texto = () => document.body.textContent || "";
const abrir = async (nome: string, props: Record<string, unknown> = {}) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={props} />);
  await espera(); await espera();
  return r;
};
const clicar = async (el: Element) => { await act(async () => { fireEvent.click(el); }); await espera(); };
const botao = (t: string | RegExp) =>
  Array.from(document.querySelectorAll("button")).find((b) => (typeof t === "string" ? b.textContent?.trim() === t : t.test(b.textContent || ""))) as HTMLElement | undefined;
const revisor = () => { painel.membro = { id: 2, role: "reviewer", nome: "Revisor Teste", email: "rev@teste.local" }; };

/* ------------------------------------------------------------------ menu da conta e sino */

describe("menu da conta e sino", () => {
  it("o menu da conta só tem Sair: nada de painel antigo nem item sem backend", async () => {
    await abrir("Topbar");
    // o botão do ambiente também abre um menu: o da conta é o que tem o nome
    await clicar(Array.from(document.querySelectorAll('button[aria-haspopup="menu"]')).find((b) => b.textContent?.includes("Dona Teste"))!);
    const itens = within(screen.getByRole("menu", { name: "Conta" })).getAllByRole("menuitem").map((b) => b.textContent?.trim());
    expect(itens).toEqual(["Sair"]);
    expect(texto()).not.toMatch(/painel antigo|Customizar perfil|falta backend/i);
  });

  it("o dono tem o sino; o revisor não vê um sino que não faz nada", async () => {
    await abrir("Topbar");
    expect(screen.getByRole("button", { name: /Notificações/ })).toBeInTheDocument();
    cleanup(); esquecerTudo(); revisor();
    await abrir("Topbar");
    expect(screen.queryByRole("button", { name: /Notificações/ })).not.toBeInTheDocument();
  });

  it("a barra de cima dos quadros não fala em painel antigo", () => {
    const fonte = readFileSync(join(__dirname, "../features/admin/remake/PainelRemake.tsx"), "utf-8");
    expect(fonte).toContain("<span>Mais nesta tela:</span>");
    expect(fonte).not.toContain("Do painel antigo, pelas mesmas rotas");
  });
});

/* ------------------------------------------------------------------ Mandar mensagem */

describe("Mandar mensagem abre o Atendimento", () => {
  it.each([["Perfil", 50], ["Cliente", 51]])("%s: abre a conversa da ArqDoor com a pessoa", async (tela, id) => {
    await abrir(tela, { id: String(id) });
    const b = botao("Mandar mensagem");
    expect(b).toBeTruthy();
    expect(b!.getAttribute("title")).toBe("Abre a conversa da ArqDoor com a pessoa");
    await clicar(b!);
    expect(abrirAntigo).toHaveBeenCalledWith({ tipo: "atendimento", userId: id });
    expect(texto()).not.toMatch(/painel antigo|não está ligado/i);
  });
});

/* ------------------------------------------------------------------ Problemas: reclamação */

describe("Problemas: a reclamação de fase se decide nas ações do contrato", () => {
  const RECLAMACAO = {
    id: 9, ticket_id: 77, situacao: "com_a_arqdoor", texto: "A fase não ficou como combinado.", created_at: agora,
    cliente: { id: 51, nome: "Cliente Teste" }, profissional: { id: 50, nome: "Profissional Teste" }, fase: { titulo: "Fase 1", valor: 1000 },
  };
  const abrirCaso = async () => {
    respostas["GET /admin/reclamacoes"] = { data: [RECLAMACAO] };
    respostas["GET /admin/denuncias?todas=1"] = { denuncias: [] };
    await abrir("Pessoas");
    const atalho = Array.from(document.querySelectorAll("nav button, nav a")).find((b) => /Problemas/.test(b.textContent || "")) as HTMLElement;
    expect(atalho).toBeTruthy();
    await clicar(atalho);
    const caso = botao(/Reclamação na fase Fase 1/);
    expect(caso).toBeTruthy();
    await clicar(caso!);
  };

  it("o caso explica onde decidir e não oferece uma decisão que não pode ser tomada aqui", async () => {
    await abrirCaso();
    expect(texto()).toContain("A decisão desta reclamação fica nas ações do contrato: envolve reembolso.");
    expect(texto()).toContain("reclamações de fase, nas ações do contrato (envolvem reembolso)");
    expect(texto()).not.toMatch(/painel antigo|ainda vão ser detalhados|formato provisório/i);
    const decisao = screen.getByText("Decisão").closest("section") as HTMLElement;
    expect(decisao.style.display).toBe("none");
  });

  it("Abrir contrato abre o quadro das ações do contrato da reclamação", async () => {
    await abrirCaso();
    await clicar(botao(/Abrir contrato/)!);
    expect(abrirAntigo).toHaveBeenCalledWith({ tipo: "contrato", donoId: 51, contratoId: 77 });
  });
});

/* ------------------------------------------------------------------ Sistema: PostHog */

describe("Sistema: a chave do PostHog se troca na Análise", () => {
  it("Liberar alteração abre a Análise, sem mandar para o painel antigo", async () => {
    respostas["GET /admin/analise/posthog"] = { ligado: true, projeto_id: "4242", host: "https://us.posthog.com" };
    await abrir("Sistema");
    for (const b of Array.from(document.querySelectorAll("nav button, nav a")) as HTMLElement[]) {
      if (texto().includes("Leitura do PostHog pelo painel")) break;
      await clicar(b);
    }
    const titulo = screen.getByText("Leitura do PostHog pelo painel");
    let cartao = titulo.parentElement as HTMLElement;
    while (cartao && !within(cartao).queryByRole("button", { name: "Liberar alteração" })) cartao = cartao.parentElement as HTMLElement;
    expect(within(cartao).getByText("Configurada (guardada cifrada no servidor)")).toBeInTheDocument();
    await clicar(within(cartao).getByRole("button", { name: "Liberar alteração" }));
    expect(abrirAntigo).toHaveBeenCalledWith({ tipo: "analise" });
    expect(texto()).toContain('A chave do PostHog se troca na Análise, no botão "Ligar o PostHog".');
    expect(texto()).not.toMatch(/painel antigo|fora do painel novo/i);
  });
});

/* ------------------------------------------------------------------ Perfil do profissional */

describe("Perfil: nada de falta backend", () => {
  it("Habilitação e Impulsionamento não mostram controles sem rota", async () => {
    await abrir("Perfil", { id: "50" });
    for (const aba of Array.from(document.querySelectorAll('[role="tab"]')) as HTMLElement[]) {
      await clicar(aba);
      expect(texto()).not.toMatch(/falta backend|painel antigo|sem API/i);
    }
    expect(screen.queryByRole("switch", { name: "Segue o padrão do sistema" })).not.toBeInTheDocument();
    expect(texto()).not.toContain("Extra por contrato");
    expect(botao("+ Novo extra")).toBeUndefined();
  });

  it("o cartão Onde ele atende fica sem a caixa vazia do mapa", async () => {
    await abrir("Perfil", { id: "50" });
    for (const aba of Array.from(document.querySelectorAll('[role="tab"]')) as HTMLElement[]) await clicar(aba);
    expect(document.querySelector('[aria-label="O que mostrar no mapa"]')).toBeNull();
    // a caixa do mapa (MapaBase) só dizia "sem API"
    expect(Array.from(document.querySelectorAll("span")).filter((x) => x.textContent?.trim() === "sem API")).toHaveLength(0);
  });
});

/* ------------------------------------------------------------------ Visão geral */

describe("Visão geral", () => {
  it("o dono não vê mais o quadro do mapa sem API", async () => {
    await abrir("Main");
    expect(screen.getByText("Calendário")).toBeInTheDocument();
    expect(texto()).not.toMatch(/sem API/);
    expect(screen.queryByRole("heading", { name: "Mapa" })).not.toBeInTheDocument();
  });

  it("o revisor vê só o que é dele: nada de quadros que diziam só o dono", async () => {
    revisor();
    await abrir("Main");
    expect(screen.getByText("Ações rápidas")).toBeInTheDocument();
    for (const t of ["Calendário", "Funil", "Caminhos da plataforma", "Perfis online", "Mapa"]) {
      expect(screen.queryByRole("heading", { name: new RegExp("^" + t) })).not.toBeInTheDocument();
    }
    expect(texto()).not.toMatch(/só para o dono|Só o dono vê/);
  });

  it("nas urgências, o revisor não vê o Adicionar travado", async () => {
    revisor();
    await abrir("Main");
    await clicar(botao("Ver urgências")!);
    const add = botao("+ Adicionar urgência");
    expect(add === undefined || add.style.display === "none").toBe(true);
  });
});

/* ------------------------------------------------------------------ Pessoas do revisor */

describe("Pessoas do revisor", () => {
  it("o subtítulo fala do que ele faz e as abas Quadro e Lista não aparecem", async () => {
    revisor();
    respostas["GET /admin/documents*"] = { data: [], total: 0 };
    await abrir("Pessoas");
    expect(texto()).toContain("Documentos enviados para verificação. Abra um para ver e decidir.");
    expect(texto()).not.toContain("ver e alterar tudo da pessoa");
    const abas = document.querySelector('[aria-label="Visões de pessoas"]') as HTMLElement;
    expect(abas.style.display).toBe("none");
  });
});

/* ------------------------------------------------------------------ Match e login */

describe("Match e login", () => {
  it("o detalhe real do pedido não mostra intenção, local nem resumo da IA inventados", () => {
    const dados = readFileSync(join(__dirname, "../features/admin/remake/dados/match.ts"), "utf-8");
    const modelo = readFileSync(join(__dirname, "../features/admin/remake/telas/Match.tpl.html"), "utf-8");
    expect(dados).toContain("verIntencao: false, verLocal: false, verResumoIA: false");
    expect(dados).not.toMatch(/falta backend|"sem API"/);
    expect(modelo).toMatch(/<sc-if value="\{\{mt\.verIntencao\}\}"[^>]*><span[^>]*>.*Intenção \(IA\)/);
    expect(modelo).toMatch(/<sc-if value="\{\{mt\.verLocal\}\}"[^>]*>\s*<div[^>]*>\s*<div[^>]*>\s*<span[^>]*>.*Local da obra/);
    expect(modelo).toMatch(/<sc-if value="\{\{mt\.verResumoIA\}\}"[^>]*>\s*<section[^>]*>[\s\S]{0,900}Resumo da IA/);
  });

  it("o login não tem o passo de rascunho 'na versão final'", () => {
    const modelo = readFileSync(join(__dirname, "../features/admin/remake/telas/Entrada.tpl.html"), "utf-8");
    expect(modelo).not.toMatch(/versão final|passoDentro/);
  });
});

/* ------------------------------------------------------------------ trava */

describe("trava: o painel não fala mais em painel antigo nem em falta de backend", () => {
  // texto de tela (string do código fora de comentário e texto dos modelos); o mapa de exemplo (MapaBase) fica de fora
  const RAIZ = join(__dirname, "../features/admin/remake");
  const PROIBIDO = /painel antigo|falta backend|sem API|Do painel antigo/i;
  const arquivos = ["PainelRemake.tsx", "AcoesDoPainelAntigo.tsx", "ponte.ts"]
    .concat(readdirSync(join(RAIZ, "telas")).filter((f) => f !== "MapaBase.tpl.html").map((f) => "telas/" + f))
    .concat(readdirSync(join(RAIZ, "dados")).map((f) => "dados/" + f));
  it("nenhum texto de tela com essas expressões", () => {
    const achados: string[] = [];
    for (const f of arquivos) {
      const fonte = readFileSync(join(RAIZ, f), "utf-8");
      if (f.endsWith(".html")) {
        const visivel = fonte.replace(/<[^>]+>/g, "\n") + "\n" + (fonte.match(/(title|placeholder|aria-label)="[^"]*"/g) || []).join("\n");
        visivel.split("\n").forEach((l) => { if (PROIBIDO.test(l)) achados.push(f + ": " + l.trim()); });
        continue;
      }
      const semComentario = fonte.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
      for (const m of Array.from(semComentario.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}\n]{6,})</g))) {
        const s = m[1] ?? m[2] ?? m[3] ?? m[4] ?? "";
        if (PROIBIDO.test(s)) achados.push(f + ": " + s.slice(0, 120));
      }
    }
    expect(achados).toEqual([]);
  });
});
