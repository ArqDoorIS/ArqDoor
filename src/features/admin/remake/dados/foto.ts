import { API_BASE_URL } from "@/lib/queryClient";

/**
 * Foto de perfil do app (User.perfil) como URL: a mesma regra do site (features/home): caminho
 * relativo "uploads/..." vira API_BASE_URL + caminho; URL completa (Google, S3) fica como está.
 * Sem caminho, devolve "".
 */
export function fotoUrl(caminho: unknown): string {
  if (!caminho || typeof caminho !== "string") return "";
  const n = caminho.replace(/\\/g, "/").trim();
  if (!n) return "";
  if (/^https?:\/\//i.test(n)) return n;
  return API_BASE_URL.replace(/\/+$/, "") + "/" + n.replace(/^\/+/, "");
}
