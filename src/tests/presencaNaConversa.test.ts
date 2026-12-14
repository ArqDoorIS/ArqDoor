/**
 * "Ativo ha X" do site (spec 2026-12-presenca-na-conversa): as mesmas faixas do app.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { textoDoUltimoAcesso, presencaMudou, semeadoDeConversas, _getEstado, _resetarEstado } from "@/lib/presenca";

const agora = new Date(2026, 11, 14, 15, 0, 0).getTime();
const MIN = 60_000;
const antes = (ms: number) => new Date(agora - ms).toISOString();
const em = (dia: number, hora: number, minuto = 0) => new Date(2026, 11, dia, hora, minuto).toISOString();

beforeEach(() => _resetarEstado());

describe("textoDoUltimoAcesso", () => {
  it("minutos e horas", () => {
    expect(textoDoUltimoAcesso(antes(30_000), agora)).toBe("Ativo há 1 min");
    expect(textoDoUltimoAcesso(antes(20 * MIN), agora)).toBe("Ativo há 20 min");
    expect(textoDoUltimoAcesso(antes(60 * MIN), agora)).toBe("Ativo há 1 h");
    expect(textoDoUltimoAcesso(antes(23 * 60 * MIN + 59 * MIN), agora)).toBe("Ativo há 23 h");
  });

  it("ontem e dias pelo calendario; 7 dias ou mais, nada", () => {
    expect(textoDoUltimoAcesso(em(13, 10), agora)).toBe("Ativo ontem");
    expect(textoDoUltimoAcesso(em(12, 20), agora)).toBe("Ativo há 2 dias");
    expect(textoDoUltimoAcesso(em(8, 9), agora)).toBe("Ativo há 6 dias");
    expect(textoDoUltimoAcesso(em(7, 23, 59), agora)).toBeNull();
  });

  it("sem registro, data invalida ou relogio adiantado", () => {
    expect(textoDoUltimoAcesso(null, agora)).toBeNull();
    expect(textoDoUltimoAcesso("não é data", agora)).toBeNull();
    expect(textoDoUltimoAcesso(new Date(agora + 3 * MIN).toISOString(), agora)).toBe("Ativo há 1 min");
  });
});

describe("store com ultimo acesso", () => {
  it("a lista e o aviso ao vivo levam o ultimo acesso", () => {
    semeadoDeConversas([
      { otherUser: { id: 10, online: false, is_active: true, ultimo_acesso: "2026-12-14T14:37:00.000Z" } },
    ]);
    expect(_getEstado().usuarios.get(10)?.ultimoAcesso).toBe("2026-12-14T14:37:00.000Z");
    presencaMudou({ user_id: 10, online: true, disponivel: true, ultimo_acesso: null });
    expect(_getEstado().usuarios.get(10)?.ultimoAcesso).toBeNull();
    // API antiga, sem o campo
    presencaMudou({ user_id: 10, online: false, disponivel: true });
    expect(_getEstado().usuarios.get(10)?.ultimoAcesso).toBeNull();
  });
});
