import { describe, expect, it } from "vitest";
import { repasseAtrasado } from "@/features/admin/components/vitrine/FilaDaVitrine";

// prazo do repasse (Rafael, 18/12/2026 18h39): confirmado_em mais 2 dias úteis
describe("repasse atrasado na fila", () => {
  const agora = new Date("2026-12-23T10:00:00-03:00");
  it("confirmado com o prazo vencido: atrasado", () => {
    expect(repasseAtrasado({ status: "confirmado", repasse_previsto_ate: "2026-12-22T18:00:00.000Z" }, agora)).toBe(true);
  });
  it("confirmado dentro do prazo, sem prazo ou fora de confirmado: não", () => {
    expect(repasseAtrasado({ status: "confirmado", repasse_previsto_ate: "2026-12-23T18:00:00.000Z" }, agora)).toBe(false);
    expect(repasseAtrasado({ status: "confirmado", repasse_previsto_ate: null }, agora)).toBe(false);
    expect(repasseAtrasado({ status: "em_liberacao", repasse_previsto_ate: "2026-12-20T18:00:00.000Z" }, agora)).toBe(false);
  });
});
