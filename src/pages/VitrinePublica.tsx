/**
 * Vitrine do profissional no site (arqdoor.com/<nome>-<código>, 17/12/2026). O cliente abre o
 * link no navegador, sem baixar app:
 *   vitrine (itens e carrinho) → 1. pedido → 2. quando e onde → conta (folha) → 3. pagamento
 * e depois acompanha em /vitrine/pedido/<código> (pages/VitrinePedido.tsx).
 *
 * Valores sempre do servidor (backend services/vitrine/precoDaVitrine.js): o carrinho soma os
 * preços que vieram da API; o pedido criado traz os totais de cada meio de pagamento.
 * Pagamento: fora da produção, simulado (nada é cobrado). A Pagar.me entra depois.
 * Estética do app (features/convite/web/convite.css), como as páginas de convite.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { CalendarDays, Check, Info, Loader2, Lock, MapPin, ShoppingBag, Store } from "lucide-react";

import "@/features/convite/web/convite.css";
import "@/features/vitrine/vitrine.css";
import icone from "@/features/convite/web/icone.png";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/lib/queryClient";
import { StepConta } from "@/features/convite/StepConta";
import { enderecoDaVitrine } from "@/features/vitrine/rota";
import { CardForm } from "@/features/payments/components/CardForm";
import { cartaoDisponivel } from "@/lib/pagarme";
import { aceitarTermos, buscarMinhaSituacao, type SituacaoDosTermos } from "@/features/termos/api";
import {
  ErroDaVitrine, PERIODOS, brl, conferirPagamento, criarPedido, diaCurto, escolherPagamento, lerVitrine, pagarSimulado,
  type Cobranca, type Dia, type Endereco, type PedidoDoCliente, type Periodo, type VitrinePublica as Dados,
} from "@/features/vitrine/api";

type Etapa = "vitrine" | "pedido" | "quando" | "pagamento";
type Tela = "carregando" | "erro" | "nao_encontrada" | "pronta";

const TEXTO_DA_TAXA = "Cobre o repasse ao profissional e a tarifa do meio de pagamento. É cobrada uma vez por pedido.";
/** Só fora da produção o pagamento é simulado; em produção a API recusa (503) até a Pagar.me entrar. */
const AMBIENTE_DE_TESTE = !/^https:\/\/api\.arqdoor\.com\/?$/.test(API_BASE_URL);
const ENDERECO_VAZIO: Endereco = { cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" };

export const urlDaFoto = (caminho?: string | null) => {
  if (!caminho) return null;
  if (/^(https?:|data:)/.test(caminho)) return caminho;
  return `${API_BASE_URL.replace(/\/$/, "")}/${caminho.replace(/^\//, "")}`;
};

/** Os próximos 14 dias, a partir de amanhã, em AAAA-MM-DD local. */
function proximosDias(): string[] {
  const out: string[] = [];
  const hoje = new Date();
  for (let i = 1; i <= 14; i += 1) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }
  return out;
}

