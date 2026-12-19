/**
 * Acompanhamento do pedido, portado de arqdoor-mobile/src/features/cardapio-checkout/Acompanhar.tsx
 * (171a6fb). Cabeçalho com a foto do profissional e o símbolo da Arqdoor; seletor Pedido ·
 * Histórico com a lente que desliza (mola de 250 ms); fases ligadas por uma linha estilo
 * rastreio; histórico no formato dos "momentos do dia". Os dados são do pedido de verdade.
 *
 * Depois do aceite (18/12/2026, decisão do Rafael: confirmação do cliente em 3 dias): o profissional
 * marca "serviço feito", o cliente confere até a data (confirmar ou relatar problema) e, sem ação,
 * o pagamento é liberado sozinho. O design aprovado (ProtoC7Acompanhar) só tem o estado "aguardando
 * o aceite": as telas de conferir, confirmar, relatar e confirmado foram montadas com as peças do
 * v8 (cartão de situação, aviso âmbar, linha do tempo, folha e botões do rodapé) e estão marcadas
 * "sem tela aprovada" nos prints.
 *
 * Fora, por ainda não existir no servidor: confirmar e cancelar não pedem a senha de aprovação
 * (escopo em rascunhos/cto/specs/2026-12-18-senha-de-aprovacao-escopo.md, à espera do Rafael).
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bookmark, Check, ClipboardList, History } from "lucide-react";
import { enderecoDaFoto, type Dia, type MotivoDoProblema, type PedidoDoCliente } from "@/features/vitrine/api";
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

export const CONFIRMADOS = new Set(["confirmado", "repassado"]);

export const MOTIVOS: { id: MotivoDoProblema; t: string }[] = [
  { id: "nao_apareceu", t: "O profissional não apareceu" },
  { id: "nao_executado", t: "O serviço não foi feito" },
  { id: "problemas", t: "Foi feito, mas com problema" },
  { id: "outro", t: "Outro motivo" },
];

/**
 * A data que o profissional marcou. Pedido aceito antes de 18/12/2026 (sem prazo_para_agendar)
 * já vinha com o dia em data_escolhida.
 */
export function dataMarcada(p: PedidoDoCliente): { data: string; horario: string | null } | null {
  if (p.data_agendada) return { data: p.data_agendada, horario: p.horario_agendado ?? null };
  if (!p.prazo_para_agendar && p.data_escolhida && p.aceito_em) return { data: p.data_escolhida.data, horario: p.data_escolhida.horario ?? null };
  return null;
}

/** "sex, 19/12 às 9h" */
export function diaEHora(data: string, horario?: string | null) {
  const d = diaDaData(data);
  const [hh, mm] = String(horario || "").split(":");
  return `${SEMANA_CURTA[d.getDay()].toLowerCase()}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}${horario ? ` às ${Number(hh)}h${mm && mm !== "00" ? mm : ""}` : ""}`;
}

/** fase da linha do tempo: 0 pagar, 1 aceitar, 2 marcar a data, 3 serviço, 4 liberar, 5 tudo feito */
export function faseDoPedido(p: PedidoDoCliente) {
  if (p.status === "aguardando_pagamento") return 0;
  if (p.status === "pago_aguardando_aceite") return 1;
  if (p.status === "aceito") return dataMarcada(p) ? 3 : 2;
  if (p.status === "problema_relatado" && p.problema?.data_passou_sem_servico_feito) return 3;
  if (p.status === "servico_feito" || p.status === "problema_relatado" || p.status === "em_liberacao") return 4;
  if (CONFIRMADOS.has(p.status)) return 5;
  return 1;
}

/**
 * Linha do tempo quando o prazo para confirmar vence (revisão de prazos, 18/12/2026 18h02): a última
 * etapa vira "Pagamento em liberação" (agora) e, depois que a equipe libera, "Liberado · cliente não
 * se manifestou" (feita). Sem "Serviço feito", essa etapa sai também.
 */
