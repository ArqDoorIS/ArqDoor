/**
 * Acompanhamento do pedido, portado de arqdoor-mobile/src/features/cardapio-checkout/Acompanhar.tsx
 * (171a6fb). Cabeçalho com a foto do profissional e o símbolo da Arqdoor; seletor Pedido ·
 * Histórico com a lente que desliza (mola de 250 ms); fases ligadas por uma linha estilo
 * rastreio; histórico no formato dos "momentos do dia". Os dados são do pedido de verdade.
 *
 * Fora, por ainda não existirem no servidor: as fases "Serviço feito" e "Você libera o
 * pagamento" ficam como próximos passos (sem estado próprio na Vitrine) e o cancelamento não
 * pede a senha de aprovação (ela ainda não existe).
 */
import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, ClipboardList, History } from "lucide-react";
import type { Dia, PedidoDoCliente } from "@/features/vitrine/api";
import { Folha } from "./Folha";
import { SimboloArqDoor } from "./icones";
import { AvisoAmbar, Botao, Cartao, Entra, K, Rodape, T, Toque, reais, useMovimentoReduzido, vibrar } from "./pecas";

const LINHA = 52;
const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const SEMANA_LONGA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const ddmm = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" }) : "");
const hora = (iso?: string | null) => (iso ? new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).replace(":", "h") : "");
const diaDaData = (data: string) => { const [a, m, d] = data.split("-").map(Number); return new Date(a, (m || 1) - 1, d || 1); };
const PERIODO: Record<string, string> = { manha: "8h às 12h", tarde: "13h às 17h", noite: "à noite", qualquer: "Qualquer horário" };

export const CANCELADOS = new Set(["cancelado_cliente", "estorno_pendente", "estornado", "recusado"]);

/** fase da linha do tempo: 0 pagar, 1 aceitar, 2 serviço, 3 liberar */
export function faseDoPedido(p: PedidoDoCliente) {
  if (p.status === "aguardando_pagamento") return 0;
  if (p.status === "pago_aguardando_aceite") return 1;
  if (p.status === "aceito") return 2;
  return 1;
}

function Ponto({ i, atual }: { i: number; atual: number }) {
  const feito = i < atual;
  const agora = i === atual;
  return (
    <div style={{ position: "relative", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      {agora && <div className="halo" style={{ position: "absolute", width: 24, height: 24, borderRadius: 12, backgroundColor: K.verde, opacity: 0 }} />}
      <div className={feito ? "ponto-pop" : undefined} style={{
        position: "relative", width: 24, height: 24, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", animationDelay: `${120 + i * 140}ms`,
        backgroundColor: feito ? K.verde : "#fff", border: feito ? "none" : `${agora ? 2.5 : 1.5}px solid ${agora ? K.verde : "#cfc7c0"}`,
      }}>
        {feito ? <Check size={13} color="#fff" strokeWidth={3} /> : agora ? <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: K.verde }} /> : null}
      </div>
    </div>
  );
}

function LinhaDoTempo({ atual, fases }: { atual: number; fases: { t: string; meta: string }[] }) {
  return (
    <div role="list" style={{ position: "relative", paddingTop: 4 }}>
      <div style={{ position: "absolute", left: 11, top: 4 + LINHA / 2, width: 2, height: (fases.length - 1) * LINHA, backgroundColor: "#e3ddd7", borderRadius: 1 }} />
      <div className="linha-enche" style={{ position: "absolute", left: 11, top: 4 + LINHA / 2, width: 2, height: atual * LINHA, backgroundColor: K.verde, borderRadius: 1 }} />
      {fases.map((f, i) => (
        <div role="listitem" key={f.t} aria-label={`${f.t}${i < atual ? ", feito" : i === atual ? ", agora" : ""}${f.meta ? `, ${f.meta}` : ""}`} style={{ position: "relative", height: LINHA, display: "flex", alignItems: "center", gap: 14 }}>
          <Ponto i={i} atual={atual} />
          <T peso={i <= atual ? "medium" : "regular"} style={{ flex: 1, fontSize: 15.5, color: i <= atual ? K.tinta : K.sub }}>{f.t}</T>
          {f.meta ? <T style={{ fontSize: 13, color: K.sub2 }}>{f.meta}</T> : null}
        </div>
      ))}
    </div>
  );
}

