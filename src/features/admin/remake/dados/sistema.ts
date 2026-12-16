// @ts-nocheck
/**
 * Sistema com dados reais (07/12/2026), só de rotas que já existem em routerAdmin.js:
 *
 *   equipe          GET /admin/members, GET /admin/members/sessions, POST /admin/members,
 *                   PATCH /admin/members/:id {role, active}, POST /admin/members/:id/revoke-sessions
 *   termos          GET /admin/termos, GET /termos/versoes/:n, GET /admin/termos/pessoas, POST /admin/termos
 *   textos          GET /admin/textos-do-app, PUT /admin/textos-do-app/:chave
 *   avaliações      GET /admin/avaliacoes-do-app
 *   indicações      GET /admin/referrals, POST /admin/referrals/:id/mark-paid (só registro, não paga nada)
 *   auditoria       GET /admin/audit-log
 *   erros           GET /admin/erros, GET /admin/erros/:id, PATCH /admin/erros/:id
 *   dispositivos    GET /admin/devices/equipe (só o dono, B13), POST /admin/devices/:id/revoke (só o próprio)
 *   telemetria      GET/PUT /admin/telemetria, GET /admin/visitas, DELETE /admin/visitas/:id/localizacoes
 *   impulsionamento GET/PUT /admin/impulsionamento/config, POST .../restaurar
 *   algoritmo       GET/PUT /admin/algoritmo/config, POST .../restaurar
 *   SINAPI          GET /admin/sinapi, POST /admin/sinapi/versoes/:id/checar|ativar, POST /admin/sinapi/voltar, POST /admin/sinapi/buscar
 *   lembrete        POST /admin/maintenance/send-phone-reminders?dry_run=true (conta) e sem dry_run (envia)
 *   taxa e gateway  GET /admin/platform-settings: só leitura aqui; mudar abre o quadro do painel antigo
 *   PostHog         GET /admin/analise/posthog: só o estado; a chave nunca aparece no painel novo
 *
 * Nada aqui chama a Pagar.me nem lê chave.
 */
import { ler, api, esquecer, fmt } from "../ponte";

const lista = (j, k = "data") => (Array.isArray(j?.[k]) ? j[k] : []);

/**
 * Papel da conta a partir do `tipo` que as rotas de termos e de avaliações mandam (User.type:
 * "prestador" ou "contratante"). A tela comparava com "provider"/"client" e mostrava todo
 * profissional como "Cliente" (termos) ou "Conta" (avaliações) (lote 3, B8).
 */
export const papelDaConta = (t) => {
  const v = String(t || "").toLowerCase();
  if (["prestador", "provider", "profissional"].includes(v)) return "Profissional";
  if (["contratante", "client", "cliente"].includes(v)) return "Cliente";
  return "Conta";
};

