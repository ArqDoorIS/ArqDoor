/**
 * Fila da Vitrine no painel (18/12/2026, decisão do Rafael: ele cuida da fila pelo admin).
 * GET /admin/vitrine/fila e os registros de estorno, repasse e decisão do problema. Como na visita
 * e na fase, aqui fica só o REGISTRO do que foi feito à mão na Pagar.me: nada chama a Pagar.me.
 */
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { enderecoDaFoto } from "@/features/vitrine/api";
import { Carregando, Erro, ler, useApi } from "../analise/comum";

type Pessoa = { id: number; nome: string | null; nome_completo?: string | null; email?: string | null; telefone?: string | null };
type Evento = { tipo: string; autor: string; em: string; dados?: Record<string, unknown> };
export type LinhaDaFila = {
  codigo: string; status: "estorno_pendente" | "problema_relatado" | "em_liberacao" | "confirmado";
  cliente: Pessoa; profissional: Pessoa; total_cobrado: number; valor_profissional: number; valor?: number;
  meio: string | null; parcelas?: number; pago_em: string | null; desde: string | null; dias_esperando: number | null;
  motivo?: string; confirmado_por?: string; problema?: { motivo: string; texto: string | null } | null;
  data_passou_sem_servico_feito?: boolean; data_agendada?: string | null; horario_agendado?: string | null;
  historico?: Evento[]; fotos_do_servico?: { url: string; recebida_em: string }[];
  prazo_para_confirmar?: string | null; janela_de_confirmacao?: "24h" | "3d"; foto_pendente?: boolean;
  /** 2 dias úteis depois de o valor ficar disponível (19/12/2026); no cartão, o da 1ª parcela; null sem confirmação */
  repasse_previsto_ate?: string | null;
  /** no cartão, um repasse por parcela, mês a mês (sem antecipação); no Pix, um só */
  repasses_previstos?: { parcela: number; disponivel_em: string; ate: string }[];
};

/** Repasse liberado que passou do prazo de 2 dias úteis. */
export const repasseAtrasado = (l: Pick<LinhaDaFila, "status" | "repasse_previsto_ate">, agora: Date = new Date()) =>
  l.status === "confirmado" && Boolean(l.repasse_previsto_ate) && new Date(l.repasse_previsto_ate!).getTime() < agora.getTime();
/** Pagamento em dobro (H5, 18/12/2026 18h41): outra tentativa paga com o pedido já pago. */
export type CasoEmDobro = {
  codigo: string; status: string; cliente: Pessoa; profissional: Pessoa; total_cobrado: number; meio: string | null; pago_em: string | null;
  order: string; cobranca: string | null; valor: number | null; desde: string | null; dias_esperando: number | null;
};
type Fila = { estornos_pendentes: LinhaDaFila[]; problemas: LinhaDaFila[]; pagamentos_em_dobro?: CasoEmDobro[]; em_liberacao?: LinhaDaFila[]; repasses_liberados: LinhaDaFila[] };

export const brl = (v?: number | null) => `R$ ${Number(v ?? 0).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
const quando = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : "-");

export const MOTIVO_DO_ESTORNO: Record<string, string> = {
  recusado: "Recusado pelo profissional",
  cancelado_cliente: "Cancelado pelo cliente",
  problema_relatado: "Problema relatado: a equipe decidiu estornar",
  prazo_de_resposta: "Sem resposta do profissional em 5 dias",
  prazo_para_agendar: "Sem data marcada em 3 dias úteis",
};
const MOTIVO_DO_PROBLEMA: Record<string, string> = { nao_apareceu: "Não apareceu", nao_executado: "Não fez o serviço", problemas: "Serviço com problemas", outro: "Outro" };
const EVENTO: Record<string, string> = {
  criado: "Pedido montado", pago: "Pago", aceito: "Aceito", data_marcada: "Data marcada", recusado: "Recusado", cancelado: "Cancelado pelo cliente",
  prazo_vencido: "Sem resposta em 5 dias", prazo_agendar_vencido: "Sem data em 3 dias úteis", servico_feito: "Serviço feito", confirmado: "Cliente confirmou",
  confirmado_automatico: "Confirmado no fim do prazo", problema_relatado: "Problema relatado", equipe_liberou: "Equipe liberou", equipe_estornou: "Equipe mandou estornar",
  repasse_registrado: "Repasse registrado", estorno_registrado: "Estorno registrado",
  prazo_para_confirmar_vencido: "Prazo para confirmar vencido: em liberação", nao_manifestacao: "Equipe liberou: cliente não se manifestou",
  foto_enviada_apos_liberacao: "Foto enviada depois do prazo",
};

function Contato({ papel, p }: { papel: string; p: Pessoa }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="text-xs text-slate-500">{papel}</p>
      <p className="font-medium text-slate-900">{p.nome_completo || p.nome || `#${p.id}`}</p>
      {p.telefone && <a className="block text-slate-700 underline" href={`tel:${p.telefone}`}>{p.telefone}</a>}
      {p.email && <a className="block truncate text-slate-700 underline" href={`mailto:${p.email}`}>{p.email}</a>}
    </div>
  );
}

