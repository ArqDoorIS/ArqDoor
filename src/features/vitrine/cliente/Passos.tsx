/**
 * Passos 1, 2 e 3 do checkout da Vitrine, portados de
 * arqdoor-mobile/src/features/cardapio-checkout/Passos.tsx (171a6fb): Pedido, Quando e onde e
 * Pagamento. Mesmas medidas, cores, textos e animações; os valores vêm do servidor.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Info, Plus } from "lucide-react";
import { IconeDoItem, IconeLuz, IconeTomada, LogoPix, SimboloArqDoor, tipoDoItem } from "./icones";
import { Aparece, AvisoAmbar, Campo, Cartao, Entra, Esqueleto, K, T, Toque, ValorRolando, reais } from "./pecas";
import { valorDaParcela } from "../parcelas";

export const SOBRE_A_TAXA = "Cobre o repasse ao profissional e a tarifa do meio de pagamento. É cobrada uma vez por pedido.";

export type LinhaDoPedido = { id: number; nome: string; detalhe: string | null; unitario: number; qtd: number; foto: string | null };

/* ---------- datas: os próximos 6 dias (sem domingo) e as janelas de 2 horas ---------- */

const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const SEMANA_LONGA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export type DiaDaAgenda = { id: string; curto: string; n: number; longo: string; data: string };

export function proximosDias(hoje = new Date(), quantos = 6): DiaDaAgenda[] {
  const out: DiaDaAgenda[] = [];
  for (let i = 1; out.length < quantos && i < 30; i += 1) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
    if (d.getDay() === 0) continue;
    const dd = String(d.getDate()).padStart(2, "0"); const mm = String(d.getMonth() + 1).padStart(2, "0");
    out.push({ id: `${d.getFullYear()}-${mm}-${dd}`, curto: SEMANA_CURTA[d.getDay()], n: d.getDate(), longo: `${SEMANA_LONGA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`, data: `${dd}/${mm}` });
  }
  return out;
}

/** janelas de 2 horas: [início, fim] */
export const JANELAS: [number, number][] = [[8, 10], [10, 12], [13, 15], [15, 17]];
export type Marcados = Record<string, number[]>;

/** junta janelas seguidas: [8-10, 10-12] vira "8h a 12h" (o app escreve com meia-risca; o site não usa: regra do semTravessao.test) */
export function faixas(idx: number[]): string[] {
  const js = [...idx].sort((a, b) => a - b).map((i) => JANELAS[i]);
  const out: [number, number][] = [];
  for (const [a, b] of js) {
    const ult = out[out.length - 1];
    if (ult && ult[1] === a) ult[1] = b; else out.push([a, b]);
  }
  return out.map(([a, b]) => `${a}h a ${b}h`);
}

export function resumoDosMarcados(dias: DiaDaAgenda[], m: Marcados): string {
  return dias.filter((d) => (m[d.id]?.length ?? 0) > 0).map((d) => `${d.curto} ${faixas(m[d.id]).join(", ")}`).join(" · ");
}

/** o que vai ao servidor: um dia por data marcada, com o período e as faixas */
export function datasParaOServidor(dias: DiaDaAgenda[], m: Marcados) {
  return dias.filter((d) => (m[d.id]?.length ?? 0) > 0).map((d) => {
    const j = m[d.id];
    const periodo = j.every((x) => x <= 1) ? "manha" : j.every((x) => x >= 2) ? "tarde" : "qualquer";
    return { data: d.id, periodo: periodo as "manha" | "tarde" | "qualquer", faixas: faixas(j).join(", ").replace(/ a /g, " às ") };
  });
}

/* ---------- peças pequenas ---------- */

/** check que entra com mola de 0,6 a 1 */
function CheckMola({ on, cor = K.acao, tam = 14 }: { on: boolean; cor?: string; tam?: number }) {
  return (
    <span className={`check-mola${on ? " on" : ""}`} style={{ width: on ? tam + 6 : 0, opacity: on ? 1 : 0 }} aria-hidden>
      <span style={{ display: "inline-flex" }}><Check size={tam} color={cor} strokeWidth={3} /></span>
    </span>
  );
}

