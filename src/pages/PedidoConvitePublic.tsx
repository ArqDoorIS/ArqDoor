/**
 * Página do link do pedido (arqdoor.com/pedido-convite/<código>, 10/12/2026): o cliente mandou
 * o pedido pelo WhatsApp a um profissional que conhece. Três passos:
 *   1. resumo, sem dado pessoal, e só o botão "Aceitar o pedido";
 *   2. conta de profissional (criar ou entrar), na folha;
 *   3. "Baixe o app": obrigatória, sem saída para seguir no site.
 * O servidor manda só a lista fechada de campos (services/demand/conviteDoPedidoPorLink.js):
 * nenhum nome do cliente antes do aceite, só bairro e cidade/UF, sem fotos (só a contagem), sem valor.
 * Visual de 19/12/2026 (Rafael): ticket laranja, título fora, "Como funciona" ilustrado acima.
 * Estética do app (features/convite/web/convite.css), como a página do convite de proposta.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useParams } from "wouter";
import { AlertTriangle, Check, CheckCircle2, ChevronRight, ClipboardList, Clock, Download, FileText, Images, Loader2, Lock, Smartphone, Tag, UserX, Users, X } from "lucide-react";

import "@/features/convite/web/convite.css";
import "@/features/pedido-convite/pedido-convite.css";
import { IlustracaoConversa, IlustracaoPagamento, IlustracaoProposta } from "@/features/pedido-convite/Ilustracoes";
import icone from "@/features/convite/web/icone.png";
import { API_BASE_URL, apiRequest } from "@/lib/queryClient";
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
  /** bairro da obra (19/12/2026); rua, número e CEP só depois do aceite */
  bairro?: string | null;
  /** tipo de serviço, da profissão que a IA escolheu ao montar o pedido (19/12/2026) */
  servico?: string | null;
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
  const [visor, setVisor] = useState(false);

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
  const dias = diasDesde(dados.pedido.publicado_em);
  const cidade = dados.pedido.local;
  const fotos = Math.max(0, Number(dados.pedido.fotos) || 0);
  const urlsDasFotos = Array.from({ length: Math.min(fotos, 6) }, (_, i) => `${API_BASE_URL}/demands/convite-link/${encodeURIComponent(token)}/fotos/${i}`);
  const paragrafos = (dados.pedido.descricao || "").split(/\n+/).map((t) => t.trim()).filter(Boolean);
  return (
    <div className="cv pc" data-testid="pedido-convite">
      <div className="pc-faixa"><div className="in">
        <a className="pc-marca" href="/"><img src={icone} alt="" />ArqDoor</a>
        <div className="pc-esp" />
        <a className="pc-baixar" href={PLAY} target="_blank" rel="noreferrer"><Download size={14} />{TEXTOS.baixarOApp}</a>
      </div></div>
      <main className="pc-col">
        <div className="pc-cab">
          <h1>{dono ? TEXTOS.donoTitulo : TEXTOS.titulo}</h1>
          <p>{dono ? TEXTOS.dono : TEXTOS.sub}</p>
        </div>

        <section className="pc-ticket" data-testid="pedido-convite-hero">
          <div className="corpo">
            <div className="cima">
              <span className="tipo"><Tag size={13} />{dados.pedido.servico || TEXTOS.tipoPadrao}</span>
              <div className="titulo">{titulo}</div>
            </div>
            <div className="corte" /><div className="picote" />
            <div className="baixo">
              {dados.pedido.bairro && <div className="campo"><div className="r">{TEXTOS.bairro}</div><div className="v">{dados.pedido.bairro}</div></div>}
              {cidade && <div className="campo"><div className="r">{TEXTOS.cidade}</div><div className="v">{cidade}</div></div>}
              {dias != null && <div className="campo"><div className="r">{TEXTOS.publicadoRotulo}</div><div className="v">{TEXTOS.publicado(dias).replace(/^Publicado /, "").replace(/^h/, "H")}</div></div>}
              {fotos > 0 && <div className="campo"><div className="r">{TEXTOS.fotosRotulo}</div><div className="v">{fotos}</div></div>}
            </div>
          </div>
          {dados.pedido.urgente && <span className="urgente">{TEXTOS.urgente}</span>}
        </section>

        <div className="pc-secao">{TEXTOS.comoFuncionaTitulo}</div>
        <ComoFunciona />

        <div className="pc-secao">{TEXTOS.oPedido}</div>
        <div className="pc-cartao" data-testid="pedido-convite-resumo" style={{ marginTop: 0, gap: 14 }}>
          <div className="pc-bloco">
            <span className="ic"><ClipboardList size={18} /></span>
            <div className="f1">
              <div className="rot">{TEXTOS.oQuePrecisa}</div>
              <div className="tx">{paragrafos.length ? paragrafos.map((t, i) => <p key={i}>{t}</p>) : <p>{TEXTOS.semDescricao}</p>}</div>
            </div>
          </div>
          {dados.pedido.pontos.length > 0 && (
            <div className="pc-bloco">
              <span className="ic"><CheckCircle2 size={18} /></span>
              <div className="f1">
                <div className="rot">{TEXTOS.pontosTitulo}</div>
                <div className="pc-chips">{dados.pedido.pontos.map((p, i) => <span key={i} className="pc-chip"><Check size={13} />{p}</span>)}</div>
              </div>
            </div>
          )}
          {fotos > 0 && (
            <div className="pc-bloco">
              <span className="ic"><Images size={18} /></span>
              <div className="f1">
                <div className="rot">{TEXTOS.fotosTitulo}</div>
                <button type="button" className="pc-fotos-bt" data-testid="ver-fotos" onClick={() => setVisor(true)}>
                  <span className="pc-miniaturas">{urlsDasFotos.slice(0, 3).map((u, i) => <img key={i} src={u} alt="" referrerPolicy="no-referrer" loading="lazy" />)}</span>
                  <span style={{ flex: 1, minWidth: 0 }}><span className="t" style={{ display: "block" }}>{TEXTOS.verFotos(fotos)}</span><span className="s" style={{ display: "block" }}>{TEXTOS.fotosApoio}</span></span>
                  <ChevronRight size={18} color="var(--sub2)" />
                </button>
              </div>
            </div>
          )}
          <div className="privado"><Lock size={13} />{TEXTOS.privado}</div>
        </div>

        {dados.papel === "cliente" && (
          <div className="pc-cartao" data-testid="pedido-convite-conta-cliente">
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}><UserX size={18} />{TEXTOS.clienteTitulo}</div>
            <div className="tx">{TEXTOS.cliente}</div>
            <button className="btn linha largo" data-testid="sair-conta-cliente" onClick={() => void logout()}>{TEXTOS.sairDaConta}</button>
          </div>
        )}

        {!dono && dados.papel !== "cliente" && (podeAceitarAqui ? (
          <div className="pc-acao">
            {aviso && <div className="erro">{aviso}</div>}
            <button className="pc-btl" data-testid="aceitar-pedido" disabled={aceitando} onClick={tocarAceitar}>
              {aceitando ? <Loader2 size={18} /> : <Check size={18} />}{TEXTOS.botao}
            </button>
            <div className="pc-nota">{TEXTOS.abaixoDoBotao}</div>
            {abrirNoApp && (
              <div className="pc-nota">
                {TEXTOS.jaTemApp} <a href={abrirNoApp} className="link" data-testid="abrir-no-app">{TEXTOS.abrirNoApp}</a>
              </div>
            )}
          </div>
        ) : (
          <div className="nota" style={{ margin: "18px 20px 0" }} data-testid="pedido-convite-iphone">
            <Smartphone className="ico" style={{ width: 16, height: 16, marginTop: 1 }} />
            <span><b>{TEXTOS.iphoneBloqueado}</b> {TEXTOS.iphoneBloqueadoApoio}</span>
          </div>
        ))}
      </main>

      {visor && urlsDasFotos.length > 0 && <VisorDeFotos urls={urlsDasFotos} fechar={() => setVisor(false)} />}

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

