/**
 * Painel > Punições > Denúncias (01/12/2026): fila das denúncias de perfil, mudar a situação,
 * abrir o denunciado em "Aplicar punição", histórico da pessoa e o número para o menu.
 */
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { AdminPunicoesSection } from "@/features/admin/components/AdminPunicoesSection";
import { buscarDenunciasAbertas } from "@/features/admin/components/AdminDenuncias";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.test" }));

const ok = (body: unknown) => ({ ok: true, json: async () => body });

const TEXTO_LONGO = "Pediu para eu pagar a primeira parcela por Pix direto na conta dele, fora do app, dizendo que assim saía mais barato e mais rápido. Depois sumiu e não respondeu mais.";
const DENUNCIA = {
  id: 1, denunciante_id: 5, denunciado_id: 9, motivo: "pagamento_por_fora", motivo_rotulo: "Pediu para pagar por fora do app",
  texto: TEXTO_LONGO, tinha_contrato: false, situacao: "aberta", nota_interna: null, decidida_por: null, decidida_em: null,
  created_at: "2026-12-01T12:00:00Z", total_do_denunciado: 2,
  denunciante: { id: 5, name: "Ana Lima", email: "ana@x.com", type: "contratante" },
  denunciado: { id: 9, name: "Gil Souza", email: "gil@x.com", type: "prestador" },
};
const FECHADA = { ...DENUNCIA, id: 2, denunciante_id: 6, motivo: "sumiu", motivo_rotulo: "Não apareceu ou sumiu depois de combinar", texto: "Não veio na visita.", situacao: "resolvida", decidida_por: "rafael@arqdoor.com", decidida_em: "2026-12-01T13:00:00Z", denunciante: { id: 6, name: "Bia", email: "bia@x.com", type: "contratante" } };

beforeEach(() => {
  apiRequestMock.mockReset();
  apiRequestMock.mockImplementation((m: string, rota: string) => {
    if (rota === "/admin/denuncias") return Promise.resolve(ok({ success: true, denuncias: [DENUNCIA] }));
    if (rota === "/admin/denuncias?todas=1") return Promise.resolve(ok({ success: true, denuncias: [DENUNCIA, FECHADA] }));
    if (rota === "/admin/denuncias/abertas/total") return Promise.resolve(ok({ success: true, total: 0 }));
    if (rota === "/admin/users/9/denuncias") return Promise.resolve(ok({ success: true, denuncias: [DENUNCIA, FECHADA] }));
    if (/\/admin\/denuncias\/\d+\/situacao/.test(rota) && m === "POST") return Promise.resolve(ok({ success: true, denuncia: { ...DENUNCIA, situacao: "em_analise" } }));
    if (rota === "/admin/punicoes") return Promise.resolve(ok({ punicoes: [] }));
    if (rota === "/admin/users/9/punicoes") return Promise.resolve(ok({ punicoes: [] }));
    return Promise.resolve(ok({}));
  });
});

describe("Denúncias em Punições", () => {
  it("mostra a fila no topo com motivo, trecho, quem denunciou e quantas o perfil recebeu", async () => {
    render(<AdminPunicoesSection />);
    const linha = await screen.findByTestId("denuncia");
    expect(linha).toHaveTextContent("Gil Souza");
    expect(linha).toHaveTextContent("Aberta");
    expect(linha).toHaveTextContent("Pediu para pagar por fora do app");
    expect(linha).toHaveTextContent("2 denúncias");
    expect(linha).toHaveTextContent("denunciado por Ana Lima (ana@x.com)");
    expect(linha).not.toHaveTextContent("Depois sumiu");
    fireEvent.click(within(linha).getByRole("button", { name: "ler tudo" }));
    expect(linha).toHaveTextContent("Depois sumiu e não respondeu mais.");
  });

  it("muda a situação com a nota interna e o menu recebe o novo número", async () => {
    const contar = vi.fn();
    render(<AdminPunicoesSection aoContarDenuncias={contar} />);
    const linha = await screen.findByTestId("denuncia");
    fireEvent.change(within(linha).getByLabelText("Nota interna da denúncia"), { target: { value: " Pedi os prints " } });
    fireEvent.click(within(linha).getByRole("button", { name: "Em análise" }));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("POST", "/admin/denuncias/1/situacao", { situacao: "em_analise", nota_interna: "Pedi os prints" }));
    await waitFor(() => expect(contar).toHaveBeenCalledWith(0));
  });

  it("o nome do denunciado abre a pessoa em Aplicar punição, com as denúncias recebidas no histórico", async () => {
    render(<AdminPunicoesSection />);
    const linha = await screen.findByTestId("denuncia");
    fireEvent.click(within(linha).getByRole("button", { name: "Gil Souza" }));
    expect(screen.getByTestId("pessoa-escolhida")).toHaveTextContent("Gil Souza");
    expect(screen.getByTestId("pessoa-escolhida")).toHaveTextContent("Profissional");
    const recebidas = await screen.findByTestId("denuncias-da-pessoa");
    expect(within(recebidas).getAllByTestId("denuncia")).toHaveLength(2);
    expect(recebidas).toHaveTextContent("resolvida por rafael@arqdoor.com");
    expect(within(recebidas).getByRole("button", { name: "Reabrir" })).toBeInTheDocument();
  });

  it("mostra as fechadas só quando pedido", async () => {
    render(<AdminPunicoesSection />);
    await screen.findByTestId("denuncia");
    fireEvent.click(screen.getByLabelText("Mostrar também as fechadas"));
    await waitFor(() => expect(within(screen.getByTestId("fila-de-denuncias")).getAllByTestId("denuncia")).toHaveLength(2));
  });

  it("número de abertas para o selo; falha vira null", async () => {
    apiRequestMock.mockImplementation(() => Promise.resolve(ok({ success: true, total: 3 })));
    expect(await buscarDenunciasAbertas()).toBe(3);
    apiRequestMock.mockImplementation(() => Promise.reject(new Error("fora do ar")));
    expect(await buscarDenunciasAbertas()).toBeNull();
  });
});
