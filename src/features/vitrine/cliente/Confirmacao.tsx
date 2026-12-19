/**
 * Confirmação do pagamento, portada de arqdoor-mobile/src/features/cardapio-checkout/Confirmacao.tsx
 * (171a6fb): o único degradê do fluxo (verde suave), o check desenhado em 400 ms dentro do
 * círculo que dá um pop, a vibração de sucesso, o convite para baixar o app e o link do pedido.
 */
import { useEffect } from "react";
import { Download, Lock } from "lucide-react";
import iconeDoApp from "./iconApp.png";
import { AvisoAmbar, Botao, Cartao, Entra, K, Rodape, T, Toque, reais, vibrar } from "./pecas";

export const LOJA_ANDROID = "https://play.google.com/store/apps/details?id=com.arqdoor.app";
export const LOJA_IOS = "https://apps.apple.com/br/app/arqdoor/id6744071069";
export const lojaDoAparelho = () => (/iphone|ipad|ipod/i.test(navigator.userAgent) ? LOJA_IOS : LOJA_ANDROID);

function CheckDesenhado() {
  useEffect(() => { vibrar("sucesso"); }, []);
  return (
    <div className="circulo-ok" style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: K.verde, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(46,125,67,0.3)" }}>
      <div style={{ width: 34, height: 34 }}>
        <div className="traco-ok" style={{ height: 34, overflow: "hidden" }}>
          <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function TelaDeConfirmacao({ total, nome, prazo, link, aoAcompanhar, aoAviso }: { total: number; nome: string; prazo: string; link: string; aoAcompanhar: () => void; aoAviso: (t: string) => void }) {
  const copiar = async () => { try { await navigator.clipboard?.writeText(`https://${link}`); } catch { /* sem área de transferência */ } aoAviso("Link copiado"); };
  return (
    <div data-testid="confirmacao" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", backgroundColor: K.fundo }}>
      <div className="fundo-ok" aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, height: 520, pointerEvents: "none", background: `linear-gradient(180deg, #dff0e3 0%, #eef5ef 45%, ${K.fundo} 100%)` }} />
      <div style={{ position: "relative", flex: 1, padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingTop: 18, paddingBottom: 4 }}>
          <CheckDesenhado />
          <Entra i={2}><T as="h1" peso="medium" style={{ marginTop: 4, fontSize: 24, lineHeight: "30px", color: K.tinta, textAlign: "center" }}>Pagamento protegido</T></Entra>
          <Entra i={3}><T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub, textAlign: "center" }}>{reais(total)} recebidos. O dinheiro fica protegido pela Arqdoor até você liberar.</T></Entra>
        </div>
        <Entra i={4}>
          <AvisoAmbar titulo={`O ${nome} tem até ${prazo} para aceitar`} testID="aviso-prazo">
            Se ele não responder em 5 dias, o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.
          </AvisoAmbar>
        </Entra>
        <Cartao i={5} style={{ padding: 14, gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img src={iconeDoApp} alt="" style={{ width: 48, height: 48, borderRadius: 12, flex: "none" }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Baixe o app Arqdoor</T>
              <T style={{ fontSize: 14, lineHeight: "20px", color: K.sub }}>Veja o aceite do {nome}, converse com ele e libere o pagamento pelo celular.</T>
            </div>
          </div>
          <Botao testID="baixar-app" texto="Baixar o app Arqdoor" tipo="claro" altura={48}
            icone={<Download size={18} color={K.acao} strokeWidth={2} />}
            onPress={() => { window.open(lojaDoAparelho(), "_blank", "noopener"); }} />
        </Cartao>
        <Cartao i={6} style={{ padding: 14, flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
          <span style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: K.fundo, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Lock size={18} color={K.tinta} strokeWidth={1.8} /></span>
          <T as="p" style={{ flex: 1, fontSize: 15, lineHeight: "22px", color: K.tinta }}>O {nome} só recebe depois que você <T peso="medium" style={{ fontSize: 15 }}>confirma o serviço</T>. Até lá, o dinheiro fica protegido.</T>
        </Cartao>
        <Cartao i={7} style={{ padding: "12px 14px", flexDirection: "row", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
            <T style={{ fontSize: 13, color: K.sub }}>Guarde o link do pedido</T>
            <T peso="medium" data-testid="link-do-pedido" style={{ fontSize: 16, color: K.tinta, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link}</T>
          </div>
          <Toque onPress={() => void copiar()} testID="copiar-link" style={{ height: 40, padding: "0 14px", borderRadius: 10, border: `1px solid ${K.linha2}`, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" }}>
            <T peso="medium" style={{ fontSize: 14, color: K.tinta }}>Copiar</T>
          </Toque>
        </Cartao>
      </div>
      <Rodape><Botao testID="acompanhar" texto="Acompanhar o pedido" onPress={aoAcompanhar} /></Rodape>
    </div>
  );
}
