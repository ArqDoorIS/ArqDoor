import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { lerNumero } from "@/lib/numeroBr";
import { cn } from "../../utils";
import { EtiquetaPH, ler, quando } from "./comum";

/**
 * Ações do admin num par pedido x profissional (fase 5 da spec 2026-11-sugestoes-com-ia, 28/11/2026).
 * Tudo pede motivo e fica no registro do painel (AdminAuditLog), com quem e quando.
 *
 *   Tirar selo / Tirar bônus da IA (D18, item 1.g)
 *     POST /admin/algoritmo/pares/:demandId/:userId/tirar-selo   { motivo }
 *     POST /admin/algoritmo/pares/:demandId/:userId/tirar-bonus  { motivo }  (tira o selo junto)
 *   Ajustar a % mostrada (D11, item 3): não mexe na calculada nem no selo
 *     PUT  /admin/algoritmo/pares/:demandId/:userId/compatibilidade { compatibilidade (55 a 98,5 ou null), motivo }
 *   Liberar o pedido para um profissional (D11, item 3)
 *     POST /admin/algoritmo/liberacoes { demand_id, provider_user_id, motivo }
 *     POST /admin/algoritmo/liberacoes/:id/remover { motivo }
 */
export type Exibida = { compatibilidade: number; original: number | null; por: string | null; em: string | null; motivo: string | null };
export type Liberacao = {
  id: number; profissional: { id: number; nome: string | null }; liberada_por: string | null; motivo: string | null; liberada_em: string | null;
  removida_em: string | null; removida_por: string | null; compatibilidade: number | null;
  compatibilidade_exibida: number | null; exibida_original: number | null; exibida_por: string | null; exibida_em: string | null; exibida_motivo: string | null;
};

const pct = (v: number | null | undefined) => (v == null ? "—" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);
const botao = "rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 ring-1 ring-slate-200 hover:ring-orange-300 disabled:opacity-40";

/** Pede o motivo (obrigatório). null = cancelou. */
function pedirMotivo(pergunta: string): string | null {
  const m = window.prompt(`${pergunta}\n\nMotivo (fica no registro do painel):`);
  if (m === null) return null;
  if (m.trim().length < 3) { window.alert("Escreva o motivo (pelo menos 3 letras)."); return null; }
  return m.trim();
}

/** Lê a % digitada ("72,5"); vazio = voltar à calculada (null); fora da faixa = undefined. Exportada para teste. */
export function lerPercentual(texto: string): number | null | undefined {
  if (!texto.trim()) return null;
  const n = lerNumero(texto);
  if (!Number.isFinite(n) || n < 55 || n > 98.5) return undefined;
  return Math.round(n * 10) / 10;
}

function useAcao(aoMudar: () => void) {
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const rodar = async (metodo: "POST" | "PUT", caminho: string, corpo: unknown, feito: string) => {
    setOcupado(true); setAviso(null);
    try {
      await apiRequest(metodo, caminho, corpo).then(ler);
      setAviso({ texto: feito });
      aoMudar();
    } catch (e: any) { setAviso({ texto: e.message, ruim: true }); } finally { setOcupado(false); }
  };
  return { ocupado, aviso, rodar };
}