/** "Como funciona" em carrossel (19/12/2026, 14h04): um passo por vez, com os pontinhos. */
function ComoFunciona() {
  const ref = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const ilustracoes = [IlustracaoConversa, IlustracaoProposta, IlustracaoPagamento];
  const aoRolar = () => {
    const el = ref.current;
    if (!el || !el.firstElementChild) return;
    const passo = (el.firstElementChild as HTMLElement).offsetWidth + 10;
    setAtual(Math.max(0, Math.min(TEXTOS.passos.length - 1, Math.round(el.scrollLeft / passo))));
  };
  return (
    <div data-testid="pedido-convite-como-funciona">
      <div className="pc-carrossel" ref={ref} onScroll={aoRolar}>
        {TEXTOS.passos.map((p, i) => {
          const Ilustracao = ilustracoes[i];
          return (
            <div key={i} className="pc-passo">
              <Ilustracao />
              <div><div className="n">PASSO {i + 1}</div><div className="t">{p.t}</div><div className="s">{p.s}</div></div>
            </div>
          );
        })}
      </div>
      <div className="pc-pontinhos" aria-hidden="true">{TEXTOS.passos.map((_, i) => <span key={i} className={i === atual ? "on" : ""} />)}</div>
    </div>
  );
}

/** Fotos do pedido em tela cheia; cada foto vem pelo código do link, nunca pelo caminho do arquivo. */
function VisorDeFotos({ urls, fechar }: { urls: string[]; fechar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <div className="pc-visor" role="dialog" aria-modal="true" aria-label={TEXTOS.fotosTitulo} data-testid="visor-de-fotos">
      <div className="barra"><span>{TEXTOS.fotoDe(atual + 1, urls.length)}</span><button type="button" onClick={fechar} aria-label={TEXTOS.fecharFotos}><X size={20} /></button></div>
      <div className="palco" ref={ref} onScroll={() => { const el = ref.current; if (el) setAtual(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); }}>
        {urls.map((u, i) => <figure key={i}><img src={u} alt={TEXTOS.fotoDe(i + 1, urls.length)} referrerPolicy="no-referrer" onContextMenu={(e) => e.preventDefault()} /></figure>)}
      </div>
      <div className="rodape">{TEXTOS.fotosApoio}</div>
    </div>
  );
}

