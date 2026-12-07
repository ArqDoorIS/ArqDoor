/**
 * Caça a dado inventado no Perfil e no Cliente (Rafael, 07/12/2026). Com todas as rotas
 * respondendo vazio, nenhuma aba pode mostrar data, valor em reais, nome ou número que só
 * existia no protótipo: tudo o que aparece tem de vir do servidor. Só interceptação, sem dado real.
 */
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { esquecerTudo } from "@/features/admin/remake/ponte";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

/** Só o cadastro responde (conta de teste, sem datas); o resto vem vazio. */
const cadastro = (tipo: string) => ({ data: { account: { id: 5, name: "Conta Teste", type: tipo }, provider: {}, location: {} } });

/** Texto visível: pula o que está com display none. */
function visivel(el: Element): string {
  const s = (el as HTMLElement).style;
  if (s && s.display === "none") return "";
  let t = "";
  el.childNodes.forEach((n) => { t += n.nodeType === 3 ? n.textContent + " " : n.nodeType === 1 ? visivel(n as Element) : ""; });
  return t;
}

/** O que não pode aparecer sem dado do servidor. */
const PROIBIDO: [string, RegExp][] = [
  ["data dd/mm", /\b\d{2}\/\d{2}\b/],
  ["valor em reais", /R\$\s?(?!0\b|0,00)\d/],
  ["nome do protótipo", /Diego Ramos|Rita Gomes|Jandira|Vila Mariana|Samsung|iPhone|Muro de 12|Reforma do banheiro|Contrapiso|Calçada e rampa|Pintura da fachada|Troca de fiação/],
  ["contagem do protótipo", /\b\d+ matchs\b|média de posição|9 no total|\b11 km\b/],
];

const tirarRegras = (t: string) => t
  // regras fixas da plataforma, não dado de pessoa
  .replace(/piso de R\$ ?25|teto de R\$ ?1\.500|piso R\$ ?25/g, "");

beforeEach(() => {
  esquecerTudo();
  window.history.pushState(null, "", "/admin");
  apiRequestMock.mockReset();
});
afterEach(() => cleanup());

describe.each([
  ["Perfil", "prestador", ["Resumo", "Habilitação", "Pedidos e contratos", "Repasses", "Conversas", "Impulsionamento", "Denúncias e punições", "Dados e Histórico"]],
  ["Cliente", "contratante", ["Resumo", "Pedidos", "Propostas e contratos", "Pagamentos", "Conversas", "Denúncias e punições", "Dados e Histórico"]],
])("%s sem dado inventado", (nome, tipo, abas) => {
  it.each(abas)("aba %s", async (aba) => {
    apiRequestMock.mockImplementation(async (_m: string, caminho: string) => ({
      ok: true, status: 200, json: async () => (caminho.startsWith("/admin/users/5/profile") ? cadastro(tipo) : {}),
    }));
    await carregarTela(nome);
    const { container } = render(<TelaDC nome={nome} registro={registro} props={{ id: 5 }} />);
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    const botao = Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.trim() === aba);
    expect(botao, "aba " + aba).toBeTruthy();
    fireEvent.click(botao!);
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    const texto = tirarRegras(visivel(container));
    const achados = PROIBIDO.flatMap(([o, re]) => {
      const g = new RegExp(re.source, "g");
      return Array.from(texto.matchAll(g)).map((m) => o + ": …" + texto.slice(Math.max(0, m.index! - 50), m.index! + 50).replace(/\s+/g, " ") + "…");
    });
    expect(achados).toEqual([]);
  });
});