function ChipDeHora({ rotulo, on, aoTocar }: { rotulo: string; on: boolean; aoTocar: () => void }) {
  return (
    <Toque onPress={aoTocar} papel="checkbox" selecionado={on} rotulo={rotulo} fora={{ flex: 1 }} testID={`hora-${rotulo}`}
      style={{ height: 46, borderRadius: 10, border: `1.5px solid ${on ? K.borda : K.linha}`, backgroundColor: on ? K.claro : "#ffffff", flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
      <CheckMola on={on} />
      <T peso={on ? "medium" : "regular"} style={{ fontSize: 15, color: K.tinta }}>{rotulo}</T>
    </Toque>
  );
}

function ChipDeDia({ curto, n, total, on, aoTocar }: { curto: string; n: number; total: number; on: boolean; aoTocar: () => void }) {
  return (
    <Toque onPress={aoTocar} papel="tab" selecionado={on} rotulo={`${curto} ${n}${total ? `, ${total} horários marcados` : ""}`} fora={{ position: "relative", flex: "none" }} testID={`dia-${n}`}
      style={{ width: 56, height: 64, borderRadius: 12, border: `${on ? 2 : 1}px solid ${on ? K.borda : K.linha}`, backgroundColor: on ? K.claro : "#ffffff", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
      <T style={{ fontSize: 13, color: K.sub }}>{curto}</T>
      <T peso="medium" style={{ fontSize: 18, color: K.tinta, lineHeight: "24px" }}>{n}</T>
      {total > 0 && (
        <span style={{ position: "absolute", top: -7, right: -7, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: K.acao, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #ffffff" }}>
          <T peso="medium" style={{ fontSize: 12, color: "#fff" }}>{total}</T>
        </span>
      )}
    </Toque>
  );
}

function LinhaValor({ esq, dir }: { esq: ReactNode; dir: ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 26 }}>
      {typeof esq === "string" ? <T style={{ fontSize: 15, color: K.tinta }}>{esq}</T> : esq}
      {dir}
    </div>
  );
}

/** a linha da taxa de serviço, com o "i" que abre a explicação em uma frase */
function LinhaDaTaxa({ valor }: { valor: number }) {
  const [aberta, setAberta] = useState(false);
  return (
    <div>
      <LinhaValor
        esq={
          <Toque onPress={() => setAberta((v) => !v)} vibra={false} testID="taxa-info" rotulo={aberta ? "Esconder o que é a taxa de serviço" : "O que é a taxa de serviço"} style={{ flexDirection: "row", alignItems: "center", gap: 6, padding: "2px 0" }}>
            <T style={{ fontSize: 15, color: K.tinta }}>Taxa de serviço</T>
            <Info size={16} color={aberta ? K.acao : K.sub} strokeWidth={2} />
          </Toque>
        }
        dir={<ValorRolando valor={valor} tamanho={15} peso="regular" testID="taxa" />}
      />
      {aberta && (
        <Aparece>
          <T as="p" data-testid="taxa-texto" style={{ fontSize: 13.5, lineHeight: "19px", color: K.sub, paddingTop: 2, paddingRight: 24 }}>{SOBRE_A_TAXA}</T>
        </Aparece>
      )}
    </div>
  );
}

/**
 * a faixa do total: taxa de serviço, desconto do Pix quando marcado e o total.
 * No cartão parcelado não há linha à parte (pedido do Rafael, 18/12/2026: nada que sugira
 * acréscimo): o custo do meio entra na taxa de serviço, que já "cobre a tarifa do meio de
 * pagamento", e a conta da faixa continua fechando com o total.
 */
/**
 * Taxa de serviço fixa por pedido (R$ 4,82), em qualquer meio (18/12/2026). O custo do parcelado
 * vem embutido nas parcelas, como no Mercado Livre: no parcelado só o Total muda.
 */
export function BlocoDoTotal({ taxa, desconto = 0, total, i = 0, solto }: { taxa: number; desconto?: number; total: number; i?: number; solto?: boolean }) {
  const corpo = (
    <div style={{ padding: solto ? 0 : 14, paddingBottom: 0, display: "flex", flexDirection: "column", gap: 8 }}>
      <LinhaDaTaxa valor={taxa} />
      {desconto > 0 && (
        <Aparece>
          <LinhaValor
            esq={<T style={{ fontSize: 15, color: K.verdeTexto }}>Desconto no Pix</T>}
            dir={<T data-testid="desconto-pix" style={{ fontSize: 15, color: K.verdeTexto }}>-{reais(desconto)}</T>}
          />
        </Aparece>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4, marginLeft: -14, marginRight: -14, padding: 14, backgroundColor: K.faixa, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}>
        <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Total</T>
        <ValorRolando valor={total} tamanho={22} testID="total" />
      </div>
    </div>
  );
  if (solto) return corpo;
  return <Cartao i={i} style={{ overflow: "hidden" }}>{corpo}</Cartao>;
}

function IconeDaLinha({ l }: { l: LinhaDoPedido }) {
  // como no checkout aprovado (171a6fb): ícone de traço, sem a foto da listagem
  const tipo = tipoDoItem(l.nome);
  return <div style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: K.fundo, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", color: K.tinta }}>{tipo === "tomada" ? <IconeTomada /> : tipo === "luz" ? <IconeLuz /> : <IconeDoItem nome={l.nome} tam={24} />}</div>;
}

function ContadorDoPasso({ n, aoMudar, nome }: { n: number; aoMudar: (n: number) => void; nome: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", height: 42, border: `1px solid ${K.linha}`, borderRadius: 10, backgroundColor: "#fff", flex: "none" }}>
      <Toque onPress={() => aoMudar(Math.max(1, n - 1))} desligado={n <= 1} rotulo={`Tirar um: ${nome}`} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center", opacity: n <= 1 ? 0.35 : 1 }}>
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={K.tinta} strokeWidth={2} strokeLinecap="round"><path d="M5 12h14" /></svg>
      </Toque>
      <T peso="medium" aria-live="polite" style={{ width: 20, textAlign: "center", fontSize: 15, color: K.tinta }}>{n}</T>
      <Toque onPress={() => aoMudar(Math.min(99, n + 1))} rotulo={`Pôr mais um: ${nome}`} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
        <Plus size={16} color={K.tinta} strokeWidth={2} />
      </Toque>
    </div>
  );
}

/* ---------- Passo 1: Pedido ---------- */

export function PassoPedido({ linhas, aoMudar, aoAdicionar, taxa, total }: { linhas: LinhaDoPedido[]; aoMudar: (id: number, n: number) => void; aoAdicionar: () => void; taxa: number; total: number }) {
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <Cartao i={0} style={{ padding: "4px 14px 12px" }} testID="passo-pedido">
        {linhas.map((it, k) => (
          <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: k < linhas.length - 1 ? "1px solid #f0ebe6" : "none" }}>
            <IconeDaLinha l={it} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <T as="p" peso="medium" style={{ fontSize: 15, lineHeight: "21px", color: K.tinta }}>{it.nome}</T>
              {it.detalhe && <T as="p" style={{ fontSize: 13, color: K.sub, lineHeight: "20px" }}>{it.detalhe}</T>}
              <div style={{ marginTop: 2 }}><ValorRolando valor={it.unitario * it.qtd} tamanho={15} /></div>
            </div>
            <ContadorDoPasso n={it.qtd} nome={it.nome} aoMudar={(n) => aoMudar(it.id, n)} />
          </div>
        ))}
        <Toque onPress={aoAdicionar} papel="link" testID="adicionar-mais" style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 10 }}>
          <Plus size={16} color={K.acao} strokeWidth={2} />
          <T peso="medium" style={{ fontSize: 15, color: K.acao }}>Adicionar mais serviços</T>
        </Toque>
      </Cartao>
      <BlocoDoTotal taxa={taxa} total={total} i={1} />
    </div>
  );
}

