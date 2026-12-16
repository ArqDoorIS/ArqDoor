// @ts-nocheck
/**
 * Financeiro com dados reais (07/12/2026), de rotas que já existem:
 *
 *   GET /admin/dashboard?section=pagamentos&page=N   pagamentos (50 por página, até 10 páginas)
 *   GET /admin/fees-report                           taxa nas fases, por mês e por profissional
 *
 * Não há no servidor: parcelas do cartão, gasto operacional, estornos lançados à mão e histórico de
 * repasses feitos. Esses blocos ficam como "sem dados ainda". Só leitura: nada aqui chama a Pagar.me.
 */
import { ler } from "../ponte";

export const POR_PAGINA = 50;
export const MAX_PAGINAS = 10;
const BASE = "/admin/dashboard?section=pagamentos&pageSize=" + POR_PAGINA + "&page=";

const tempo = (v) => { const t = new Date(String(v || "")).getTime(); return Number.isFinite(t) ? t : 0; };

/** Forma do pagamento a partir do `method` gravado (PIX, CREDIT_CARD...). */
export const formaDe = (m) => (/pix/i.test(String(m || "")) ? "pix" : /card|cart|cred/i.test(String(m || "")) ? "cartao" : "outro");

/** Todos os pagamentos que a rota devolve, até MAX_PAGINAS páginas, do mais recente ao mais antigo. */
export function pagamentosReais(quem) {
  const p1 = ler(quem, BASE + 1, (j) => ({
    itens: j?.data?.payments?.items ?? [],
    paginas: Number(j?.data?.meta?.pagination?.payments?.total_pages ?? 1),
    total: Number(j?.data?.meta?.pagination?.payments?.total ?? (j?.data?.payments?.items ?? []).length),
    // pagamentos de visita (lote 2 da validação do admin, E4): vêm à parte, na primeira página;
    // null quando a API não conseguiu ler, undefined numa API antiga
    visitas: j?.data?.payments?.visitas,
  }));
  const paginas = Math.max(1, Math.min(Number(p1.valor?.paginas ?? 1), MAX_PAGINAS));
  const outras = [];
  for (let i = 2; i <= paginas; i++) outras.push(ler(quem, BASE + i, (j) => j?.data?.payments?.items ?? []));
  const itens = (p1.valor?.itens ?? []).concat(...outras.map((o) => o.valor ?? []));
  const vistos = new Set();
  const deVisita = (Array.isArray(p1.valor?.visitas) ? p1.valor.visitas : []).map((v) => ({ ...v, id: "v" + v.id, visita_id: v.id, tipo: "visita", ticket_id: null, step_id: null }));
  const unicos = itens.filter((p) => (vistos.has(p.id) ? false : (vistos.add(p.id), true))).concat(deVisita).sort((a, b) => tempo(b.paid_at || b.created_at) - tempo(a.paid_at || a.created_at));
  const erro = [p1, ...outras].map((x) => x.erro).filter(Boolean)[0] || "";
  return {
    itens: unicos, total: Number(p1.valor?.total ?? 0) + deVisita.length, cortado: Number(p1.valor?.paginas ?? 1) > MAX_PAGINAS,
    visitasErro: !!(p1.ok && p1.valor && p1.valor.visitas === null),
    carregando: p1.carregando || outras.some((o) => o.carregando), erro: erro ? String(erro) : "",
  };
}

/**
 * Relatório de taxas. Com `dias`, pede também a taxa realizada no período (lote 3 da validação do
 * admin, B22): de `dias - 1` dias atrás até hoje, em dias do calendário daqui, como o gráfico.
 */
export function caminhoDasTaxas(dias?: number, hoje = new Date()) {
  if (!dias) return "/admin/fees-report";
  const k = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const ini = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (dias - 1));
  return "/admin/fees-report?dateFrom=" + k(ini) + "&dateTo=" + k(hoje);
}
export const relatorioDeTaxas = (quem, dias?: number) => ler(quem, caminhoDasTaxas(dias), (j) => j?.data ?? null);

/** Data do pagamento que conta para o período: a do pagamento aprovado ou, sem ela, a da criação. */
export const dataDoPagamento = (p) => tempo(p.status_bucket === "paid" ? p.paid_at || p.updated_at || p.created_at : p.created_at);

/** Soma por dia dos pagamentos aprovados, dos últimos `dias` dias até `hoje`. */
export function seriePorDia(pagamentos, dias, hoje = new Date()) {
  const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
  const serie = Array.from({ length: dias }, (_, i) => { const d = new Date(fim); d.setDate(d.getDate() - (dias - 1 - i)); return { d, v: 0, pags: 0 }; });
  const inicio = serie[0].d.getTime();
  pagamentos.forEach((p) => {
    if (p.status_bucket !== "paid") return;
    const t = dataDoPagamento(p);
    if (!t || t < inicio) return;
    const dd = new Date(t);
    const k = Math.round((new Date(dd.getFullYear(), dd.getMonth(), dd.getDate()).getTime() - inicio) / 86400000);
    if (k < 0 || k >= dias) return;
    serie[k].v += Number(p.amount || 0);
    serie[k].pags += 1;
  });
  return serie;
}
