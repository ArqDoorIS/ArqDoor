import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { carregarTela, registro } from "@/features/admin/remake/registro";
import { TelaDC } from "@/features/admin/remake/dc/runtime";

describe("painel novo: carregamento das telas", () => {
  it("só registra a tela depois das telas que ela importa", async () => {
    const p = carregarTela("Mapa");
    expect(registro.Mapa).toBeUndefined();
    // No instante em que a tela aparece no registro, as importadas já têm de estar lá.
    let importadasJuntas = false;
    while (!registro.Mapa) {
      await new Promise((r) => setTimeout(r, 0));
      if (registro.Mapa) importadasJuntas = Boolean(registro.MapaBase && registro.Sidebar);
    }
    await p;
    expect(importadasJuntas).toBe(true);
  });

  it("tela pedida antes de chegar não mostra erro e aparece quando chega", async () => {
    expect(registro.Online).toBeUndefined();
    render(<TelaDC nome="Online" registro={registro} />);
    expect(screen.queryByText(/não encontrada|Não foi possível/)).toBeNull();
    await act(async () => { await carregarTela("Online"); });
    expect(registro.Online).toBeDefined();
    expect(document.querySelector('[aria-busy="true"]')).toBeNull();
    expect(screen.queryByText(/não encontrada|Não foi possível/)).toBeNull();
  });
});
