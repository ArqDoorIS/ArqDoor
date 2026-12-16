import { useMemo, useState } from "react";
import { History, Loader2, RotateCcw, Save } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { lerNumero, mostrarNumero } from "@/lib/numeroBr";
import { Dica, SectionCard } from "../AdminPrimitives";
import { cn } from "../../utils";
import { Carregando, Erro, ler, quando, useApi } from "./comum";

/**
 * Regras do algoritmo de match editáveis (19/11/2026). Cada mudança vira uma versão nova, com
 * motivo; a mais nova vale para as listas criadas daqui em diante (as antigas guardam a
 * versão com que foram feitas). "Voltar para esta" cria uma versão nova igual a uma antiga.
 *
 *   GET  /admin/algoritmo/config
 *   PUT  /admin/algoritmo/config              { params, motivo }
 *   POST /admin/algoritmo/config/restaurar    { versao, motivo }
 */
type Grupo = "palpite" | "intencao" | "regras" | "preco";
type Params = { palpite: Record<string, number>; intencao: Record<string, number>; regras: Record<string, number | boolean>; preco?: Record<string, number> };
type Versao = { versao: number; params: Params; motivo: string | null; criado_por: string | null; criado_em: string | null };
type Resposta = { ativa: Versao; padrao: Params; limites: Record<Grupo, Record<string, [number, number]>>; versoes: Versao[] };