const Aviso = ({ a }: { a: { texto: string; ruim?: boolean } | null }) =>
  a ? <p role="status" className={cn("mt-1 rounded px-2 py-1 text-[11px] font-semibold", a.ruim ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{a.texto}</p> : null;

/** Botões de um par: tirar selo, tirar bônus e ajustar a % mostrada. */
export function BotoesDoPar({ demandId, userId, selo, bonus, bonusTirado, mostrado, exibida, aoMudar }: {
  demandId: number; userId: number; selo: boolean; bonus: number; bonusTirado: boolean; mostrado: number | null; exibida: Exibida | null; aoMudar: () => void;
}) {
  const { ocupado, aviso, rodar } = useAcao(aoMudar);
  const base = `/admin/algoritmo/pares/${demandId}/${userId}`;
  const tirarSelo = () => {
    const motivo = pedirMotivo("Tirar o selo \"Combina com seu perfil\" deste par? A % continua a mesma.");
    if (motivo) void rodar("POST", `${base}/tirar-selo`, { motivo }, "Selo tirado.");
  };
  const tirarBonus = () => {
    const motivo = pedirMotivo("Tirar o bônus da IA deste par? A % volta à do código e o selo sai junto.");
    if (motivo) void rodar("POST", `${base}/tirar-bonus`, { motivo }, "Bônus e selo tirados.");
  };
  const ajustar = () => {
    const texto = window.prompt(`% mostrada para este par (55 a 98,5). Hoje: ${pct(mostrado)}${exibida ? `, ajustada; a calculada era ${pct(exibida.original)}` : ""}.\nDeixe vazio para voltar à calculada.`, exibida ? String(exibida.compatibilidade).replace(".", ",") : "");
    if (texto === null) return;
    const v = lerPercentual(texto);
    if (v === undefined) { window.alert("A % precisa ficar entre 55 e 98,5."); return; }
    const motivo = pedirMotivo(v == null ? "Voltar à % calculada pelo algoritmo?" : `Mostrar ${pct(v)} para este par? A calculada e o selo não mudam.`);
    if (motivo) void rodar("PUT", `${base}/compatibilidade`, { compatibilidade: v, motivo }, v == null ? "Voltou à % calculada." : `Agora mostra ${pct(v)}.`);
  };
  return (
    <div className="mt-2" data-testid="botoes-do-par">
      <div className="flex flex-wrap items-center gap-1.5">
        {selo ? <button type="button" disabled={ocupado} onClick={tirarSelo} className={botao}>Tirar selo</button> : null}
        {!bonusTirado && bonus > 0 ? <button type="button" disabled={ocupado} onClick={tirarBonus} className={botao}>Tirar bônus da IA</button> : null}
        <button type="button" disabled={ocupado} onClick={ajustar} className={botao}>Ajustar % mostrada</button>
        {ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" /> : null}
      </div>
      {exibida ? (
        <p className="mt-1 text-[11px] text-amber-800" data-testid="exibida-do-par">
          % ajustada pelo admin: {pct(exibida.compatibilidade)} (calculada {pct(exibida.original)}) · {exibida.por ?? "—"} · {quando(exibida.em)}{exibida.motivo ? ` · "${exibida.motivo}"` : ""}
        </p>
      ) : null}
      <Aviso a={aviso} />
    </div>
  );
}

type Candidato = { user_id: number; nome: string | null; profissao: string | null; email?: string | null };

/** Liberar o pedido para um profissional específico e as liberações já feitas. */
export function LiberacoesDoPedido({ demandId, aberto, liberacoes, aoMudar, investigar }: {
  demandId: number; aberto: boolean; liberacoes: Liberacao[]; aoMudar: () => void; investigar?: (id: number) => void;
}) {
  const { ocupado, aviso, rodar } = useAcao(aoMudar);
  const [busca, setBusca] = useState("");
  const [achados, setAchados] = useState<Candidato[] | null>(null);
  const [buscando, setBuscando] = useState(false);
  const buscar = async () => {
    setBuscando(true);
    try {
      const r = (await apiRequest("GET", `/admin/demands/${demandId}/ofertas/candidatos?search=${encodeURIComponent(busca.trim())}`).then(ler)) as { profissionais?: Candidato[] };
      setAchados(Array.isArray(r.profissionais) ? r.profissionais : []);
    } catch { setAchados([]); } finally { setBuscando(false); }
  };
  const liberar = (c: Candidato) => {
    const motivo = pedirMotivo(`Liberar este pedido para ${c.nome ?? `o profissional ${c.user_id}`}? Ele passa a ver o pedido na aba Pedidos na hora, com a % real do par. O cliente não vê a liberação.`);
    if (motivo) void rodar("POST", "/admin/algoritmo/liberacoes", { demand_id: demandId, provider_user_id: c.user_id, motivo }, "Pedido liberado.");
  };
  const desfazer = (l: Liberacao) => {
    const motivo = pedirMotivo(`Desfazer a liberação para ${l.profissional.nome ?? l.profissional.id}?`);
    if (motivo) void rodar("POST", `/admin/algoritmo/liberacoes/${l.id}/remover`, { motivo }, "Liberação desfeita.");
  };
  const ativas = liberacoes.filter((l) => !l.removida_em);
  const desfeitas = liberacoes.filter((l) => l.removida_em);
  return (
    <div className="rounded-xl border border-slate-200 p-3" data-testid="liberacoes-do-pedido">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Liberado pelo admin</p>
      <p className="text-[11px] text-slate-400">O profissional vê o pedido na aba Pedidos na hora, com a % real do par (ou a que você ajustar), mesmo sem relação pelo algoritmo.</p>
      {ativas.length ? (
        <ul className="mt-2 space-y-1.5">
          {ativas.map((l) => (
            <li key={l.id} className="rounded-lg border border-slate-100 p-2 text-xs" data-testid="liberacao-ativa">
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-slate-800">{l.profissional.nome ?? "Profissional"}</b>
                <button type="button" onClick={() => investigar?.(l.profissional.id)}><EtiquetaPH id={l.profissional.id} leve /></button>
                <span className="text-slate-500">{l.liberada_por ?? "—"} · {quando(l.liberada_em)}{l.motivo ? ` · "${l.motivo}"` : ""}</span>
                <b className="ml-auto text-slate-950">{pct(l.compatibilidade)}</b>
                <button type="button" disabled={ocupado} onClick={() => desfazer(l)} className={botao}>Desfazer</button>
              </div>
              <BotoesDoPar demandId={demandId} userId={l.profissional.id} selo={false} bonus={0} bonusTirado mostrado={l.compatibilidade} aoMudar={aoMudar}
                exibida={l.compatibilidade_exibida != null ? { compatibilidade: l.compatibilidade_exibida, original: l.exibida_original, por: l.exibida_por, em: l.exibida_em, motivo: l.exibida_motivo } : null} />
            </li>
          ))}
        </ul>
      ) : <p className="mt-1 text-xs text-slate-400">Nenhum profissional liberado.</p>}
      {desfeitas.length ? <p className="mt-1 text-[11px] text-slate-400">Desfeitas: {desfeitas.map((l) => `${l.profissional.nome ?? l.profissional.id} (${l.removida_por ?? "—"}, ${quando(l.removida_em)})`).join(" · ")}</p> : null}
      {aberto ? (
        <div className="mt-2">
          <form onSubmit={(e) => { e.preventDefault(); void buscar(); }} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar profissional pelo nome, e-mail ou profissão" aria-label="Buscar profissional para liberar" className="w-full bg-transparent text-xs outline-none" />
            {buscando ? <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" /> : null}
          </form>
          {achados ? (
            achados.length ? (
              <ul className="mt-1 divide-y divide-slate-100 rounded-lg border border-slate-100 text-xs">
                {achados.map((c) => (
                  <li key={c.user_id} className="flex items-center gap-2 px-2 py-1">
                    <span className="flex-1">{c.nome ?? "Profissional"} <span className="text-slate-400">{c.profissao ?? ""}</span></span>
                    <button type="button" disabled={ocupado || ativas.some((l) => l.profissional.id === c.user_id)} onClick={() => liberar(c)} className={botao}>Liberar</button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-1 text-xs text-slate-400">Ninguém encontrado.</p>
          ) : null}
        </div>
      ) : <p className="mt-1 text-[11px] text-slate-400">Só dá para liberar pedido aberto.</p>}
      <Aviso a={aviso} />
    </div>
  );
}
