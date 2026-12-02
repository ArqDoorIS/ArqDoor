import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { FalaComNegrito, partesDoNegrito } from "@/features/admin/components/FalaComNegrito";

describe("FalaComNegrito (conversas com a IA no painel)", () => {
  it("desenha o **negrito** sem os asteriscos", () => {
    const { container } = render(<div><FalaComNegrito texto={"O perfil serve para isso.\n\nPara começar: **quais serviços você faz?**"} /></div>);
    expect(container.textContent).toBe("O perfil serve para isso.\n\nPara começar: quais serviços você faz?");
    expect(container.querySelector("strong")?.textContent).toBe("quais serviços você faz?");
  });
  it("asterisco solto ou vazio fica como está", () => {
    expect(partesDoNegrito("2 * 3 = 6")).toEqual([{ negrito: false, texto: "2 * 3 = 6" }]);
    expect(partesDoNegrito("****")).toEqual([{ negrito: false, texto: "****" }]);
    expect(partesDoNegrito("**a\nb**").every((p) => !p.negrito)).toBe(true);
  });
});