/** Registro do que foi feito à mão na Pagar.me: ID da operação, quando e um motivo opcional. */
function Registro({ codigo, tipo, aoFeito }: { codigo: string; tipo: "estorno" | "repasse"; aoFeito: () => void }) {
  const [id, setId] = useState("");
  const [feito, setFeito] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [indo, setIndo] = useState(false);
  const enviar = async () => {
    setErro(null); setIndo(true);
    try {
      await apiRequest("POST", `/admin/vitrine/pedidos/${encodeURIComponent(codigo)}/${tipo}`, { pagarme_operacao_id: id.trim(), feito_em: new Date(feito).toISOString(), motivo: motivo.trim() || undefined }).then(ler);
      aoFeito();
    } catch (e) { setErro((e as Error).message); } finally { setIndo(false); }
  };
  return (
    <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_auto_1fr_auto]" data-testid={`registro-${tipo}-${codigo}`}>
      <label className="text-xs text-slate-600">ID da transação na Pagar.me
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="ex.: or_AbC123 ou ch_..." className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm" data-testid={`id-pagarme-${codigo}`} />
      </label>
      <label className="text-xs text-slate-600">Feito em
        <input type="datetime-local" value={feito} onChange={(e) => setFeito(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
      </label>
      <label className="text-xs text-slate-600">Observação (opcional)
        <input value={motivo} onChange={(e) => setMotivo(e.target.value.slice(0, 1000))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
      </label>
      <button type="button" disabled={indo || id.trim().length < 6} onClick={() => void enviar()} className="self-end rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40">
        {tipo === "estorno" ? "Registrar estorno" : "Registrar repasse"}
      </button>
      {erro && <p className="text-sm text-rose-700 sm:col-span-4">{erro}</p>}
    </div>
  );
}

function DecidirProblema({ codigo, aoFeito }: { codigo: string; aoFeito: () => void }) {
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const decidir = async (desfecho: "liberar" | "estornar") => {
    const texto = desfecho === "liberar" ? "Liberar o pagamento para o profissional?\n\nO pedido vai para os repasses liberados." : "Mandar estornar?\n\nO pedido vai para os estornos pendentes; o estorno em si é feito na Pagar.me.";
    if (!window.confirm(texto)) return;
    setErro(null);
    try { await apiRequest("POST", `/admin/vitrine/pedidos/${encodeURIComponent(codigo)}/problema`, { desfecho, motivo: motivo.trim() || undefined }).then(ler); aoFeito(); }
    catch (e) { setErro((e as Error).message); }
  };
  return (
    <div className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-slate-50 p-3">
      <label className="min-w-[220px] flex-1 text-xs text-slate-600">O que a equipe decidiu e por quê
        <input value={motivo} onChange={(e) => setMotivo(e.target.value.slice(0, 1000))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
      </label>
      <button type="button" onClick={() => void decidir("estornar")} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white">Estornar ao cliente</button>
      <button type="button" onClick={() => void decidir("liberar")} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white">Liberar ao profissional</button>
      {erro && <p className="w-full text-sm text-rose-700">{erro}</p>}
    </div>
  );
}

/** Pagamento em liberação (18/12/2026 18h02): o prazo venceu sem resposta; só a equipe libera. */
function Liberar({ codigo, aoFeito }: { codigo: string; aoFeito: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const [indo, setIndo] = useState(false);
  const liberar = async () => {
    if (!window.confirm("Liberar o pagamento para o profissional?\n\nO cliente não se manifestou no prazo. O pedido vai para os repasses liberados.")) return;
    setErro(null); setIndo(true);
    try { await apiRequest("POST", `/admin/vitrine/pedidos/${encodeURIComponent(codigo)}/liberar`).then(ler); aoFeito(); }
    catch (e) { setErro((e as Error).message); } finally { setIndo(false); }
  };
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
      <p className="flex-1 text-sm text-slate-600">O cliente não confirmou nem reclamou no prazo.</p>
      <button type="button" disabled={indo} onClick={() => void liberar()} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-40" data-testid={`liberar-${codigo}`}>Liberar</button>
      {erro && <p className="w-full text-sm text-rose-700">{erro}</p>}
    </div>
  );
}

export function ItemDaFila({ l, aoMudar }: { l: LinhaDaFila; aoMudar: () => void }) {
  const tipo = l.status === "estorno_pendente" ? "Estorno pendente" : l.status === "problema_relatado" ? "Problema relatado" : l.status === "em_liberacao" ? "Pagamento em liberação" : "Repasse liberado";
  const cor = l.status === "estorno_pendente" ? "bg-rose-100 text-rose-800" : l.status === "problema_relatado" || l.status === "em_liberacao" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
  const valor = l.status === "confirmado" || l.status === "em_liberacao" ? l.valor_profissional : l.total_cobrado;
  const atrasado = repasseAtrasado(l);
  return (
    <article className="rounded-2xl border border-slate-200 p-4" data-testid={`fila-${l.codigo}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cor}`}>{tipo}</span>
        {l.data_passou_sem_servico_feito && <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-900">Data passou sem serviço feito</span>}
        {atrasado && <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white" data-testid={`repasse-atrasado-${l.codigo}`}>Repasse atrasado</span>}
        {l.foto_pendente && <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-900">Foto pendente</span>}
        <span className="font-mono text-sm text-slate-600">{l.codigo}</span>
        <span className="ml-auto text-lg font-semibold text-slate-900">{brl(valor)}</span>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        {l.status === "estorno_pendente" && <>{MOTIVO_DO_ESTORNO[l.motivo ?? ""] ?? l.motivo}. Devolver ao cliente o total cobrado. </>}
        {l.status === "confirmado" && <>Pagar ao profissional ({l.confirmado_por === "cliente" ? "o cliente confirmou" : l.confirmado_por === "equipe" ? "a equipe liberou" : l.confirmado_por === "nao_manifestacao" ? "cliente não se manifestou" : "confirmado no fim do prazo"}). {l.repasse_previsto_ate && <span className={atrasado ? "font-semibold text-rose-700" : "font-medium text-slate-800"} data-testid={`prazo-repasse-${l.codigo}`}>{atrasado ? `Prazo do repasse vencido em ${quando(l.repasse_previsto_ate)}.` : `Repassar até ${quando(l.repasse_previsto_ate)}.`}</span>} {(l.repasses_previstos?.length ?? 0) > 1 && <span data-testid={`parcelas-repasse-${l.codigo}`}>Cartão em {l.repasses_previstos!.length}x, mês a mês: {l.repasses_previstos!.map((r) => `${r.parcela}ª até ${quando(r.ate)}`).join(" · ")}. </span>}</>}
        {l.status === "em_liberacao" && <>Prazo para confirmar ({l.janela_de_confirmacao === "3d" ? "3 dias" : "24 h"}) venceu em {quando(l.prazo_para_confirmar)} sem resposta do cliente. </>}
        {l.status === "problema_relatado" && <>{MOTIVO_DO_PROBLEMA[l.problema?.motivo ?? ""] ?? "Problema"}{l.problema?.texto ? `: "${l.problema.texto.replace(/[.!?]+$/, "")}"` : ""}. </>}
        {l.meio === "pix" ? "Pix" : l.parcelas && l.parcelas > 1 ? `Cartão em ${l.parcelas}x` : "Cartão"}, pago {quando(l.pago_em)}
        {l.data_agendada ? `, data marcada ${l.data_agendada.split("-").reverse().slice(0, 2).join("/")}${l.horario_agendado ? ` às ${l.horario_agendado}` : ""}` : ""}
        {l.dias_esperando != null ? (l.dias_esperando === 0 ? ". Esperando desde hoje." : `. Esperando há ${l.dias_esperando} ${l.dias_esperando === 1 ? "dia" : "dias"}.`) : "."}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Contato papel="Cliente" p={l.cliente} />
        <Contato papel="Profissional" p={l.profissional} />
      </div>
      {(l.status === "problema_relatado" || l.status === "em_liberacao") && (l.fotos_do_servico?.length ?? 0) > 0 && (
        <div className="mt-3" data-testid={`fotos-${l.codigo}`}>
          <p className="text-xs text-slate-500">Fotos do serviço ({l.fotos_do_servico!.length})</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {l.fotos_do_servico!.map((f, i) => (
              <a key={f.url} href={enderecoDaFoto(f.url)} target="_blank" rel="noreferrer" title={`Recebida em ${quando(f.recebida_em)}`}>
                <img src={enderecoDaFoto(f.url)} alt={`Foto ${i + 1} do serviço`} className="h-24 w-24 rounded-lg object-cover" />
              </a>
            ))}
          </div>
        </div>
      )}
      {(l.historico?.length ?? 0) > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">Histórico ({l.historico!.length})</summary>
          <ol className="mt-2 space-y-1 text-sm text-slate-700">
            {l.historico!.map((e, i) => <li key={i}><span className="text-slate-500">{quando(e.em)}</span> {EVENTO[e.tipo] ?? e.tipo}</li>)}
          </ol>
        </details>
      )}
      {l.status === "estorno_pendente" && <Registro codigo={l.codigo} tipo="estorno" aoFeito={aoMudar} />}
      {l.status === "confirmado" && <Registro codigo={l.codigo} tipo="repasse" aoFeito={aoMudar} />}
      {l.status === "problema_relatado" && <DecidirProblema codigo={l.codigo} aoFeito={aoMudar} />}
      {l.status === "em_liberacao" && <Liberar codigo={l.codigo} aoFeito={aoMudar} />}
    </article>
  );
}

/** "Estorno da cobrança em dobro registrado": só grava o evento; o estorno é feito na Pagar.me. */
export function ItemEmDobro({ c, aoMudar }: { c: CasoEmDobro; aoMudar: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const [indo, setIndo] = useState(false);
  const registrar = async () => {
    if (!window.confirm(`Registrar que a segunda cobrança (${c.cobranca || c.order}) foi estornada na Pagar.me?\n\nO pedido não muda; o caso sai da fila.`)) return;
    setErro(null); setIndo(true);
    try { await apiRequest("POST", `/admin/vitrine/pedidos/${encodeURIComponent(c.codigo)}/estorno-em-dobro`, { order: c.order }).then(ler); aoMudar(); }
    catch (e) { setErro((e as Error).message); } finally { setIndo(false); }
  };
  return (
    <article className="rounded-2xl border border-slate-200 p-4" data-testid={`dobro-${c.codigo}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">Pagamento em dobro</span>
        <span className="font-mono text-sm text-slate-600">{c.codigo}</span>
        <span className="ml-auto text-lg font-semibold text-slate-900">{c.valor != null ? brl(c.valor) : "valor não informado"}</span>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        Segunda cobrança paga: <span className="font-mono text-slate-800">{c.cobranca || "-"}</span> (Order <span className="font-mono text-slate-800">{c.order}</span>), recebida {quando(c.desde)}.
        {" "}O pedido segue como está ({c.status}); estorne essa cobrança na Pagar.me.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Contato papel="Cliente" p={c.cliente} />
        <Contato papel="Profissional" p={c.profissional} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
        <p className="flex-1 text-sm text-slate-600">Depois de estornar na Pagar.me, registre aqui.</p>
        <button type="button" disabled={indo} onClick={() => void registrar()} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40" data-testid={`registrar-dobro-${c.codigo}`}>Estorno da cobrança em dobro registrado</button>
        {erro && <p className="w-full text-sm text-rose-700">{erro}</p>}
      </div>
    </article>
  );
}

export function FilaDaVitrine() {
  const { dado, erro, deNovo, carregando } = useApi<{ data: Fila }>("/admin/vitrine/fila");
  if (erro) return <Erro msg={erro} />;
  if (carregando || !dado) return <Carregando />;
  const f = dado.data;
  const grupos: [string, LinhaDaFila[]][] = [["Estornos pendentes", f.estornos_pendentes], ["Problemas relatados", f.problemas], ["Pagamento em liberação", f.em_liberacao ?? []], ["Repasses liberados", f.repasses_liberados]];
  return (
    <div className="space-y-5" data-testid="fila-da-vitrine">
      <p className="text-sm text-slate-600">Do mais antigo para o mais novo. Ao registrar, use o ID da transação na Pagar.me.</p>
      {(f.pagamentos_em_dobro?.length ?? 0) > 0 && (
        <section>
          <h3 className="mb-2 text-base font-semibold text-slate-900">Pagamento em dobro: estornar a segunda cobrança <span className="text-slate-500">({f.pagamentos_em_dobro!.length})</span></h3>
          <div className="space-y-3">{f.pagamentos_em_dobro!.map((c) => <ItemEmDobro key={`${c.codigo}-${c.order}`} c={c} aoMudar={deNovo} />)}</div>
        </section>
      )}
      {grupos.map(([titulo, linhas]) => (
        <section key={titulo}>
          <h3 className="mb-2 text-base font-semibold text-slate-900">{titulo} <span className="text-slate-500">({linhas.length})</span></h3>
          {linhas.length === 0 ? <p className="text-sm text-slate-500">Nada esperando.</p> : <div className="space-y-3">{linhas.map((l) => <ItemDaFila key={l.codigo} l={l} aoMudar={deNovo} />)}</div>}
        </section>
      ))}
    </div>
  );
}