/** Passo 3, obrigatório: o resto (conversa e proposta) é no app. Sem botão para seguir no site. */
function BaixarOApp({ jaAceitouAntes, nome, contaNova, abrirNoApp, iphone }: { jaAceitouAntes: boolean; nome: string | null; contaNova: boolean; abrirNoApp: string | null; iphone: boolean }) {
  return (
    <div className="cv pc" data-testid="pedido-convite-baixar">
      <div className="pc-faixa"><div className="in">
        <a className="pc-marca" href="/"><img src={icone} alt="" />ArqDoor</a>
      </div></div>
      <main className="pc-col">
        <div className="pc-feito"><Check size={30} /></div>
        <div className="pc-cab" style={{ textAlign: "center" }}>
          <h1>{jaAceitouAntes ? TEXTOS.jaAceitouTitulo : TEXTOS.baixarTitulo(nome)}</h1>
          <p style={{ fontSize: 14 }}>{jaAceitouAntes ? TEXTOS.jaAceitou(nome) : contaNova ? TEXTOS.baixarCorpoNovo(nome) : TEXTOS.baixarCorpoExistente(nome)}</p>
        </div>
        <div className="pc-cartao pc-passos-final">
          {TEXTOS.baixarPassos.map((t, i) => (
            <div key={i} className="linha"><span className="num">{i + 1}</span><span>{t}</span></div>
          ))}
        </div>
        <div className="pc-acao">
          {iphone ? (
            <div className="nota"><Smartphone className="ico" style={{ width: 16, height: 16, marginTop: 1 }} /><span>{TEXTOS.iphoneDepoisDoAceite}</span></div>
          ) : (
            <a className="pc-btl" href={PLAY} target="_blank" rel="noreferrer" data-testid="baixar-o-app"><Download size={18} />{TEXTOS.baixarBotao}</a>
          )}
          {abrirNoApp && <a className="pc-nota" href={abrirNoApp} data-testid="abrir-no-app">{TEXTOS.jaTemAppAbrir}</a>}
        </div>
      </main>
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