/* ---------- Passo 2: Quando e onde ---------- */

export type Local = { cep: string; numero: string; complemento: string; rua: string; bairro: string; cidade: string; uf: string };
type Busca = "buscando" | "ok" | "incompleto" | "nao_achou";

/** busca o CEP no ViaCEP (o mesmo do cadastro do site) e completa rua, bairro, cidade e UF */
function useBuscaDoCep(cep: string, aoAchar: (e: Pick<Local, "rua" | "bairro" | "cidade" | "uf">) => void) {
  const [estado, setEstado] = useState<Busca>("incompleto");
  const cb = useRef(aoAchar); cb.current = aoAchar;
  useEffect(() => {
    const d = cep.replace(/\D/g, "");
    if (d.length < 8) { setEstado("incompleto"); return; }
    setEstado("buscando");
    const ctl = new AbortController();
    const t0 = Date.now();
    fetch(`https://viacep.com.br/ws/${d}/json/`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => {
        // o esqueleto fica pelo menos 700 ms, como no app
        setTimeout(() => {
          if (ctl.signal.aborted) return;
          if (!j || j.erro) { setEstado("nao_achou"); return; }
          cb.current({ rua: j.logradouro || "", bairro: j.bairro || "", cidade: j.localidade || "", uf: j.uf || "" });
          setEstado("ok");
        }, Math.max(0, 700 - (Date.now() - t0)));
      })
      .catch(() => { if (!ctl.signal.aborted) setEstado("nao_achou"); });
    return () => ctl.abort();
  }, [cep]);
  return estado;
}

