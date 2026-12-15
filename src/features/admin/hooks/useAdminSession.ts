import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";

export type AdminMember = {
  id: number;
  role: "owner" | "reviewer";
};

/**
 * Sessão do painel antigo. Desde 15/12/2026 ele não tem tela de login: quem entra é o painel
 * novo (remake/telas/Entrada.ts), e o antigo só confere a sessão (o mesmo cookie admin_token) e
 * sai (spec 2026-12-painel-novo-padrao).
 */
export function useAdminSession() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  // Papel do membro logado. `reviewer` so enxerga dashboard e fila de documentos,
  // entao a UI precisa saber disso para nao oferecer aba que vai dar 403 (ADR-001).
  const [member, setMember] = useState<AdminMember | null>(null);

  const expireSession = useCallback(() => {
    sessionStorage.removeItem("csrf_token");
    setIsAuthenticated(false);
    setAuthChecked(true);
    setMember(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadAdminSession = async () => {
      try {
        const response = await apiRequest("GET", "/admin/auth/session");

        if (!response.ok) {
          if (!cancelled) {
            setIsAuthenticated(false);
          }
          return;
        }

        const payload = (await response.json()) as {
          data?: { csrfToken?: string | null; member?: AdminMember | null };
        };

        if (!cancelled) {
          if (payload?.data?.csrfToken) {
            sessionStorage.setItem("csrf_token", payload.data.csrfToken);
          }
          setMember(payload?.data?.member ?? null);
          setIsAuthenticated(true);
        }
      } catch (sessionError) {
        if (!cancelled) {
          console.error(sessionError);
          setIsAuthenticated(false);
        }
      } finally {
        if (!cancelled) {
          setAuthChecked(true);
        }
      }
    };

    void loadAdminSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("POST", "/admin/auth/logout");
    } catch (logoutError) {
      console.error(logoutError);
    }

    sessionStorage.removeItem("csrf_token");
    setMember(null);
    setIsAuthenticated(false);
    setAuthChecked(true);
  }, []);

  return {
    member,
    role: member?.role ?? null,
    isAuthenticated,
    authChecked,
    logout,
    expireSession,
  };
}
