/**
 * Painel de admin, remake de 07/12/2026 (protótipo em rascunhos/gabinete/painel-admin-remake).
 *
 * Abre nos dois ambientes quando a pessoa escolhe o painel novo (ver pages/Admin.tsx). Telas pelo endereço:
 * /admin?tela=pessoas#aba=conversas, /admin?tela=perfil&id=12, etc.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { trocarAmbienteDoPainel } from "@/lib/ambienteDoPainel";
import { TelaDC, navegacao } from "./dc/runtime";
import { carregarTela, registro } from "./registro";
import { comExemplo, esquecerTudo, painel, type Membro, type PedidoDoAntigo } from "./ponte";
import { AcoesDoPainelAntigo } from "./AcoesDoPainelAntigo";
import { desligarPresenca } from "./dados/presenca";
import { CSS_DO_MOVIMENTO, usarEntradaEmSequencia } from "./movimento";

/** Arquivo do protótipo -> tela do painel. */
export const TELAS: Record<string, string> = {
  "Main.dc.html": "visao",
  "Online.dc.html": "online",
  "Mapa.dc.html": "mapa",
  "Pessoas.dc.html": "pessoas",
  "Perfil.dc.html": "perfil",
  "Cliente.dc.html": "cliente",
  "Negocios.dc.html": "negocios",
  "Financeiro.dc.html": "financeiro",
  "IA.dc.html": "ia",
  "Sistema.dc.html": "sistema",
};
const ARQUIVO_DA_TELA: Record<string, string> = {
  visao: "Main", online: "Online", mapa: "Mapa", pessoas: "Pessoas", perfil: "Perfil", cliente: "Cliente",
  negocios: "Negocios", financeiro: "Financeiro", ia: "IA", sistema: "Sistema",
};
/** O revisor vê o resumo inicial e as verificações; o resto do painel só lê, sem Financeiro. */
const TELAS_DO_REVISOR = new Set(["visao", "pessoas"]);
/** Telas já ligadas aos dados reais, sem aviso. */
const TELAS_LIGADAS = new Set(["visao", "entrada", "online"]);
/**
 * Aviso no alto das telas ligadas em parte: o que é real e o que ficou sem dados (escondido ou
 * "sem dados ainda"). Fora do `npm run dev` com ?demo, nenhuma tela mostra dado de exemplo.
 */
const TELAS_EM_PARTE: Record<string, string> = {
  pessoas: "Dados reais: quadro, lista, fila de atenção, verificação de documentos, Match, funil e problemas. Funil com vendas por estado (perfil pronto ou procura, winrate, ranking e intervalo entre contratos). Sem dados ainda (fora da tela): conversas e notificações.",
  perfil: "Dados reais: topo, habilitação, resumo de uso, conversas, contratos, repasses (só o que está gravado), impulsionamento, notas da equipe, punições e denúncias, dados cadastrais e histórico. Sem dados ainda: mapa, faixas próprias e extra por contrato.",
  cliente: "Dados reais: topo, resumo de uso, conversas, pedidos, contratos, pagamentos (só o que está gravado), notas da equipe, punições e denúncias, dados cadastrais e histórico. Sem dados ainda: mapa e resumo da IA por pedido.",
  negocios: "Dados reais: pedidos, contratos, fila de repasse, visitas, disputas e Match. Pedido, contrato, repasse e visita abrem no modal novo; repasse, reembolso e estorno de visita são só registro (o dinheiro se move na Pagar.me). Contestação de visita é decidida no quadro antigo, sem estorno pela API. Sem dados ainda (fora da tela): Análise com IA.",
  ia: "Dados reais: uso e gasto por IA, conversas, fichas de cada IA (ligar, modelo, esforço, tamanho, teto, limite por hora, rodadas, exemplos e histórico), padrão e teto por conta e teste sem conta. Sem dados ainda: tempo de resposta, loops, onde a conversa parou e anotações nas conversas. Chaves de API ficam fora do painel novo.",
  sistema: "Dados reais: equipe, convites aguardando e sessões, termos e quem aceitou, textos do app, avaliações, indicações, taxa e gateway (só leitura; mudar abre o quadro do painel antigo), algoritmo, SINAPI, impulsionamento, dispositivos (os seus), telemetria, lembrete, auditoria e erros. Fora do painel novo: a chave do PostHog e o envio do arquivo do SINAPI (abre o quadro antigo).",
  financeiro: "Dados reais: pagamentos e relatório de taxas. Sem dados ainda: parcelas do cartão, gasto operacional e histórico de repasses e estornos.",
};
/** Aviso de todas as telas no `npm run dev` com ?demo. */
const AVISO_DO_EXEMPLO = "Demonstração: esta tela mostra os dados de exemplo do protótipo. Nada aqui é salvo.";
/** Telas do protótipo sem rota no backend: fora do exemplo, só "sem dados ainda" (título, item da barra lateral). */
const TELAS_SEM_DADOS: Record<string, [string, string]> = {
  mapa: ["Mapa", "mapa"],
};