type Campo = { grupo: Grupo; chave: string; rotulo: string; ajuda: string };
const SECOES: { titulo: string; dica: string; campos: Campo[] }[] = [
  {
    titulo: "Quem entra e quantos",
    dica: "Os filtros e o tamanho da lista. Quem não passa no filtro nunca é sugerido nem ganha percentual.",
    campos: [
      { grupo: "regras", chave: "max_sugestoes", rotulo: "Profissionais na lista", ajuda: "Quantos aparecem para o cliente, somando os dois grupos." },
      { grupo: "regras", chave: "por_grupo", rotulo: "No grupo \"os que mais combinam\"", ajuda: "Os primeiros da lista; o resto vai para \"outras opções\"." },
      { grupo: "regras", chave: "limite_chamados", rotulo: "Chamados de uma vez", ajuda: "Quantos o cliente chama ao mesmo tempo, esperando resposta." },
      { grupo: "regras", chave: "max_chamadas_semana", rotulo: "Chamadas por semana (por profissional)", ajuda: "A partir daqui ele fica \"lotado\" e sai das listas por 7 dias." },
    ],
  },
  {
    titulo: "IA de escolha, selo e espera",
    dica: "Depois das regras, os primeiros pelo encaixe vão à IA de escolha, que só dá bônus (nunca tira) e o selo \"Combina com seu perfil\". Mudanças valem para os pedidos publicados depois de salvar.",
    campos: [
      { grupo: "regras", chave: "n_candidatos_ia", rotulo: "Candidatos que vão à IA", ajuda: "Quantos candidatos vão à IA por pedido (5 a 80). Mais candidatos custam mais e demoram mais." },
      { grupo: "regras", chave: "margem_bonus_ia", rotulo: "Bônus máximo da IA (pontos de %)", ajuda: "O máximo que a IA soma à % do código (0 a 10). 6 = 0, +2, +4 ou +6. 0 desliga o bônus e o selo." },
      { grupo: "regras", chave: "limiar_selo_ia", rotulo: "Bônus para o selo \"Combina com seu perfil\"", ajuda: "O selo aparece quando o bônus passa deste número e há conexão com o perfil. Precisa ser menor que o bônus máximo." },
      { grupo: "regras", chave: "espera_pedidos_s", rotulo: "Espera até a aba Pedidos (segundos)", ajuda: "O pedido só entra na aba Pedidos dos profissionais depois disto, já com a % final e o selo. Assim ninguém manda proposta com a % de antes do bônus." },
      { grupo: "regras", chave: "timeout_ia_escolha_s", rotulo: "Prazo da IA de escolha (segundos)", ajuda: "Se a IA passar disto, a lista sai pela regra do código, sem bônus nem selo (5 a 60)." },
      { grupo: "regras", chave: "avisos_combina_por_dia", rotulo: "Avisos \"combina com você\" por dia", ajuda: "Quantos avisos no celular cada profissional recebe por dia de pedido com o selo (0 desliga)." },
    ],
  },
  {
    titulo: "Histórico e diversidade",
    dica: "O histórico vira uma nota de afinidade (0 a 4, 2 é neutra) pela parte do trabalho do profissional na profissão do pedido. Ninguém vê valores faturados: o painel mostra só a nota e quantos contratos ele concluiu. A vaga de diversidade dá as últimas posições da lista a quem aparece pouco.",
    campos: [
      { grupo: "regras", chave: "historico_min_contratos", rotulo: "Contratos concluídos para o histórico pesar", ajuda: "Abaixo disto o histórico não conta (peso 0) e a nota fica neutra, para não punir nem premiar quem está começando. Padrão 6 (D14)." },
      { grupo: "regras", chave: "peso_historico", rotulo: "Peso do histórico no encaixe", ajuda: "Quanto a nota de afinidade mexe na ordem e no percentual, para quem já passou do mínimo de contratos. 0 = histórico não conta. Poucos contratos puxam a nota para o neutro. Ninguém vê valores faturados: o painel mostra só a nota e a contagem de contratos." },
      { grupo: "regras", chave: "vagas_diversidade", rotulo: "Vagas de diversidade na lista", ajuda: "Quantas das últimas posições (0 a 2, dentro de \"Profissionais na lista\") vão para quem apareceu menos em listas nos últimos 30 dias. Só entra quem passou nas regras, não está abaixo do piso de preço, teve aderência 2 ou mais na IA de escolha e nenhum conflito com o \"não faço\". Empate: sorteio fixo pelo número do pedido. Ele vê a % real dele. 0 desliga." },
    ],
  },
  {
    titulo: "Percentual que o cliente vê",
    dica: "A nota real (1 a 99) é esticada para esta faixa. A ordem nunca muda: quem mais combina continua em cima.",
    campos: [
      { grupo: "regras", chave: "piso_cliente", rotulo: "Mínimo mostrado (%)", ajuda: "O que vê quem combina menos entre os que passaram." },
      { grupo: "regras", chave: "teto_cliente", rotulo: "Máximo mostrado (%)", ajuda: "O que vê o melhor encaixe possível." },
    ],
  },
  {
    titulo: "Pesos do encaixe",
    dica: "Cada profissional começa com 1 e é multiplicado por estes pesos. O resultado decide a ordem e o percentual. Acima de 1 ajuda, abaixo de 1 atrapalha.",
    campos: [
      { grupo: "palpite", chave: "esp1", rotulo: "Profissão principal do pedido", ajuda: "Tem a primeira profissão do pedido no cadastro." },
      { grupo: "palpite", chave: "esp2", rotulo: "Outra profissão do pedido", ajuda: "Tem uma das outras profissões do pedido." },
      { grupo: "palpite", chave: "esp3", rotulo: "Só os serviços do perfil batem", ajuda: "A profissão não bate, mas os serviços que ele descreveu sim." },
      { grupo: "palpite", chave: "fora_area", rotulo: "Fora da área", ajuda: "Não acontece entre os que passam no filtro; fica para a chance do painel." },
      { grupo: "palpite", chave: "evita", rotulo: "Marcou que não faz o serviço", ajuda: "O \"não faço\" do perfil dele cruza com o pedido." },
      { grupo: "palpite", chave: "fora_raio", rotulo: "Fora do raio dele", ajuda: "O pedido fica além do raio que ele atende." },
      { grupo: "palpite", chave: "preco_alto", rotulo: "Preço mínimo alto", ajuda: "O preço mínimo dele passa do limite abaixo." },
      { grupo: "palpite", chave: "preco_limite", rotulo: "Limite do preço (vezes o orçamento)", ajuda: "Ex.: 1,4 = o mínimo dele passa de 1,4 vez o que o cliente pode pagar." },
      { grupo: "palpite", chave: "nota_k", rotulo: "Força da nota", ajuda: "Cada ponto de nota acima de 4,25 multiplica por e^força (1,5 ≈ ×4,5 por ponto). 0 = nota não conta." },
      { grupo: "palpite", chave: "dist_k", rotulo: "Peso da distância (por km)", ajuda: "0,03 = perde cerca de 3% por km. 0 = distância não conta." },
      { grupo: "palpite", chave: "selo", rotulo: "Selo de verificado", ajuda: "Quem passou pela verificação de documentos." },
      { grupo: "palpite", chave: "base", rotulo: "Chance base (só o painel)", ajuda: "Ponto de partida da chance de fechar; não muda a ordem nem o percentual." },
    ],
  },
  {
    titulo: "Preço (estimativa pelo SINAPI e pelo cliente)",
    dica: "Como a ArqDoor estima o preço de cada pedido e compara com o que o profissional cobra. O profissional nunca vê valor nenhum do cliente: só o aviso \"Pode estar abaixo do valor que você costuma cobrar\".",
    campos: [
      { grupo: "preco", chave: "peso_cliente", rotulo: "Peso do orçamento do cliente na média", ajuda: "Quando o cliente oferece menos que o SINAPI, a estimativa é a média dos dois. 0,5 = metade de cada (cliente 300 e SINAPI 500 dá 400). Mais perto de 1, vale mais o que o cliente disse." },
      { grupo: "preco", chave: "tolerancia", rotulo: "Tolerância do aviso (abaixo do mínimo)", ajuda: "0,15 = só avisa quando a estimativa fica mais de 15% abaixo do mínimo do profissional (mínimo 400 e estimativa 350 não avisa)." },
      { grupo: "preco", chave: "muito_abaixo", rotulo: "Orçamento \"muito abaixo\" (fração do SINAPI)", ajuda: "Abaixo desta fração do SINAPI, a IA do pedido avisa o cliente e pergunta se quer rever. 0,33 = menos de um terço. Se ele mantiver, o valor dele continua na média." },
      { grupo: "preco", chave: "peso_nota", rotulo: "Peso da nota de preço no encaixe", ajuda: "Quanto a nota de preço (0 a 4) mexe na ordem e no percentual. 0 = preço não conta. Nota 2 é neutra; confiança baixa também." },
      { grupo: "preco", chave: "fator_servico_pequeno", rotulo: "Fator de serviço pequeno (dias da diária)", ajuda: "Para quem cobra diária: reforma pequena rende menos que obra (deslocamento, preparo, limpeza). Quando o pedido inteiro soma menos dias que o limite abaixo, os dias do SINAPI e da IA são multiplicados por este fator antes de arredondar ao meio dia. 1,5 = 1 dia vira 1,5. 1 desliga." },
      { grupo: "preco", chave: "orcamento_bem_acima", rotulo: "Orçamento bem acima da conta (vezes)", ajuda: "Só informação no painel: quando o orçamento do cliente passa desta vezes a conta (SINAPI e preços dos profissionais), a lista marca \"orçamento bem acima da conta\". Pode ser material incluso, urgência ou serviço maior que o descrito. Não muda a nota nem vai ao app." },
      { grupo: "preco", chave: "limite_servico_pequeno_dias", rotulo: "Limite do serviço pequeno (dias brutos)", ajuda: "Abaixo de quantos dias brutos, somando o pedido inteiro, o fator de serviço pequeno vale. 2 = pedidos de menos de 2 dias." },
    ],
  },
  {
    titulo: "Intenção do cliente (só a chance do painel)",
    dica: "Vale igual para todos os profissionais do mesmo pedido: muda a chance de fechar que o painel mostra, não a ordem nem o percentual. Os sinais da conversa só entram com a chave ligada.",
    campos: [
      { grupo: "intencao", chave: "estagio0", rotulo: "Só pesquisando", ajuda: "" },
      { grupo: "intencao", chave: "estagio1", rotulo: "Comparando", ajuda: "" },
      { grupo: "intencao", chave: "estagio2", rotulo: "Decidido", ajuda: "" },
      { grupo: "intencao", chave: "so_orcando", rotulo: "Só orçando", ajuda: "" },
      { grupo: "intencao", chave: "cartao", rotulo: "Tem pagamento salvo", ajuda: "" },
      { grupo: "intencao", chave: "data_sim", rotulo: "Confirmou a data", ajuda: "" },
      { grupo: "intencao", chave: "data_nao", rotulo: "Não confirmou a data", ajuda: "" },
      { grupo: "intencao", chave: "limite_ok", rotulo: "Orçamento cobre a faixa", ajuda: "" },
      { grupo: "intencao", chave: "limite_baixo", rotulo: "Orçamento abaixo da faixa", ajuda: "" },
      { grupo: "intencao", chave: "corte_fraco", rotulo: "Corte de intenção fraca", ajuda: "Abaixo disto o painel chama a intenção de fraca." },
    ],
  },
];