function CartoesDoPedido({ p, i0, cancelado, link, aoAviso }: { p: PedidoDoCliente; i0: number; cancelado: boolean; link: string; aoAviso: (t: string) => void }) {
  const dias: Dia[] = p.datas_do_cliente ?? [];
  const copiar = async () => { try { await navigator.clipboard?.writeText(`https://${link}`); } catch { /* sem área de transferência */ } aoAviso("Link copiado"); };
  return (
    <>
      <Cartao i={i0} style={{ padding: 14, gap: 12 }} testID="datas-marcadas">
        <div>
          <T as="p" peso="medium" style={{ fontSize: 16, color: K.tinta }}>{p.data_escolhida ? "Dia combinado" : "Datas que você marcou"}</T>
          {!cancelado && !p.data_escolhida && <T as="p" style={{ fontSize: 14, color: K.sub }}>O {p.profissional.nome} escolhe um horário</T>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {(p.data_escolhida ? [p.data_escolhida] : dias.slice(0, 3)).map((d) => {
            const dt = diaDaData(d.data);
            return (
              <div key={d.data} style={{ flex: 1, padding: 10, borderRadius: 12, border: `1px solid ${K.linha}`, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <T style={{ fontSize: 13, color: K.sub }}>{SEMANA_CURTA[dt.getDay()]}</T>
                <T peso="medium" style={{ fontSize: 18, color: K.tinta }}>{String(dt.getDate()).padStart(2, "0")}/{String(dt.getMonth() + 1).padStart(2, "0")}</T>
                <T style={{ fontSize: 13, color: K.sub }}>{d.horario ? `às ${d.horario}` : d.faixas || PERIODO[d.periodo] || ""}</T>
              </div>
            );
          })}
        </div>
      </Cartao>
      <Cartao i={i0 + 1} style={{ padding: 14 }} testID="seu-pedido">
        <T as="p" peso="medium" style={{ fontSize: 16, color: K.tinta, marginBottom: 4 }}>Seu pedido</T>
        {p.itens.map((it) => (
          <div key={it.item_id} style={{ display: "flex", gap: 10, padding: "10px 0", borderBottom: `1px solid ${K.linha3}` }}>
            <span style={{ minWidth: 30, height: 26, padding: "0 6px", borderRadius: 6, backgroundColor: K.fundo, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><T peso="medium" style={{ fontSize: 12.5, color: K.tinta }}>{it.quantidade}×</T></span>
            <div style={{ flex: 1, minWidth: 0 }}><T as="p" style={{ fontSize: 15, color: K.tinta }}>{it.nome}</T>{it.opcionais?.length ? <T as="p" style={{ fontSize: 13, color: K.sub2 }}>com {it.opcionais.map((o) => o.nome.toLowerCase()).join(", ")}</T> : it.detalhe ? <T as="p" style={{ fontSize: 13, color: K.sub2 }}>{it.detalhe}</T> : null}</div>
            <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>{reais(it.subtotal)}</T>
          </div>
        ))}
        <div style={{ display: "flex", paddingTop: 10 }}>
          <T style={{ flex: 1, fontSize: 14, color: K.sub }}>Taxa de serviço</T>
          <T style={{ fontSize: 14, color: K.sub }}>{reais(p.taxa_servico)}</T>
        </div>
        {p.desconto_pix > 0 && (
          <div style={{ display: "flex", paddingTop: 4 }}>
            <T style={{ flex: 1, fontSize: 14, color: K.verdeTexto }}>Desconto no Pix</T>
            <T style={{ fontSize: 14, color: K.verdeTexto }}>-{reais(p.desconto_pix)}</T>
          </div>
        )}
        {p.acrescimo_parcelamento > 0 && (
          <div style={{ display: "flex", paddingTop: 4 }}>
            <T style={{ flex: 1, fontSize: 14, color: K.sub }}>Parcelamento em {p.parcelas}x</T>
            <T style={{ fontSize: 14, color: K.sub }}>+{reais(p.acrescimo_parcelamento)}</T>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", paddingTop: 8 }}>
          <T style={{ flex: 1, fontSize: 14, color: K.sub }}>{p.total_cobrado != null ? "Total pago" : "Total"}</T>
          <T peso="medium" data-testid="total-pago" style={{ fontSize: 18, color: K.tinta }}>{reais(p.total_cobrado ?? p.opcoes.pix.total)}</T>
        </div>
      </Cartao>
      <Cartao i={i0 + 2} style={{ padding: "12px 14px", flexDirection: "row", alignItems: "center", gap: 12 }}>
        <span style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: K.fundo, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Bookmark size={17} color={K.tinta} strokeWidth={1.8} /></span>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <T style={{ fontSize: 13, color: K.sub }}>Link deste pedido</T>
          <T peso="medium" style={{ fontSize: 15.5, color: K.tinta, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link}</T>
        </div>
        <Toque onPress={() => void copiar()} style={{ height: 40, padding: "0 14px", borderRadius: 10, border: `1px solid ${K.linha2}`, alignItems: "center", justifyContent: "center" }}>
          <T peso="medium" style={{ fontSize: 14, color: K.tinta }}>Copiar</T>
        </Toque>
      </Cartao>
    </>
  );
}

const COR_DO_CARTAO: Record<string, string> = { acao: "#e8611a", ok: "#4fbf72", alerta: "#f2c14e", neutro: "#ffffff" };
const FUNDOS: [string, string][] = [["#4a3a2f", "#2a211b"], ["#3b4a3f", "#202a22"], ["#2f4a3a", "#1b2a20"], ["#4a3f35", "#26201b"]];

type Momento = { h: string; titulo: string; texto: string; fonte: string; cartoes: { k: string; t: string; s: string }[] };

export function momentosDoPedido(p: PedidoDoCliente): Momento[] {
  const nome = p.profissional.nome;
  const n = p.itens.reduce((s, i) => s + i.quantidade, 0);
  const prazo = ddmm(p.prazo_resposta_em);
  const dias = (p.datas_do_cliente ?? []).map((d) => SEMANA_CURTA[diaDaData(d.data).getDay()]);
  const out: Momento[] = [];
  for (const e of p.historico) {
    if (e.tipo === "criado") out.push({ h: hora(e.em), titulo: "Pedido montado", texto: `${n} ${n === 1 ? "serviço" : "serviços"} da Vitrine do ${nome}, com as datas em que tem alguém em casa.`, fonte: "Você", cartoes: [{ k: "acao", t: `${n} ${n === 1 ? "serviço" : "serviços"}`, s: reais(p.soma_itens) }] });
    else if (e.tipo === "pago") out.push({ h: hora(e.em), titulo: "Pagamento recebido", texto: `${reais(p.total_cobrado ?? 0)} ${p.meio === "pix" ? "por Pix, já com o desconto" : "no cartão"}. O dinheiro fica protegido pela Arqdoor até você liberar.`, fonte: p.meio === "pix" ? "Pix" : "Cartão", cartoes: [{ k: "ok", t: reais(p.total_cobrado ?? 0), s: "Protegido" }, ...(prazo ? [{ k: "alerta", t: "Prazo do aceite", s: `até ${prazo}` }] : [])] });
    else if (e.tipo === "aceito") out.push({ h: hora(e.em), titulo: `${nome} aceitou o pedido`, texto: p.data_escolhida ? `Ficou para ${SEMANA_LONGA[diaDaData(p.data_escolhida.data).getDay()]}, ${ddmm(p.data_escolhida.data + "T12:00:00")}${p.data_escolhida.horario ? `, às ${p.data_escolhida.horario}` : ""}.` : "Ele vai combinar o horário com você.", fonte: nome, cartoes: [{ k: "ok", t: "Aceito", s: ddmm(e.em) }] });
    else if (e.tipo === "recusado" || e.tipo === "prazo_vencido") out.push({ h: hora(e.em), titulo: e.tipo === "recusado" ? `${nome} não pôde aceitar` : "Sem resposta no prazo", texto: "O estorno é automático e o dinheiro volta inteiro para você.", fonte: "Arqdoor", cartoes: [{ k: "alerta", t: "Estorno", s: "automático" }] });
    else if (e.tipo === "cancelado") out.push({ h: hora(e.em), titulo: "Pedido cancelado", texto: p.total_cobrado ? "O estorno é automático e o dinheiro volta inteiro para você." : "Você cancelou antes de pagar.", fonte: "Você", cartoes: [{ k: "neutro", t: "Cancelado", s: ddmm(e.em) }] });
  }
  if (p.status === "pago_aguardando_aceite") {
    const pago = p.historico.find((e) => e.tipo === "pago");
    out.push({ h: hora(pago?.em ?? p.pago_em), titulo: `Pedido enviado ao ${nome}`, texto: `Ele vê as datas que você marcou e escolhe um horário. Se não responder até ${prazo}, o estorno é automático.`, fonte: "Arqdoor", cartoes: [{ k: "neutro", t: dias.join(", ").replace(/, ([^,]*)$/, " e $1"), s: "Datas marcadas" }] });
  }
  return out;
}

function Historico({ p }: { p: PedidoDoCliente }) {
  const momentos = momentosDoPedido(p);
  const dia = ddmm(p.criado_em);
  const hoje = dia === ddmm(new Date().toISOString()) ? `Hoje, ${dia}` : dia;
  return (
    <div data-testid="historico" style={{ paddingBottom: 24 }}>
      <Entra i={0} style={{ padding: "8px 20px 14px" }}>
        <T as="p" peso="semibold" style={{ fontSize: 17, color: K.tinta }}>Momentos do pedido</T>
        <T as="p" style={{ fontSize: 12.5, color: K.sub2 }}>{hoje} · {momentos.length} {momentos.length === 1 ? "momento" : "momentos"}</T>
      </Entra>
      <div className="vc-sem-barra" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 20px", scrollSnapType: "x mandatory" }}>
        {momentos.map((m, i) => (
          <Entra key={`${m.titulo}-${i}`} i={i + 1} style={{ flex: "none", scrollSnapAlign: "start" }}>
            <div style={{ position: "relative", width: 270, height: 340, borderRadius: 26, overflow: "hidden", background: `linear-gradient(180deg, ${FUNDOS[i % 4][0]}, ${FUNDOS[i % 4][1]})` }}>
              <div style={{ position: "absolute", left: 16, right: 16, top: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ padding: "4px 10px", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.2)" }}><T peso="semibold" style={{ fontSize: 12, color: "#fff" }}>{m.h}</T></span>
                <T style={{ fontSize: 11.5, color: "rgba(255,255,255,0.85)" }}>{m.fonte}</T>
                <span style={{ flex: 1 }} />
                <T style={{ fontSize: 11.5, color: "rgba(255,255,255,0.6)" }}>{i + 1} de {momentos.length}</T>
              </div>
              <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                <T as="p" peso="medium" style={{ fontSize: 20, lineHeight: "25px", color: "#fff" }}>{m.titulo}</T>
                <T as="p" style={{ fontSize: 13, lineHeight: "19px", color: "rgba(255,255,255,0.82)" }}>{m.texto}</T>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {m.cartoes.map((c) => (
                    <div key={c.t + c.s} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 12, backgroundColor: "rgba(255,255,255,0.12)" }}>
                      <span style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COR_DO_CARTAO[c.k] }} />
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <T peso="semibold" style={{ fontSize: 11.5, color: "#fff" }}>{c.t}</T>
                        <T style={{ fontSize: 10.5, color: "rgba(255,255,255,0.7)" }}>{c.s}</T>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Entra>
        ))}
      </div>
      <Entra i={6} style={{ margin: "18px 20px 0" }}>
        <T as="p" style={{ fontSize: 13, lineHeight: "19px", color: K.sub2 }}>O {p.profissional.nome} registra os próximos momentos pelo app dele: aceite, chegada, fotos do serviço pronto.</T>
      </Entra>
    </div>
  );
}

/** seletor de abas com a lente que desliza (app: components/Segmentado.tsx) */
function Segmentado({ ativa, aoTrocar }: { ativa: "pedido" | "historico"; aoTrocar: (a: "pedido" | "historico") => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(0);
  useEffect(() => {
    const el = caixa.current; if (!el) return;
    const ro = new ResizeObserver(() => setLargura(el.clientWidth));
    ro.observe(el); setLargura(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const abas = [{ id: "pedido" as const, rotulo: "Pedido", I: ClipboardList }, { id: "historico" as const, rotulo: "Histórico", I: History }];
  const i = abas.findIndex((a) => a.id === ativa);
  const cada = largura > 0 ? (largura - 8 - 2 * (abas.length - 1)) / abas.length : 0;
  return (
    <div ref={caixa} role="tablist" data-testid="acompanhar-abas" style={{ position: "relative", margin: "0 16px", padding: 4, borderRadius: 22, backgroundColor: "#ffffff", boxShadow: "0 0 0 1px rgba(40,20,5,0.08)", display: "flex", gap: 2 }}>
      {cada > 0 && <div className="lente" style={{ position: "absolute", top: 4, bottom: 4, left: 4 + i * (cada + 2), width: cada, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.95)", boxShadow: "0 0 0 1px rgba(26,23,20,0.06)" }} />}
      {abas.map(({ id, rotulo, I }) => {
        const on = id === ativa;
        return (
          <button type="button" key={id} role="tab" aria-selected={on} data-testid={`aba-${id}`} onClick={() => aoTrocar(id)} style={{ position: "relative", flex: 1, height: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5 }}>
            <I size={20} color={on ? "#B8400E" : "#6B645E"} strokeWidth={1.8} />
            <T peso={on ? "semibold" : "medium"} style={{ fontSize: 12, color: on ? "#B8400E" : "#6B645E" }}>{rotulo}</T>
          </button>
        );
      })}
    </div>
  );
}

export function TelaDeAcompanhamento({ pedido, link, abaInicial = "pedido", aoCancelar, aoAviso, cancelando }: {
  pedido: PedidoDoCliente; link: string; abaInicial?: "pedido" | "historico"; aoCancelar: () => Promise<boolean>; aoAviso: (t: string) => void; cancelando?: boolean;
}) {
  useMovimentoReduzido();
  const p = pedido;
  const nome = p.profissional.nome;
  const [aba, setAba] = useState<"pedido" | "historico">(abaInicial);
  const [cancelar, setCancelar] = useState(false);
  const cancelado = CANCELADOS.has(p.status);
  const fase = faseDoPedido(p);
  const prazo = ddmm(p.prazo_resposta_em);
  const dt = p.data_escolhida ? diaDaData(p.data_escolhida.data) : null;
  const sit = fase === 0
    ? { cab: "Falta pagar", titulo: "O pagamento ainda não entrou" }
    : fase === 1
      ? { cab: "Aguardando o aceite", titulo: `Aguardando o ${nome} aceitar` }
      : { cab: "Aceito", titulo: dt ? `${nome} aceitou: ${SEMANA_LONGA[dt.getDay()]}, ${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}${p.data_escolhida?.horario ? `, às ${p.data_escolhida.horario}` : ""}` : `${nome} aceitou o pedido` };
  const fases = [
    { t: "Pagamento recebido", meta: fase >= 1 && p.pago_em ? `${ddmm(p.pago_em)} às ${hora(p.pago_em)}` : "" },
    { t: `${nome} aceitar o pedido`, meta: fase === 1 && prazo ? `até ${prazo}` : fase > 1 ? ddmm(p.aceito_em) : "" },
    { t: "Serviço feito", meta: "" },
    { t: "Você libera o pagamento", meta: "" },
  ];
  const podeCancelar = !cancelado && (p.status === "pago_aguardando_aceite" || p.status === "aguardando_pagamento");
  const tituloCancelado = p.status === "recusado" || p.motivo_recusa ? "Pedido recusado" : "Pedido cancelado";
  return (
    <div data-testid="acompanhar" style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: K.fundo }}>
      <div className="vc-topo-fixo" style={{ backgroundColor: "#fff", borderBottom: `1px solid ${K.linha3}` }}>
        <div style={{ height: 76, display: "flex", alignItems: "center", gap: 12, padding: "0 16px" }}>
          {p.profissional.foto
            ? <img src={p.profissional.foto} alt={`Foto do ${nome}`} style={{ width: 44, height: 44, borderRadius: 22, objectFit: "cover", flex: "none" }} />
            : <span aria-hidden style={{ width: 44, height: 44, borderRadius: 22, background: "#f1ece7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 500, flex: "none" }}>{nome.slice(0, 1).toUpperCase()}</span>}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            <T as="h1" peso="medium" style={{ fontSize: 17, color: K.tinta }}>Seu pedido com o {nome}</T>
            <T data-testid="situacao-cab" style={{ fontSize: 14, color: K.sub }}>{cancelado ? (p.status === "recusado" ? "Recusado" : "Cancelado") : sit.cab}</T>
          </div>
          <span aria-label="Arqdoor" style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: K.fundo, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <SimboloArqDoor largura={24} cor="#e8611a" />
          </span>
        </div>
      </div>
      <div style={{ flex: 1, paddingTop: 14, paddingBottom: 20 }}>
        <Segmentado ativa={aba} aoTrocar={(a) => { vibrar("leve"); setAba(a); }} />
        <div style={{ height: 14 }} />
        {aba === "pedido" ? (
          <div key="pedido" style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 14 }}>
            {cancelado ? (
              <Cartao i={0} style={{ padding: 18, gap: 12 }} testID="situacao">
                <T style={{ fontSize: 13, color: K.sub2 }}>Situação</T>
                <T as="p" peso="medium" data-testid="situacao-titulo" style={{ fontSize: 21, color: K.tinta }}>{tituloCancelado}</T>
                {p.total_cobrado != null && (
                  <div style={{ display: "flex", alignItems: "center", padding: 14, borderRadius: 12, backgroundColor: K.faixa }}>
                    <T style={{ flex: 1, fontSize: 15, color: K.tinta }}>{p.status === "estornado" ? "Estorno feito para o seu " : "Estorno enviado para o seu "}{p.meio === "pix" ? "Pix" : "cartão"}</T>
                    <T peso="medium" style={{ fontSize: 18, color: K.tinta }}>{reais(p.total_cobrado)}</T>
                  </div>
                )}
                <T as="p" style={{ fontSize: 14, lineHeight: "20px", color: K.sub2 }}>{p.total_cobrado != null ? "O valor volta para a conta que pagou. Guarde este link como comprovante." : "Nada foi cobrado."}</T>
              </Cartao>
            ) : (
              <Cartao i={0} style={{ padding: "18px 18px 12px", gap: 12 }} testID="situacao">
                <T style={{ fontSize: 13, color: K.sub2 }}>Situação</T>
                <T as="p" peso="medium" data-testid="situacao-titulo" style={{ fontSize: 21, lineHeight: "28px", color: K.tinta }}>{sit.titulo}</T>
                {fase === 1 && prazo && (
                  <AvisoAmbar titulo={`Prazo: até ${prazo}`} testID="aviso-prazo">
                    {`Se o ${nome} não responder até lá, o estorno é automático e o dinheiro volta inteiro para você.`}
                  </AvisoAmbar>
                )}
                <div style={{ height: 1, backgroundColor: K.linha3 }} />
                <LinhaDoTempo atual={fase} fases={fases} />
              </Cartao>
            )}
            <CartoesDoPedido p={p} i0={1} cancelado={cancelado} link={link} aoAviso={aoAviso} />
          </div>
        ) : (
          <Historico key="historico" p={p} />
        )}
      </div>
      {podeCancelar && aba === "pedido" && (
        <Rodape><Botao testID="cancelar-pedido" texto="Cancelar pedido" tipo="secundario" onPress={() => setCancelar(true)} /></Rodape>
      )}
      <Folha aberta={cancelar} aoFechar={() => setCancelar(false)} titulo="Cancelar o pedido" testID="folha-cancelar">
        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>
            {p.total_cobrado != null
              ? <>O {nome} ainda não aceitou. Cancelando agora, os <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>{reais(p.total_cobrado)}</T> voltam inteiros para o {p.meio === "pix" ? "Pix" : "cartão"} que pagou.</>
              : <>O pedido ainda não foi pago. Cancelando agora, nada é cobrado.</>}
          </T>
          <Botao testID="confirmar-cancelamento" texto={p.total_cobrado != null ? "Cancelar e receber o estorno" : "Cancelar o pedido"} desligado={cancelando}
            onPress={() => { void aoCancelar().then((ok) => { if (ok) { vibrar("sucesso"); setCancelar(false); } }); }} />
          <Botao texto="Manter o pedido" tipo="secundario" altura={48} onPress={() => { setCancelar(false); aoAviso("Pedido mantido"); }} />
        </div>
      </Folha>
    </div>
  );
}
