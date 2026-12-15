/**
 * Testes de renderizacao dos componentes de presenca
 * spec: 2026-10-presenca-no-chat
 *
 * Cobre:
 * - ConversationRow (dentro de ConversationsSidebar): quatro estados de presenca
 * - ConversationHeader: quatro estados de presenca + "digitando..."
 * - PresencaDot: online, disponivel, indisponivel
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConversationsSidebar } from "@/features/messages/components/ConversationsSidebar";
import { ConversationHeader } from "@/features/messages/components/ConversationHeader";
import { PresencaDot } from "@/components/PresencaDot";
import {
  semeadoDeConversas,
  conversaDigitando,
  conversaParou,
  _resetarEstado,
} from "@/lib/presenca";
import { Conversation } from "@/lib/Interfaces";

// ----------------------------------------------------------------
// Mock do store de presenca
// ----------------------------------------------------------------
// Nao mockamos o store; chamamos as funcoes de estado diretamente nos testes.
// Isso garante que o comportamento real esta sendo testado.

beforeEach(() => {
  _resetarEstado();
});

// ----------------------------------------------------------------
// Helper
// ----------------------------------------------------------------

function mkConv(
  id: number,
  userId: number,
  name: string,
  tipo: "prestador" | "contratante" = "prestador"
): Conversation {
  return {
    id,
    user1_id: 1,
    user2_id: userId,
    isNegotiation: false,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
    otherUser: {
      id: userId,
      name,
      email: "",
      type: tipo,
      is_active: true,
      online: false,
    },
    unreadCount: 0,
  };
}

function renderComQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

// ----------------------------------------------------------------
// PresencaDot
// ----------------------------------------------------------------

describe("PresencaDot", () => {
  it("renderiza bolinha verde forte para online", () => {
    const { container } = render(
      <PresencaDot presenca={{ online: true, disponivel: true, ultimoAcesso: null }} />
    );
    const dot = container.querySelector("[aria-hidden='true']");
    expect(dot).toBeTruthy();
    expect((dot as HTMLElement).style.backgroundColor).toBe("rgb(76, 175, 80)"); // #4caf50
  });

  // 2026-12-presenca-na-conversa (Vitor, 14/12): quem nao esta online tem bolinha cinza; o
  // verde apagado do "Disponivel" continua fora do chat
  it("renderiza bolinha cinza para quem esta disponivel mas nao online", () => {
    const { container } = render(
      <PresencaDot presenca={{ online: false, disponivel: true, ultimoAcesso: null }} />
    );
    const dot = container.querySelector("[data-presenca='offline']");
    expect(dot).toBeTruthy();
    expect((dot as HTMLElement).style.backgroundColor).toBe("rgb(163, 154, 146)"); // #A39A92
  });

  it("renderiza bolinha cinza para indisponivel", () => {
    const { container } = render(
      <PresencaDot presenca={{ online: false, disponivel: false, ultimoAcesso: null }} />
    );
    expect(container.querySelector("[data-presenca='offline']")).toBeTruthy();
  });
});

// ----------------------------------------------------------------
// ConversationHeader
// ----------------------------------------------------------------

describe("ConversationHeader - status label", () => {
  const baseProps = {
    canCreateProposal: false,
    canViewProfile: false,
    onOpenProposal: vi.fn(),
    onViewProfile: vi.fn(),
  };

  it("mostra 'Online' quando online=true", () => {
    const conv = mkConv(1, 10, "Bruno");
    semeadoDeConversas([{ ...conv, otherUser: { ...conv.otherUser, online: true, is_active: true } }]);

    renderComQuery(<ConversationHeader {...baseProps} conversation={conv} />);
    expect(screen.getByText("Online")).toBeTruthy();
  });

  it("mostra 'Ativo há X' para quem saiu, mesmo marcado como disponivel", () => {
    // relogio fixo: a API manda o minuto cheio e o site compara minuto com minuto
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 14, 15, 0, 30));
    const conv = mkConv(1, 10, "Bruno");
    const vinteMin = new Date(2026, 11, 14, 14, 40, 0).toISOString();
    semeadoDeConversas([{ ...conv, otherUser: { ...conv.otherUser, online: false, is_active: true, ultimo_acesso: vinteMin } }]);

    const { container } = renderComQuery(<ConversationHeader {...baseProps} conversation={conv} />);
    vi.useRealTimers();
    expect(screen.getByText("Ativo há 20 min")).toBeTruthy();
    expect(screen.queryByText("Disponível")).toBeNull();
    // bolinha cinza para quem nao esta online
    expect(container.querySelector("[data-presenca='offline']")).toBeTruthy();
    expect(container.querySelector("[data-presenca='online']")).toBeNull();
  });

  it("nao mostra 'Disponível' nem 'Indisponível' para quem saiu sem registro", () => {
    const conv = mkConv(1, 10, "Diego");
    semeadoDeConversas([{ ...conv, otherUser: { ...conv.otherUser, online: false, is_active: false } }]);

    renderComQuery(<ConversationHeader {...baseProps} conversation={conv} />);
    expect(screen.queryByText("Indisponível")).toBeNull();
    expect(screen.queryByText("Disponível")).toBeNull();
    expect(screen.queryByText(/Ativo/)).toBeNull();
  });

  it("mostra 'digitando...' quando o outro esta digitando (sobrepoe o status)", () => {
    const conv = mkConv(1, 10, "Bruno");
    semeadoDeConversas([{ ...conv, otherUser: { ...conv.otherUser, online: true, is_active: true } }]);
    conversaDigitando({ conversation_id: 1, user_id: 10 });

    renderComQuery(<ConversationHeader {...baseProps} conversation={conv} />);
    expect(screen.getByText("digitando...")).toBeTruthy();
    // Status nao deve aparecer enquanto digitando
    expect(screen.queryByText("Online")).toBeNull();
  });

  it("volta ao status normal quando digitando para", () => {
    const conv = mkConv(1, 10, "Bruno");
    semeadoDeConversas([{ ...conv, otherUser: { ...conv.otherUser, online: true, is_active: true } }]);
    conversaDigitando({ conversation_id: 1, user_id: 10 });
    conversaParou(1);

    renderComQuery(<ConversationHeader {...baseProps} conversation={conv} />);
    expect(screen.queryByText("digitando...")).toBeNull();
    expect(screen.getByText("Online")).toBeTruthy();
  });
});

// ----------------------------------------------------------------
// ConversationsSidebar - preview de digitando
// ----------------------------------------------------------------

describe("ConversationsSidebar - preview", () => {
  it("mostra lastMessage.content quando nao esta digitando", () => {
    const conv = mkConv(1, 10, "Ana");
    (conv as any).lastMessage = { id: 1, content: "Ola!", created_at: "2024-01-01", sender_id: 10 };
    semeadoDeConversas([conv]);

    renderComQuery(
      <ConversationsSidebar
        conversations={[conv]}
        currentConversation={null}
        loading={false}
        unreadMessageCount={0}
        onSelectConversation={vi.fn()}
      />
    );
    expect(screen.getByText("Ola!")).toBeTruthy();
  });

  it("substitui preview por 'digitando...' quando digitando esta ativo", () => {
    const conv = mkConv(1, 10, "Bruno");
    (conv as any).lastMessage = { id: 1, content: "Ultima mensagem", created_at: "2024-01-01", sender_id: 10 };
    semeadoDeConversas([conv]);
    conversaDigitando({ conversation_id: 1, user_id: 10 });

    renderComQuery(
      <ConversationsSidebar
        conversations={[conv]}
        currentConversation={null}
        loading={false}
        unreadMessageCount={0}
        onSelectConversation={vi.fn()}
      />
    );
    expect(screen.getByText("digitando...")).toBeTruthy();
    expect(screen.queryByText("Ultima mensagem")).toBeNull();
  });
});
