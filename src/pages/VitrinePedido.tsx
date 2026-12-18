/**
 * Acompanhamento do pedido da Vitrine pelo cliente (arqdoor.com/vitrine/pedido/<código>,
 * 17/12/2026). Mostra a situação, o histórico, o dia combinado e o que foi pago. Antes do aceite,
 * o cliente pode cancelar (pago: o estorno é automático para ele; por dentro, a equipe estorna).
 */
import { useCallback, useEffect, useState } from "react";
import { useParams, useSearch } from "wouter";
import { CalendarDays, Check, Clock, Loader2, MapPin, RotateCcw, XCircle } from "lucide-react";

import "@/features/convite/web/convite.css";
import "@/features/vitrine/vitrine.css";
import { useAuth } from "@/hooks/use-auth";
import { StepConta } from "@/features/convite/StepConta";
import { ErroDaVitrine, PERIODOS, brl, cancelarPedido, diaCurto, lerPedido, type PedidoDoCliente } from "@/features/vitrine/api";
import { Folha, Topo, Vazio } from "@/pages/VitrinePublica";

type Tela = "carregando" | "erro" | "nao_encontrado" | "entrar" | "pronto";

const SITUACAO: Record<string, { titulo: string; texto: (nome: string, prazo: string) => string; icone: "ok" | "espera" | "volta" | "fim" }> = {
  aguardando_pagamento: { titulo: "Falta pagar", texto: () => "O pedido ainda não foi pago. Volte à Vitrine para concluir.", icone: "espera" },
  pago_aguardando_aceite: { titulo: "Pago, aguardando o profissional", texto: (n, p) => `${n} tem até ${p} para aceitar. Se não responder, o estorno é automático.`, icone: "espera" },
  aceito: { titulo: "Pedido aceito", texto: (n) => `${n} confirmou o serviço. Ele vai entrar em contato pelo telefone da sua conta.`, icone: "ok" },
  estorno_pendente: { titulo: "Estorno a caminho", texto: () => "O pedido não seguiu. O estorno do seu pagamento é automático.", icone: "volta" },
  estornado: { titulo: "Estorno feito", texto: () => "O valor foi devolvido pelo mesmo meio de pagamento.", icone: "volta" },
  cancelado_cliente: { titulo: "Pedido cancelado", texto: () => "Você cancelou este pedido antes de pagar.", icone: "fim" },
  recusado: { titulo: "Pedido recusado", texto: () => "O profissional não pôde aceitar.", icone: "fim" },
};

const EVENTO: Record<string, string> = {
  criado: "Pedido feito",
  pago: "Pagamento confirmado",
  aceito: "Aceito pelo profissional",
  recusado: "O profissional não pôde aceitar · estorno pedido",
  cancelado: "Cancelado por você",
  prazo_vencido: "Sem resposta no prazo · estorno pedido",
};

const dataHora = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "");
const dataCurta = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "");