export const membros = (quem) => ler(quem, "/admin/members", (j) => lista(j));
export const sessoes = (quem) => ler(quem, "/admin/members/sessions", (j) => lista(j));
export const termos = (quem) => ler(quem, "/admin/termos", (j) => ({ atual: j?.atual ?? null, versoes: Array.isArray(j?.versoes) ? j.versoes : [], total: Number(j?.total_contas ?? 0), limites: j?.limites ?? null }));
export const termoDaVersao = (quem, n) => ler(quem, "/termos/versoes/" + n, (j) => j?.data ?? null);
export const quemAceitou = (quem, n, busca) => ler(quem, "/admin/termos/pessoas?versao=" + n + "&situacao=aceitou&pagina=1" + (busca ? "&busca=" + encodeURIComponent(busca) : ""), (j) => ({ total: Number(j?.total ?? 0), pessoas: Array.isArray(j?.pessoas) ? j.pessoas : [] }));
export const textos = (quem) => ler(quem, "/admin/textos-do-app", (j) => (Array.isArray(j?.textos) ? j.textos : []));
export const avaliacoes = (quem) => ler(quem, "/admin/avaliacoes-do-app?pagina=1", (j) => ({ total: Number(j?.total ?? 0), media: j?.media ?? null, distribuicao: j?.distribuicao ?? {}, itens: Array.isArray(j?.avaliacoes) ? j.avaliacoes : [] }));
export const indicacoes = (quem) => ler(quem, "/admin/referrals", (j) => lista(j));
export const auditoria = (quem) => ler(quem, "/admin/audit-log?page=1&pageSize=200", (j) => ({ itens: Array.isArray(j?.data?.items) ? j.data.items : [], total: Number(j?.data?.pagination?.total ?? 0) }));
export const erros = (quem) => ler(quem, "/admin/erros?pagina=1", (j) => ({ total: Number(j?.total ?? 0), novos: Number(j?.novos ?? 0), itens: Array.isArray(j?.erros) ? j.erros : [] }));
export const erro = (quem, id) => ler(quem, "/admin/erros/" + id, (j) => j?.erro ?? null);
/** Quantos erros estão em "investigando" (o total da rota filtrada, não a página). */
export const errosInvestigando = (quem) => ler(quem, "/admin/erros?status=investigando&pagina=1", (j) => Number(j?.total ?? 0));
export const dispositivos = (quem) => ler(quem, "/admin/devices", (j) => lista(j));
/** Aparelhos de toda a equipe (B13): cada um traz `membro` e `meu` (se é do dono logado). Só o dono lê. */
export const dispositivosDaEquipe = (quem) => ler(quem, "/admin/devices/equipe", (j) => lista(j));
export const telemetria = (quem) => ler(quem, "/admin/telemetria", (j) => ({ ligada: !!j?.telemetria_ligada, em: j?.updated_at ?? null }));
export const visitas = (quem) => ler(quem, "/admin/visitas?pagina=1", (j) => (Array.isArray(j?.itens) ? j.itens : []));
export const impulso = (quem) => ler(quem, "/admin/impulsionamento/config", (j) => j ?? null);
export const algoritmo = (quem) => ler(quem, "/admin/algoritmo/config", (j) => j ?? null);
export const sinapi = (quem) => ler(quem, "/admin/sinapi", (j) => ({ ativa: j?.ativa ?? null, versoes: Array.isArray(j?.versoes) ? j.versoes : [] }));
export const taxas = (quem) => ler(quem, "/admin/platform-settings", (j) => j?.data ?? null);
export const posthog = (quem) => ler(quem, "/admin/analise/posthog", (j) => ({ ligado: !!j?.ligado, projeto: j?.projeto_id ?? null, host: j?.host ?? null }));

/* ---------------------------------------------------------------- escritas (sem dinheiro) */

async function e(metodo, caminho, corpo, prefixos) {
  const r = await api(metodo, caminho, corpo);
  prefixos.forEach((p) => esquecer(p));
  return r;
}
export const mudarMembro = (id, corpo) => e("PATCH", "/admin/members/" + id, corpo, ["/admin/members"]);
export const encerrarSessoes = (id) => e("POST", "/admin/members/" + id + "/revoke-sessions", undefined, ["/admin/members"]);
export const criarMembro = (email, role) => e("POST", "/admin/members", { email, role }, ["/admin/members"]);
export const publicarTermos = (conteudo, resumo) => e("POST", "/admin/termos", { conteudo, resumo }, ["/admin/termos"]);
export const salvarTexto = (chave, titulo, texto) => e("PUT", "/admin/textos-do-app/" + encodeURIComponent(chave), { titulo, texto }, ["/admin/textos-do-app"]);
export const marcarIndicacaoPaga = (id) => e("POST", "/admin/referrals/" + id + "/mark-paid", undefined, ["/admin/referrals"]);
export const salvarErro = (id, corpo) => e("PATCH", "/admin/erros/" + id, corpo, ["/admin/erros"]);
export const revogarDispositivo = (id) => e("POST", "/admin/devices/" + id + "/revoke", undefined, ["/admin/devices", "/admin/devices/equipe"]);
export const mudarTelemetria = (ligada, motivo) => e("PUT", "/admin/telemetria", { telemetria_ligada: ligada, motivo }, ["/admin/telemetria", "/admin/audit-log"]);
export const apagarLocalizacoes = (id) => e("DELETE", "/admin/visitas/" + id + "/localizacoes", undefined, ["/admin/visitas"]);
export const salvarImpulso = (params, motivo) => e("PUT", "/admin/impulsionamento/config", { params, motivo }, ["/admin/impulsionamento"]);
export const salvarAlgoritmo = (params, motivo) => e("PUT", "/admin/algoritmo/config", { params, motivo }, ["/admin/algoritmo"]);
export const checarSinapi = (id) => e("POST", "/admin/sinapi/versoes/" + id + "/checar", {}, ["/admin/sinapi"]);
export const ativarSinapi = (id) => e("POST", "/admin/sinapi/versoes/" + id + "/ativar", {}, ["/admin/sinapi"]);
export const voltarSinapi = () => e("POST", "/admin/sinapi/voltar", {}, ["/admin/sinapi"]);
export const buscarSinapi = (texto) => api("POST", "/admin/sinapi/buscar", { texto });

