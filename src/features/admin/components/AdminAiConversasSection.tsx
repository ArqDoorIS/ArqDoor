import { useEffect, useState } from "react";
import { ChevronLeft, Download, Loader2, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { SectionCard, StatusBadge } from "./AdminPrimitives";
import { SinaisConsolidados, SinaisDoTurno, type Sinal } from "./SinaisDaIA";
import { baixarConversa } from "./conversaParaBaixar";
import { BotaoBaixarConversa } from "./analise/ConversaCompleta";
import { FalaComNegrito } from "./FalaComNegrito";
import { CartaoNaConversa, ehCartao, type LinhaDeCartao } from "./CartaoNaConversa";

/**
 * Cópia das conversas com a IA (15/11/2026): quem usou, qual IA, por qual botão entrou e a
 * conversa inteira. Backend: GET /admin/ai-conversas, GET /admin/ai-conversas/:id.
 * A cópia é gravada depois que a IA responde, sem atrasar quem está usando.
 *
 * Abas "Com conta" e "Sem conta" (03/12/2026): o teste da primeira entrada (roteiro do app ou IA
 * aberta) fica no espaço dele, sem misturar com as conversas dos perfis. Sem conta, cada item
 * mostra a data, a cidade aproximada (se houver), se foi roteiro ou IA e se a pessoa entrou numa
 * conta depois (e qual). Ali a busca procura no que foi dito, e sem busca todas aparecem.
 */
type Pessoa = { id: number; nome?: string; email?: string; tipo?: string; criada_em?: string | null } | null;
type Linha = { id: number; tipo: string; origem: string; publica: boolean; turnos: number; erros: number; ultima_em: string; criada_em: string; pessoa: Pessoa; primeira_mensagem: string | null; modo?: "roteiro" | "ia" | null; cidade?: string | null; conta?: Pessoa };
type Bastidores = { entendi?: string | null; suposicoes?: string[]; faltando?: string[]; confianca?: string | null; calculos?: { ferramenta: string; erro?: string; resultado?: unknown }[] };
type Fala = { de: "eu" | "ia"; texto: string; em: string; bastidores?: Bastidores; sinais?: { aceitos?: Sinal[]; recusados?: Sinal[] } };
// cartões abertos na conversa (03/12/2026): linhas "cartao" entre as falas (CartaoNaConversa)
type Conversa = Linha & { conta?: Pessoa; mensagens: (Fala | LinhaDeCartao)[]; resultado: unknown; sinais?: Record<string, Sinal> | null };

/** O que a IA entendeu, supôs, deixou faltando e calculou naquele turno (o app não mostra). */
function BastidoresDoTurno({ b }: { b: Bastidores }) {
  const linhas: [string, string][] = [];
  if (b.entendi) linhas.push(["Entendeu", b.entendi]);
  if (b.suposicoes?.length) linhas.push(["Supondo", b.suposicoes.join("; ")]);
  if (b.faltando?.length) linhas.push(["Falta", b.faltando.join("; ")]);
  if (b.confianca) linhas.push(["Confiança", b.confianca]);
  if (b.calculos?.length) linhas.push(["Calculou", b.calculos.map((c) => (c.erro ? `${c.ferramenta}: erro (${c.erro})` : c.ferramenta)).join(", ")]);
  if (!linhas.length) return null;
  return (
    <details className="mt-1 text-[11px] text-slate-600">
      <summary className="cursor-pointer font-semibold">Bastidores</summary>
      <dl className="mt-1 space-y-0.5">
        {linhas.map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline">{v}</dd></div>)}
      </dl>
    </details>
  );
}

const TIPOS: Record<string, string> = {
  proposta: "Proposta com IA",
  contrato: "Texto do orçamento",
  pedido: "Pedido do cliente",
  perfil: "Perfil de demanda",
  fases: "Explicação das fases",
};

/** Nome de cada botão/tela por onde a pessoa entra na IA (o app manda o código). */
const ORIGENS: Record<string, string> = {
  inicio_barra: "Início do profissional: barra 'Descreva o serviço'",
  aviso_personalizar: "Início do profissional: aviso 'Personalize sua demanda'",
  ajustes_ia: "Ajustes: Ajustar Inteligência Artificial",
  projetos_proposta_ia: "Projetos: 'Envie uma Proposta com IA'",
  projetos_convite_ia: "Projetos: 'Crie um convite com IA'",
  rascunho: "Projetos: continuar um rascunho",
  historico: "Proposta com IA: histórico de conversas",
  chat_proposta_ia: "Conversa com o cliente: 'Proposta com IA'",
  conversas_proposta_ia: "Aba Conversas: 'Envie uma Proposta com IA'",
  nova_proposta: "Proposta manual: 'Montar com a IA'",
  notificacao: "Notificação",
  inicio_busca: "Início do cliente: 'Conte sua obra'",
  inicio_sugestao: "Início do cliente: sugestões",
  projetos_pedido_ia: "Projetos do cliente: 'Publicar um pedido com IA'",
  pedido_ia: "Pedido com IA (outra entrada)",
  onboarding_teste: "Primeira entrada: teste da IA",
  nao_informada: "Não informado (app antigo)",
};

const ler = async (res: Response) => {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message || "Não foi possível falar com o servidor.");
  return body;
};
const quando = (iso?: string) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "");
const turnos = (n: number) => `${n} ${n === 1 ? "turno" : "turnos"}`;
const quem = (p: Pessoa, publica: boolean) => (publica ? "Sem conta (teste)" : p?.nome ? `${p.nome}${p.email ? ` · ${p.email}` : ""}` : `Usuário ${p?.id ?? "?"}`);
const MODOS: Record<string, string> = { roteiro: "Roteiro do app", ia: "IA" };
const dia = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");

