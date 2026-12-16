import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Calendar, ClipboardList, Download, Hammer, MapPin, Search, Smartphone } from "lucide-react";
import { SectionCard } from "./AdminPrimitives";
import { Alternador, Barras, Bloco, Carregando, Erro, EtiquetaPH, Janela, MiniKpis, parte, quando, useApi, type ConteudoJanela } from "./analise/comum";
import { baixarArquivo } from "./baixarArquivo";
import { cn } from "../utils";
import {
  csvDasRespostas, filtrarLinhas, nomeDaPessoa, respostaEmTexto,
  type Definicao, type LinhaDaPesquisa, type PesquisaNoSeletor, type RespostaDoServidor, type Resumo,
} from "./pesquisas/regras";

/**
 * Pesquisas (12/12/2026): o lugar padrão das respostas das pesquisas do app. Seletor da
 * pesquisa, resumo no topo e a lista por pessoa embaixo; clicar abre o perfil numa janela.
 * Owner e reviewer. Os textos das perguntas e das opções vêm do backend (a definição da
 * pesquisa), nunca ficam fixos aqui.
 */

const nota = (n?: number | null) => (n == null ? "-" : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }));
const dataCurta = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "-");

function ResumoDaPesquisa({ d, r, linhas }: { d: Definicao; r: Resumo; linhas: LinhaDaPesquisa[] }) {
  const escala = d.perguntas.find((p) => p.tipo === "escala");
  const mediaEscala = escala ? r.perguntas[escala.campo]?.media : null;
  const outras = linhas.filter((l) => !l.agora_nao && l.p2 === "outra" && l.p2_outra);
  return (
    <div className="space-y-3" data-testid="resumo-da-pesquisa">
      <MiniKpis
        itens={[
          ["Respostas", r.total, "no período"],
          ["Responderam", r.responderam, `${parte(r.responderam, r.total)}% do total`],
          ["Agora não", r.agora_nao, `${parte(r.agora_nao, r.total)}% do total`],
          [escala ? `Média da ${escala.campo.toUpperCase()}` : "Média", mediaEscala == null ? "-" : `${nota(mediaEscala)} de ${escala?.max ?? 5}`, escala ? `${r.perguntas[escala.campo]?.respondidas ?? 0} notas` : undefined],
        ]}
      />
      <div className="grid gap-3 lg:grid-cols-2">
        {d.perguntas.map((p) => {
          const rp = r.perguntas[p.campo];
          const titulo = `${p.campo.toUpperCase()} · ${p.texto}`;
          if (!rp) return null;
          if (p.tipo === "opcao") {
            const linhas = [...(rp.contagem ?? [])].sort((a, b) => b.total - a.total).map((c) => [c.fora_da_definicao ? `${c.rotulo} (fora da definição)` : c.rotulo, c.total] as [string, number]);
            return (
              <Bloco key={p.campo} titulo={titulo} fonte={`${rp.respondidas} escolheram`}>
                <Barras linhas={linhas} total={rp.respondidas} />
                <p className="mt-2 text-[11px] text-slate-400">Contagem pela opção, não pela posição: o app embaralha a ordem.</p>
                {outras.length ? (
                  <div className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Escrito em "{p.opcoes?.find((o) => o.id === "outra")?.rotulo ?? "Outra"}", os mais recentes</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {outras.slice(0, 5).map((l) => (
                        <li key={l.id} className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700" data-testid="escrita-recente">{l.p2_outra} <span className="text-slate-400">· {nomeDaPessoa(l)}</span></li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Bloco>
            );
          }
          if (p.tipo === "escala") {
            const linhas = (rp.distribuicao ?? []).map((x) => [`${x.nota} · ${x.rotulo}`, x.total] as [string, number]);
            return (
              <Bloco key={p.campo} titulo={titulo} fonte={`média ${nota(rp.media)} · ${rp.respondidas} notas`}>
                {p.contexto ? <p className="mb-2 text-xs text-slate-500">{p.contexto}</p> : null}
                <Barras linhas={linhas} total={rp.respondidas} cor="bg-blue-400" />
              </Bloco>
            );
          }
          return (
            <Bloco key={p.campo} titulo={titulo} fonte={`${rp.respondidas} escreveram`}>
              <ul className="space-y-1.5">
                {linhas.filter((l) => !l.agora_nao && l.p1).slice(0, 5).map((l) => (
                  <li key={l.id} className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700" data-testid="escrita-recente">{l.p1} <span className="text-slate-400">· {nomeDaPessoa(l)}</span></li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-slate-400">As mais recentes. Todas estão na lista abaixo e no CSV.</p>
            </Bloco>
          );
        })}
      </div>
    </div>
  );
}

/** A janela de perfil: quem é (sem contato) e a resposta inteira, com os textos da definição. */
function PerfilDaResposta({ d, l }: { d: Definicao; l: LinhaDaPesquisa }) {
  return (
    <div className="space-y-4" data-testid="perfil-da-resposta">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        <EtiquetaPH id={l.user_id} />
        <span className="inline-flex items-center gap-1"><Hammer className="h-3.5 w-3.5 text-slate-400" />{l.profissao || "Sem profissão no perfil"}</span>
        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-slate-400" />{l.cidade ? `${l.cidade}${l.uf ? `/${l.uf}` : ""}` : "Sem cidade"}</span>
        <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400" />conta desde {dataCurta(l.conta_desde)}</span>
        {l.verificado ? <span className="inline-flex items-center gap-1 text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" />verificado</span> : null}
        {l.plataforma || l.versao ? <span className="inline-flex items-center gap-1"><Smartphone className="h-3.5 w-3.5 text-slate-400" />{[l.plataforma, l.versao].filter(Boolean).join(" · ")}</span> : null}
      </div>
      {l.agora_nao ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Tocou em "Agora não" em {quando(l.data)}: viu o convite e não respondeu.</p>
      ) : (
        <ol className="space-y-2">
          {d.perguntas.map((p) => (
            <li key={p.campo} className="rounded-xl border border-slate-200 px-3 py-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{p.campo.toUpperCase()} · {p.texto}</p>
              <p className={cn("mt-1 whitespace-pre-wrap break-words text-sm", l.pulou.includes(p.campo) ? "italic text-slate-400" : "text-slate-900")}>{respostaEmTexto(p, l)}</p>
              {p.tipo === "opcao" && l.p2_posicao ? <p className="mt-0.5 text-[11px] text-slate-400">Estava na posição {l.p2_posicao} da tela.</p> : null}
            </li>
          ))}
        </ol>
      )}
      <p className="text-[11px] text-slate-400">Respondeu em {quando(l.data)}. Telefone, e-mail e documento ficam fora desta tela.</p>
    </div>
  );
}

export function AdminPesquisasSection() {
  const lista = useApi<{ pesquisas: PesquisaNoSeletor[] }>("/admin/pesquisas");
  const pesquisas = lista.dado?.pesquisas ?? [];
  const [chave, setChave] = useState<string | null>(null);
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [busca, setBusca] = useState("");
  const [quais, setQuais] = useState<"todas" | "responderam" | "agora_nao">("todas");
  const [janela, setJanela] = useState<ConteudoJanela>(null);

  // a pesquisa mais recente (a última da definição) abre sozinha
  useEffect(() => {
    if (!chave && pesquisas.length) setChave(pesquisas[pesquisas.length - 1].chave);
  }, [chave, pesquisas]);

  const q = new URLSearchParams();
  if (de) q.set("de", de);
  if (ate) q.set("ate", ate);
  const caminho = chave ? `/admin/pesquisas/${encodeURIComponent(chave)}/respostas${q.toString() ? `?${q}` : ""}` : null;
  const { dado, erro } = useApi<RespostaDoServidor>(caminho);
  const atual = dado && dado.pesquisa.chave === chave ? dado : null;
  const linhas = useMemo(() => (atual ? filtrarLinhas(atual.respostas, busca, quais) : []), [atual, busca, quais]);

  const baixarCsv = () => {
    if (!atual) return;
    const sufixo = [de || "inicio", ate || "hoje"].join("_a_");
    baixarArquivo(csvDasRespostas(atual.pesquisa, linhas), `pesquisa-${atual.pesquisa.chave}-${sufixo}.csv`, "text/csv;charset=utf-8");
  };

  const abrir = (l: LinhaDaPesquisa) => atual && setJanela({
    titulo: nomeDaPessoa(l),
    sub: `#${l.user_id} · ${atual.pesquisa.titulo}`,
    corpo: <PerfilDaResposta d={atual.pesquisa} l={l} />,
  });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Pesquisas"
        subtitle="Respostas das pesquisas do app, por pessoa. Pesquisa nova aparece aqui sozinha."
        dica="Cada pesquisa é uma chave no backend (src/constants/pesquisas.js) com os textos das perguntas e das opções. Esta tela lê esses textos; nada fica fixo aqui."
        action={atual ? (
          <button type="button" onClick={baixarCsv} disabled={!linhas.length} data-testid="baixar-csv" className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">
            <Download className="h-3.5 w-3.5" />Baixar CSV
          </button>
        ) : null}
      >
        {lista.erro ? <Erro msg={lista.erro} /> : !lista.dado ? <Carregando /> : !pesquisas.length ? (
          <p className="text-sm text-slate-500">Nenhuma pesquisa definida no backend.</p>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs font-semibold text-slate-600">
              Pesquisa
              <select value={chave ?? ""} onChange={(e) => setChave(e.target.value)} aria-label="Pesquisa" data-testid="seletor-pesquisa" className="min-w-64 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900">
                {pesquisas.map((p) => <option key={p.chave} value={p.chave}>{p.titulo} · {p.total} {p.total === 1 ? "resposta" : "respostas"}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-semibold text-slate-600">
              De
              <input type="date" value={de} onChange={(e) => setDe(e.target.value)} aria-label="De" className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-slate-600">
              Até
              <input type="date" value={ate} onChange={(e) => setAte(e.target.value)} aria-label="Até" className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
            </label>
            {de || ate ? <button type="button" onClick={() => { setDe(""); setAte(""); }} className="pb-2 text-xs font-semibold text-orange-700 hover:underline">Limpar período</button> : null}
            {atual?.pesquisa.descricao ? <p className="basis-full text-xs text-slate-500">{atual.pesquisa.descricao}</p> : null}
          </div>
        )}
      </SectionCard>

      {erro ? <Erro msg={erro} /> : chave && !atual ? <Carregando /> : null}

      {atual ? (
        <>
          <SectionCard title="Resumo" subtitle={`${atual.pesquisa.titulo}${de || ate ? ` · ${de ? dataCurta(`${de}T12:00:00`) : "início"} a ${ate ? dataCurta(`${ate}T12:00:00`) : "hoje"}` : " · todo o período"}`}>
            <ResumoDaPesquisa d={atual.pesquisa} r={atual.resumo} linhas={atual.respostas} />
          </SectionCard>

          <SectionCard title="Por pessoa" subtitle="Clique numa linha para abrir o perfil e a resposta inteira.">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <label className="flex min-w-64 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <Search className="h-4 w-4 text-slate-400" />
                <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo nome, profissão, cidade ou código" aria-label="Buscar pessoa" className="w-full outline-none" />
              </label>
              <Alternador valor={quais} mudar={setQuais} opcoes={[["todas", "Todas"], ["responderam", "Responderam"], ["agora_nao", "Agora não"]]} />
            </div>
            {atual.truncado ? <p className="mb-2 text-xs text-amber-700">Mostrando as {atual.limite} mais recentes. O resumo conta todas; filtre o período para ver as outras.</p> : null}
            {!linhas.length ? <p className="text-sm text-slate-500">Nenhuma resposta {atual.respostas.length ? "com esse filtro" : "neste período"}.</p> : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[760px] text-left text-sm" data-testid="lista-da-pesquisa">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Pessoa</th>
                      <th className="px-3 py-2 font-semibold">Data</th>
                      {atual.pesquisa.perguntas.map((p) => <th key={p.campo} className="px-3 py-2 font-semibold" title={p.texto}>{p.campo.toUpperCase()}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linhas.map((l) => (
                      <tr key={l.id} onClick={() => abrir(l)} className="cursor-pointer align-top hover:bg-orange-50/40" data-testid="linha-da-pesquisa">
                        <td className="px-3 py-2">
                          <button type="button" onClick={(e) => { e.stopPropagation(); abrir(l); }} className="text-left">
                            <b className="block text-slate-900">{nomeDaPessoa(l)}</b>
                            <small className="text-xs text-slate-500">#{l.user_id}{l.profissao ? ` · ${l.profissao}` : ""}</small>
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-500">{quando(l.data)}</td>
                        {l.agora_nao ? (
                          <td colSpan={atual.pesquisa.perguntas.length} className="px-3 py-2"><span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Agora não</span></td>
                        ) : atual.pesquisa.perguntas.map((p) => (
                          <td key={p.campo} className={cn("max-w-[340px] px-3 py-2 text-xs", l.pulou.includes(p.campo) ? "italic text-slate-400" : "text-slate-700")}>
                            <span className="whitespace-pre-wrap break-words">{respostaEmTexto(p, l)}</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-2 text-[11px] text-slate-400"><ClipboardList className="mr-1 inline h-3 w-3" />{linhas.length} de {atual.respostas.length} na lista.</p>
          </SectionCard>
        </>
      ) : null}

      <Janela conteudo={janela} fechar={() => setJanela(null)} />
    </div>
  );
}