export function PassoQuando({ dias, marcados, setMarcados, local, setLocal }: {
  dias: DiaDaAgenda[]; marcados: Marcados; setMarcados: (f: (m: Marcados) => Marcados) => void; local: Local; setLocal: (f: (l: Local) => Local) => void;
}) {
  const busca = useBuscaDoCep(local.cep, (e) => setLocal((l) => ({ ...l, ...e })));
  const [dia, setDia] = useState<string>(dias[0]?.id ?? "");
  const doDia = marcados[dia] ?? [];
  const d = dias.find((x) => x.id === dia) ?? dias[0];
  const alternar = (j: number) => setMarcados((m) => {
    const a = m[dia] ?? [];
    return { ...m, [dia]: a.includes(j) ? a.filter((x) => x !== j) : [...a, j] };
  });
  const todos = doDia.length === JANELAS.length;
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <Cartao i={0} style={{ padding: 14, gap: 10 }}>
        <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Onde é o serviço?</T>
        <div style={{ display: "flex", gap: 10 }}>
          <Campo rotulo="CEP" testID="campo-cep" value={local.cep} inputMode="numeric" autoComplete="postal-code" estilo={{ flex: 1.55 }}
            onChange={(e) => { const x = e.target.value.replace(/\D/g, "").slice(0, 8); setLocal((l) => ({ ...l, cep: x.length > 5 ? `${x.slice(0, 5)}-${x.slice(5)}` : x })); }} />
          <Campo rotulo="Número" testID="campo-numero" value={local.numero} inputMode="numeric" estilo={{ flex: 1 }} onChange={(e) => { const v = e.target.value.slice(0, 20); setLocal((l) => ({ ...l, numero: v })); }} />
          <Campo rotulo="Complemento" testID="campo-complemento" value={local.complemento} estilo={{ flex: 1.45 }} onChange={(e) => { const v = e.target.value.slice(0, 60); setLocal((l) => ({ ...l, complemento: v })); }} />
        </div>
        <div style={{ minHeight: 42 }}>
          {busca === "buscando" && <Esqueleto style={{ height: 60, borderRadius: 10 }} />}
          {busca === "ok" && (
            <Aparece>
              <div data-testid="cep-achado" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, backgroundColor: K.verdeFundo }}>
                <span style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: K.verde, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Check size={12} color="#fff" strokeWidth={3} /></span>
                <T as="p" style={{ flex: 1, fontSize: 14, lineHeight: "21px", color: K.verdeTexto }}>{[local.rua, local.bairro].filter(Boolean).join(", ") || local.cidade}.{local.cidade && (local.rua || local.bairro) ? <> <T peso="medium" style={{ fontSize: 14, color: K.verdeTexto }}>{local.cidade}{local.uf ? `, ${local.uf}` : ""}.</T></> : null}</T>
              </div>
            </Aparece>
          )}
          {busca === "incompleto" && <T as="p" style={{ fontSize: 13, color: K.sub, paddingTop: 10 }}>Digite os 8 números do CEP.</T>}
          {busca === "nao_achou" && (
            <Aparece style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <T as="p" style={{ fontSize: 13, color: K.sub, paddingTop: 10 }}>Não achamos esse CEP. Digite a rua e a cidade.</T>
              <Campo rotulo="Rua" testID="campo-rua" value={local.rua} onChange={(e) => { const v = e.target.value.slice(0, 120); setLocal((l) => ({ ...l, rua: v })); }} altura={48} />
              <div style={{ display: "flex", gap: 10 }}>
                <Campo rotulo="Cidade" testID="campo-cidade" value={local.cidade} estilo={{ flex: 2 }} onChange={(e) => { const v = e.target.value.slice(0, 80); setLocal((l) => ({ ...l, cidade: v })); }} altura={48} />
                <Campo rotulo="UF" value={local.uf} estilo={{ flex: 1 }} onChange={(e) => { const v = e.target.value.toUpperCase().slice(0, 2); setLocal((l) => ({ ...l, uf: v })); }} altura={48} />
              </div>
            </Aparece>
          )}
        </div>
      </Cartao>

      <Cartao i={1} style={{ padding: 14, gap: 12 }}>
        <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Marque quando tem alguém em casa</T>
        <div className="vc-sem-barra" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "8px 8px 2px 2px", margin: "0 -2px" }}>
          {dias.map((x) => (
            <ChipDeDia key={x.id} curto={x.curto} n={x.n} total={marcados[x.id]?.length ?? 0} on={x.id === dia} aoTocar={() => setDia(x.id)} />
          ))}
        </div>
        <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>{d?.longo}</T>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[0, 2].map((lin) => (
            <div key={lin} style={{ display: "flex", gap: 8 }}>
              {[lin, lin + 1].map((j) => (
                <ChipDeHora key={j} rotulo={`${JANELAS[j][0]}h às ${JANELAS[j][1]}h`} on={doDia.includes(j)} aoTocar={() => alternar(j)} />
              ))}
            </div>
          ))}
        </div>
        <Toque onPress={() => setMarcados((m) => ({ ...m, [dia]: todos ? [] : [0, 1, 2, 3] }))} papel="checkbox" selecionado={todos} fora={{ width: "100%" }} testID="qualquer-horario"
          style={{ height: 44, borderRadius: 10, backgroundColor: todos ? K.claro : K.fundo, border: `1.5px solid ${todos ? K.borda : "transparent"}`, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
          <CheckMola on={todos} />
          <T style={{ fontSize: 15, color: K.tinta }}>Qualquer horário neste dia</T>
        </Toque>
      </Cartao>
    </div>
  );
}

