import { useEffect, useState } from "react";
import { EyeOff, Loader2, Search, Undo2, UserRoundX, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";

/**
 * Tirar dos dados (02/12/2026). Pedido do Rafael: "um filtro que filtre de fato dados de todos
 * os perfis excluídos do filtro, pra não ficar registrado nos dados coisa de contas que não
 * quero incluir".
 *
 * A conta tirada some de todos os números do painel (Dashboard, Análise, funis, taxas, uso da
 * IA, avaliações, indicações). Nada é apagado e nada muda no app. O backend guarda quem tirou
 * e quando no log de auditoria (PUT /admin/users/:id/fora-dos-dados).
 */

/** Etiqueta "Fora dos dados" da lista e do detalhe. */
export function EtiquetaForaDosDados() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
      <EyeOff className="h-3 w-3" />
      Fora dos dados
    </span>
  );
}

/** Botão do detalhe da pessoa: "Tirar dos dados" ou "Voltar aos dados". */
export function TirarDosDados({
  userId,
  nome,
  fora,
  aoMudar,
}: {
  userId: number;
  nome: string;
  fora: boolean;
  aoMudar?: () => void;
}) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const trocar = async () => {
    if (
      !fora &&
      !window.confirm(
        `Tirar ${nome} dos dados? A conta sai de todos os números do painel, e todo contrato, pagamento e conversa em que ela participa sai junto. Nada é apagado e nada muda no app. Para desfazer: Filtros > Mostrar os tirados dos dados, abrir a pessoa e Voltar aos dados.`
      )
    ) {
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      const r = await apiRequest("PUT", `/admin/users/${userId}/fora-dos-dados`, { fora: !fora });
      const body = (await r.json().catch(() => ({}))) as { message?: string };
      if (!r.ok) throw new Error(body.message || "Não deu para mudar.");
      aoMudar?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para mudar.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" disabled={salvando} onClick={() => void trocar()}>
        {salvando ? (
          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
        ) : fora ? (
          <Undo2 className="mr-1 h-3 w-3" />
        ) : (
          <UserRoundX className="mr-1 h-3 w-3" />
        )}
        {fora ? "Voltar aos dados" : "Tirar dos dados"}
      </Button>
      {erro ? <span className="text-xs text-rose-700">{erro}</span> : null}
    </>
  );
}

type Perfil = { id: number; name: string; email: string | null; type: string; is_test?: boolean; is_excluded?: boolean };

const idsDe = (texto: string) =>
  texto
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);

const caixa =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-50";

/**
 * Perfis específicos do filtro: busca por nome ou e-mail e escolhe pessoas. `valor` é a lista
 * de ids "1,2,3" (como vai na URL do Dashboard).
 */
export function PerfisDoFiltro({ valor, aoMudar }: { valor: string; aoMudar: (ids: string) => void }) {
  const [busca, setBusca] = useState("");
  const [achados, setAchados] = useState<Perfil[]>([]);
  const [escolhidos, setEscolhidos] = useState<Perfil[]>([]);
  const [buscando, setBuscando] = useState(false);
  const ids = idsDe(valor);
  const chaveIds = ids.join(",");

  // nomes dos escolhidos (ao abrir o filtro com pessoas já aplicadas)
  useEffect(() => {
    const faltam = idsDe(chaveIds).filter((id) => !escolhidos.some((p) => p.id === id));
    if (!faltam.length) return;
    let vivo = true;
    void (async () => {
      try {
        const r = await apiRequest("GET", `/admin/perfis/busca?ids=${faltam.join(",")}`);
        const body = (await r.json().catch(() => ({}))) as { data?: Perfil[] };
        if (vivo && body.data) setEscolhidos((atual) => [...atual, ...body.data!.filter((p) => !atual.some((a) => a.id === p.id))]);
      } catch {
        /* sem nome, fica o número */
      }
    })();
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveIds]);

  useEffect(() => {
    const q = busca.trim();
    if (q.length < 2) {
      setAchados([]);
      return;
    }
    let vivo = true;
    const t = setTimeout(async () => {
      setBuscando(true);
      try {
        const r = await apiRequest("GET", `/admin/perfis/busca?q=${encodeURIComponent(q)}`);
        const body = (await r.json().catch(() => ({}))) as { data?: Perfil[] };
        if (vivo) setAchados(body.data || []);
      } catch {
        if (vivo) setAchados([]);
      } finally {
        if (vivo) setBuscando(false);
      }
    }, 300);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [busca]);

  const escolher = (p: Perfil) => {
    if (ids.includes(p.id)) return;
    setEscolhidos((atual) => (atual.some((a) => a.id === p.id) ? atual : [...atual, p]));
    aoMudar([...ids, p.id].join(","));
    setBusca("");
    setAchados([]);
  };
  const tirar = (id: number) => aoMudar(ids.filter((x) => x !== id).join(","));

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          aria-label="Buscar perfil"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Nome ou e-mail"
          className={`${caixa} pl-9`}
        />
        {buscando ? <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" /> : null}
      </div>
      {achados.length ? (
        <ul className="max-h-48 overflow-y-auto rounded-2xl border border-slate-200 bg-white text-sm">
          {achados.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => escolher(p)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50"
              >
                <span className="min-w-0 truncate">
                  {p.name} <span className="text-xs text-slate-500">{p.email}</span>
                </span>
                <span className="shrink-0 text-[11px] text-slate-500">
                  {p.type === "prestador" ? "Profissional" : "Cliente"}
                  {p.is_excluded ? " · fora dos dados" : p.is_test ? " · teste" : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {ids.length ? (
        <div className="flex flex-wrap gap-1.5">
          {ids.map((id) => {
            const p = escolhidos.find((x) => x.id === id);
            return (
              <span key={id} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                {p ? p.name : `#${id}`}
                <button type="button" aria-label={`Tirar ${p ? p.name : id} do filtro`} onClick={() => tirar(id)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
