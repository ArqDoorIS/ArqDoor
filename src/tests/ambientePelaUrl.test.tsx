/**
 * O ambiente do painel é o do endereço do site (15/12/2026, spec 2026-12-ambiente-pela-url).
 *
 * Antes havia um seletor "Produção | Staging" na entrada, no topo do painel novo e no cabeçalho do
 * antigo. No site de produção, "Staging" operava o banco de teste com arqdoor.com na barra; no site
 * do staging, "Produção" nem funcionava. Agora os três só mostram o ambiente, sem troca.
 */
import { render, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";
import { SeloDoAmbiente } from "@/features/admin/components/AmbienteDoPainel";

// o site do staging: compilado para api.staging.arqdoor.com
const { apiRequestMock, servidor } = vi.hoisted(() => ({ apiRequestMock: vi.fn(), servidor: { url: "https://api.staging.arqdoor.com" } }));
vi.mock("@/lib/queryClient", () => ({
  apiRequest: apiRequestMock,
  get API_BASE_URL() { return servidor.url; },
}));
const ok = (b: unknown) => ({ ok: true, status: 200, json: async () => b });

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation(async () => ok({}));
  servidor.url = "https://api.staging.arqdoor.com";
});
afterEach(() => cleanup());
const espera = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
const abrir = async (nome: string) => {
  await carregarTela(nome);
  const r = render(<TelaDC nome={nome} registro={registro} props={{}} />);
  await espera(); await espera();
  return r;
};
const textos = (raiz: HTMLElement) => Array.from(raiz.querySelectorAll("button")).map((b) => (b.textContent || "").trim());

describe("entrada do painel novo", () => {
  it("mostra o ambiente do endereço, sem botão para trocar", async () => {
    const r = await abrir("Entrada");
    expect(r.container.querySelector('[role="radiogroup"]')).toBeNull();
    expect(r.container.querySelector('[role="radio"]')).toBeNull();
    expect(textos(r.container)).not.toContain("Produção");
    expect(textos(r.container).some((t) => /Ir para Produção/.test(t))).toBe(false);
    const selo = r.container.querySelector('[data-testid="ambiente-da-entrada"]') as HTMLElement;
    expect(selo.textContent).toContain("Staging");
    expect(selo.textContent).toContain(window.location.host);
    // a faixa do staging continua
    expect(r.container.textContent).toContain("STAGING · dados de teste");
  });
});

describe("topo do painel novo", () => {
  it("o ambiente é um selo, não um menu", async () => {
    const r = await abrir("Topbar");
    expect(r.container.querySelector('[aria-label="Ambiente do painel"]')).toBeNull();
    expect(r.container.querySelector('[role="menu"][aria-label="Ambiente"]')).toBeNull();
    const selo = r.container.querySelector('[aria-label="Ambiente do painel: Staging"]') as HTMLElement;
    expect(selo.tagName).toBe("SPAN");
    expect(textos(r.container).some((t) => /^Staging$|^Produção$/.test(t))).toBe(false);
  });
});

describe("cabeçalho do painel antigo", () => {
  it("selo de staging ou de produção, sem botão", () => {
    const stg = render(<SeloDoAmbiente />);
    expect(stg.container.querySelector("button")).toBeNull();
    expect(stg.container.textContent).toContain("Staging");
    cleanup();
    servidor.url = "https://api.arqdoor.com";
    const prod = render(<SeloDoAmbiente />);
    expect(prod.container.querySelector("button")).toBeNull();
    expect(prod.container.textContent).toContain("Produção");
  });
});
