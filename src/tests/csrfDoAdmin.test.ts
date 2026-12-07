// O backend passou a exigir o X-CSRF-Token em todas as rotas de escrita do
// /admin. Os dois painéis chamam essas rotas pelo apiRequest (o painel novo
// pela ponte). Este teste garante que o cabeçalho sai em toda escrita, com o
// token que o login guarda no sessionStorage, e não sai nas leituras.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/queryClient";

const ROTAS_DE_ESCRITA: Array<[string, string]> = [
  ["POST", "/admin/documents/1/review"],
  ["PATCH", "/admin/users/1/profile"],
  ["POST", "/admin/message"],
  ["DELETE", "/admin/contracts/1"],
  ["POST", "/admin/transfers/1/pay"],
  ["PUT", "/admin/platform-settings"],
  ["POST", "/admin/analise/pessoas/1/analisar"],
  ["POST", "/admin/analise/lote"],
  ["PUT", "/admin/analise/posthog"],
  ["POST", "/admin/analise/perguntar"],
  ["POST", "/admin/referrals/1/mark-paid"],
  ["POST", "/admin/users/1/verify"],
  ["POST", "/admin/steps/1/status"],
  ["POST", "/admin/reclamacoes/1/decidir"],
  ["POST", "/admin/reclamacoes/1/reembolso-feito"],
  ["POST", "/admin/reclamacoes/1/repasse-feito"],
  ["POST", "/admin/reclamacoes/1/encerrar-contrato"],
  ["POST", "/admin/users/1/suspend"],
  ["DELETE", "/admin/users/1"],
  ["POST", "/admin/maintenance/send-phone-reminders"],
];

describe("apiRequest manda o X-CSRF-Token nas escritas do admin", () => {
  const fetchFalso = vi.fn();

  beforeEach(() => {
    fetchFalso.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchFalso);
    sessionStorage.setItem("csrf_token", "csrf-de-teste");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.removeItem("csrf_token");
  });

  it.each(ROTAS_DE_ESCRITA)("%s %s leva o cabeçalho", async (metodo, caminho) => {
    await apiRequest(metodo, caminho, metodo === "DELETE" ? undefined : { a: 1 });
    const [, init] = fetchFalso.mock.calls[0];
    expect(init.method).toBe(metodo);
    expect(init.headers["X-CSRF-Token"]).toBe("csrf-de-teste");
    expect(init.credentials).toBe("include");
  });

  it("método em minúsculas também leva o cabeçalho", async () => {
    await apiRequest("post", "/admin/message", { a: 1 });
    expect(fetchFalso.mock.calls[0][1].headers["X-CSRF-Token"]).toBe("csrf-de-teste");
  });

  it("leitura não manda o cabeçalho", async () => {
    await apiRequest("GET", "/admin/users/1/profile");
    expect(fetchFalso.mock.calls[0][1].headers["X-CSRF-Token"]).toBeUndefined();
  });
});
