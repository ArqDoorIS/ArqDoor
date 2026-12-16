/**
 * Frente e verso do documento de identidade no painel (16/12/2026, spec 2026-12-documento-frente-e-verso).
 *
 * Perfil > Habilitação: o modal do documento mostra a frente e o verso lado a lado (com zoom) ou o
 * PDF, e Aprovar, Recusar e Pedir outro decidem o documento inteiro. O envio antigo, só com a
 * frente, mostra "Só frente" e, se já aprovado, abre só para Pedir outro.
 * Pessoas > Verificação (a fila do revisor): o mesmo visualizador, em vez de abrir um arquivo só
 * numa aba nova.
 *
 * Os "arquivos" são blobs de teste: nenhuma imagem de documento de verdade.
 */
import { render, fireEvent, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { esquecerTudo, painel } from "@/features/admin/remake/ponte";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { formatoDoDocumento, soltarArquivos } from "@/features/admin/remake/dados/arquivosDoDocumento";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.arqdoor.com" }));

const ok = (b: unknown, status = 200) => ({ ok: status < 400, status, json: async () => b });
const arquivo = (tipo: string) => ({ ok: true, status: 200, blob: async () => new Blob(["teste"], { type: tipo }), json: async () => ({}) });

let blobs = 0;
const membroAntes = painel.membro;
beforeEach(() => {
  esquecerTudo();
  soltarArquivos();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  blobs = 0;
  (URL as unknown as { createObjectURL: unknown }).createObjectURL = vi.fn(() => "blob:teste/" + ++blobs);
  (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = vi.fn();
});
afterEach(() => { painel.membro = membroAntes; });

const espera = (ms = 30) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const abrirTela = async (nome: string, props: Record<string, unknown> = {}) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={props} />);
  await espera(); await espera();
  return r;
};
const clicar = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); await act(async () => { fireEvent.click(el as HTMLElement); }); await espera(); await espera(); };
const botao = (t: string) => Array.from(document.querySelectorAll("button")).filter((b) => (b.textContent || "").replace(/\s+/g, " ").trim() === t).slice(-1)[0];
const dialogo = () => document.querySelector('[role="dialog"][aria-label="Documento"]') as HTMLElement;
const textoDo = (el: Element | null) => (el?.textContent || "").replace(/ /g, " ");

const doc = (o: Record<string, unknown>) => ({
  id: 41, type: "rg", label: "RG / CIN", status: "em_analise", created_at: "2026-12-16T10:00:00Z", rejection_reason: null,
  file_url: "/admin/documents/41/file", user: { id: 5, name: "Pro Teste", type: "prestador" }, ...o,
});
const FOTO = doc({
  tipo_de_identidade: "rg_cin", modo: "foto", envio_antigo: false, so_frente: false, completo: true,
  arquivos: [{ lado: "frente", url: "/admin/documents/41/file?lado=frente" }, { lado: "verso", url: "/admin/documents/41/file?lado=verso" }],
});
const PDF = doc({
  id: 42, type: "cnh", label: "CNH", tipo_de_identidade: "cnh", modo: "pdf", envio_antigo: false, so_frente: false, completo: true,
  file_url: "/admin/documents/42/file", arquivos: [{ lado: "pdf_unico", url: "/admin/documents/42/file?lado=pdf_unico" }],
});
const ANTIGO = doc({
  id: 43, status: "aprovado", tipo_de_identidade: "rg_cin", modo: null, envio_antigo: true, so_frente: true, completo: true,
  file_url: "/admin/documents/43/file", arquivos: [{ lado: "frente", url: "/admin/documents/43/file?lado=frente" }],
});

const servidor = (documentos: unknown[]) => apiRequestMock.mockImplementation(async (metodo: string, c: string) => {
  if (metodo === "POST") return ok({ success: true });
  if (c.startsWith("/admin/users/5/profile")) return ok({ data: { account: { id: 5, name: "Pro Teste", type: "prestador", suspended: false }, provider: {}, location: {} } });
  if (/\/file\?lado=(frente|verso)/.test(c)) return arquivo("image/jpeg");
  if (/\/file\?lado=pdf_unico/.test(c)) return arquivo("application/pdf");
  if (c.startsWith("/admin/documents")) return ok({ data: { documents: documentos } });
  return ok({});
});

const abrirHabilitacao = async (documentos: unknown[]) => {
  servidor(documentos);
  painel.membro = { id: 1, role: "owner", nome: "Dona Teste", email: "dona@teste.local" };
  const r = await abrirTela("Perfil", { id: 5 });
  await clicar(botao("Habilitação"));
  return r;
};

describe("formato do documento (o que a API manda)", () => {
  it("foto traz frente e verso; PDF traz o pdf_unico; antigo é Só frente", () => {
    expect(formatoDoDocumento(FOTO)).toMatchObject({ modo: "foto", qualDocumento: "RG / CIN", soFrente: false });
    expect(formatoDoDocumento(FOTO).arquivos.map((a) => a.lado)).toEqual(["frente", "verso"]);
    expect(formatoDoDocumento(PDF).arquivos).toEqual([{ lado: "pdf_unico", rota: "/admin/documents/42/file?lado=pdf_unico" }]);
    expect(formatoDoDocumento(ANTIGO)).toMatchObject({ modo: null, soFrente: true, envioAntigo: true });
  });
  it("API sem os campos novos: o file_url vira o arquivo único", () => {
    expect(formatoDoDocumento({ file_url: "/admin/documents/9/file" }).arquivos).toEqual([{ lado: "frente", rota: "/admin/documents/9/file" }]);
  });
});

