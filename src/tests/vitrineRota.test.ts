/**
 * Endereço da Vitrine (17/12/2026): só o formato <nome>-<código> abre a Vitrine. Se uma rota
 * nova do site casar com o formato, este teste falha (plano do CTO, seção 4A).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ehPaginaDaVitrine, ehPedidoDaVitrine, enderecoDaVitrine } from "@/features/vitrine/rota";

describe("endereço da Vitrine", () => {
  it("reconhece nome-código, com o nome do perfil inteiro (até 6 palavras) e o link antigo", () => {
    expect(enderecoDaVitrine("/adilson-souza-gz4jr5")).toBe("adilson-souza-gz4jr5");
    expect(enderecoDaVitrine("/adilson-gz4jr5")).toBe("adilson-gz4jr5");
    expect(enderecoDaVitrine("/maria-da-conceicao-silva-santos-gz4jr5")).toBe("maria-da-conceicao-silva-santos-gz4jr5");
    expect(enderecoDaVitrine("/ana-beatriz-maria-de-souza-lima-gz4jr5")).toBe("ana-beatriz-maria-de-souza-lima-gz4jr5");
    expect(enderecoDaVitrine("/aa-bb-cc-dd-ee-ff-gg-gz4jr5")).toBeNull();
    expect(enderecoDaVitrine("/adilson-7k2m9x")).toBe("adilson-7k2m9x");
    expect(enderecoDaVitrine("/adilson-eletricista-7k2m9x")).toBe("adilson-eletricista-7k2m9x");
    expect(enderecoDaVitrine("/Adilson-7K2M9X/")).toBe("adilson-7k2m9x");
  });

  it("recusa código sem número, sem letra ou com caractere fora do alfabeto", () => {
    expect(enderecoDaVitrine("/adilson-abcdef")).toBeNull();
    expect(enderecoDaVitrine("/adilson-234567")).toBeNull();
    expect(enderecoDaVitrine("/adilson-7k2m0x")).toBeNull();
    expect(enderecoDaVitrine("/adilson-7k2m1x")).toBeNull();
  });

  it("nenhuma rota do site casa com o formato", () => {
    const app = readFileSync(join(__dirname, "..", "App.tsx"), "utf8");
    const rotas = Array.from(app.matchAll(/path="([^"]+)"/g)).map((m) => m[1]);
    expect(rotas.length).toBeGreaterThan(10);
    const fixas = ["/termos-de-uso", "/excluir-conta", "/nova-senha", "/pedido-convite", "/perfil-profissional", "/pesquisa-clientes", "/pesquisa-profissionais", "/baixar", "/pedir", "/questionario"];
    for (const r of [...rotas, ...fixas]) {
      const base = r.split("/:")[0];
      expect(enderecoDaVitrine(base), base).toBeNull();
    }
  });

  it("acompanhamento do pedido", () => {
    expect(ehPedidoDaVitrine("/vitrine/pedido/ab12cd34ef56")).toBe(true);
    expect(ehPaginaDaVitrine("/vitrine/pedido/ab12cd34ef56")).toBe(true);
    expect(ehPedidoDaVitrine("/pedido-da-vitrine/ab12cd34ef56")).toBe(true);
    expect(ehPaginaDaVitrine("/home")).toBe(false);
  });
});
