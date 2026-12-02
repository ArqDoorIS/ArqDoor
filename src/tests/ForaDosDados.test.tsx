/**
 * Painel: tirar dos dados e filtros de perfil (02/12/2026).
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));
vi.mock("@/lib/queryClient", () => ({ apiRequest: apiRequestMock, API_BASE_URL: "https://api.arqdoor.com" }));

import { TirarDosDados, PerfisDoFiltro } from "@/features/admin/components/ForaDosDados";
import { AdminFiltersModal } from "@/features/admin/components/AdminFiltersModal";
import { EMPTY_FILTERS } from "@/features/admin/constants";
import type { DashboardData } from "@/features/admin/types";

const resposta = (ok: boolean, body: unknown) => ({ ok, json: async () => body });

beforeEach(() => {
  apiRequestMock.mockReset();
  vi.restoreAllMocks();
});

describe("tirar dos dados", () => {
  it("pede confirmação, tira e avisa a lista (também em produção)", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    apiRequestMock.mockResolvedValue(resposta(true, { data: { is_excluded: true } }));
    const aoMudar = vi.fn();
    render(<TirarDosDados userId={7} nome="Ana" fora={false} aoMudar={aoMudar} />);
    fireEvent.click(screen.getByText("Tirar dos dados"));
    await waitFor(() => expect(aoMudar).toHaveBeenCalled());
    expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/users/7/fora-dos-dados", { fora: true });
  });

  it("sem confirmação não faz nada", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<TirarDosDados userId={7} nome="Ana" fora={false} />);
    fireEvent.click(screen.getByText("Tirar dos dados"));
    expect(apiRequestMock).not.toHaveBeenCalled();
  });

  it("voltar aos dados vai direto", async () => {
    apiRequestMock.mockResolvedValue(resposta(true, {}));
    render(<TirarDosDados userId={7} nome="Ana" fora />);
    fireEvent.click(screen.getByText("Voltar aos dados"));
    await waitFor(() => expect(apiRequestMock).toHaveBeenCalledWith("PUT", "/admin/users/7/fora-dos-dados", { fora: false }));
  });

  it("mostra o erro do servidor", async () => {
    apiRequestMock.mockResolvedValue(resposta(false, { message: "Usuário não encontrado" }));
    render(<TirarDosDados userId={7} nome="Ana" fora />);
    fireEvent.click(screen.getByText("Voltar aos dados"));
    await waitFor(() => expect(screen.getByText("Usuário não encontrado")).toBeTruthy());
  });
});

describe("perfis específicos", () => {
  it("busca por nome ou e-mail e escolhe", async () => {
    apiRequestMock.mockResolvedValue(resposta(true, { data: [{ id: 40, name: "Bruno Pintor", email: "bruno@x.com", type: "prestador" }] }));
    const aoMudar = vi.fn();
    render(<PerfisDoFiltro valor="" aoMudar={aoMudar} />);
    fireEvent.change(screen.getByLabelText("Buscar perfil"), { target: { value: "bru" } });
    await waitFor(() => expect(screen.getByText("Bruno Pintor")).toBeTruthy());
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/perfis/busca?q=bru");
    fireEvent.click(screen.getByText("Bruno Pintor"));
    expect(aoMudar).toHaveBeenCalledWith("40");
  });

  it("dá nome aos ids já aplicados", async () => {
    apiRequestMock.mockResolvedValue(resposta(true, { data: [{ id: 5, name: "Carla", email: "c@x.com", type: "contratante" }] }));
    render(<PerfisDoFiltro valor="5" aoMudar={() => {}} />);
    await waitFor(() => expect(screen.getByText("Carla")).toBeTruthy());
    expect(apiRequestMock).toHaveBeenCalledWith("GET", "/admin/perfis/busca?ids=5");
  });
});

describe("modal de filtros", () => {
  const dashboard = {
    summary: { totals: { excluded_accounts: 2, test_accounts: 3 } },
    filters: { options: { professions: [{ id: "pintor", label: "Pintor" }, { id: "pedreiro", label: "Pedreiro" }] } },
  } as unknown as DashboardData;

  const abrir = (activeTab: "dashboard" | "usuarios", onChange = vi.fn(), draft = EMPTY_FILTERS) =>
    render(
      <AdminFiltersModal
        open
        activeTab={activeTab}
        dashboard={dashboard}
        draftFilters={draft}
        onClose={() => {}}
        onReset={() => {}}
        onApply={() => {}}
        onChange={onChange}
      />
    );

  it("profissão em múltipla escolha, mostrar os tirados com contador e o modo das pessoas", () => {
    const onChange = vi.fn();
    abrir("dashboard", onChange, { ...EMPTY_FILTERS, professions: "pintor" });
    expect(screen.getByText(/2 contas tiradas e 3 de teste/)).toBeTruthy();
    fireEvent.click(screen.getByText("Pedreiro"));
    expect(onChange).toHaveBeenCalledWith("professions", "pintor,pedreiro");
    fireEvent.click(screen.getByText("Pintor"));
    expect(onChange).toHaveBeenCalledWith("professions", "");
    fireEvent.click(screen.getByLabelText("Mostrar os tirados dos dados"));
    expect(onChange).toHaveBeenCalledWith("showExcluded", "1");
    fireEvent.change(screen.getByLabelText("Modo dos perfis específicos"), { target: { value: "tirar" } });
    expect(onChange).toHaveBeenCalledWith("peopleMode", "tirar");
    expect(screen.getByLabelText("Perfil criado de")).toBeTruthy();
  });

  it("na aba Usuários a janela De/Até é a da criação do perfil", () => {
    abrir("usuarios");
    expect(screen.getByText("Perfil criado: de")).toBeTruthy();
    expect(screen.getByText(/já são a data de criação do perfil/)).toBeTruthy();
    expect(screen.queryByLabelText("Perfil criado de")).toBeNull();
  });
});