describe("Perfil > Habilitação: modal do documento", () => {
  it("foto: frente e verso lado a lado, cada um baixado pela sua rota, com zoom", async () => {
    await abrirHabilitacao([FOTO]);
    await clicar(botao("Ver documento"));
    const d = dialogo();
    expect(textoDo(d)).toContain("RG / CIN · Foto, frente e verso");
    const imgs = Array.from(d.querySelectorAll("img"));
    expect(imgs.map((i) => i.getAttribute("alt"))).toEqual(["Frente do documento", "Verso do documento"]);
    expect(imgs.every((i) => /^blob:teste\//.test(i.getAttribute("src") || ""))).toBe(true);
    const rotas = apiRequestMock.mock.calls.map((c) => c[1]);
    expect(rotas).toEqual(expect.arrayContaining(["/admin/documents/41/file?lado=frente", "/admin/documents/41/file?lado=verso"]));
    // lado a lado: duas colunas
    expect((imgs[0].parentElement?.parentElement as HTMLElement).style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");

    await clicar(imgs[1]);
    const ampliada = document.querySelector('img[alt="Verso ampliada"]') as HTMLImageElement;
    expect(ampliada).toBeTruthy();
    expect(ampliada.style.cursor).toBe("zoom-in");
    await clicar(ampliada);
    expect((document.querySelector('img[alt="Verso ampliada"]') as HTMLImageElement).style.width).toBe("200%");
    await clicar(botao("Fechar"));
    expect(document.querySelector('img[alt="Verso ampliada"]')).toBeNull();
  });

  it("Aprovar decide o documento inteiro (o par), pela rota de sempre", async () => {
    await abrirHabilitacao([FOTO]);
    await clicar(botao("Ver documento"));
    await clicar(botao("Aprovar"));
    const posts = apiRequestMock.mock.calls.filter((c) => c[0] === "POST");
    expect(posts).toEqual([["POST", "/admin/documents/41/review", { aprovar: true, motivo: undefined }]]);
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });

  it("PDF: abre no visualizador dentro do modal", async () => {
    await abrirHabilitacao([PDF]);
    await clicar(botao("Ver documento"));
    const d = dialogo();
    expect(textoDo(d)).toContain("CNH · Arquivo PDF");
    const frame = d.querySelector("iframe");
    expect(frame?.getAttribute("title")).toBe("PDF do documento");
    expect(frame?.getAttribute("src")).toMatch(/^blob:teste\//);
    expect(d.querySelectorAll("img")).toHaveLength(0);
  });

  it("antigo só com a frente, já aprovado: selo Só frente e só o Pedir outro, com o motivo sugerido", async () => {
    await abrirHabilitacao([ANTIGO]);
    expect(textoDo(document.body)).toContain("Enviado · aprovado · Só frente");
    await clicar(botao("Ver documento"));
    const d = dialogo();
    expect(textoDo(d)).toContain("Só frente");
    expect(textoDo(d)).toContain("Aprovado");
    expect(Array.from(d.querySelectorAll("button")).map((b) => b.textContent?.trim())).not.toEqual(expect.arrayContaining(["Aprovar"]));
    expect(botao("Recusar")).toBeUndefined();
    await clicar(botao("Pedir outro"));
    expect((d.querySelector('textarea[aria-label="Motivo"]') as HTMLTextAreaElement).value).toBe("envie a frente e o verso do documento.");
    await clicar(botao("Sim, pedir outro"));
    const post = apiRequestMock.mock.calls.find((c) => c[0] === "POST");
    expect(post).toEqual(["POST", "/admin/documents/43/review", { aprovar: false, motivo: "Pedimos outro documento: envie a frente e o verso do documento." }]);
  });
});

describe("Pessoas > Verificação: o revisor vê o par", () => {
  it("o modal mostra frente e verso, em vez de abrir um arquivo só numa aba", async () => {
    servidor([FOTO]);
    painel.membro = { id: 2, role: "reviewer", nome: "Revisor Teste", email: "rev@teste.local" };
    const abrir = vi.spyOn(window, "open").mockImplementation(() => null);
    await abrirTela("Pessoas");
    const linha = Array.from(document.querySelectorAll("button")).find((e) => /Pro Teste/.test(e.textContent || "") && /RG \/ CIN/.test(e.textContent || ""));
    await clicar(linha);
    const d = dialogo();
    expect(Array.from(d.querySelectorAll("img")).map((i) => i.getAttribute("alt"))).toEqual(["Frente do documento", "Verso do documento"]);
    expect(textoDo(d)).not.toContain("Abrir PDF");
    expect(abrir).not.toHaveBeenCalled();
    abrir.mockRestore();
  });
});