/**
 * Em que conta o teste virou: criada depois do teste ("Criou a conta") ou uma que já existia
 * ("Entrou na conta"). Exportada para teste.
 */
export function virouConta(conta: Pessoa | undefined, inicioDoTeste?: string | null): string | null {
  if (!conta) return null;
  const nome = conta.nome ? `${conta.nome}${conta.email ? ` · ${conta.email}` : ""}` : `Usuário ${conta.id}`;
  const criadaDepois = conta.criada_em && inicioDoTeste ? new Date(conta.criada_em).getTime() >= new Date(inicioDoTeste).getTime() - 60_000 : null;
  return `${criadaDepois === false ? "Entrou na conta" : "Criou a conta"}: ${nome}`;
}

/** Linha de detalhes do teste sem conta: roteiro ou IA, cidade e em que conta virou. */
function DetalhesSemConta({ l }: { l: Pick<Linha, "modo" | "cidade" | "conta" | "criada_em"> }) {
  const conta = virouConta(l.conta, l.criada_em);
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
      {l.modo ? <StatusBadge label={MODOS[l.modo] ?? l.modo} tone={l.modo === "ia" ? "sky" : "slate"} /> : null}
      {l.cidade ? <span>{l.cidade}</span> : <span className="text-slate-400">Cidade não informada</span>}
      {conta ? <StatusBadge label={conta} tone="emerald" /> : <span className="text-slate-400">Não virou conta</span>}
    </div>
  );
}