export default function VitrinePublica() {
  const [location, navigate] = useLocation();
  const endereco = enderecoDaVitrine(location) ?? "";
  const { user, isLoggedIn } = useAuth();
  const [tela, setTela] = useState<Tela>("carregando");
  const [dados, setDados] = useState<Dados | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("vitrine");
  const [carrinho, setCarrinho] = useState<Record<number, number>>({});
  const [dias, setDias] = useState<string[]>([]);
  const [periodo, setPeriodo] = useState<Periodo>("qualquer");
  const [local, setLocal] = useState<Endereco>(ENDERECO_VAZIO);
  const [observacao, setObservacao] = useState("");
  const [pedido, setPedido] = useState<PedidoDoCliente | null>(null);
  const [folhaDaConta, setFolhaDaConta] = useState(false);
  const [mostrarTaxa, setMostrarTaxa] = useState(false);
  const [meio, setMeio] = useState<string>("pix");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pix, setPix] = useState<Cobranca["pix"] | null>(null);
  const [termos, setTermos] = useState<SituacaoDosTermos | null>(null);
  const [aceitouTermos, setAceitouTermos] = useState(false);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const antes = document.title;
    document.title = "Vitrine na ArqDoor";
    return () => { meta.remove(); document.title = antes; };
  }, []);

  const carregar = useCallback(async () => {
    if (!endereco) { setTela("nao_encontrada"); return; }
    try {
      const d = await lerVitrine(endereco);
      setDados(d);
      document.title = `${d.profissional.nome} na ArqDoor`;
      setTela("pronta");
    } catch (e) {
      setTela(e instanceof ErroDaVitrine && e.status === 404 ? "nao_encontrada" : "erro");
    }
  }, [endereco]);

  useEffect(() => { void carregar(); }, [carregar]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [etapa]);
  // Termos de Uso: o estorno automático depende da ressalva deles; quem ainda não aceitou a
  // versão em vigor marca a caixa antes de pagar (a janela inteira fica fora desta página).
  useEffect(() => {
    if (etapa !== "pagamento" || !isLoggedIn) return;
    buscarMinhaSituacao().then(setTermos).catch(() => setTermos(null));
  }, [etapa, isLoggedIn]);

  const itens = dados?.vitrine.itens ?? [];
  const escolhidos = useMemo(() => itens.filter((i) => (carrinho[i.id] ?? 0) > 0), [itens, carrinho]);
  const somaDosItens = escolhidos.reduce((s, i) => s + i.preco_vitrine * (carrinho[i.id] ?? 0), 0);
  const qtdTotal = escolhidos.reduce((s, i) => s + (carrinho[i.id] ?? 0), 0);
  const taxa = dados?.vitrine.taxa_servico ?? 0;

  const mudar = (id: number, delta: number) => {
    setPedido(null);
    setCarrinho((c) => ({ ...c, [id]: Math.max(0, Math.min(99, (c[id] ?? 0) + delta)) }));
  };

  const quandoPronto = dias.length > 0 && local.rua.trim() && local.numero.trim() && local.cidade.trim();

  const montarPedido = async () => {
    if (!dados) return;
    setOcupado(true);
    setAviso(null);
    try {
      const novo = await criarPedido(endereco, {
        itens: escolhidos.map((i) => ({ id: i.id, quantidade: carrinho[i.id] })),
        datas: dias.map((d) => ({ data: d, periodo }) as Dia),
        endereco: local,
        observacao: observacao.trim() || undefined,
      });
      setPedido(novo);
      setMeio("pix");
      setEtapa("pagamento");
    } catch (e) {
      if (e instanceof ErroDaVitrine && e.status === 401) { setFolhaDaConta(true); return; }
      if (e instanceof ErroDaVitrine && e.codigo === "item_indisponivel") { await carregar(); setEtapa("vitrine"); }
      setAviso(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  const seguirParaPagamento = () => {
    if (!isLoggedIn) { setFolhaDaConta(true); return; }
    void montarPedido();
  };

  const opcaoEscolhida = useMemo(() => {
    if (!pedido) return null;
    const o = pedido.opcoes;
    if (meio === "pix") return { meio: "pix" as const, parcelas: 1, total: o.pix.total, desconto: o.pix.desconto_pix, acrescimo: 0 };
    if (meio === "cartao") return { meio: "cartao" as const, parcelas: 1, total: o.cartao.total, desconto: 0, acrescimo: 0 };
    const n = Number(meio.replace("cartao", ""));
    const p = o.parcelado.find((x) => x.parcelas === n);
    return p ? { meio: "cartao" as const, parcelas: n, total: p.total, desconto: 0, acrescimo: p.acrescimo } : null;
  }, [pedido, meio]);

  const pagarPeloServidor = async (cardToken?: string) => {
    if (!pedido || !opcaoEscolhida) return;
    setOcupado(true);
    setAviso(null);
    try {
      if (termos?.precisa_aceitar) {
        if (!aceitouTermos) throw new Error("Para pagar, aceite os Termos de Uso.");
        if (termos.versao_atual) await aceitarTermos(termos.versao_atual);
        setTermos({ ...termos, precisa_aceitar: false });
      }
      const r = await escolherPagamento(pedido.codigo, opcaoEscolhida.meio, opcaoEscolhida.parcelas, cardToken);
      if (r.pagamento.modo === "simulado") {
        await pagarSimulado(pedido.codigo);
        navigate(`/vitrine/pedido/${pedido.codigo}?novo=1`);
      } else if (r.pagamento.situacao === "pago") {
        navigate(`/vitrine/pedido/${pedido.codigo}?novo=1`);
      } else if (r.pagamento.pix) {
        setPix(r.pagamento.pix);
      } else {
        throw new Error("A operadora não confirmou o pagamento. Confira os dados ou tente o Pix.");
      }
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  const jaPaguei = async () => {
    if (!pedido) return;
    setOcupado(true);
    setAviso(null);
    try {
      const r = await conferirPagamento(pedido.codigo);
      if (r.pedido.status === "aguardando_pagamento") setAviso("Ainda não recebemos o Pix. Se já pagou, espere um instante e toque de novo.");
      else navigate(`/vitrine/pedido/${pedido.codigo}?novo=1`);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  // cartão com a Pagar.me: o formulário vira token no navegador (lib/pagarme.ts); sem a chave
  // pública (máquina local), segue o botão de sempre e o servidor decide (simulado)
  const cartaoComFormulario = opcaoEscolhida?.meio === "cartao" && cartaoDisponivel();

  // ── telas ─────────────────────────────────────────────────────────────────
  if (tela === "carregando") return <div className="cv"><Topo /><div className="vazio"><Loader2 className="ico" style={{ margin: "40px auto", animation: "spin 1s linear infinite" }} /></div></div>;
  if (tela === "nao_encontrada") {
    return <Vazio titulo="Vitrine não encontrada" texto="O link pode ter sido trocado ou a Vitrine está pausada. Peça o link novo ao profissional." />;
  }
  if (tela === "erro" || !dados) {
    return <Vazio titulo="Não deu para abrir agora" texto="Confira a internet e tente de novo." acao={<button className="btn cheio largo" onClick={() => { setTela("carregando"); void carregar(); }}>Tentar de novo</button>} />;
  }

  const pro = dados.profissional;
  const foto = urlDaFoto(pro.foto);

  return (
    <div className="cv" data-testid="vitrine-publica">
      <Topo />
      <main className="pagina" style={{ maxWidth: 640 }}>
        <div className="col" style={{ gap: 14 }}>
          {etapa !== "vitrine" && (
            <div className="vt-passos" data-testid="vitrine-passos">
              <span>{etapa === "pedido" ? <b>1. Pedido</b> : "1. Pedido"}</span>·
              <span>{etapa === "quando" ? <b>2. Quando e onde</b> : "2. Quando e onde"}</span>·
              <span>{etapa === "pagamento" ? <b>3. Pagamento</b> : "3. Pagamento"}</span>
            </div>
          )}

          {etapa === "vitrine" && (
            <>
              <section className="cartao vt-perfil">
                {foto ? <img className="vt-foto" src={foto} alt="" /> : <div className="vt-foto">{pro.nome.slice(0, 1).toUpperCase()}</div>}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{pro.nome_completo || pro.nome}</div>
                  {pro.profissao && <div className="apoio">{pro.profissao}{pro.verificado ? " · verificado" : ""}</div>}
                </div>
              </section>
              {dados.vitrine.apresentacao && <p className="apoio" style={{ margin: "0 4px", fontSize: 13.5 }}>{dados.vitrine.apresentacao}</p>}
              <section className="cartao" data-testid="vitrine-itens">
                <div className="rotulo" style={{ marginBottom: 12 }}>Serviços</div>
                {itens.length === 0 && <div className="apoio">Nenhum serviço disponível agora.</div>}
                {itens.map((i) => {
                  const q = carrinho[i.id] ?? 0;
                  const f = urlDaFoto(i.foto_url);
                  return (
                    <div key={i.id} className={`vt-item${i.disponivel ? "" : " off"}`} data-testid={`item-${i.id}`}>
                      {f && <img src={f} alt="" />}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="t">{i.nome}</div>
                        {i.descricao && <div className="d">{i.descricao}</div>}
                        <div className="p">{brl(i.preco_vitrine)} <span className="apoio" style={{ fontWeight: 500 }}>por {i.unidade}</span></div>
                      </div>
                      {i.disponivel ? (
                        <div className="vt-cont">
                          {q > 0 && <button aria-label={`Tirar ${i.nome}`} onClick={() => mudar(i.id, -1)}>-</button>}
                          {q > 0 && <span data-testid={`qtd-${i.id}`}>{q}</span>}
                          <button className="mais" aria-label={`Adicionar ${i.nome}`} data-testid={`mais-${i.id}`} onClick={() => mudar(i.id, 1)}>+</button>
                        </div>
                      ) : (
                        <span className="apoio">Indisponível</span>
                      )}
                    </div>
                  );
                })}
              </section>
              <div className="nota"><Lock className="ico" style={{ width: 16, height: 16, marginTop: 1 }} /><span>Você paga pela ArqDoor. O profissional tem 5 dias para aceitar; se não aceitar, o estorno é automático.</span></div>
              {qtdTotal > 0 && (
                <div className="vt-barra"><div className="in">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{brl(somaDosItens)}</div>
                    <div className="apoio">{qtdTotal} {qtdTotal === 1 ? "item" : "itens"}</div>
                  </div>
                  <button className="btn cheio" data-testid="ver-pedido" onClick={() => setEtapa("pedido")}><ShoppingBag className="ico" />Ver pedido</button>
                </div></div>
              )}
            </>
          )}

          {etapa === "pedido" && (
            <>
              <h1 style={{ margin: "0 4px", fontSize: 22, fontWeight: 800 }}>Seu pedido</h1>
              <section className="cartao">
                {escolhidos.map((i) => (
                  <div key={i.id} className="vt-linha"><span>{carrinho[i.id]} × {i.nome}</span><span>{brl(i.preco_vitrine * carrinho[i.id])}</span></div>
                ))}
                <div className="vt-linha">
                  <span>Taxa de serviço<button className="vt-info" aria-label="O que é a taxa de serviço" onClick={() => setMostrarTaxa((v) => !v)}>i</button></span>
                  <span>{brl(taxa)}</span>
                </div>
                {mostrarTaxa && <div className="apoio" style={{ marginTop: 6 }}>{TEXTO_DA_TAXA}</div>}
                <div className="vt-linha vt-total"><span>Total</span><span>{brl(somaDosItens + taxa)}</span></div>
                <div className="apoio" style={{ marginTop: 6 }}>No Pix, um pouco menos.</div>
              </section>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn linha" onClick={() => setEtapa("vitrine")}>Voltar</button>
                <button className="btn cheio" style={{ flex: 1 }} data-testid="ir-quando" onClick={() => setEtapa("quando")}>Continuar</button>
              </div>
            </>
          )}

          {etapa === "quando" && (
            <>
              <h1 style={{ margin: "0 4px", fontSize: 22, fontWeight: 800 }}>Quando e onde</h1>
              <section className="cartao" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="rotulo" style={{ display: "flex", gap: 6, alignItems: "center" }}><CalendarDays className="ico" style={{ width: 15, height: 15 }} />Dias que você pode (até 3)</div>
                <div className="vt-chips" data-testid="dias">
                  {proximosDias().map((d) => {
                    const on = dias.includes(d);
                    return (
                      <button key={d} className={`vt-chip${on ? " on" : ""}`} onClick={() => { setPedido(null); setDias((a) => (on ? a.filter((x) => x !== d) : a.length >= 3 ? a : [...a, d].sort())); }}>
                        {diaCurto(d)}
                      </button>
                    );
                  })}
                </div>
                <div className="rotulo">Período</div>
                <div className="vt-chips">
                  {(Object.keys(PERIODOS) as Periodo[]).map((p) => (
                    <button key={p} className={`vt-chip${periodo === p ? " on" : ""}`} onClick={() => { setPedido(null); setPeriodo(p); }}>{PERIODOS[p]}</button>
                  ))}
                </div>
                <div className="apoio">O profissional escolhe um desses dias ao aceitar.</div>
              </section>
              <section className="cartao" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="rotulo" style={{ display: "flex", gap: 6, alignItems: "center" }}><MapPin className="ico" style={{ width: 15, height: 15 }} />Endereço do serviço</div>
                <div className="vt-grade">
                  <Campo rotulo="CEP" valor={local.cep} mudar={(v) => setLocal((l) => ({ ...l, cep: v }))} modo="numeric" />
                  <Campo rotulo="Número" valor={local.numero} mudar={(v) => setLocal((l) => ({ ...l, numero: v }))} teste="numero" />
                </div>
                <Campo rotulo="Rua" valor={local.rua} mudar={(v) => setLocal((l) => ({ ...l, rua: v }))} teste="rua" />
                <Campo rotulo="Complemento" valor={local.complemento} mudar={(v) => setLocal((l) => ({ ...l, complemento: v }))} />
                <div className="vt-grade">
                  <Campo rotulo="Bairro" valor={local.bairro} mudar={(v) => setLocal((l) => ({ ...l, bairro: v }))} />
                  <Campo rotulo="Cidade" valor={local.cidade} mudar={(v) => setLocal((l) => ({ ...l, cidade: v }))} teste="cidade" />
                </div>
                <Campo rotulo="UF" valor={local.uf} mudar={(v) => setLocal((l) => ({ ...l, uf: v.toUpperCase().slice(0, 2) }))} />
                <label className="vt-campo">Recado para o profissional (opcional)
                  <textarea rows={2} maxLength={600} value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Ex.: portão azul, tocar o interfone 12" />
                </label>
                <div className="apoio">O endereço completo só aparece para o profissional depois que ele aceitar.</div>
              </section>
              {aviso && <div className="erro">{aviso}</div>}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn linha" onClick={() => setEtapa("pedido")}>Voltar</button>
                <button className="btn cheio" style={{ flex: 1 }} data-testid="ir-pagamento" disabled={!quandoPronto || ocupado} onClick={seguirParaPagamento}>
                  {ocupado ? <Loader2 className="ico" /> : null}Continuar
                </button>
              </div>
            </>
          )}

          {etapa === "pagamento" && pedido && opcaoEscolhida && (
            <>
              <h1 style={{ margin: "0 4px", fontSize: 22, fontWeight: 800 }}>Pagamento</h1>
              <section style={{ display: "flex", flexDirection: "column", gap: 8 }} data-testid="meios">
                <button className={`vt-meio${meio === "pix" ? " on" : ""}`} onClick={() => { setMeio("pix"); setPix(null); }} data-testid="meio-pix">
                  <span className="bolinha" />
                  <span><b>Pix</b><br /><span className="vt-selo">Você economiza {brl(pedido.opcoes.pix.desconto_pix)} no Pix</span></span>
                  <span className="v">{brl(pedido.opcoes.pix.total)}</span>
                </button>
                <button className={`vt-meio${meio === "cartao" ? " on" : ""}`} onClick={() => { setMeio("cartao"); setPix(null); }} data-testid="meio-cartao">
                  <span className="bolinha" /><span><b>Cartão de crédito</b><br /><span className="apoio">à vista</span></span>
                  <span className="v">{brl(pedido.opcoes.cartao.total)}</span>
                </button>
                {pedido.opcoes.parcelado.map((p) => (
                  <button key={p.parcelas} className={`vt-meio${meio === `cartao${p.parcelas}` ? " on" : ""}`} onClick={() => { setMeio(`cartao${p.parcelas}`); setPix(null); }} data-testid={`meio-${p.parcelas}x`}>
                    <span className="bolinha" /><span><b>Cartão em {p.parcelas}x</b><br /><span className="apoio">{p.parcelas}x de {brl(p.parcela)}</span></span>
                    <span className="v">{brl(p.total)}</span>
                  </button>
                ))}
              </section>
              <section className="cartao" data-testid="resumo-pagamento">
                <div className="vt-linha"><span>Itens</span><span>{brl(pedido.soma_itens)}</span></div>
                <div className="vt-linha">
                  <span>Taxa de serviço<button className="vt-info" aria-label="O que é a taxa de serviço" onClick={() => setMostrarTaxa((v) => !v)}>i</button></span>
                  <span>{brl(pedido.taxa_servico)}</span>
                </div>
                {mostrarTaxa && <div className="apoio" style={{ marginTop: 6 }}>{TEXTO_DA_TAXA}</div>}
                {opcaoEscolhida.desconto > 0 && <div className="vt-linha verde"><span>Desconto no Pix</span><span>-{brl(opcaoEscolhida.desconto)}</span></div>}
                {opcaoEscolhida.acrescimo > 0 && <div className="vt-linha"><span>Acréscimo do parcelamento</span><span>+{brl(opcaoEscolhida.acrescimo)}</span></div>}
                <div className="vt-linha vt-total"><span>Total</span><span data-testid="total">{brl(opcaoEscolhida.total)}</span></div>
              </section>
              <div className="vt-ambar">Se {pro.nome} não responder em 5 dias, o estorno é automático.</div>
              {AMBIENTE_DE_TESTE && (
                <div className="nota" data-testid="aviso-teste"><Info className="ico" style={{ width: 16, height: 16, marginTop: 1 }} />
                  <span><b>Ambiente de teste.</b> Pagamento de teste: nenhum valor real é cobrado. Use os cartões de teste da Pagar.me.</span>
                </div>
              )}
              {termos?.precisa_aceitar && (
                <label className="vt-termos" data-testid="aceite-termos">
                  <input type="checkbox" checked={aceitouTermos} onChange={(e) => setAceitouTermos(e.target.checked)} />
                  <span>Li e aceito os <a href="/termos-de-uso" target="_blank" rel="noreferrer">Termos de Uso</a>, inclusive as regras de estorno.</span>
                </label>
              )}
              {aviso && <div className="erro">{aviso}</div>}

              {pix ? (
                <section className="cartao" style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }} data-testid="pix">
                  <div className="rotulo">Pague com Pix</div>
                  {pix.qr_code_url && <img src={pix.qr_code_url} alt="QR Code do Pix" style={{ width: 200, height: 200 }} />}
                  {pix.copia_e_cola && (
                    <button className="btn linha largo" onClick={() => void navigator.clipboard?.writeText(pix.copia_e_cola || "")} data-testid="copiar-pix">Copiar o código do Pix</button>
                  )}
                  <div className="apoio" style={{ textAlign: "center" }}>Depois de pagar no app do seu banco, toque em "Já paguei".</div>
                  <button className="btn cheio largo" data-testid="ja-paguei" disabled={ocupado} onClick={() => void jaPaguei()}>
                    {ocupado ? <Loader2 className="ico" /> : <Check className="ico" />}Já paguei
                  </button>
                </section>
              ) : cartaoComFormulario ? (
                <section className="cartao cv-form" data-testid="formulario-cartao">
                  <CardForm
                    total={opcaoEscolhida.total}
                    enviando={ocupado}
                    onToken={(cartao) => void pagarPeloServidor(cartao.token)}
                    onUsarPix={() => { setMeio("pix"); setPix(null); }}
                  />
                </section>
              ) : (
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn linha" onClick={() => setEtapa("quando")} disabled={ocupado}>Voltar</button>
                  <button className="btn cheio" style={{ flex: 1 }} data-testid="pagar" disabled={ocupado || (!!termos?.precisa_aceitar && !aceitouTermos)} onClick={() => void pagarPeloServidor()}>
                    {ocupado ? <Loader2 className="ico" /> : <Check className="ico" />}Pagar {brl(opcaoEscolhida.total)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {folhaDaConta && (
        <Folha titulo="Sua conta" fechar={() => setFolhaDaConta(false)}>
          <div className="cv-form">
            <StepConta
              user={user}
              titulo="Entre ou crie sua conta"
              subtitulo="Para o profissional saber quem pediu e você acompanhar o pedido."
              onSuccess={() => { setFolhaDaConta(false); void montarPedido(); }}
            />
          </div>
        </Folha>
      )}
    </div>
  );
}

function Campo({ rotulo, valor, mudar, modo, teste }: { rotulo: string; valor: string; mudar: (v: string) => void; modo?: "numeric"; teste?: string }) {
  return (
    <label className="vt-campo">{rotulo}
      <input value={valor} onChange={(e) => mudar(e.target.value)} inputMode={modo} data-testid={teste ? `campo-${teste}` : undefined} />
    </label>
  );
}

export function Topo() {
  return (
    <header className="topo"><div className="in">
      <a className="marca" href="/"><img src={icone} alt="" />ArqDoor</a>
      <div className="esp" />
      <span className="pilula ok"><Store className="ico" style={{ width: 14, height: 14 }} />Vitrine</span>
    </div></header>
  );
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="cv" data-testid="vitrine-vazia">
      <Topo />
      <div className="vazio"><div className="bola"><Store className="ico" style={{ width: 30, height: 30 }} /></div><h1>{titulo}</h1><p>{texto}</p>{acao}</div>
    </div>
  );
}

export function Folha({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ReactNode }) {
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
