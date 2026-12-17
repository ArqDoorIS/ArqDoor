/**
 * Todo campo de senha tem o olho (17/12/2026, pedido do Vitor, spec 2026-12-olho-na-senha).
 *
 * A regra: `type="password"` só existe dentro de `components/ui/password-input.tsx`. Campo de senha
 * novo usa o `PasswordInput` (ou o `InputSecreto`, para estilo próprio), e o painel novo liga o
 * tipo do campo à lógica da tela. Antes, cada tela tinha a sua cópia do olho, e a de redefinir a
 * senha, a de assinar e a do perfil não tinham nenhuma.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InputSecreto, PasswordInput } from "@/components/ui/password-input";
import { TelaDC } from "@/features/admin/remake/dc/runtime";
import { carregarTela, registro } from "@/features/admin/remake/registro";

vi.mock("@/lib/queryClient", () => ({ apiRequest: vi.fn(), API_BASE_URL: "https://api.test" }));

const SRC = join(__dirname, "..");
const O_COMPONENTE = join("components", "ui", "password-input.tsx");

const arquivos = (pasta: string): string[] =>
  readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return nome === "tests" ? [] : arquivos(caminho);
    return /\.(tsx?|html)$/.test(nome) ? [caminho] : [];
  });

afterEach(cleanup);

describe("a regra", () => {
  it('nenhum type="password" fora do componente do olho', () => {
    const fora = arquivos(SRC)
      .filter((a) => relative(SRC, a) !== O_COMPONENTE)
      .filter((a) => /type\s*=\s*["']password["']/.test(readFileSync(a, "utf-8")))
      .map((a) => relative(SRC, a));
    // Campo de senha novo: use PasswordInput ou InputSecreto (components/ui/password-input.tsx).
    expect(fora).toEqual([]);
  });
});

describe("o olho", () => {
  it("começa fechado, mostra e esconde de novo", () => {
    render(<PasswordInput aria-label="Senha" defaultValue="segredo" />);
    const campo = screen.getByLabelText("Senha") as HTMLInputElement;
    expect(campo.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(campo.type).toBe("text");
    expect(campo.value).toBe("segredo");

    fireEvent.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(campo.type).toBe("password");
  });

  it("é um botão que não envia o formulário", () => {
    const enviar = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <form onSubmit={enviar}>
        <PasswordInput aria-label="Senha" />
      </form>
    );
    const olho = screen.getByRole("button", { name: "Mostrar senha" });
    expect(olho.getAttribute("type")).toBe("button");
    fireEvent.click(olho);
    expect(enviar).not.toHaveBeenCalled();
  });

  it("com a senha à mostra, o teclado do celular não muda maiúscula nem corrige", () => {
    render(<PasswordInput aria-label="Senha" />);
    fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    const campo = screen.getByLabelText("Senha");
    expect(campo.getAttribute("autocapitalize")).toBe("none");
    expect(campo.getAttribute("autocorrect")).toBe("off");
    expect(campo.getAttribute("spellcheck")).toBe("false");
  });

  it("no campo de estilo próprio, o mesmo olho, com o nome do que esconde", () => {
    render(<InputSecreto aria-label="Chave" oQue="chave" className="meu-campo" />);
    const campo = screen.getByLabelText("Chave") as HTMLInputElement;
    expect(campo.className).toBe("meu-campo");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar chave" }));
    expect(campo.type).toBe("text");
  });
});

describe("as telas", () => {
  it("redefinir a senha: os dois campos com olho", async () => {
    // O link do e-mail traz token e id; sem eles a tela mostra "link inválido".
    window.history.pushState(null, "", "/nova-senha?token=abc&id=1");
    const { default: ResetPasswordPage } = await import("@/pages/ResetPasswordPage");
    render(<ResetPasswordPage />);
    window.history.pushState(null, "", "/");
    expect(screen.getAllByRole("button", { name: "Mostrar senha" })).toHaveLength(2);
  });

  it("entrada do painel: o olho mostra e esconde a senha", async () => {
    await carregarTela("Entrada");
    render(<TelaDC nome="Entrada" registro={registro} props={{}} />);
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

    const campo = screen.getByLabelText("Senha") as HTMLInputElement;
    expect(campo.type).toBe("password");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" })); });
    expect((screen.getByLabelText("Senha") as HTMLInputElement).type).toBe("text");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Ocultar senha" })); });
    expect((screen.getByLabelText("Senha") as HTMLInputElement).type).toBe("password");
  });
});