export function LinhaDosMarcados({ dias, marcados }: { dias: DiaDaAgenda[]; marcados: Marcados }) {
  const r = resumoDosMarcados(dias, marcados);
  return (
    <T as="p" data-testid="linha-marcados" style={{ textAlign: "center", fontSize: 13, color: K.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
      {r ? <><T peso="medium" style={{ fontSize: 13, color: K.tinta }}>Você marcou: </T>{r}</> : "Marque pelo menos um horário."}
    </T>
  );
}

/* ---------- Passo 3: Pagamento ---------- */

function Radio({ on }: { on: boolean }) {
  return <span className="marcavel" style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: "#fff", border: `${on ? 6 : 1.5}px solid ${on ? K.acao : "#b9afa7"}`, flex: "none", display: "block" }} />;
}

function Bandeiras() {
  const caixa = { height: 22, padding: "0 6px", borderRadius: 4, border: `1px solid ${K.linha}`, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#fff" } as const;
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", flex: "none" }}>
      <div style={caixa}><T peso="semibold" style={{ fontSize: 11, fontStyle: "italic", color: "#1a1f71", letterSpacing: 0.5 }}>VISA</T></div>
      <div style={{ ...caixa, width: 34 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#eb001b" }} />
        <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#f79e1b", marginLeft: -5, opacity: 0.9 }} />
      </div>
      <div style={caixa}><T peso="semibold" style={{ fontSize: 12, color: K.tinta }}>elo</T></div>
    </div>
  );
}

function OpcaoDePagamento({ on, aoTocar, children, rotulo, testID }: { on: boolean; aoTocar: () => void; children: ReactNode; rotulo: string; testID?: string }) {
  return (
    <Toque onPress={aoTocar} papel="radio" selecionado={on} rotulo={rotulo} fora={{ width: "100%" }} testID={testID}
      style={{ padding: 14, borderRadius: 14, border: `${on ? 2 : 1}px solid ${on ? K.borda : K.linha}`, backgroundColor: on ? K.claro : "#ffffff", flexDirection: "row", alignItems: "center", gap: 12, textAlign: "left" }}>
      <Radio on={on} />
      {children}
    </Toque>
  );
}

function SeloDaEconomia({ valor }: { valor: number }) {
  return (
    <span className="pulso" style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 5, marginTop: 6, padding: "4px 10px", borderRadius: 999, backgroundColor: K.verdeFundo }}>
      <Check size={12} color={K.verdeTexto} strokeWidth={3} />
      <T peso="medium" data-testid="selo-economia" style={{ fontSize: 12.5, color: K.verdeTexto }}>Você economiza {reais(valor)} no Pix</T>
    </span>
  );
}

