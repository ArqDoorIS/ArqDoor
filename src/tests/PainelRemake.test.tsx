import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DCLogic, TelaDC, lerModelo, type Registro } from "@/features/admin/remake/dc/runtime";
import { rotaBloqueada } from "@/features/admin/remake/ponte";
import { enderecoDoPainel } from "@/features/admin/remake/PainelRemake";

class Contador extends DCLogic {
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { n: 0 };
  }
  renderVals() {
    const n = Number(this.state.n);
    return {
      n,
      itens: [{ nome: "a" }, { nome: "b" }],
      mais: () => this.setState({ n: n + 1 }),
      estilo: "color: red; font-size: 12px",
      par: n % 2 === 0,
    };
  }
}

const MODELO = `<div style="{{estilo}}"><button onClick="{{mais}}">mais</button><span>valor {{n}}</span>
<sc-for list="{{itens}}" as="i" hint-placeholder-count="2"><em>{{i.nome}}</em></sc-for>
<sc-if value="{{par}}" hint-placeholder-val="{{ false }}"><strong>par</strong></sc-if>
<select value="{{n}}"><sc-for list="{{itens}}" as="o"><option value="{{o.nome}}">{{o.nome}}</option></sc-for></select></div>`;

describe("motor das telas do remake", () => {
  it("lê o modelo sem mover sc-for de dentro de select", () => {
    const nos = lerModelo(MODELO);
    const div = nos[0] as { t: "el"; filhos: { t: string; tag?: string; filhos?: { tag?: string }[] }[] };
    const select = div.filhos.find((f) => f.tag === "select");
    expect(select?.filhos?.[0]?.tag).toBe("sc-for");
  });

  it("desenha valores, listas, condições e redesenha no setState", () => {
    const registro: Registro = { Contador: { modelo: lerModelo(MODELO), Classe: Contador as unknown as typeof DCLogic, props: {} } };
    render(<TelaDC nome="Contador" registro={registro} />);
    expect(screen.getByText("valor 0")).toBeTruthy();
    expect(screen.getAllByText("a").length).toBeGreaterThan(0);
    expect(screen.getByText("par")).toBeTruthy();
    fireEvent.click(screen.getByText("mais"));
    expect(screen.getByText("valor 1")).toBeTruthy();
    expect(screen.queryByText("par")).toBeNull();
  });
});

describe("ponte do remake", () => {
  it("recusa só o que o painel antigo não faz e deixa as ações do antigo, registro de repasse incluído", () => {
    // pagar repasse fica fora do painel novo; a contestação de visita é decidida no card de Disputas,
    // porque desde 07/12/2026 ela não mexe mais na Pagar.me (cancelar só deixa o estorno pendente)
    expect(rotaBloqueada("POST", "/admin/transfers/12/pay")).toBeTruthy();
    expect(rotaBloqueada("POST", "/admin/steps/4/repasse")).toBeNull();
    expect(rotaBloqueada("POST", "/admin/reclamacoes/3/repasse-feito")).toBeNull();
    expect(rotaBloqueada("POST", "/admin/visit-transfers/3/pay")).toBeTruthy();
    expect(rotaBloqueada("DELETE", "/admin/contracts/9")).toBeTruthy();
    expect(rotaBloqueada("POST", "/admin/visit-disputes/3/resolve")).toBeNull();
    expect(rotaBloqueada("POST", "/admin/reclamacoes/3/decidir")).toBeNull();
    expect(rotaBloqueada("POST", "/admin/steps/4/status")).toBeNull();
    expect(rotaBloqueada("GET", "/admin/visit-disputes")).toBeNull();
  });

  it("traduz os links do protótipo para o endereço do painel", () => {
    window.history.pushState(null, "", "/admin");
    expect(enderecoDoPainel("Pessoas.dc.html#aba=conversas")).toBe("/admin?tela=pessoas#aba=conversas");
    expect(enderecoDoPainel("Perfil.dc.html?id=12")).toBe("/admin?id=12&tela=perfil");
    expect(enderecoDoPainel("https://wa.me/5511900000001")).toBeNull();
  });
});