/** Quantos receberiam o lembrete. A simulação também fica no registro, então só roda uma vez por abertura do painel. */
let previa = null;
export function previaDoLembrete(force = false) {
  if (!previa || force) previa = api("POST", "/admin/maintenance/send-phone-reminders?dry_run=true", { dry_run: true }).then((j) => ({ n: Number(j?.data?.count ?? 0), dias: Number(j?.data?.window_days ?? 0) }));
  return previa;
}
export async function enviarLembrete() {
  const j = await api("POST", "/admin/maintenance/send-phone-reminders", {});
  previa = null;
  esquecer("/admin/audit-log");
  return j?.data ?? j;
}

/* ---------------------------------------------------------------- textos */

/** Rótulo curto de cada ação do registro do painel. Sem rótulo, mostra o código da ação. */
export const ACAO = {
  "admin_member.create": ["adicionou um membro à equipe", "sistema"], "admin_member.update": ["mudou um membro da equipe", "sistema"], "admin_member.revoke_sessions": ["encerrou as sessões de um membro", "sistema"],
  "ai_conversa.view": ["abriu uma conversa da IA", "ia"], "ai_settings.ajuste": ["salvou a ficha de uma IA", "ia"], "ai_settings.teste_sem_conta": ["mudou o teste sem conta", "ia"], "ai_settings.convite_pedido_link": ["mudou o link do pedido", "ia"], "ai_settings.update": ["mudou os ajustes da IA", "ia"],
  "ia.teto_por_conta.individual": ["mudou o teto de IA de uma conta", "ia"], "ia.teto_por_conta.padrao": ["mudou o teto padrão de IA", "ia"],
  "algoritmo.config": ["publicou regras do algoritmo", "sistema"], "algoritmo.config.restaurar": ["restaurou regras do algoritmo", "sistema"], "algoritmo.elegiveis": ["mudou quem entra no match", "negocios"],
  "analise.exportar": ["exportou uma análise", "pessoas"], "analise.lote": ["rodou análise em lote", "pessoas"], "analise.perguntar": ["perguntou à IA de análise", "ia"], "analise.posthog": ["mudou a leitura do PostHog", "sistema"], "analise.rodar": ["rodou uma análise", "pessoas"], "analise.ver": ["abriu uma análise", "pessoas"],
  "attachment.download": ["baixou um documento", "pessoas"], "conversation.view": ["abriu uma conversa", "negocios"], "conta.punicao.revogar": ["revogou uma punição", "pessoas"], "conta_de_teste.criar": ["criou uma conta de teste", "sistema"],
  "demand.inactivate": ["inativou um pedido", "negocios"], "demand.reactivate": ["reativou um pedido", "negocios"], "device.revoke": ["revogou um aparelho", "sistema"],
  "impulsionamento.config": ["publicou regras de impulsionamento", "sistema"], "impulsionamento.config.restaurar": ["restaurou regras de impulsionamento", "sistema"], "impulsionamento.multiplicador": ["mudou o multiplicador de um perfil", "pessoas"], "impulsionamento.revogar": ["revogou um ajuste de pontos", "pessoas"],
  "nota.apagar": ["apagou uma nota", "pessoas"], "nota.criar": ["escreveu uma nota", "pessoas"], "platform_settings.telemetria": ["mudou a telemetria do app", "sistema"], "platform_settings.update": ["mudou taxa ou gateway", "fin"],
  "recebimento.ver": ["abriu dados de recebimento", "fin"], "referral.mark_paid": ["marcou indicação como paga", "fin"], "sinapi.ativar": ["ativou uma versão do SINAPI", "sistema"], "sinapi.checar": ["checou uma versão do SINAPI", "sistema"], "sinapi.enviar": ["enviou o arquivo do SINAPI", "sistema"], "sinapi.voltar": ["voltou à versão anterior do SINAPI", "sistema"],
  "step.status.change": ["mudou o status de uma fase", "negocios"], "termos.publicar": ["publicou os termos", "sistema"], "texto_do_app.salvar": ["editou um texto do app", "sistema"], "transfer.pay": ["registrou um repasse", "fin"], "transfer.registro": ["registrou um repasse", "fin"],
  "user.delete_early_account": ["apagou uma conta antiga", "pessoas"], "user.phone_reminder.dryrun": ["contou quem recebe o lembrete", "sistema"], "user.phone_reminder.sent": ["enviou o lembrete de telefone", "sistema"], "user.profile.update": ["editou um perfil", "pessoas"],
  "user.verify": ["aprovou uma verificação", "pessoas"], "user.unverify": ["tirou uma verificação", "pessoas"], "user.suspend": ["suspendeu uma conta", "pessoas"], "user.unsuspend": ["reativou uma conta", "pessoas"],
  "visit.dispute.resolve": ["decidiu uma contestação de visita", "negocios"], "visit.localizacoes.apagar": ["apagou localizações de uma visita", "sistema"], "visit.payout.mark_paid": ["registrou repasse de visita", "fin"], "auth.device_challenge": ["pediu código de aparelho novo", "sistema"],
};
export function areaDaAcao(acao) {
  const a = String(acao || "");
  if (ACAO[a]) return ACAO[a][1];
  if (/^(ai|ia)[._]/.test(a)) return "ia";
  if (/^(transfer|refund|payment|payout|platform_settings)/.test(a)) return "fin";
  if (/^(user|conta|nota|attachment|analise)/.test(a)) return "pessoas";
  if (/^(demand|ticket|contract|step|visit|conversation)/.test(a)) return "negocios";
  return "sistema";
}
export function linhaDaAuditoria(x) {
  const quem = String(x?.admin_email || "").split("@")[0] || "Sistema";
  const nome = quem.charAt(0).toUpperCase() + quem.slice(1);
  const rot = ACAO[x?.action] ? ACAO[x.action][0] : String(x?.action || "ação");
  const alvo = x?.target_type && x?.target_id != null ? " · " + x.target_type + " #" + x.target_id : "";
  return [fmt.dataHora(x?.created_at), nome + " " + rot + alvo, areaDaAcao(x?.action)];
}

/** Termos em Markdown: "# título" e seções "## ..." viram as cláusulas do protótipo. */
export function clausulas(conteudo) {
  const linhas = String(conteudo || "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let atual = null;
  for (const l of linhas) {
    if (/^#\s/.test(l)) continue;
    const h = l.match(/^#{2,6}\s+(.*)$/);
    if (h) { atual = [h[1].trim(), ""]; out.push(atual); continue; }
    if (!l.trim()) continue;
    if (!atual) { atual = ["", ""]; out.push(atual); }
    atual[1] = atual[1] ? atual[1] + " " + l.trim() : l.trim();
  }
  return out;
}
export const tituloDoTermo = (conteudo) => (String(conteudo || "").match(/^#\s+(.*)$/m) || [])[1] || "";

/** Aparelho a partir do user agent (o mesmo jeito curto do protótipo: "Chrome no Mac"). */
export function aparelho(ua) {
  const u = String(ua || "");
  if (!u) return "Aparelho desconhecido";
  const nav = /Edg\//.test(u) ? "Edge" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Navegador";
  const so = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac OS X|Macintosh/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : /Linux/.test(u) ? "Linux" : "";
  return nav + (so ? " no " + so : "");
}