/**
 * Cada opção diz só "Nx de R$ X" (pedido do Rafael, 18/12/2026), inclusive o 1x.
 * O total de cada opção fica à parte, discreto, na lista aberta (Decreto 5.903/2006, art. 3º,
 * parágrafo único, I, e art. 9º, IV: no parcelado o total a pagar tem de aparecer).
 */
export function rotuloDaParcela(m: Metodo | undefined) {
  if (!m) return "";
  return `${m.parcelas}x de ${reais(valorDaParcela(m.total, m.parcelas, m.parcela))}`;
}

/**
 * O total da opção, entre parênteses ao lado da parcela na lista aberta: "3x de R$ X (total R$ Y)"
 * (Rafael, 18/12/2026 17:35; Decreto 5.903/2006, art. 3º, parágrafo único, I). No 1x a parcela já é
 * o total, então não repete.
 */
export const totalDaOpcao = (m: Metodo) => (m.parcelas > 1 ? `(total ${reais(m.total)})` : "");

export type Metodo = { id: string; meio: "pix" | "cartao"; parcelas: number; parcela?: number; total: number; desconto: number; rotulo: string; sub?: string };

/**
 * "Em até Nx" na opção do cartão (opção B, Rafael, 18/12/2026 17:35). N é o máximo do profissional
 * (parcelas_max) já limitado pelo piso de R$ 10 neste carrinho: o servidor só manda as opções que
 * cabem, então N é a maior delas. Nada se for só à vista.
 */
export const linhaDoParcelamento = (metodos: Metodo[]) => {
  const max = Math.max(0, ...metodos.filter((m) => m.meio === "cartao").map((m) => m.parcelas));
  return max > 1 ? `Em até ${max}x` : null;
};