/** Mostra no padrão pt-BR ("1.000", "0,03"); o campo mostra igual e lerNumero lê de volta o mesmo número. */
const fmt = (v: unknown) => (typeof v === "number" ? mostrarNumero(v, 4) : String(v));
/** "1.000" = mil, "1,5" e "1.5" = um e meio; vazio é NaN (o campo fica vermelho, não vira 0). */
const paraNumero = lerNumero;

/** Quantos números mudaram entre duas versões. */
const diferencas = (a: Params, b: Params) =>
  (["palpite", "intencao", "regras", "preco"] as Grupo[]).flatMap((g) => Object.keys(a[g] || {}).filter((k) => a[g]?.[k] !== b[g]?.[k]).map((k) => `${g}.${k}`));

/** O que está nos campos, com a versão de onde saiu. */
type Rascunho = { de: Versao; campos: Record<string, string>; sinais: boolean; exigirSelo: boolean };
const rascunhoDe = (v: Versao): Rascunho => {
  const campos: Record<string, string> = {};
  for (const s of SECOES) for (const c of s.campos) campos[`${c.grupo}.${c.chave}`] = fmt(v.params[c.grupo]?.[c.chave]);
  return { de: v, campos, sinais: Boolean(v.params.regras.usar_sinais_na_chance), exigirSelo: Boolean(v.params.regras.exigir_selo) };
};
/** Texto de ajuda da chave do selo de verificado (D15, item 1.c). */
export const AJUDA_EXIGIR_SELO = "Ligada, quem não tem o selo de verificado some das sugestões e da contagem que a IA do pedido faz para o cliente (\"tem N profissionais\"). Desligada, o selo só ajuda no encaixe. Vale para os pedidos publicados depois de salvar.";

