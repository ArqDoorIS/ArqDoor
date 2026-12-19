/**
 * Pedido da Vitrine pelo cliente (arqdoor.com/vitrine/pedido/<código>). Rodada 3 (17/12/2026):
 * logo depois de pagar (`?novo=1`) mostra a confirmação aprovada; depois, o acompanhamento com
 * as abas Pedido e Histórico (features/vitrine/cliente/Confirmacao.tsx e Acompanhar.tsx).
 * Sem sessão, abre a conta em folha (o mesmo login pelo celular do checkout).
 * `?aba=historico` e `?parado` existem só para os prints lado a lado.
 */
import { useCallback, useEffect, useState } from "react";
import { useLocation, useParams, useSearch } from "wouter";

import "@/features/vitrine/cliente/cliente.css";
import { useAuth } from "@/hooks/use-auth";
import { ErroDaVitrine, cancelarPedido, confirmarServico, lerPedido, relatarProblema, type MotivoDoProblema, type PedidoDoCliente } from "@/features/vitrine/api";
import { TelaDeConfirmacao } from "@/features/vitrine/cliente/Confirmacao";
import { TelaDeAcompanhamento } from "@/features/vitrine/cliente/Acompanhar";
import { FolhaDaConta } from "@/features/vitrine/cliente/Conta";
import { AvisoRapido, Botao, useAvisoRapido, useMovimentoReduzido } from "@/features/vitrine/cliente/pecas";
import { Carregando, PaginaVazia, urlDaFoto } from "@/pages/VitrinePublica";

/** a foto do profissional vem como caminho do upload; aqui vira o endereço completo */
const comFoto = (p: PedidoDoCliente): PedidoDoCliente => ({ ...p, profissional: { ...p.profissional, foto: urlDaFoto(p.profissional.foto) } });

type Tela = "carregando" | "erro" | "nao_encontrado" | "entrar" | "pronto";
const ddmm = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" }) : "");

export default function VitrinePedido() {
  const { codigo = "" } = useParams<{ codigo: string }>();
  const busca = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const parado = useMovimentoReduzido();
  const { isLoggedIn, isInitialized } = useAuth();
  const [tela, setTela] = useState<Tela>("carregando");
  const [pedido, setPedido] = useState<PedidoDoCliente | null>(null);
  const [confirmacao, setConfirmacao] = useState(busca.get("novo") === "1");
  const [cancelando, setCancelando] = useState(false);
  const { aviso, mostrar } = useAvisoRapido();

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots"; meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const carregar = useCallback(async () => {
    try {
      const r = await lerPedido(codigo);
      if (r.papel !== "cliente") { setTela("nao_encontrado"); return; }
      setPedido(comFoto(r.pedido));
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
    if (!pedido) return false;
    setCancelando(true);
    try {
      setPedido(comFoto(await cancelarPedido(pedido.codigo)));
      return true;
    } catch (e) {
      mostrar(e instanceof Error ? e.message : "Não deu certo agora.");
      return false;
    } finally { setCancelando(false); }
  };

  const comEspera = async (fazer: () => Promise<PedidoDoCliente>, aviso: string) => {
    setCancelando(true);
    try {
      setPedido(comFoto(await fazer()));
      mostrar(aviso);
      return true;
    } catch (e) {
      mostrar(e instanceof Error ? e.message : "Não deu certo agora.");
      // o pedido pode ter mudado (prazo vencido, a equipe decidiu): mostra o estado de agora
      void carregar();
      return false;
    } finally { setCancelando(false); }
  };
  const confirmar = () => (pedido ? comEspera(() => confirmarServico(pedido.codigo), "Serviço confirmado") : Promise.resolve(false));
  const relatar = (motivo: MotivoDoProblema, texto: string) => (pedido ? comEspera(() => relatarProblema(pedido.codigo, motivo, texto), "Relato enviado") : Promise.resolve(false));

  const link = `${window.location.host.replace(/^www\./, "")}/vitrine/pedido/${codigo}`;

  if (tela === "carregando") return <Carregando />;
  if (tela === "entrar") {
    return (
      <div className={`vc${parado ? " parado" : ""}`}>
        <PaginaVazia titulo="Entre para ver o pedido" texto="O pedido fica na conta de quem pediu. Entre com o seu celular." acao={<div style={{ width: "100%", maxWidth: 320 }}><Botao texto="Entrar" onPress={() => setTela("carregando")} /></div>} />
        <FolhaDaConta aberta inicio="celular" aoFechar={() => navigate("/")} aoEntrar={() => { setTela("carregando"); void carregar(); }} />
      </div>
    );
  }
  if (tela === "nao_encontrado") return <PaginaVazia titulo="Pedido não encontrado" texto="Confira o link ou entre com a conta que fez o pedido." />;
  if (tela === "erro" || !pedido) return <PaginaVazia titulo="Não deu para abrir agora" texto="Confira a internet e tente de novo." acao={<div style={{ width: "100%", maxWidth: 320 }}><Botao texto="Tentar de novo" onPress={() => { setTela("carregando"); void carregar(); }} /></div>} />;

  return (
    <div className={`vc${parado ? " parado" : ""}`} data-testid="vitrine-pedido">
      <div className="vc-coluna">
        {confirmacao && pedido.total_cobrado != null ? (
          <TelaDeConfirmacao total={pedido.total_cobrado} nome={pedido.profissional.nome} prazo={ddmm(pedido.prazo_resposta_em)} link={link}
            aoAviso={mostrar} aoAcompanhar={() => { setConfirmacao(false); window.scrollTo({ top: 0 }); navigate(`/vitrine/pedido/${codigo}`, { replace: true }); }} />
        ) : (
          <TelaDeAcompanhamento pedido={pedido} link={link} abaInicial={busca.get("aba") === "historico" ? "historico" : "pedido"} aoCancelar={cancelar} aoConfirmar={confirmar} aoRelatar={relatar} aoAviso={mostrar} cancelando={cancelando} ocupado={cancelando} />
        )}
      </div>
      <AvisoRapido texto={aviso.t} aberto={aviso.on} />
    </div>
  );
}
