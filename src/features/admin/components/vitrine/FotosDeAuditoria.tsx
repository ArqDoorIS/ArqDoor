/**
 * Fotos de auditoria da Vitrine (18/12/2026, decisão do Rafael: sem limite de fotos no "Serviço
 * feito"; o admin mostra cada foto com a data e ele decide quando apagar). Backend da branch da foto:
 *   GET    /admin/vitrine/fotos?pagina=N   [{ id, pedido_codigo, url, recebida_em, selo }]
 *   DELETE /admin/vitrine/fotos/:id
 */
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { enderecoDaFoto } from "@/features/vitrine/api";
import { Carregando, Erro, ler } from "../analise/comum";

export type FotoDeAuditoria = { id: number | string; pedido_codigo: string; url: string; recebida_em: string; selo?: string | null };
export const SELO: Record<string, { t: string; cor: string }> = {
  ok: { t: "Data da foto confere", cor: "bg-emerald-100 text-emerald-800" },
  data_distante: { t: "Data da foto distante", cor: "bg-amber-100 text-amber-900" },
  sem_data: { t: "Foto sem data", cor: "bg-slate-200 text-slate-700" },
};
const quando = (iso: string) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

/** A resposta pode vir crua ([...]) ou no envelope do admin ({ success, data }). */
export const listaDeFotos = (b: unknown): FotoDeAuditoria[] => (Array.isArray(b) ? b : Array.isArray((b as { data?: unknown })?.data) ? (b as { data: FotoDeAuditoria[] }).data : []);

export function FotosDeAuditoria() {
  const [pagina, setPagina] = useState(1);
  const [fotos, setFotos] = useState<FotoDeAuditoria[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    setFotos(null); setErro(null);
    apiRequest("GET", `/admin/vitrine/fotos?pagina=${pagina}`).then(ler)
      .then((b) => { if (vivo) setFotos(listaDeFotos(b)); })
      .catch((e) => { if (vivo) setErro((e as Error).message); });
    return () => { vivo = false; };
  }, [pagina]);
  const apagar = async (f: FotoDeAuditoria) => {
    if (!window.confirm(`Apagar esta foto do pedido ${f.pedido_codigo}, recebida em ${quando(f.recebida_em)}?\n\nNão dá para desfazer.`)) return;
    try {
      await apiRequest("DELETE", `/admin/vitrine/fotos/${encodeURIComponent(String(f.id))}`).then(ler);
      setFotos((l) => (l ?? []).filter((x) => x.id !== f.id));
    } catch (e) { setErro((e as Error).message); }
  };
  return (
    <div className="space-y-4" data-testid="fotos-de-auditoria">
      <p className="text-sm text-slate-600">Fotos que os profissionais mandaram no "Serviço feito", da mais nova para a mais antiga. Apagar tira a foto do pedido para todos.</p>
      {erro && <Erro msg={erro} />}
      {!fotos && !erro && <Carregando />}
      {fotos && fotos.length === 0 && <p className="text-sm text-slate-500">Nenhuma foto nesta página.</p>}
      {fotos && fotos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {fotos.map((f) => {
            const selo = SELO[f.selo ?? ""];
            return (
              <figure key={f.id} className="overflow-hidden rounded-xl border border-slate-200" data-testid={`foto-auditoria-${f.id}`}>
                <a href={enderecoDaFoto(f.url)} target="_blank" rel="noreferrer"><img src={enderecoDaFoto(f.url)} alt={`Foto do pedido ${f.pedido_codigo}`} className="aspect-square w-full object-cover" /></a>
                <figcaption className="space-y-1 p-2 text-xs text-slate-700">
                  <p className="font-medium text-slate-900">{quando(f.recebida_em)}</p>
                  <p>Pedido <span className="font-mono">{f.pedido_codigo}</span></p>
                  {selo && <span className={`inline-block rounded-full px-2 py-0.5 font-semibold ${selo.cor}`}>{selo.t}</span>}
                  <button type="button" onClick={() => void apagar(f)} className="mt-1 block w-full rounded-lg border border-rose-200 px-2 py-1.5 font-medium text-rose-700 hover:bg-rose-50" data-testid={`apagar-foto-${f.id}`}>Apagar</button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button type="button" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm disabled:opacity-40">Anterior</button>
        <span className="text-sm text-slate-600">Página {pagina}</span>
        <button type="button" disabled={!fotos || fotos.length === 0} onClick={() => setPagina((p) => p + 1)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm disabled:opacity-40">Próxima</button>
      </div>
    </div>
  );
}
