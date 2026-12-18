/**
 * Pix em folha, portado de arqdoor-mobile/src/features/cardapio-checkout/Pix.tsx (171a6fb):
 * valor, prazo do código com contador em anel, QR que chega depois do esqueleto, "Copiar" que
 * vira check + aviso. O botão de simular da versão local vira "Já paguei" (consulta a Pagar.me);
 * a tela também confere sozinha a cada 5 s, como promete o aviso.
 */
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Folha } from "./Folha";
import { LogoPix } from "./icones";
import { Aparece, AvisoAmbar, Botao, Esqueleto, K, T, reais } from "./pecas";

const PRAZO_PADRAO = 30 * 60;

function Anel({ resta, prazo }: { resta: number; prazo: number }) {
  const r = 9; const c = 2 * Math.PI * r;
  return (
    <svg width={22} height={22} viewBox="0 0 22 22" aria-hidden="true">
      <circle cx={11} cy={11} r={r} stroke="#f3d27a" strokeWidth={2.5} fill="none" />
      <circle cx={11} cy={11} r={r} stroke={K.ambarIcone} strokeWidth={2.5} fill="none" strokeLinecap="round"
        strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - resta / prazo)} transform="rotate(-90 11 11)" />
    </svg>
  );
}

export function FolhaDoPix({ aberta, total, pix, aoFechar, aoConferir, aoAviso, conferindo }: {
  aberta: boolean; total: number;
  pix: { copia_e_cola: string | null; qr_code_url: string | null; expira_em: string | null } | null;
  aoFechar: () => void;
  /** consulta o pagamento; `manual` = a pessoa tocou em "Já paguei" */
  aoConferir: (manual: boolean) => void;
  aoAviso: (t: string) => void;
  conferindo?: boolean;
}) {
  const prazo = PRAZO_PADRAO;
  const calcular = () => {
    if (!pix?.expira_em) return prazo;
    return Math.max(0, Math.min(prazo, Math.round((new Date(pix.expira_em).getTime() - Date.now()) / 1000)));
  };
  const [resta, setResta] = useState(calcular);
  const [qr, setQr] = useState(false);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!aberta) return;
    setCopiado(false); setResta(calcular());
    const i = setInterval(() => setResta(calcular()), 1000);
    const c = setInterval(() => aoConferir(false), 5000);
    return () => { clearInterval(i); clearInterval(c); };
  }, [aberta, pix?.expira_em]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!aberta) setQr(false); }, [aberta]);
  const mm = String(Math.floor(resta / 60)).padStart(2, "0");
  const ss = String(resta % 60).padStart(2, "0");
  const copiar = async () => {
    try { await navigator.clipboard?.writeText(pix?.copia_e_cola || ""); } catch { /* sem área de transferência */ }
    setCopiado(true);
    aoAviso("Código Pix copiado");
    setTimeout(() => setCopiado(false), 2600);
  };
  return (
    <Folha aberta={aberta} aoFechar={aoFechar} aoVoltar={aoFechar} titulo="Pague com Pix" testID="folha-pix">
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoPix tam={26} />
          <T peso="medium" data-testid="pix-total" style={{ fontSize: 26, color: K.tinta }}>{reais(total)}</T>
        </div>
        <AvisoAmbar icone={<Anel resta={resta} prazo={prazo} />} titulo={<T peso="medium" className="num" style={{ fontSize: 15, lineHeight: "21px", color: K.tinta, fontVariantNumeric: "tabular-nums" }}>{resta > 0 ? `O código expira em ${mm}:${ss}` : "O código expirou"}</T>}>
          Esta tela muda sozinha quando o pagamento entrar.
        </AvisoAmbar>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ position: "relative", width: 132, height: 132, padding: 7, borderRadius: 12, border: `1px solid ${K.linha3}`, backgroundColor: "#fff", flex: "none" }}>
            {pix?.qr_code_url && <img src={pix.qr_code_url} alt="QR Code do Pix" onLoad={() => setQr(true)} className={qr ? "aparece" : undefined} style={{ width: 116, height: 116, display: "block", opacity: qr ? 1 : 0, position: qr ? "static" : "absolute" }} />}
            {!qr && <Esqueleto style={{ width: 116, height: 116, borderRadius: 6 }} />}
          </div>
          <T as="p" style={{ flex: 1, fontSize: 15, lineHeight: "22px", color: K.sub }}>No app do banco, escolha <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>Pix copia e cola</T> e cole o código.</T>
        </div>
        <Botao testID="pix-copiar" texto={copiado ? "Código copiado" : "Copiar código Pix"} onPress={() => void copiar()} desligado={!pix?.copia_e_cola}
          icone={copiado ? <Aparece style={{ display: "flex" }}><Check size={18} color="#fff" strokeWidth={3} /></Aparece> : <Copy size={17} color="#fff" strokeWidth={2} />} />
        <Botao testID="ja-paguei" texto={conferindo ? "Conferindo…" : "Já paguei"} tipo="secundario" altura={48} onPress={() => aoConferir(true)} desligado={conferindo} />
      </div>
    </Folha>
  );
}