/**
 * Quadros do painel antigo que cada tela oferece na barra de cima (só o dono vê). "Contestações
 * de visita" saiu em 07/12/2026: a contestação é decidida no card de Negócios > Disputas.
 */
const QUADROS_DA_TELA: Record<string, [Exclude<PedidoDoAntigo["tipo"], "contrato">, string][]> = {
  negocios: [["transferencias", "Transferências"]],
  financeiro: [["transferencias", "Transferências"], ["taxa", "Taxa da plataforma"], ["indicacoes", "Indicações"]],
};

function telaAtual(): { tela: string; id: string | null } {
  const q = new URLSearchParams(window.location.search);
  const tela = q.get("tela") || "visao";
  return { tela: ARQUIVO_DA_TELA[tela] ? tela : "visao", id: q.get("id") };
}

/** "Pessoas.dc.html#aba=x" ou "Perfil.dc.html?id=3" -> endereço do painel. */
export function enderecoDoPainel(href: string): string | null {
  const m = /^([A-Za-z]+\.dc\.html)(\?[^#]*)?(#.*)?$/.exec(href.trim());
  if (!m) return null;
  const tela = TELAS[m[1]];
  if (!tela) return null;
  const q = new URLSearchParams((m[2] || "").slice(1));
  q.set("tela", tela);
  const base = window.location.pathname.startsWith("/admin") ? "/admin" : "/";
  const demo = new URLSearchParams(window.location.search).get("demo");
  if (demo && import.meta.env.DEV) q.set("demo", demo);
  return base + "?" + q.toString() + (m[3] || "");
}

export default function PainelRemake() {
  const [verificado, setVerificado] = useState(false);
  const [membro, setMembro] = useState<Membro | null>(null);
  const [rota, setRota] = useState(telaAtual);
  const [versao, setVersao] = useState(0);
  const [, setPronto] = useState(0); // contador: toda chegada de tela redesenha (um booleano repetido não redesenhava)
  const [erroDeCarga, setErroDeCarga] = useState<string | null>(null);
  const [antigo, setAntigo] = useState<PedidoDoAntigo | null>(null);
  const mudouNoAntigo = useRef(false);

  // Sessão: a mesma do painel antigo (cookie admin_token + token anti-CSRF).
  useEffect(() => {
    let vivo = true;
    apiRequest("GET", "/admin/auth/session")
      .then(async (r) => {
        if (!r.ok) return;
        const j = await r.json().catch(() => null);
        if (j?.data?.csrfToken) sessionStorage.setItem("csrf_token", j.data.csrfToken);
        const m = j?.data?.member;
        if (vivo && m) setMembro({ id: m.id, role: m.role, nome: j?.data?.user?.name ?? null, email: j?.data?.user?.email ?? null });
      })
      .catch(() => {})
      .finally(() => { if (vivo) setVerificado(true); });
    // Saindo do painel novo, a conexão da presença fecha junto.
    return () => { vivo = false; desligarPresenca(); };
  }, []);

  // Só no `npm run dev`: ?demo=dono ou ?demo=revisor abre as telas sem login, para conferir o desenho.
  const demo = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("demo") : null;
  const membroEfetivo: Membro | null = membro ?? (demo ? { id: 0, role: demo === "revisor" ? "reviewer" : "owner", nome: "Demo", email: "demo@exemplo.com" } : null);
  painel.membro = membroEfetivo;
  painel.aoExpirar = demo ? () => {} : () => { esquecerTudo(); desligarPresenca(); setMembro(null); };

  const entrar = useCallback((dados: { member?: { id: number; role: Membro["role"] }; user?: { name?: string; email?: string }; csrfToken?: string }) => {
    if (dados.csrfToken) sessionStorage.setItem("csrf_token", dados.csrfToken);
    if (dados.member) setMembro({ id: dados.member.id, role: dados.member.role, nome: dados.user?.name ?? null, email: dados.user?.email ?? null });
  }, []);

  Object.assign(painel, {
    entrar,
    async sair() {
      try { await apiRequest("POST", "/admin/auth/logout"); } catch { /* segue */ }
      sessionStorage.removeItem("csrf_token");
      esquecerTudo();
      desligarPresenca();
      setMembro(null);
    },
    irParaProducao() { trocarAmbienteDoPainel("producao"); },
    trocarAmbiente(novo: "producao" | "staging") { trocarAmbienteDoPainel(novo); },
    // Ações de dinheiro: só o dono; o revisor só lê.
    abrirAntigo(pedido: PedidoDoAntigo) { if (painel.membro?.role === "owner") setAntigo(pedido); },
  });
  const fecharAntigo = useCallback(() => {
    setAntigo(null);
    // Mudou algo pelo quadro antigo: a tela é redesenhada com os dados novos.
    if (mudouNoAntigo.current) { mudouNoAntigo.current = false; setVersao((v) => v + 1); }
  }, []);

  // Fonte do protótipo.
  useEffect(() => {
    if (document.getElementById("fonte-do-painel")) return;
    const l = document.createElement("link");
    l.id = "fonte-do-painel";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap";
    document.head.appendChild(l);
  }, []);

  // Navegação entre telas sem recarregar a página.
  useEffect(() => {
    navegacao.ir = (href: string) => {
      const destino = enderecoDoPainel(href);
      if (!destino) {
        if (/^https?:/.test(href)) window.open(href, "_blank", "noopener");
        return;
      }
      window.history.pushState(null, "", destino);
      setRota(telaAtual());
      setVersao((v) => v + 1);
      window.scrollTo(0, 0);
    };
    const voltar = () => { setRota(telaAtual()); setVersao((v) => v + 1); };
    window.addEventListener("popstate", voltar);
    return () => window.removeEventListener("popstate", voltar);
  }, []);

  const telaPedida = membroEfetivo ? rota.tela : "entrada";
  const tela = membroEfetivo?.role === "reviewer" && !TELAS_DO_REVISOR.has(telaPedida) ? "visao" : telaPedida;
  const exemplo = comExemplo();
  const semDados = !exemplo && tela !== "entrada" ? TELAS_SEM_DADOS[tela] : undefined;
  const arquivo = tela === "entrada" ? "Entrada" : semDados ? "SemDados" : ARQUIVO_DA_TELA[tela];

  useEffect(() => {
    setErroDeCarga(null);
    let vivo = true;
    carregarTela(arquivo)
      .then(() => { if (vivo) setPronto((n) => n + 1); })
      .catch((e: unknown) => { if (vivo) setErroDeCarga(e instanceof Error ? e.message : String(e)); });
    return () => { vivo = false; };
  }, [arquivo]);

  // Depois de um deploy, a aba aberta ainda pede os arquivos da versão anterior, que já não
  // existem: recarrega uma vez para pegar a versão nova em vez de mostrar erro.
  useEffect(() => {
    const aoFalhar = (ev: Event) => {
      const ultima = Number(sessionStorage.getItem("painel_recarregou") || 0);
      if (Date.now() - ultima < 60_000) return;
      sessionStorage.setItem("painel_recarregou", String(Date.now()));
      ev.preventDefault();
      window.location.reload();
    };
    window.addEventListener("vite:preloadError", aoFalhar);
    return () => window.removeEventListener("vite:preloadError", aoFalhar);
  }, []);

  // Depois de entrar, baixa as outras telas em segundo plano: trocar de seção não espera download.
  const logado = Boolean(membroEfetivo);
  useEffect(() => {
    if (!logado) return;
    const todas = Object.values(ARQUIVO_DA_TELA).concat(comExemplo() ? [] : ["SemDados"]);
    const baixar = () => { todas.forEach((n) => { carregarTela(n).catch(() => {}); }); };
    const w = window as Window & { requestIdleCallback?: (f: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(baixar);
    else window.setTimeout(baixar, 300);
  }, [logado]);

  // Enquanto a tela nova não chegou, a anterior continua na tela (nada de tela preta).
  const chave = arquivo + ":" + tela + ":" + versao + ":" + (rota.id ?? "");
  const mostrada = useRef<{ arquivo: string; chave: string; id: string | null; tela: string } | null>(null);
  const novaPronta = Boolean(registro[arquivo]);
  if (novaPronta) mostrada.current = { arquivo, chave, id: rota.id, tela };
  const atual = mostrada.current;

  const raiz = useRef<HTMLDivElement>(null);
  usarEntradaEmSequencia(raiz);

  const fundo = { minHeight: "100vh", background: "#0B0C0D", color: "#9A9792", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" } as const;
  if (erroDeCarga && !atual) {
    return <div style={{ ...fundo, padding: 40, fontSize: 13 }}>Não foi possível abrir a tela: {erroDeCarga}</div>;
  }
  const esperando = !verificado || !atual;
  const telaVista = atual?.tela ?? tela;
  return (
    <div ref={raiz} className="dc-painel" style={{ background: "#0B0C0D", minHeight: "100vh" }}>
      <style>{CSS_DO_MOVIMENTO}</style>
      {esperando ? (
        <div style={{ ...fundo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>Carregando o painel…</div>
      ) : (
        <>
          {!novaPronta && <div role="progressbar" aria-label="Abrindo a tela" style={{ position: "fixed", top: 0, left: 0, right: 0, height: 2, zIndex: 100, background: "linear-gradient(90deg, transparent, #E8611A, transparent)" }} />}
          {erroDeCarga && <div role="alert" style={{ padding: "8px 16px", textAlign: "center", fontSize: 12.5, color: "#F87171" }}>Não foi possível abrir a tela: {erroDeCarga}</div>}
          {!TELAS_LIGADAS.has(telaVista) && !(membroEfetivo?.role === "reviewer" && telaVista === "pessoas") && (exemplo || TELAS_EM_PARTE[telaVista]) && (
            <div role="status" style={{ padding: "8px 16px", textAlign: "center", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: 12.5, fontWeight: 700, color: "#141413", background: "#E8611A" }}>
              {exemplo ? AVISO_DO_EXEMPLO : TELAS_EM_PARTE[telaVista]}
            </div>
          )}
          {membroEfetivo?.role === "owner" && QUADROS_DA_TELA[telaVista] && (
            <div data-testid="barra-do-painel-antigo" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "10px 16px", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: 12.5, color: "#B5B1AA", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <span>Ações de dinheiro, pelas mesmas rotas do painel antigo:</span>
              {QUADROS_DA_TELA[telaVista].map(([tipo, rotulo]) => (
                <button key={tipo} type="button" onClick={() => setAntigo({ tipo } as PedidoDoAntigo)} style={{ height: 30, padding: "0 12px", border: 0, borderRadius: 9, background: "#F3EFD9", color: "#141413", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{rotulo}</button>
              ))}
            </div>
          )}
          <TelaDC key={atual!.chave} nome={atual!.arquivo} props={atual!.arquivo === "SemDados" ? { id: atual!.id, titulo: TELAS_SEM_DADOS[atual!.tela]?.[0], ativo: TELAS_SEM_DADOS[atual!.tela]?.[1] } : { id: atual!.id }} registro={registro} />
          {antigo && <AcoesDoPainelAntigo pedido={antigo} fechar={fecharAntigo} aoMudar={() => { mudouNoAntigo.current = true; }} />}
        </>
      )}
    </div>
  );
}