export default function VitrinePedido() {
  const { codigo = "" } = useParams<{ codigo: string }>();
  const novo = new URLSearchParams(useSearch()).get("novo") === "1";
  const { user, isLoggedIn, isInitialized } = useAuth();
  const [tela, setTela] = useState<Tela>("carregando");
  const [pedido, setPedido] = useState<PedidoDoCliente | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const r = await lerPedido(codigo);
      if (r.papel !== "cliente") { setTela("nao_encontrado"); return; }
      setPedido(r.pedido);
      setTela("pronto");
    } catch (e) {
      if (e instanceof ErroDaVitrine && e.status === 401) { setTela("entrar"); return; }
      setTela(e instanceof ErroDaVitrine && e.status === 404 ? "nao_encontrado" : "erro");
    }
  }, [codigo]);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) { setTela("entrar"); return; }
    void carregar();
  }, [carregar, isInitialized, isLoggedIn]);

  const cancelar = async () => {
    if (!pedido || !window.confirm("Cancelar o pedido? Se você já pagou, o estorno é automático.")) return;
    setCancelando(true);
    setAviso(null);
    try {
      setPedido(await cancelarPedido(pedido.codigo));
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Não deu certo agora.");
    } finally {
      setCancelando(false);
    }
  };

  if (tela === "carregando") return <div className="cv"><Topo /><div className="vazio"><Loader2 className="ico" style={{ margin: "40px auto", animation: "spin 1s linear infinite" }} /></div></div>;
  if (tela === "nao_encontrado") return <Vazio titulo="Pedido não encontrado" texto="Confira se você entrou com a conta que fez o pedido." />;
  if (tela === "erro") return <Vazio titulo="Não deu para abrir agora" texto="Confira a internet e tente de novo." acao={<button className="btn cheio largo" onClick={() => { setTela("carregando"); void carregar(); }}>Tentar de novo</button>} />;
  if (tela === "entrar") {
    return (
      <div className="cv">
        <Topo />
        <Folha titulo="Entre na sua conta" fechar={() => undefined}>
          <div className="cv-form"><StepConta user={user} titulo="Entre na sua conta" subtitulo="Use a conta com que você fez o pedido." onSuccess={() => { setTela("carregando"); void carregar(); }} /></div>
        </Folha>
      </div>
    );
  }
  if (!pedido) return null;

  const nome = pedido.profissional.nome;
  const s = SITUACAO[pedido.status] ?? { titulo: pedido.status, texto: () => "", icone: "espera" as const };
  const Icone = s.icone === "ok" ? Check : s.icone === "volta" ? RotateCcw : s.icone === "fim" ? XCircle : Clock;
  const podeCancelar = pedido.status === "aguardando_pagamento" || pedido.status === "pago_aguardando_aceite";

  return (
    <div className="cv" data-testid="vitrine-pedido">
      <Topo />
      <main className="pagina" style={{ maxWidth: 640 }}>
        <div className="col" style={{ gap: 14 }}>
          {novo && pedido.status === "pago_aguardando_aceite" && (
            <section className="hero" data-testid="pedido-confirmado">
              <div className="de">Pagamento confirmado</div>
              <h1>Pedido enviado para {nome}</h1>
              <div className="meta"><span>Total {brl(pedido.total_cobrado ?? 0)}</span><span>Pedido {pedido.codigo}</span></div>
            </section>
          )}
          <section className="cartao" style={{ display: "flex", gap: 12, alignItems: "flex-start" }} data-testid="situacao">
            <Icone className="ico" style={{ width: 22, height: 22, color: "var(--acento)" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }} data-testid="situacao-titulo">{s.titulo}</div>
              <div className="apoio" style={{ fontSize: 13.5 }}>{s.texto(nome, dataCurta(pedido.prazo_resposta_em))}</div>
            </div>
          </section>

          {pedido.status === "aceito" && pedido.data_escolhida && (
            <section className="cartao" style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <CalendarDays className="ico" />
              <b>{diaCurto(pedido.data_escolhida.data)}{pedido.data_escolhida.horario ? ` às ${pedido.data_escolhida.horario}` : ` · ${PERIODOS[pedido.data_escolhida.periodo]}`}</b>
            </section>
          )}

          <section className="cartao">
            <div className="rotulo" style={{ marginBottom: 10 }}>O pedido</div>
            {pedido.itens.map((i, n) => <div key={n} className="vt-linha"><span>{i.quantidade} × {i.nome}</span><span>{brl(i.subtotal)}</span></div>)}
            <div className="vt-linha"><span>Taxa de serviço</span><span>{brl(pedido.taxa_servico)}</span></div>
            {pedido.desconto_pix > 0 && <div className="vt-linha verde"><span>Desconto no Pix</span><span>-{brl(pedido.desconto_pix)}</span></div>}
            {pedido.acrescimo_parcelamento > 0 && <div className="vt-linha"><span>Acréscimo do parcelamento</span><span>+{brl(pedido.acrescimo_parcelamento)}</span></div>}
            {pedido.total_cobrado != null && (
              <div className="vt-linha vt-total"><span>{pedido.meio === "pix" ? "Pago no Pix" : pedido.parcelas > 1 ? `Cartão em ${pedido.parcelas}x` : "Cartão de crédito"}</span><span>{brl(pedido.total_cobrado)}</span></div>
            )}
            {pedido.endereco && (
              <div className="apoio" style={{ marginTop: 10, display: "flex", gap: 6 }}><MapPin className="ico" style={{ width: 14, height: 14 }} />{pedido.endereco.rua}, {pedido.endereco.numero} · {pedido.endereco.cidade}</div>
            )}
          </section>

          <section className="cartao" data-testid="historico">
            <div className="rotulo" style={{ marginBottom: 10 }}>Histórico</div>
            {pedido.historico.map((e, n) => (
              <div key={n} className="vt-linha"><span>{EVENTO[e.tipo] ?? e.tipo}</span><span className="apoio">{dataHora(e.em)}</span></div>
            ))}
          </section>

          {aviso && <div className="erro">{aviso}</div>}
          {podeCancelar && (
            <button className="btn linha largo" data-testid="cancelar" disabled={cancelando} onClick={() => void cancelar()}>
              {cancelando ? <Loader2 className="ico" /> : null}Cancelar pedido
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
