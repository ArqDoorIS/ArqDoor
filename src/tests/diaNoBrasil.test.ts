import { describe, expect, it } from "vitest";
import { dia, diaMes, diaNoBrasil } from "@/features/convite/web/dados";

describe("datas do convite no dia de Brasília (01/12/2026)", () => {
  it("momento gravado às 22h de 30/11 em Brasília fica 30/11", () => {
    expect(diaNoBrasil("2026-12-01T01:00:00.000Z")).toBe("2026-11-30");
    expect(dia("2026-12-01T01:00:00.000Z")).toBe("30/11/2026");
    expect(diaMes("2026-12-01T01:00:00.000Z")).toBe("30 de nov");
  });
  it("dia combinado fica como está", () => {
    expect(dia("2026-12-07")).toBe("07/12/2026");
    expect(dia("2026-12-07T00:00:00.000Z")).toBe("07/12/2026");
  });
});