function DetalheDaConversa({ id, aoVoltar }: { id: number; aoVoltar: () => void }) {
  const [c, setC] = useState<Conversa | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    apiRequest("GET", `/admin/ai-conversas/${id}`).then(ler).then((b) => setC(b.conversa)).catch((e) => setErro(e.message));
  }, [id]);
  return (
    <SectionCard
      title={c ? `${TIPOS[c.tipo] ?? c.tipo} · ${quem(c.pessoa, c.publica)}` : "Conversa"}
      subtitle={c ? `Entrou por: ${ORIGENS[c.origem] ?? c.origem} · ${turnos(c.turnos)} · última ${quando(c.ultima_em)}` : undefined}
      action={
        <div className="flex items-center gap-3">
          {c ? (
            <>
              <button type="button" onClick={() => baixarConversa(c, "txt")} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"><Download className="h-4 w-4" /> Baixar .txt</button>
              <button type="button" onClick={() => baixarConversa(c, "json")} className="text-sm font-semibold text-slate-500 hover:text-slate-900">.json</button>
            </>
          ) : null}
          <button type="button" onClick={aoVoltar} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"><ChevronLeft className="h-4 w-4" /> Voltar</button>
        </div>
      }
    >
      {erro ? <p className="text-sm text-red-700">{erro}</p> : !c ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : (
        <div className="space-y-2">
          {c.publica ? <DetalhesSemConta l={{ modo: c.modo, cidade: c.cidade, conta: c.conta, criada_em: c.criada_em ?? (c as unknown as { created_at?: string }).created_at ?? "" }} /> : null}
          {c.sinais ? <div className="rounded-lg border border-slate-200 px-3 py-2"><SinaisConsolidados sinais={c.sinais} titulo="Sinais da conversa (privado, para o palpite)" /></div> : null}
          {c.mensagens.map((m, i) => {
            if (ehCartao(m)) return <CartaoNaConversa key={i} m={m} quando={quando(m.em ?? "")} />;
            // o backend grava a falha da IA como "(erro) motivo" (middlewares/registrarConversaDaIA.js)
            const falhou = m.de === "ia" && m.texto.startsWith("(erro)");
            const cores = m.de === "eu" ? "ml-auto bg-slate-900 text-white" : falhou ? "border border-red-200 bg-red-50 text-red-800" : "bg-orange-50 text-slate-800";
            return (
              <div key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${cores}`}>
                <div className="mb-0.5 text-[10px] opacity-70">{m.de === "eu" ? "Usuário" : falhou ? "IA · falhou" : "IA"} · {quando(m.em)}</div>
                {falhou ? m.texto.replace(/^\(erro\)\s*/, "") : m.de === "ia" ? <FalaComNegrito texto={m.texto} /> : m.texto}
                {m.de === "ia" && m.bastidores ? <BastidoresDoTurno b={m.bastidores} /> : null}
                {m.de === "ia" && m.sinais ? <SinaisDoTurno s={m.sinais} /> : null}
              </div>
            );
          })}
          {c.resultado ? (
            <details className="rounded-lg border border-slate-200 p-2 text-xs">
              <summary className="cursor-pointer font-semibold text-slate-700">O que a IA montou (último retrato)</summary>
              <pre className="mt-2 overflow-auto whitespace-pre-wrap text-[11px] text-slate-600">{JSON.stringify(c.resultado, null, 2)}</pre>
            </details>
          ) : null}
        </div>
      )}
    </SectionCard>
  );
}

export function AdminAiConversasSection({ soComErro = false }: { soComErro?: boolean } = {}) {
  // "com" = as conversas dos perfis; "sem" = o teste sem conta (roteiro ou IA aberta)
  const [aba, setAba] = useState<"com" | "sem">("com");
  const semConta = !soComErro && aba === "sem";
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [total, setTotal] = useState(0);
  const [origens, setOrigens] = useState<string[]>([]);
  const [tipo, setTipo] = useState("");
  const [origem, setOrigem] = useState("");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const [aberta, setAberta] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams({ pagina: String(pagina), ...(soComErro ? { com_erro: "1" } : { publica: semConta ? "1" : "0" }), ...(tipo ? { tipo } : {}), ...(origem && !semConta ? { origem } : {}), ...(busca.trim() ? { busca: busca.trim() } : {}) });
    setLinhas(null);
    apiRequest("GET", `/admin/ai-conversas?${q}`).then(ler)
      .then((b) => { setLinhas(b.conversas ?? []); setTotal(b.total ?? 0); setOrigens(b.origens ?? []); })
      .catch((e) => setErro(e.message));
  }, [tipo, origem, busca, pagina, soComErro, semConta]);

  if (aberta != null) return <div className="mt-2"><DetalheDaConversa id={aberta} aoVoltar={() => setAberta(null)} /></div>;

  const campo = "h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-500";
  const trocarAba = (a: "com" | "sem") => { setAba(a); setPagina(1); setBusca(""); setOrigem(""); };
  const subtitulo = soComErro
    ? `${total} conversas em que a IA falhou ao responder (sem chave, fora do ar, resposta fora do formato…).`
    : semConta
      ? `${total} conversas do teste da primeira entrada, antes do cadastro: roteiro do app ou IA aberta.`
      : `${total} conversas. Cada uma mostra quem usou, qual IA e por qual botão entrou.`;
  return (
    <div className="mt-2 space-y-2">
      <SectionCard title={soComErro ? "Conversas com a IA que deram erro" : "Conversas com a IA"} subtitle={subtitulo}>
        {!soComErro ? (
          <div className="mb-3 inline-flex rounded-xl border border-slate-200 bg-white p-1" role="tablist">
            {([["com", "Com conta"], ["sem", "Sem conta"]] as const).map(([k, n]) => (
              <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => trocarAba(k)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${aba === k ? "bg-orange-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                {n}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mb-3 flex flex-wrap gap-2">
          <select value={tipo} onChange={(e) => { setTipo(e.target.value); setPagina(1); }} className={campo}>
            <option value="">Todas as IAs</option>
            {Object.entries(TIPOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          {!semConta ? (
            <select value={origem} onChange={(e) => { setOrigem(e.target.value); setPagina(1); }} className={campo}>
              <option value="">Todos os botões</option>
              {origens.map((o) => <option key={o} value={o}>{ORIGENS[o] ?? o}</option>)}
            </select>
          ) : null}
          <label className={`${campo} flex items-center gap-2`}>
            <Search className="h-4 w-4 text-slate-400" />
            <input value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(1); }} placeholder={semConta ? "Palavra da conversa" : "Nome ou e-mail"} aria-label={semConta ? "Buscar no que foi dito" : "Buscar por nome ou e-mail"} className="outline-none" />
          </label>
        </div>
        {erro ? <p className="text-sm text-red-700">{erro}</p> : !linhas ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : linhas.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma conversa ainda.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {linhas.map((l) => (
              <div key={l.id} className="flex items-start gap-2 hover:bg-slate-50">
                <button type="button" onClick={() => setAberta(l.id)} className="flex min-w-0 flex-1 items-start justify-between gap-3 py-2 text-left">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-800">{l.publica ? `Sem conta · ${dia(l.criada_em || l.ultima_em)}` : quem(l.pessoa, l.publica)}</div>
                    <div className="text-xs text-slate-500">{TIPOS[l.tipo] ?? l.tipo} · {ORIGENS[l.origem] ?? l.origem}</div>
                    {l.publica ? <DetalhesSemConta l={l} /> : null}
                    {l.primeira_mensagem ? <div className="truncate text-xs text-slate-600">“{l.primeira_mensagem}”</div> : null}
                  </div>
                  <div className="shrink-0 text-right text-xs text-slate-500">
                    <div>{quando(l.ultima_em)}</div>
                    <div>{turnos(l.turnos)}</div>
                    {l.erros ? <StatusBadge label={`${l.erros} erro(s)`} tone="amber" /> : null}
                  </div>
                </button>
                <BotaoBaixarConversa id={l.id} className="mt-2 shrink-0" />
              </div>
            ))}
          </div>
        )}
        <div className="mt-3 flex items-center gap-2 text-sm">
          <button type="button" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)} className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50">Anterior</button>
          <span className="text-slate-500">Página {pagina}</span>
          <button type="button" disabled={(linhas?.length ?? 0) < 30} onClick={() => setPagina(pagina + 1)} className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50">Próxima</button>
        </div>
      </SectionCard>
    </div>
  );
}