export function linhaDoTempo(p: PedidoDoCliente, fases: { t: string; meta: string }[], fase: number) {
  const liberado = p.confirmado_por === "nao_manifestacao";
  if (!liberado && p.status !== "em_liberacao") return { fases, atual: fase };
  const antes = p.servico_feito_em ? fases.slice(0, 4) : fases.slice(0, 3);
  const linha = [...antes, liberado ? { t: "Liberado · cliente não se manifestou", meta: ddmm(p.confirmado_em) } : { t: "Pagamento em liberação", meta: "" }];
  return { fases: linha, atual: liberado ? linha.length : linha.length - 1 };
}

/** O prazo do cliente, sem explicar a regra geral (revisão de prazos, item 6). */
export function textoDoPrazo(p: PedidoDoCliente) {
  return p.janela_de_confirmacao === "3d" ? "Como o valor é acima de R$ 500, você tem 3 dias para confirmar" : "Você tem 24 horas para confirmar";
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
      <div className="linha-enche" style={{ position: "absolute", left: 11, top: 4 + LINHA / 2, width: 2, height: Math.min(atual, fases.length - 1) * LINHA, backgroundColor: K.verde, borderRadius: 1 }} />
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
        {/* taxa de serviço só em pedido antigo; desde 19/12/2026 o repasse e a tarifa do cartão vão no preço dos itens */}
        {p.taxa_servico > 0 && (
          <div style={{ display: "flex", paddingTop: 10 }}>
            <T style={{ flex: 1, fontSize: 14, color: K.sub }}>Taxa de serviço</T>
            <T style={{ fontSize: 14, color: K.sub }}>{reais(p.taxa_servico)}</T>
          </div>
        )}
        {p.desconto_pix > 0 && (
          <div style={{ display: "flex", paddingTop: 4 }}>
            <T style={{ flex: 1, fontSize: 14, color: K.verdeTexto }}>Desconto no Pix</T>
            <T style={{ fontSize: 14, color: K.verdeTexto }}>-{reais(p.desconto_pix)}</T>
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

/** "e mandou 3 fotos" no histórico do "Serviço feito" (dados.quantidade_de_fotos do backend) */
export function textoDasFotos(n?: number) {
  if (!n || n < 1) return "";
  return n === 1 ? " e mandou 1 foto" : ` e mandou ${n} fotos`;
}

/** status em que o cliente vê as fotos do serviço feito (Rafael, 18/12/2026) */
export const COM_FOTOS = new Set(["servico_feito", "problema_relatado", "em_liberacao", "confirmado", "repassado"]);

/** Grade de miniaturas; tocar abre a foto grande (img comum, endereço assinado, sem login). */
function FotosDoServico({ fotos }: { fotos: { url: string; recebida_em: string }[] }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const urls = fotos.map((f) => enderecoDaFoto(f.url));
  useEffect(() => {
    if (aberta == null) return;
    const fechar = (ev: KeyboardEvent) => { if (ev.key === "Escape") setAberta(null); };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberta]);
  return (
    <div data-testid="fotos-do-servico" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>Fotos do serviço</T>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {urls.map((u, i) => (
          <Toque key={u} testID={`foto-${i + 1}`} rotulo={`Abrir a foto ${i + 1} de ${urls.length}`} onPress={() => setAberta(i)} fora={{ display: "block", width: "100%", padding: 0, border: 0, background: "none" }} style={{ width: "100%", aspectRatio: "1 / 1", borderRadius: 10, overflow: "hidden", backgroundColor: K.faixa }}>
            <img src={u} alt={`Foto ${i + 1} do serviço`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </Toque>
        ))}
      </div>
      {/* portal: o cartão anima com transform e prenderia o position fixed dentro dele */}
      {aberta != null && createPortal(
        <div data-testid="foto-grande" role="dialog" aria-modal="true" aria-label={`Foto ${aberta + 1} de ${urls.length}`} onClick={() => setAberta(null)}
          style={{ position: "fixed", inset: 0, zIndex: 60, fontFamily: "Poppins, sans-serif", backgroundColor: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16, gap: 12 }}>
          <img src={urls[aberta]} alt={`Foto ${aberta + 1} do serviço`} style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: "contain", borderRadius: 8 }} />
          <T style={{ fontSize: 14, color: "#fff" }}>{`Foto ${aberta + 1} de ${urls.length} · toque para fechar`}</T>
        </div>,
        document.body,
      )}
    </div>
  );
}

export function momentosDoPedido(p: PedidoDoCliente): Momento[] {
  const nome = p.profissional.nome;
  const n = p.itens.reduce((s, i) => s + i.quantidade, 0);
  const prazo = ddmm(p.prazo_resposta_em);
  const dias = (p.datas_do_cliente ?? []).map((d) => SEMANA_CURTA[diaDaData(d.data).getDay()]);
  const out: Momento[] = [];
  for (const e of p.historico) {
    if (e.tipo === "criado") out.push({ h: hora(e.em), titulo: "Pedido montado", texto: `${n} ${n === 1 ? "serviço" : "serviços"} da Vitrine do ${nome}, com as datas em que tem alguém em casa.`, fonte: "Você", cartoes: [{ k: "acao", t: `${n} ${n === 1 ? "serviço" : "serviços"}`, s: reais(p.soma_itens) }] });
    else if (e.tipo === "pago") out.push({ h: hora(e.em), titulo: "Pagamento recebido", texto: `${reais(p.total_cobrado ?? 0)} ${p.meio === "pix" ? "por Pix, já com o desconto" : "no cartão"}. O dinheiro fica protegido pela Arqdoor até você liberar.`, fonte: p.meio === "pix" ? "Pix" : "Cartão", cartoes: [{ k: "ok", t: reais(p.total_cobrado ?? 0), s: "Protegido" }, ...(prazo ? [{ k: "alerta", t: "Prazo do aceite", s: `até ${prazo}` }] : [])] });
    else if (e.tipo === "aceito") out.push({ h: hora(e.em), titulo: `${nome} aceitou o pedido`, texto: p.prazo_para_agendar ? `Agora ele escolhe um dos dias que você marcou, com o horário, até ${ddmm(p.prazo_para_agendar)}.` : p.data_escolhida ? `Ficou para ${SEMANA_LONGA[diaDaData(p.data_escolhida.data).getDay()]}, ${ddmm(p.data_escolhida.data + "T12:00:00")}${p.data_escolhida.horario ? `, às ${p.data_escolhida.horario}` : ""}.` : "Ele vai combinar o horário com você.", fonte: nome, cartoes: [{ k: "ok", t: "Aceito", s: ddmm(e.em) }] });
    else if (e.tipo === "data_marcada") { const d = e.dados as { data?: string; horario?: string | null } | undefined; if (d?.data) out.push({ h: hora(e.em), titulo: "Data marcada", texto: `O ${nome} marcou o serviço para ${diaEHora(d.data, d.horario)}.`, fonte: nome, cartoes: [{ k: "ok", t: diaEHora(d.data, d.horario), s: "Data marcada" }] }); }
    else if (e.tipo === "prazo_agendar_vencido") out.push({ h: hora(e.em), titulo: "A data não foi marcada a tempo", texto: `O ${nome} não marcou a data em 3 dias úteis. O pedido foi cancelado e o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.`, fonte: "Arqdoor", cartoes: [{ k: "alerta", t: "Estorno", s: "automático" }] });
    else if (e.tipo === "recusado" || e.tipo === "prazo_vencido") out.push({ h: hora(e.em), titulo: e.tipo === "recusado" ? `${nome} não pôde aceitar` : "Sem resposta no prazo", texto: e.tipo === "prazo_vencido" ? `O ${nome} não respondeu em 5 dias. O pedido foi cancelado e o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.` : "O dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.", fonte: "Arqdoor", cartoes: [{ k: "alerta", t: "Estorno", s: "automático" }] });
    else if (e.tipo === "servico_feito") { const ate = p.prazo_para_confirmar ?? p.prazo_conferencia_em; out.push({ h: hora(e.em), titulo: "Serviço feito", texto: `O ${nome} marcou o serviço como feito${textoDasFotos(e.dados?.quantidade_de_fotos)}.${ate ? ` Você confere até ${ddmm(ate)} às ${hora(ate)}: se estiver tudo certo, confirme; se não, relate o problema.` : ""}`, fonte: nome, cartoes: ate ? [{ k: "alerta", t: "Você confere", s: `até ${ddmm(ate)}` }] : [] }); }
    else if (e.tipo === "confirmado") out.push({ h: hora(e.em), titulo: "Você confirmou o serviço", texto: `O pagamento foi liberado para o ${nome}.`, fonte: "Você", cartoes: [{ k: "ok", t: "Liberado", s: ddmm(e.em) }] });
    else if (e.tipo === "prazo_para_confirmar_vencido") out.push({ h: hora(e.em), titulo: "Pagamento em liberação", texto: `O prazo para confirmar acabou sem reclamação. A Arqdoor está liberando o pagamento para o ${nome}.`, fonte: "Arqdoor", cartoes: [{ k: "alerta", t: "Em liberação", s: ddmm(e.em) }] });
    else if (e.tipo === "nao_manifestacao") out.push({ h: hora(e.em), titulo: "Liberado · cliente não se manifestou", texto: `A Arqdoor liberou o pagamento para o ${nome}.`, fonte: "Arqdoor", cartoes: [{ k: "ok", t: "Liberado", s: ddmm(e.em) }] });
    else if (e.tipo === "confirmado_automatico") out.push({ h: hora(e.em), titulo: "Pagamento liberado", texto: `O prazo de conferência acabou sem relato de problema, então o pagamento foi liberado para o ${nome}.`, fonte: "Arqdoor", cartoes: [{ k: "ok", t: "Confirmado", s: "no fim do prazo" }] });
    else if (e.tipo === "problema_relatado") out.push({ h: hora(e.em), titulo: "Você relatou um problema", texto: `${MOTIVOS.find((m) => m.id === p.problema?.motivo)?.t ?? "Problema no serviço"}. O pagamento fica guardado enquanto a Arqdoor fala com você e com o ${nome}.`, fonte: "Você", cartoes: [{ k: "alerta", t: "Com a Arqdoor", s: "pagamento guardado" }] });
    else if (e.tipo === "equipe_liberou") out.push({ h: hora(e.em), titulo: "A Arqdoor liberou o pagamento", texto: `A equipe analisou o relato e liberou o pagamento para o ${nome}.`, fonte: "Arqdoor", cartoes: [{ k: "ok", t: "Liberado", s: ddmm(e.em) }] });
    else if (e.tipo === "equipe_estornou") out.push({ h: hora(e.em), titulo: "A Arqdoor decidiu pelo estorno", texto: "A equipe analisou o relato e o dinheiro volta inteiro para você. Estorno em andamento, em geral em até 2 dias úteis.", fonte: "Arqdoor", cartoes: [{ k: "alerta", t: "Estorno", s: "em andamento" }] });
    else if (e.tipo === "estorno_registrado") out.push({ h: hora(e.em), titulo: "Estorno feito", texto: `${reais(p.total_cobrado ?? 0)} devolvidos para você.`, fonte: "Arqdoor", cartoes: [{ k: "ok", t: reais(p.total_cobrado ?? 0), s: "Estornado" }] });
    else if (e.tipo === "cancelado") out.push({ h: hora(e.em), titulo: "Pedido cancelado", texto: p.total_cobrado ? "O dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis." : "Você cancelou antes de pagar.", fonte: "Você", cartoes: [{ k: "neutro", t: "Cancelado", s: ddmm(e.em) }] });
  }
  if (p.status === "pago_aguardando_aceite") {
    const pago = p.historico.find((e) => e.tipo === "pago");
    out.push({ h: hora(pago?.em ?? p.pago_em), titulo: `Pedido enviado ao ${nome}`, texto: `Ele vê as datas que você marcou e escolhe um horário. Se não responder até ${prazo}, o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.`, fonte: "Arqdoor", cartoes: [{ k: "neutro", t: dias.join(", ").replace(/, ([^,]*)$/, " e $1"), s: "Datas marcadas" }] });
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
        <T as="p" style={{ fontSize: 13, lineHeight: "19px", color: K.sub2 }}>{CONFIRMADOS.has(p.status) || CANCELADOS.has(p.status) ? "Guarde o link deste pedido como comprovante." : `O ${p.profissional.nome} registra os próximos momentos pelo app dele: aceite e serviço feito.`}</T>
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

export function TelaDeAcompanhamento({ pedido, link, abaInicial = "pedido", aoCancelar, aoConfirmar, aoRelatar, aoAviso, cancelando, ocupado, folhaInicial = null }: {
  pedido: PedidoDoCliente; link: string; abaInicial?: "pedido" | "historico"; aoCancelar: () => Promise<boolean>;
  aoConfirmar?: () => Promise<boolean>; aoRelatar?: (motivo: MotivoDoProblema, texto: string) => Promise<boolean>;
  aoAviso: (t: string) => void; cancelando?: boolean; ocupado?: boolean; folhaInicial?: "confirmar" | "relatar" | null;
}) {
  useMovimentoReduzido();
  const p = pedido;
  const nome = p.profissional.nome;
  const [aba, setAba] = useState<"pedido" | "historico">(abaInicial);
  const [cancelar, setCancelar] = useState(false);
  const [folha, setFolha] = useState<"confirmar" | "relatar" | null>(folhaInicial);
  const [motivo, setMotivo] = useState<MotivoDoProblema | null>(null);
  const [texto, setTexto] = useState("");
  const prazoDoCliente = p.prazo_para_confirmar ?? p.prazo_conferencia_em ?? null;
  const conferePrazo = ddmm(prazoDoCliente);
  const ateQuando = prazoDoCliente ? `${ddmm(prazoDoCliente)} às ${hora(prazoDoCliente)}` : "";
  const confirmado = CONFIRMADOS.has(p.status);
  const cancelado = CANCELADOS.has(p.status);
  const fase = faseDoPedido(p);
  const prazo = ddmm(p.prazo_resposta_em);
  const dt = p.data_escolhida ? diaDaData(p.data_escolhida.data) : null;
  const marcada = dataMarcada(p);
  const sit = fase === 0
    ? { cab: "Falta pagar", titulo: "O pagamento ainda não entrou" }
    : fase === 1
      ? { cab: "Aguardando o aceite", titulo: `Aguardando o ${nome} aceitar` }
      : p.status === "servico_feito"
        ? { cab: "Serviço feito", titulo: `Confira o serviço do ${nome}` }
        : p.status === "problema_relatado"
          ? { cab: "Problema relatado", titulo: "A Arqdoor está cuidando do seu relato" }
          : p.status === "em_liberacao"
            ? { cab: "Pagamento em liberação", titulo: "Pagamento em liberação" }
          : confirmado
            ? p.confirmado_por === "nao_manifestacao"
              ? { cab: "Liberado", titulo: "Liberado · cliente não se manifestou" }
              : { cab: "Confirmado", titulo: "Serviço confirmado" }
            : marcada
              ? { cab: "Data marcada", titulo: `Data marcada: ${diaEHora(marcada.data, marcada.horario)}` }
              : p.prazo_para_agendar
                ? { cab: "Aguardando a data", titulo: `Aguardando o ${nome} marcar a data` }
                : { cab: "Aceito", titulo: dt ? `${nome} aceitou: ${SEMANA_LONGA[dt.getDay()]}, ${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}${p.data_escolhida?.horario ? `, às ${p.data_escolhida.horario}` : ""}` : `${nome} aceitou o pedido` };
  const prazoDaData = ddmm(p.prazo_para_agendar);
  // "Liberar" e "Reclamar" no dia e horário marcados (sem "Serviço feito"); o backend decide
  const semServico = p.status === "aceito" && Boolean(p.pode_liberar_ou_reclamar ?? p.data_passou);
  const fases = [
    { t: "Pagamento recebido", meta: fase >= 1 && p.pago_em ? `${ddmm(p.pago_em)} às ${hora(p.pago_em)}` : "" },
    { t: fase > 1 ? `${nome} aceitou o pedido` : `${nome} aceitar o pedido`, meta: fase === 1 && prazo ? `até ${prazo}` : fase > 1 ? ddmm(p.aceito_em) : "" },
    { t: fase > 2 ? "Data marcada" : `${nome} marcar a data`, meta: fase === 2 && prazoDaData ? `até ${prazoDaData}` : fase > 2 && marcada ? diaEHora(marcada.data, marcada.horario) : "" },
    { t: "Serviço feito", meta: fase >= 4 ? ddmm(p.servico_feito_em) : "" },
    { t: "Você libera o pagamento", meta: (p.status === "servico_feito" || semServico) && conferePrazo ? `até ${conferePrazo}` : confirmado ? ddmm(p.confirmado_em) : "" },
  ];
  // "Cancelar serviço" sem data marcada (antes do aceite ou aceito sem data); o backend decide
  const podeCancelar = !cancelado && (p.pode_cancelar ?? (p.status === "pago_aguardando_aceite" || p.status === "aguardando_pagamento"));
  const semResposta = p.historico.some((e) => e.tipo === "prazo_vencido");
  const semData = p.historico.some((e) => e.tipo === "prazo_agendar_vencido");
  const tituloCancelado = p.status === "recusado" || p.motivo_recusa ? "Pedido recusado" : semResposta ? `O ${nome} não respondeu a tempo` : semData ? `O ${nome} não marcou a data a tempo` : "Pedido cancelado";
  return (
    <div data-testid="acompanhar" style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: K.fundo }}>
      <div className="vc-topo-fixo" style={{ backgroundColor: "#fff", borderBottom: `1px solid ${K.linha3}` }}>
        <div style={{ height: 76, display: "flex", alignItems: "center", gap: 12, padding: "0 16px" }}>
          {p.profissional.foto
            ? <img src={p.profissional.foto} alt={`Foto do ${nome}`} style={{ width: 44, height: 44, borderRadius: 22, objectFit: "cover", flex: "none" }} />
            : <span aria-hidden style={{ width: 44, height: 44, borderRadius: 22, background: "#f1ece7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 500, flex: "none" }}>{nome.slice(0, 1).toUpperCase()}</span>}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            <T as="h1" peso="medium" style={{ fontSize: 17, color: K.tinta }}>Seu pedido com o {nome}</T>
            <T data-testid="situacao-cab" style={{ fontSize: 14, color: K.sub }}>{cancelado ? (p.status === "recusado" ? "Recusado" : semResposta ? "Sem resposta" : semData ? "Sem data marcada" : "Cancelado") : sit.cab}</T>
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
                    <T style={{ flex: 1, fontSize: 15, color: K.tinta }}>{p.status === "estornado" ? "Estorno feito" : "Estorno solicitado"}</T>
                    <T peso="medium" style={{ fontSize: 18, color: K.tinta }}>{reais(p.total_cobrado)}</T>
                  </div>
                )}
                <T as="p" style={{ fontSize: 14, lineHeight: "20px", color: K.sub2 }}>{p.total_cobrado != null ? (semResposta && p.status === "estorno_pendente" ? `O ${nome} não respondeu em 5 dias. O valor volta inteiro para você. Estorno automático, em geral em até 2 dias úteis. Guarde este link como comprovante.` : semData && p.status === "estorno_pendente" ? `O ${nome} não marcou a data em 3 dias úteis. O valor volta inteiro para você. Estorno automático, em geral em até 2 dias úteis. Guarde este link como comprovante.` : p.status === "estornado" ? "O valor voltou inteiro para você. Guarde este link como comprovante." : "O valor volta inteiro para você. Estorno automático, em geral em até 2 dias úteis. Guarde este link como comprovante.") : "Nada foi cobrado."}</T>
              </Cartao>
            ) : (
              <Cartao i={0} style={{ padding: "18px 18px 12px", gap: 12 }} testID="situacao">
                <T style={{ fontSize: 13, color: K.sub2 }}>Situação</T>
                <T as="p" peso="medium" data-testid="situacao-titulo" style={{ fontSize: 21, lineHeight: "28px", color: K.tinta }}>{sit.titulo}</T>
                {fase === 2 && prazoDaData && (
                  <AvisoAmbar titulo={`Prazo: até ${prazoDaData}`} testID="aviso-marcar-data">
                    {`O ${nome} escolhe um dos dias que você marcou, com o horário. Se não marcar até lá, o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.`}
                  </AvisoAmbar>
                )}
                {semServico && (
                  <AvisoAmbar titulo={textoDoPrazo(p)} testID="aviso-data-passou">
                    {`Se o ${nome} fez o serviço, confirme e o pagamento é liberado para ele. Se não apareceu ou não fez, relate um problema: a Arqdoor fala com vocês dois e, se for o caso, o dinheiro volta para você.${ateQuando ? ` Prazo: até ${ateQuando}.` : ""}`}
                  </AvisoAmbar>
                )}
                {semServico && (aoRelatar || aoConfirmar) && (
                  <div data-testid="acoes-data-passou" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {aoConfirmar && <Botao testID="confirmar-servico" texto="Confirmar o serviço" altura={48} onPress={() => setFolha("confirmar")} />}
                    {aoRelatar && <Botao testID="relatar-problema" texto="Relatar um problema" tipo="secundario" altura={48} onPress={() => setFolha("relatar")} />}
                  </div>
                )}
                {fase === 1 && prazo && (
                  <AvisoAmbar titulo={`Prazo: até ${prazo}`} testID="aviso-prazo">
                    {`Se o ${nome} não responder até lá, o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.`}
                  </AvisoAmbar>
                )}
                {p.status === "servico_feito" && conferePrazo && (
                  <AvisoAmbar titulo={textoDoPrazo(p)} testID="aviso-conferencia">
                    {`Se estiver tudo certo, confirme e o pagamento é liberado para o ${nome}. Teve problema? Relate até ${ateQuando}.`}
                  </AvisoAmbar>
                )}
                {p.status === "em_liberacao" && (
                  <AvisoAmbar titulo="Pagamento em liberação" testID="aviso-em-liberacao">
                    {`O prazo para confirmar acabou sem reclamação. A Arqdoor está liberando o pagamento para o ${nome}.`}
                  </AvisoAmbar>
                )}
                {/* como no contrato (fase em revisão: aviso do prazo e, logo abaixo, "Reclamar" e
                    "Aprovar entrega" no mesmo cartão), pedido do Rafael de 18/12/2026 16:42; o relato
                    só avisa a equipe, que decide se repassa */}
                {COM_FOTOS.has(p.status) && (p.fotos_do_servico?.length ?? 0) > 0 && <FotosDoServico fotos={p.fotos_do_servico!} />}
                {p.status === "servico_feito" && aoConfirmar && (
                  <div data-testid="acoes-da-conferencia" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <Botao testID="confirmar-servico" texto="Confirmar o serviço" altura={48} onPress={() => setFolha("confirmar")} />
                    <Botao testID="relatar-problema" texto="Relatar um problema" tipo="secundario" altura={48} onPress={() => setFolha("relatar")} />
                  </div>
                )}
                {p.status === "problema_relatado" && (
                  <AvisoAmbar titulo="Pagamento guardado" testID="aviso-problema">
                    {`Recebemos seu relato${p.problema_em ? ` em ${ddmm(p.problema_em)}` : ""}: ${(MOTIVOS.find((m) => m.id === p.problema?.motivo)?.t ?? "problema no serviço").toLowerCase()}. A equipe fala com você e com o ${nome} e o dinheiro só sai depois disso.`}
                  </AvisoAmbar>
                )}
                {confirmado && (
                  <div data-testid="aviso-confirmado" style={{ display: "flex", gap: 12, padding: 14, borderRadius: 12, backgroundColor: K.verdeFundo }}>
                    <Check size={20} color={K.verde} strokeWidth={2.4} style={{ flex: "none", marginTop: 1 }} />
                    <T as="p" style={{ fontSize: 14.5, lineHeight: "21px", color: K.verdeTexto }}>
                      {p.confirmado_por === "nao_manifestacao"
                        ? `O prazo para confirmar acabou sem reclamação, e a Arqdoor liberou o pagamento para o ${nome} em ${ddmm(p.confirmado_em)}.`
                        : p.confirmado_por === "automatico"
                        ? `O prazo de conferência acabou em ${ddmm(p.confirmado_em)} sem relato de problema, e o pagamento foi liberado para o ${nome}.`
                        : p.confirmado_por === "equipe"
                          ? `A Arqdoor analisou o relato e liberou o pagamento para o ${nome} em ${ddmm(p.confirmado_em)}.`
                          : `Você confirmou em ${ddmm(p.confirmado_em)} e o pagamento foi liberado para o ${nome}.`}
                    </T>
                  </div>
                )}
                <div style={{ height: 1, backgroundColor: K.linha3 }} />
                <LinhaDoTempo {...linhaDoTempo(p, fases, fase)} />
              </Cartao>
            )}
            <CartoesDoPedido p={p} i0={1} cancelado={cancelado} link={link} aoAviso={aoAviso} />
          </div>
        ) : (
          <Historico key="historico" p={p} />
        )}
      </div>
      {podeCancelar && aba === "pedido" && (
        <Rodape><Botao testID="cancelar-pedido" texto="Cancelar serviço" tipo="secundario" onPress={() => setCancelar(true)} /></Rodape>
      )}
      <Folha aberta={folha === "confirmar"} aoFechar={() => setFolha(null)} titulo="Confirmar o serviço" testID="folha-confirmar">
        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>
            Confirme só se o {nome} fez o serviço como combinado. O pagamento é liberado para ele e o pedido termina aqui.
          </T>
          <div style={{ display: "flex", alignItems: "center", padding: 14, borderRadius: 12, backgroundColor: K.faixa }}>
            <T style={{ flex: 1, fontSize: 15, color: K.tinta }}>Você pagou</T>
            <T peso="medium" style={{ fontSize: 18, color: K.tinta }}>{reais(p.total_cobrado ?? 0)}</T>
          </div>
          <Botao testID="confirmar-e-liberar" texto="Confirmar e liberar o pagamento" desligado={ocupado}
            onPress={() => { void aoConfirmar?.().then((ok) => { if (ok) { vibrar("sucesso"); setFolha(null); } }); }} />
          <Botao texto="Ainda não" tipo="secundario" altura={48} onPress={() => setFolha(null)} />
        </div>
      </Folha>
      <Folha aberta={folha === "relatar"} aoFechar={() => setFolha(null)} titulo="Relatar um problema" testID="folha-relatar">
        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 10 }}>
          <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>
            O pagamento fica guardado e a equipe da Arqdoor fala com você e com o {nome}. O que aconteceu?
          </T>
          <div role="radiogroup" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {MOTIVOS.map((m) => {
              const on = motivo === m.id;
              return (
                <Toque key={m.id} testID={`motivo-${m.id}`} papel="radio" selecionado={on} onPress={() => setMotivo(m.id)}
                  style={{ minHeight: 52, padding: "0 14px", borderRadius: 12, border: on ? `1.5px solid ${K.borda}` : `1px solid ${K.linha2}`, backgroundColor: on ? K.claro : "#fff", flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 10, border: on ? `6px solid ${K.borda}` : `1.5px solid ${K.linha2}`, flex: "none", backgroundColor: "#fff" }} />
                  <T peso={on ? "medium" : "regular"} style={{ fontSize: 15, color: K.tinta }}>{m.t}</T>
                </Toque>
              );
            })}
          </div>
          {motivo && (
            <textarea data-testid="texto-do-problema" value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 1000))} rows={3}
              placeholder={motivo === "outro" ? "Conte o que aconteceu" : "Quer contar mais? (opcional)"}
              style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${K.linha2}`, fontSize: 15, fontFamily: "inherit", color: K.tinta, resize: "none" }} />
          )}
          <Botao testID="enviar-problema" texto="Enviar para a Arqdoor" desligado={ocupado || !motivo || (motivo === "outro" && !texto.trim())}
            onPress={() => { if (motivo) void aoRelatar?.(motivo, texto.trim()).then((ok) => { if (ok) { vibrar("sucesso"); setFolha(null); } }); }} />
        </div>
      </Folha>
      <Folha aberta={cancelar} aoFechar={() => setCancelar(false)} titulo="Cancelar serviço" testID="folha-cancelar">
        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>
            {p.total_cobrado != null
              ? <>{p.status === "aceito" ? `O ${nome} ainda não marcou a data.` : `O ${nome} ainda não aceitou.`} Cancelando agora, os <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>{reais(p.total_cobrado)}</T> voltam inteiros para você. Estorno automático, em geral em até 2 dias úteis.</>
              : <>O pedido ainda não foi pago. Cancelando agora, nada é cobrado.</>}
          </T>
          <Botao testID="confirmar-cancelamento" texto={p.total_cobrado != null ? "Cancelar e receber o estorno" : "Cancelar serviço"} desligado={cancelando}
            onPress={() => { void aoCancelar().then((ok) => { if (ok) { vibrar("sucesso"); setCancelar(false); } }); }} />
          <Botao texto="Manter o serviço" tipo="secundario" altura={48} onPress={() => { setCancelar(false); aoAviso("Serviço mantido"); }} />
        </div>
      </Folha>
    </div>
  );
}
