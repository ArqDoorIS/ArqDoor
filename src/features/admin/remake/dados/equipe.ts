// @ts-nocheck
/**
 * Registros da equipe no painel novo (07/12/2026): urgências da Visão geral, "marcar como chamado",
 * sino de avisos, repasse e estorno de visita (só registro) e convites da equipe.
 * Nenhuma rota daqui chama a Pagar.me: o backend só grava o que a equipe informa.
 */
import { api, esquecer, ler } from "../ponte";

async function e(metodo, caminho, corpo, prefixos) {
  const r = await api(metodo, caminho, corpo);
  prefixos.forEach((p) => esquecer(p));
  return r;
}

/* urgências */
export const urgencias = (quem) => ler(quem, "/admin/urgencias", (j) => (Array.isArray(j?.urgencias) ? j.urgencias : []));
export const criarUrgencia = (corpo) => e("POST", "/admin/urgencias", corpo, ["/admin/urgencias", "/admin/sino"]);
export const resolverUrgencia = (id) => e("POST", "/admin/urgencias/" + id + "/resolver", {}, ["/admin/urgencias", "/admin/sino"]);
export const resolverUrgenciaDoSistema = (corpo) => e("POST", "/admin/urgencias/sistema/resolver", corpo, ["/admin/urgencias"]);

/* marcar como chamado */
export const chamados = (quem, ids) => ler(quem, "/admin/chamados?ids=" + ids.join(","), (j) => j?.chamados ?? {});
export const marcarChamado = (userId, etapa) => e("POST", "/admin/chamados", { user_id: userId, etapa }, ["/admin/chamados"]);

/* sino */
export const sino = (quem) => ler(quem, "/admin/sino", (j) => ({ itens: Array.isArray(j?.itens) ? j.itens : [], naoLidas: Number(j?.nao_lidas ?? 0), falhas: Number(j?.fontes_com_falha ?? 0) }));
export const marcarLidas = (chaves) => e("POST", "/admin/sino/lidas", { chaves }, ["/admin/sino"]);

/* pendências de dinheiro: tudo que pede repasse, estorno ou decisão com dinheiro (só leitura) */
export const pendenciasDeDinheiro = (quem) => ler(quem, "/admin/pendencias-de-dinheiro", (j) => ({ grupos: Array.isArray(j?.grupos) ? j.grupos : [], falhas: Array.isArray(j?.falhas) ? j.falhas : [] }));

/* repasse e estorno de visita: só registro */
export const registroDaVisita = (quem, id) => ler(quem, "/admin/visitas/" + id + "/repasse", (j) => j?.data ?? null);
export const registrarRepasseDaVisita = (id, corpo) => e("POST", "/admin/visitas/" + id + "/repasse", corpo, ["/admin/visitas", "/admin/visit-transfers", "/admin/sino", "/admin/pendencias-de-dinheiro"]);
export const registrarEstornoDaVisita = (id, corpo) => e("POST", "/admin/visitas/" + id + "/estorno", corpo, ["/admin/visitas", "/admin/sino", "/admin/pendencias-de-dinheiro"]);

/* convites da equipe */
export const convites = (quem) => ler(quem, "/admin/members/convites", (j) => (Array.isArray(j?.convites) ? j.convites : []));
export const convidar = (email, role) => e("POST", "/admin/members/convites", { email, role }, ["/admin/members"]);
export const cancelarConvite = (id) => e("DELETE", "/admin/members/convites/" + id, undefined, ["/admin/members"]);
