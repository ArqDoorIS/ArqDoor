/**
 * Página do link do pedido (arqdoor.com/pedido-convite/<código>, 10/12/2026): o cliente mandou
 * o pedido pelo WhatsApp a um profissional que conhece. Três passos:
 *   1. resumo, sem dado pessoal, e só o botão "Aceitar o pedido";
 *   2. conta de profissional (criar ou entrar), na folha;
 *   3. "Baixe o app": obrigatória, sem saída para seguir no site.
 * O servidor manda só a lista fechada de campos (services/demand/conviteDoPedidoPorLink.js):
 * nenhum nome do cliente antes do aceite, só cidade/UF, sem fotos (só a contagem), sem valor.
 * Estética do app (features/convite/web/convite.css), como a página do convite de proposta.
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useParams } from "wouter";
import { AlertTriangle, Check, Clock, FileText, Images, Loader2, Lock, MapPin, Smartphone, UserX, Users } from "lucide-react";

import "@/features/convite/web/convite.css";
import icone from "@/features/convite/web/icone.png";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { StepConta } from "@/features/convite/StepConta";
import { linkDoApp } from "@/lib/invite-app-link";
import { IPHONE_PODE_ACEITAR, TEXTOS, diasDesde, ehAndroid, ehIphone } from "@/features/pedido-convite/textos";

const PLAY = "https://play.google.com/store/apps/details?id=com.arqdoor.app";

type Pedido = {
  titulo: string;
  descricao: string;
  pontos: string[];
  local: string | null;
  urgente: boolean;
  fotos: number;
  publicado_em: string | null;
};
type Leitura = {
  estado: "ativo" | "vencido" | "fechado" | "cheio";
  papel: "visitante" | "profissional" | "cliente" | "dono" | "ja_aceitou";
  pedido: Pedido;
  cliente_primeiro_nome?: string | null;
  conversation_id?: number | null;
};
type Tela = "carregando" | "erro" | "nao_encontrado" | "leitura" | "aceito" | "bloqueado";

const json = async (res: Response) => res.json().catch(() => ({}));

export default function PedidoConvitePublic() {
  const { token } = useParams<{ token: string }>();
  const { user, isLoggedIn, logout } = useAuth();
  const [tela, setTela] = useState<Tela>("carregando");
  const [dados, setDados] = useState<Leitura | null>(null);
  const [folhaAberta, setFolhaAberta] = useState(false);
  const [aceitando, setAceitando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [aceite, setAceite] = useState<{ nome: string | null; contaNova: boolean } | null>(null);

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const iphone = ehIphone(ua, typeof navigator !== "undefined" ? navigator.maxTouchPoints : 0);
  const podeAceitarAqui = !iphone || IPHONE_PODE_ACEITAR;

  // fora do Google (o nginx também manda o X-Robots-Tag)
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const tituloAntes = document.title;
    document.title = "Pedido na ArqDoor";
    return () => { meta.remove(); document.title = tituloAntes; };
  }, []);

  const carregar = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiRequest("GET", `/demands/convite-link/${encodeURIComponent(token)}`);
      if (res.status === 404) { setTela("nao_encontrado"); return; }
      const body = await json(res);
      if (!res.ok || !body?.data) { setTela("erro"); return; }
      setDados(body.data);
      setTela((t) => (t === "aceito" ? t : "leitura"));
    } catch {
      setTela("erro");
    }
  }, [token]);

  useEffect(() => { void carregar(); }, [carregar, isLoggedIn]);

  const aceitar = async (como?: "cadastro" | "login") => {
    if (!token || aceitando) return;
    setAceitando(true);
    setAviso(null);
    try {
      const res = await apiRequest("POST", `/demands/convite-link/${encodeURIComponent(token)}/aceitar`);
      const body = await json(res);
      if (res.ok && body?.data) {
        setFolhaAberta(false);
        setAceite({ nome: body.data.cliente_primeiro_nome || null, contaNova: como === "cadastro" });
        setTela("aceito");
        return;
      }
      setFolhaAberta(false);
      if (body?.codigo === "nao_disponivel") { setTela("bloqueado"); return; }
      if (res.status === 404) { setTela("nao_encontrado"); return; }
      // conta de cliente, link vencido, cheio ou pedido fechado: a leitura mostra a tela certa
      await carregar();
      if (body?.codigo !== "conta_de_cliente" && !["vencido", "cheio", "fechado"].includes(body?.codigo)) {
        setAviso(body?.message || "Não foi possível aceitar agora. Tente de novo.");
      }
    } catch {
      setAviso("Não foi possível aceitar agora. Confira a internet e tente de novo.");
    } finally {
      setAceitando(false);
    }
  };

  const tocarAceitar = () => {
    if (!isLoggedIn) { setFolhaAberta(true); return; }
    void aceitar("login");
  };

  const abrirNoApp = token
    ? (ehAndroid(ua) ? linkDoApp(`pedido-convite/${encodeURIComponent(token)}`, window.location.host, PLAY) : null)
    : null;

  // ── telas ─────────────────────────────────────────────────────────────────
  if (tela === "carregando") {
    return <div className="cv"><Topo /><div className="vazio"><Loader2 className="ico" style={{ margin: "40px auto", animation: "spin 1s linear infinite" }} /></div></div>;
  }
  if (tela === "erro") {
    return <Vazio titulo={TEXTOS.erroTitulo} texto={TEXTOS.erro} icone={<Clock className="ico" style={{ width: 30, height: 30 }} />}
      acao={<button className="btn cheio largo" onClick={() => { setTela("carregando"); void carregar(); }}>{TEXTOS.tentarDeNovo}</button>} />;
  }
  if (tela === "nao_encontrado") {
    return <Vazio titulo={TEXTOS.naoEncontradoTitulo} texto={TEXTOS.naoEncontrado} icone={<FileText className="ico" style={{ width: 30, height: 30 }} />} />;
  }
  if (tela === "bloqueado") {
    return <Vazio titulo={TEXTOS.bloqueadoTitulo} texto={TEXTOS.bloqueado} icone={<AlertTriangle className="ico" style={{ width: 30, height: 30 }} />} />;
  }
  if (tela === "aceito" || dados?.papel === "ja_aceitou") {
    const nome = aceite?.nome ?? dados?.cliente_primeiro_nome ?? null;
    return <BaixarOApp jaAceitouAntes={tela !== "aceito"} nome={nome} contaNova={!!aceite?.contaNova} abrirNoApp={abrirNoApp} iphone={iphone} />;
  }
  if (!dados) return null;

  const titulo = dados.pedido.titulo || "Pedido";
  if (dados.estado === "vencido" && dados.papel !== "dono") {
    return <Vazio titulo={TEXTOS.vencidoTitulo} texto={TEXTOS.vencido(titulo)} icone={<Clock className="ico" style={{ width: 30, height: 30 }} />} />;
  }
  if (dados.estado === "fechado" && dados.papel !== "dono") {
    return <Vazio titulo={TEXTOS.fechadoTitulo} texto={TEXTOS.fechado(titulo)} icone={<Lock className="ico" style={{ width: 30, height: 30 }} />} />;
  }
  if (dados.estado === "cheio" && dados.papel !== "dono") {
    return <Vazio titulo={TEXTOS.cheioTitulo} texto={TEXTOS.cheio} icone={<Users className="ico" style={{ width: 30, height: 30 }} />} />;
  }

  const dono = dados.papel === "dono";
  return (
    <div className="cv" data-testid="pedido-convite">
      <Topo />
      <main className="pagina">
        <div className="col" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <section className="hero" data-testid="pedido-convite-hero">
            {dados.pedido.urgente && <span className="pilula branca situacao">{TEXTOS.urgente}</span>}
            <div className="de">{dono ? TEXTOS.donoTitulo : TEXTOS.titulo}</div>
            <h1>{titulo}</h1>
            <div className="meta">
              {dados.pedido.local && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MapPin className="ico" style={{ width: 13, height: 13 }} />{dados.pedido.local}</span>}
              {diasDesde(dados.pedido.publicado_em) != null && <span>{TEXTOS.publicado(diasDesde(dados.pedido.publicado_em) as number)}</span>}
            </div>
          </section>

          <p className="apoio" style={{ margin: 0 }}>{dono ? TEXTOS.dono : TEXTOS.sub}</p>

          <div className="cartao" style={{ display: "flex", flexDirection: "column", gap: 10 }} data-testid="pedido-convite-resumo">
            <div className="rotulo">O pedido</div>
            <div style={{ whiteSpace: "pre-line" }}>{dados.pedido.descricao || TEXTOS.semDescricao}</div>
            {dados.pedido.pontos.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4, listStyle: "disc" }}>
                {dados.pedido.pontos.map((p, i) => <li key={i} style={{ display: "list-item" }}>{p}</li>)}
              </ul>
            )}
            {dados.pedido.fotos > 0 && (
              <div className="apoio" style={{ display: "flex", alignItems: "center", gap: 6 }}><Images className="ico" style={{ width: 15, height: 15 }} />{TEXTOS.fotos(dados.pedido.fotos)}</div>
            )}
          </div>

          <div className="cartao" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="rotulo">{TEXTOS.comoFuncionaTitulo}</div>
            {TEXTOS.comoFunciona.map((linha, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span className="pilula" style={{ minWidth: 22, justifyContent: "center" }}>{i + 1}</span>
                <span>{linha}</span>
              </div>
            ))}
          </div>

          {dados.papel === "cliente" && (
            <div className="cartao" style={{ display: "flex", flexDirection: "column", gap: 10 }} data-testid="pedido-convite-conta-cliente">
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 800 }}><UserX className="ico" style={{ width: 18, height: 18 }} />{TEXTOS.clienteTitulo}</div>
              <div className="apoio">{TEXTOS.cliente}</div>
              <button className="btn linha largo" data-testid="sair-conta-cliente" onClick={() => void logout()}>{TEXTOS.sairDaConta}</button>
            </div>
          )}

          {!dono && dados.papel !== "cliente" && (podeAceitarAqui ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {aviso && <div className="erro">{aviso}</div>}
              <button className="btn cheio largo" data-testid="aceitar-pedido" disabled={aceitando} onClick={tocarAceitar}>
                {aceitando ? <Loader2 className="ico" /> : <Check className="ico" />}{TEXTOS.botao}
              </button>
              <div className="apoio" style={{ textAlign: "center" }}>{TEXTOS.abaixoDoBotao}</div>
              {abrirNoApp && (
                <div className="apoio" style={{ textAlign: "center" }}>
                  {TEXTOS.jaTemApp} <a href={abrirNoApp} className="link" data-testid="abrir-no-app">{TEXTOS.abrirNoApp}</a>
                </div>
              )}
            </div>
          ) : (
            <div className="nota" data-testid="pedido-convite-iphone">
              <Smartphone className="ico" style={{ width: 16, height: 16, marginTop: 1 }} />
              <span><b>{TEXTOS.iphoneBloqueado}</b> {TEXTOS.iphoneBloqueadoApoio}</span>
            </div>
          ))}
        </div>
      </main>

      {folhaAberta && (
        <FolhaBase titulo={TEXTOS.contaTitulo} fechar={() => setFolhaAberta(false)}>
          <div className="cv-form">
            <StepConta user={user} tipo="prestador" titulo={TEXTOS.contaTitulo} subtitulo={TEXTOS.contaSub} onSuccess={(como) => void aceitar(como)} />
          </div>
        </FolhaBase>
      )}
    </div>
  );
}

/** Passo 3, obrigatório: o resto (conversa e proposta) é no app. Sem botão para seguir no site. */
function BaixarOApp({ jaAceitouAntes, nome, contaNova, abrirNoApp, iphone }: { jaAceitouAntes: boolean; nome: string | null; contaNova: boolean; abrirNoApp: string | null; iphone: boolean }) {
  return (
    <div className="cv" data-testid="pedido-convite-baixar">
      <Topo />
      <div className="vazio">
        <div className="bola"><Check className="ico" style={{ width: 30, height: 30 }} /></div>
        <h1>{jaAceitouAntes ? TEXTOS.jaAceitouTitulo : TEXTOS.baixarTitulo(nome)}</h1>
        <p>{jaAceitouAntes ? TEXTOS.jaAceitou(nome) : contaNova ? TEXTOS.baixarCorpoNovo(nome) : TEXTOS.baixarCorpoExistente(nome)}</p>
        {iphone ? (
          <div className="nota"><Smartphone className="ico" style={{ width: 16, height: 16, marginTop: 1 }} /><span>{TEXTOS.iphoneDepoisDoAceite}</span></div>
        ) : (
          <a className="btn cheio largo" href={PLAY} target="_blank" rel="noreferrer" data-testid="baixar-o-app">{TEXTOS.baixarBotao}</a>
        )}
        {abrirNoApp && <a className="btn linha largo" href={abrirNoApp} data-testid="abrir-no-app">{TEXTOS.jaTemAppAbrir}</a>}
      </div>
    </div>
  );
}

function Topo() {
  return (
    <header className="topo"><div className="in">
      <a className="marca" href="/"><img src={icone} alt="" />ArqDoor</a>
      <div className="esp" />
      <span className="pilula ok so-notebook"><Lock className="ico" style={{ width: 14, height: 14 }} />Pagamento protegido</span>
    </div></header>
  );
}

function Vazio({ titulo, texto, icone: ic, acao }: { titulo: string; texto: string; icone: ReactNode; acao?: ReactNode }) {
  return (
    <div className="cv" data-testid="pedido-convite-vazio">
      <Topo />
      <div className="vazio"><div className="bola">{ic}</div><h1>{titulo}</h1><p>{texto}</p>{acao}</div>
    </div>
  );
}

function FolhaBase({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <div className="cv-veu cv" style={{ minHeight: 0, background: "rgba(20,14,10,.45)" }} onClick={(e) => e.target === e.currentTarget && fechar()} role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="folha">
        <div className="cabf"><h3>{titulo}</h3><button className="fechar" onClick={fechar} aria-label="Fechar">×</button></div>
        {children}
      </div>
    </div>
  );
}