export function RegrasDoAlgoritmo() {
  const { dado, erro, deNovo } = useApi<Resposta>("/admin/algoritmo/config");
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; ruim?: boolean } | null>(null);
  const [verVersoes, setVerVersoes] = useState(false);

  const ativa = dado?.ativa?.params ? dado.ativa : null;
  // O rascunho nasce da versão carregada neste mesmo render, antes de a tela aparecer (na primeira
  // carga e quando chega a versão nova depois de salvar). Antes ele começava vazio e um efeito o
  // preenchia depois: havia um render com os campos em branco, tudo contado como "mudou" e o salvar
  // montado com zeros. O teste do painel às vezes pegava esse render no CI.
  if (ativa && rascunho?.de !== ativa) setRascunho(rascunhoDe(ativa));
  const pronto = ativa && rascunho?.de === ativa ? rascunho : null;

  const montado = useMemo<Params | null>(() => {
    if (!pronto) return null;
    const p: Params = JSON.parse(JSON.stringify(pronto.de.params));
    for (const s of SECOES) for (const c of s.campos) {
      const n = paraNumero(pronto.campos[`${c.grupo}.${c.chave}`] ?? "");
      if (Number.isFinite(n)) ((p[c.grupo] ??= {}) as Record<string, number | boolean>)[c.chave] = n;
    }
    p.regras.usar_sinais_na_chance = pronto.sinais;
    // servidor sem a chave (antes da fase 5) não recebe o campo
    if (dado?.padrao?.regras?.exigir_selo !== undefined) p.regras.exigir_selo = pronto.exigirSelo;
    return p;
  }, [pronto, dado]);

  if (erro) return <SectionCard title="Regras do algoritmo"><Erro msg={erro} /></SectionCard>;
  if (!dado || !ativa || !pronto || !montado || !dado.padrao || !dado.limites) return <SectionCard title="Regras do algoritmo"><Carregando /></SectionCard>;
  const versoes = Array.isArray(dado.versoes) ? dado.versoes : [];
  const campos = pronto.campos;
  const sinais = pronto.sinais;
  const temExigirSelo = dado.padrao.regras?.exigir_selo !== undefined;
  const mudarCampo = (id: string, valor: string) => setRascunho((r) => (r ? { ...r, campos: { ...r.campos, [id]: valor } } : r));

  const mudou = diferencas(ativa.params, montado);
  const foraDoLimite = (c: Campo) => {
    const [min, max] = dado.limites[c.grupo]?.[c.chave] ?? [-Infinity, Infinity];
    const n = paraNumero(campos[`${c.grupo}.${c.chave}`] ?? "");
    return !Number.isFinite(n) || n < min || n > max ? `entre ${fmt(min)} e ${fmt(max)}` : null;
  };
  // servidor sem o grupo (ex.: "preco" antes da fase 3): o campo não aparece nem trava o salvar
  const disponivel = (c: Campo) => dado.padrao[c.grupo]?.[c.chave] !== undefined;
  const secoes = SECOES.map((s) => ({ ...s, campos: s.campos.filter(disponivel) })).filter((s) => s.campos.length);
  const invalidos = secoes.flatMap((s) => s.campos).filter(foraDoLimite);

  const salvar = async () => {
    if (!pronto || !montado) return;
    // pede confirmação antes de gravar, como o "restaurar" (lote 2, E3)
    if (!window.confirm(`Salvar as regras como versão ${(versoes[0]?.versao ?? 0) + 1}? Vale para as listas criadas daqui em diante.`)) return;
    setSalvando(true); setAviso(null);
    try {
      const r = (await apiRequest("PUT", "/admin/algoritmo/config", { params: montado, motivo: motivo.trim() }).then(ler)) as { versao: number };
      setAviso({ texto: `Salvo como versão ${r.versao}. Vale para as listas criadas daqui em diante.` });
      setMotivo("");
      deNovo();
    } catch (e: any) { setAviso({ texto: e.message, ruim: true }); } finally { setSalvando(false); }
  };
  const restaurar = async (versao: number) => {
    if (!window.confirm(versao === 0 ? "Voltar às regras de fábrica? Vira uma versão nova." : `Voltar às regras da versão ${versao}? Vira uma versão nova.`)) return;
    setSalvando(true); setAviso(null);
    try {
      const r = (await apiRequest("POST", "/admin/algoritmo/config/restaurar", { versao }).then(ler)) as { versao: number };
      setAviso({ texto: `Pronto: a versão ${r.versao} repete as regras da ${versao === 0 ? "fábrica" : `versão ${versao}`}.` });
      deNovo();
    } catch (e: any) { setAviso({ texto: e.message, ruim: true }); } finally { setSalvando(false); }
  };

  return (
    <SectionCard title="Regras do algoritmo" subtitle={`Em vigor: ${ativa.versao === 0 ? "regras de fábrica" : `versão ${ativa.versao}`}${ativa.criado_em ? ` · ${quando(ativa.criado_em)}` : ""}${ativa.criado_por ? ` · ${ativa.criado_por}` : ""}`}
      dica="Tudo o que o algoritmo usa para montar a lista e dar o percentual. Cada mudança vira uma versão nova com motivo, e cada lista guarda a versão com que foi feita. Mudanças valem para as listas criadas depois de salvar."
      action={<button type="button" onClick={() => setVerVersoes((v) => !v)} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"><History className="h-3.5 w-3.5" />{verVersoes ? "Fechar versões" : `Versões (${versoes.length})`}</button>}>
      <div className="space-y-4" data-testid="regras-do-algoritmo">
        {verVersoes ? (
          <div className="rounded-xl border border-slate-200">
            <ul className="max-h-72 divide-y divide-slate-100 overflow-auto text-sm">
              {versoes.map((v, i) => {
                const anterior = versoes[i + 1]?.params ?? dado.padrao;
                const d = diferencas(anterior, v.params);
                return (
                  <li key={v.versao} className="flex flex-wrap items-start gap-2 px-3 py-2" data-testid="versao-do-algoritmo">
                    <span className="min-w-0 flex-1">
                      <b className="text-slate-900">Versão {v.versao}</b>{v.versao === ativa.versao ? <span className="ml-1.5 rounded bg-emerald-50 px-1.5 text-[11px] font-bold text-emerald-700">em vigor</span> : null}
                      <span className="block text-xs text-slate-500">{quando(v.criado_em)} · {v.criado_por ?? "—"} · {v.motivo ?? "sem motivo"}</span>
                      <span className="block text-[11px] text-slate-400">{d.length ? `mudou: ${d.join(", ")}` : "igual à anterior"}</span>
                    </span>
                    {v.versao !== ativa.versao ? <button type="button" disabled={salvando} onClick={() => void restaurar(v.versao)} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 ring-1 ring-slate-200 hover:ring-orange-300">Voltar para esta</button> : null}
                  </li>
                );
              })}
              <li className="flex items-center gap-2 px-3 py-2">
                <span className="flex-1 text-xs text-slate-500"><b className="text-slate-900">Regras de fábrica</b> · as do lançamento</span>
                {ativa.versao !== 0 ? <button type="button" disabled={salvando} onClick={() => void restaurar(0)} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 ring-1 ring-slate-200 hover:ring-orange-300"><RotateCcw className="h-3 w-3" />Voltar às de fábrica</button> : null}
              </li>
            </ul>
          </div>
        ) : null}

        {secoes.map((s) => (
          <div key={s.titulo}>
            <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{s.titulo}<Dica texto={s.dica} /></p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {s.campos.map((c) => {
                const id = `${c.grupo}.${c.chave}`;
                const fabrica = dado.padrao[c.grupo]?.[c.chave];
                const alterado = montado[c.grupo]?.[c.chave] !== ativa.params[c.grupo]?.[c.chave];
                const ruim = foraDoLimite(c);
                return (
                  <label key={id} className={cn("block rounded-xl border px-3 py-2", ruim ? "border-rose-300 bg-rose-50/40" : alterado ? "border-orange-300 bg-orange-50/40" : "border-slate-200")}>
                    <span className="block text-xs font-semibold text-slate-800">{c.rotulo}</span>
                    <input aria-label={c.rotulo} inputMode="decimal" value={campos[id] ?? ""} onChange={(e) => mudarCampo(id, e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-semibold outline-none focus:border-orange-400" />
                    <span className="mt-0.5 block text-[11px] text-slate-400">{ruim ? <b className="text-rose-700">Precisa ficar {ruim}. </b> : null}{c.ajuda} Fábrica: {fmt(fabrica)}.</span>
                  </label>
                );
              })}
            </div>
            {s.titulo === "Quem entra e quantos" && temExigirSelo ? (
              <label className={cn("mt-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs", pronto.exigirSelo !== Boolean(ativa.params.regras.exigir_selo) ? "border-orange-300 bg-orange-50/40" : "border-slate-200")}>
                <input type="checkbox" aria-label="Só profissionais verificados recebem sugestões" checked={pronto.exigirSelo} className="mt-0.5"
                  onChange={(e) => { const ligado = e.target.checked; setRascunho((r) => (r ? { ...r, exigirSelo: ligado } : r)); }} />
                <span>
                  <b className="block font-semibold text-slate-800">Só profissionais verificados recebem sugestões</b>
                  <span className="block text-[11px] text-slate-400">{AJUDA_EXIGIR_SELO} Fábrica: desligada.</span>
                </span>
              </label>
            ) : null}
            {s.titulo.startsWith("Intenção") ? (
              <label className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={sinais} onChange={(e) => { const ligado = e.target.checked; setRascunho((r) => (r ? { ...r, sinais: ligado } : r)); }} />
                Usar os sinais da conversa com a IA na chance (deixe desligado até a auditoria dar 90% de acerto)
              </label>
            ) : null}
          </div>
        ))}

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs text-slate-600">{mudou.length ? <>Mudanças: <b>{mudou.length}</b> ({mudou.join(", ")})</> : "Nada mudou ainda."}</p>
          <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} placeholder="Motivo da mudança (fica no histórico de versões)"
            className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-orange-400" />
          {aviso ? <p role="status" className={cn("mt-2 rounded-lg px-3 py-1.5 text-xs font-semibold", aviso.ruim ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{aviso.texto}</p> : null}
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" disabled={!mudou.length || salvando} onClick={() => setRascunho(rascunhoDe(ativa))}
              className="rounded-full px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40">Desfazer</button>
            <button type="button" disabled={!pronto || !mudou.length || invalidos.length > 0 || motivo.trim().length < 3 || salvando} onClick={() => void salvar()}
              className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40">
              {salvando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Salvar como versão {(versoes[0]?.versao ?? 0) + 1}
            </button>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