export function PassoPagamento({ linhas, resumoDosDias, metodos, metodo, setMetodo, taxa, chegada, primeiroNome, termos }: {
  linhas: LinhaDoPedido[]; resumoDosDias: string; metodos: Metodo[]; metodo: string; setMetodo: (m: string) => void; taxa: number;
  chegada: "login" | "cadastro" | null; primeiroNome: string | null; termos?: ReactNode;
}) {
  const atual = metodos.find((m) => m.id === metodo) ?? metodos[0];
  const pix = metodos.find((m) => m.meio === "pix");
  const n = linhas.reduce((s, l) => s + l.qtd, 0);
  const [aberto, setAberto] = useState(false);
  const cartoes = metodos.filter((m) => m.meio === "cartao").sort((a, b) => a.parcelas - b.parcelas);
  const cartao = cartoes[0];
  const noCartao = atual?.meio === "cartao";
  const [parcelasAbertas, setParcelasAbertas] = useState(false);
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      {chegada && (
        <Entra i={0}>
          <div role="alert" data-testid="aviso-chegada" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 12, backgroundColor: K.verdeFundo }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: K.verde, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Check size={13} color="#fff" strokeWidth={3} /></span>
            <T as="p" style={{ flex: 1, fontSize: 15, lineHeight: "22px", color: K.verdeTexto }}>
              <T peso="medium" style={{ fontSize: 15, color: K.verdeTexto }}>{chegada === "login" ? `Que bom te ver${primeiroNome ? `, ${primeiroNome}` : ""}.` : `Conta criada${primeiroNome ? `, ${primeiroNome}` : ""}.`}</T> Falta só pagar.
            </T>
          </div>
        </Entra>
      )}
      <Cartao i={1} style={{ padding: "0 14px", overflow: "hidden" }}>
        <Toque onPress={() => setAberto((v) => !v)} vibra={false} rotulo={aberto ? "Esconder os serviços" : "Ver os serviços"} fora={{ width: "100%" }} testID="ver-servicos" style={{ height: 52, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <T style={{ flex: 1, fontSize: 15, color: K.tinta, textAlign: "left" }}>{n} {n === 1 ? "serviço" : "serviços"}{resumoDosDias ? ` · ${resumoDosDias}` : ""}</T>
          <span className="giro" style={{ display: "inline-flex", transform: aberto ? "rotate(180deg)" : "none" }}><ChevronDown size={18} color={K.sub} strokeWidth={2} /></span>
        </Toque>
        {aberto && (
          <Aparece style={{ paddingBottom: 8, display: "flex", flexDirection: "column", gap: 6 }}>
            {linhas.map((it) => (
              <div key={it.id} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <T style={{ fontSize: 14, color: K.sub }}>{it.qtd}× {it.nome}</T>
                <T style={{ fontSize: 14, color: K.sub }}>{reais(it.unitario * it.qtd)}</T>
              </div>
            ))}
          </Aparece>
        )}
        <div style={{ height: 1, backgroundColor: K.linha3, margin: "0 -14px 12px" }} />
        <BlocoDoTotal taxa={taxa} desconto={atual?.desconto ?? 0} total={atual?.total ?? 0} solto />
      </Cartao>
      <Entra i={2}><T peso="medium" as="h2" style={{ marginTop: 6, fontSize: 16, color: K.tinta }}>Como você quer pagar?</T></Entra>
      {pix && (
        <Entra i={3}>
          <OpcaoDePagamento on={metodo === pix.id} aoTocar={() => setMetodo(pix.id)} rotulo="Pix, aprovado na hora" testID="meio-pix">
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Pix</T>
              <T style={{ fontSize: 14, color: K.sub }}>Aprovado na hora</T>
              {metodo === pix.id && pix.desconto > 0 && <SeloDaEconomia valor={pix.desconto} />}
            </div>
            <LogoPix />
          </OpcaoDePagamento>
        </Entra>
      )}
      {cartao && (
        <Entra i={4}>
          <OpcaoDePagamento on={noCartao} aoTocar={() => { if (!noCartao) setMetodo(cartao.id); }} rotulo="Cartão de crédito" testID="meio-cartao">
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <T style={{ fontSize: 16, color: K.tinta }}>Cartão de crédito</T>
              {/* mesma linha de apoio do Pix ("Aprovado na hora"), só quando há parcelas */}
              {linhaDoParcelamento(metodos) && <T data-testid="linha-parcelamento" style={{ fontSize: 14, color: K.sub }}>{linhaDoParcelamento(metodos)}</T>}
            </div>
            <Bandeiras />
          </OpcaoDePagamento>
          {/* parcelas (rodada 6): seletor discreto, como o campo "Parcelas" dos checkouts de cartão;
              1x à vista é o padrão e só aparece até o máximo que o profissional liberou */}
          {noCartao && cartoes.length > 1 && (
            <Aparece>
              <div data-testid="parcelas" style={{ margin: "8px 2px 0", borderRadius: 10, border: `1px solid ${K.linha}`, backgroundColor: "#ffffff", overflow: "hidden" }}>
                <Toque onPress={() => setParcelasAbertas((v) => !v)} vibra={false} rotulo={`Parcelas: ${rotuloDaParcela(atual)}`} testID="parcelas-abrir" fora={{ width: "100%" }}
                  style={{ height: 44, padding: "0 12px", flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <T style={{ fontSize: 14, color: K.sub, flex: "none" }}>Parcelas</T>
                  <T peso="medium" data-testid="parcela-escolhida" style={{ flex: 1, fontSize: 14, color: K.tinta, textAlign: "right" }}>{rotuloDaParcela(atual)}</T>
                  <span className="giro" style={{ display: "inline-flex", transform: parcelasAbertas ? "rotate(180deg)" : "none" }}><ChevronDown size={16} color={K.sub} strokeWidth={2} /></span>
                </Toque>
                {parcelasAbertas && (
                  <Aparece style={{ borderTop: `1px solid ${K.linha3}` }}>
                    {cartoes.map((m) => {
                      const on = m.id === atual?.id;
                      return (
                        <Toque key={m.id} onPress={() => { setMetodo(m.id); setParcelasAbertas(false); }} papel="radio" selecionado={on} vibra={false} rotulo={`${rotuloDaParcela(m)} ${totalDaOpcao(m)}`.trim()} testID={`parcela-${m.parcelas}x`} fora={{ width: "100%" }}
                          style={{ minHeight: 44, padding: "8px 12px", flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: on ? K.claro : "#ffffff" }}>
                          <T peso={on ? "medium" : "regular"} style={{ flex: 1, fontSize: 14, color: K.tinta, textAlign: "left" }}>
                            {rotuloDaParcela(m)}
                            {m.parcelas > 1 && <> <T data-testid={`total-${m.parcelas}x`} style={{ fontSize: 14, color: K.sub }}>{totalDaOpcao(m)}</T></>}
                          </T>
                          {on && <Check size={15} color={K.acao} strokeWidth={2.5} />}
                        </Toque>
                      );
                    })}
                  </Aparece>
                )}
              </div>
            </Aparece>
          )}
        </Entra>
      )}
      <Entra i={6}>
        <T as="p" style={{ fontSize: 14, lineHeight: "20px", color: K.sub }}>Na fatura do cartão aparece <T peso="medium" style={{ fontSize: 14, color: K.tinta }}>ARQDOOR</T>.</T>
      </Entra>
      {termos}
    </div>
  );
}

export function LinhaProtegido() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
      <SimboloArqDoor largura={20} cor="#e8611a" />
      <T style={{ fontSize: 13, color: K.sub }}>Pagamento protegido pela Arqdoor</T>
    </div>
  );
}

export { AvisoAmbar };
