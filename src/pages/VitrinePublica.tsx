/**
 * Vitrine do profissional no site (arqdoor.com/<nome>-<código>). Rodada 3 (17/12/2026): as
 * telas são o porte, tela a tela, do que foi aprovado (ver features/vitrine/cliente/):
 *   listagem (Claude Design cd30236c, V2 da v3 + marca opção 2 da v4 + v5b) → janela do item
 *   → 1 de 3 Seu pedido → 2 de 3 Quando e onde → conta em folha → 3 de 3 Pagamento → Pix em
 *   folha → /vitrine/pedido/<código>?novo=1 (confirmação e acompanhamento).
 *
 * Valores sempre do servidor (backend services/vitrine/precoDaVitrine.js). Pagamento pela
 * Pagar.me de teste no staging; fora dela, simulado (o servidor decide).
 * `?tela=` (pedido, quando) e `?parado` existem só para os prints lado a lado.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { Loader2, Store } from "lucide-react";

import "@/features/vitrine/cliente/cliente.css";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/lib/queryClient";
import { enderecoDaVitrine } from "@/features/vitrine/rota";
import { CardForm } from "@/features/payments/components/CardForm";
import { cartaoDisponivel } from "@/lib/pagarme";
import { aceitarTermos, buscarMinhaSituacao, type SituacaoDosTermos } from "@/features/termos/api";
import {
  ErroDaVitrine, conferirPagamento, cotarCarrinho, criarPedido, escolherPagamento, lerVitrine, pagarSimulado,
  type Cobranca, type Cotacao, type PedidoDoCliente, type VitrinePublica as Dados,
} from "@/features/vitrine/api";
import { Listagem, linhaDosOpcionais, nomeDoCabecalho, unitarioCom, type ItemDaLista } from "@/features/vitrine/cliente/Listagem";
import { FolhaComoFunciona, JanelaDoItem } from "@/features/vitrine/cliente/JanelaDoItem";
import {
  LinhaDosMarcados, LinhaProtegido, PassoPagamento, PassoPedido, PassoQuando, datasParaOServidor, proximosDias,
  type LinhaDoPedido, type Local, type Marcados, type Metodo,
} from "@/features/vitrine/cliente/Passos";
import { FolhaDaConta } from "@/features/vitrine/cliente/Conta";
import { FolhaDoPix } from "@/features/vitrine/cliente/Pix";
import { Folha } from "@/features/vitrine/cliente/Folha";
import { AvisoRapido, Botao, Erro, K, Rodape, T, Topo, Troca, ValorRolando, useAvisoRapido, useMovimentoReduzido, reais } from "@/features/vitrine/cliente/pecas";
import { cabeNaParcelaMinima } from "@/features/vitrine/parcelas";

type Etapa = "vitrine" | "pedido" | "quando" | "pagamento";
const ORDEM: Etapa[] = ["vitrine", "pedido", "quando", "pagamento"];
type Tela = "carregando" | "erro" | "nao_encontrada" | "pronta";
const LOCAL_VAZIO: Local = { cep: "", numero: "", complemento: "", rua: "", bairro: "", cidade: "", uf: "" };

export const urlDaFoto = (caminho?: string | null) => {
  if (!caminho) return null;
  if (/^(https?:|data:|blob:)/.test(caminho)) return caminho;
  return `${API_BASE_URL.replace(/\/$/, "")}/${caminho.replace(/^\//, "")}`;
};

/** a primeira frase da descrição, como o "detalhe" do item no app */
const detalhe = (d: string | null) => (d ? d.split(/(?<=[.!?])\s/)[0].replace(/[.!?]$/, "").trim() || null : null);

export function PaginaVazia({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="vc" data-testid="vitrine-vazia">
      <div className="vc-coluna" style={{ alignItems: "center", justifyContent: "center", padding: 24, gap: 12, textAlign: "center" }}>
        <span style={{ width: 64, height: 64, borderRadius: 32, background: K.claro, display: "flex", alignItems: "center", justifyContent: "center" }}><Store size={28} color={K.acao} /></span>
        <T as="h1" peso="medium" style={{ fontSize: 21 }}>{titulo}</T>
        <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>{texto}</T>
        {acao}
      </div>
    </div>
  );
}

export function Carregando() {
  return <div className="vc"><div className="vc-coluna" style={{ alignItems: "center", justifyContent: "center" }}><Loader2 size={28} color={K.acao} style={{ animation: "spin 1s linear infinite" }} /></div></div>;
}

export default function VitrinePublica() {
  const [location, navigate] = useLocation();
  const endereco = enderecoDaVitrine(location) ?? "";
  const parado = useMovimentoReduzido();
  const { isLoggedIn } = useAuth();
  const [tela, setTela] = useState<Tela>("carregando");
  const [dados, setDados] = useState<Dados | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("vitrine");
  const [dir, setDir] = useState<1 | -1>(1);
  const [carrinho, setCarrinho] = useState<Record<number, number>>({});
  // opcionais marcados na janela do item, por item (rodada 4)
  const [escolhas, setEscolhas] = useState<Record<number, number[]>>({});
  const [itemAberto, setItemAberto] = useState<number | null>(null);
  const [comoFunciona, setComoFunciona] = useState(false);
  const dias = useMemo(() => proximosDias(), []);
  const [marcados, setMarcados] = useState<Marcados>({});
  const [local, setLocal] = useState<Local>(LOCAL_VAZIO);
  const [pedido, setPedido] = useState<PedidoDoCliente | null>(null);
  const [conta, setConta] = useState(false);
  const [chegada, setChegada] = useState<{ como: "login" | "cadastro"; nome: string | null } | null>(null);
  const [metodo, setMetodo] = useState("pix");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pix, setPix] = useState<Cobranca["pix"] | null>(null);
  const [cartaoAberto, setCartaoAberto] = useState(false);
  const [termos, setTermos] = useState<SituacaoDosTermos | null>(null);
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [conferindo, setConferindo] = useState(false);
  const { aviso, mostrar } = useAvisoRapido();

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots"; meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const antes = document.title;
    document.title = "Vitrine na Arqdoor";
    return () => { meta.remove(); document.title = antes; };
  }, []);

  const carregar = useCallback(async () => {
    if (!endereco) { setTela("nao_encontrada"); return; }
    try {
      const d = await lerVitrine(endereco);
      setDados(d);
      document.title = `${d.profissional.nome} na Arqdoor`;
      setTela("pronta");
    } catch (e) {
      setTela(e instanceof ErroDaVitrine && e.status === 404 ? "nao_encontrada" : "erro");
    }
  }, [endereco]);
  useEffect(() => { void carregar(); }, [carregar]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [etapa]);
  useEffect(() => {
    if (etapa !== "pagamento" || !isLoggedIn) return;
    buscarMinhaSituacao().then(setTermos).catch(() => setTermos(null));
  }, [etapa, isLoggedIn]);

  const itens: ItemDaLista[] = useMemo(() => (dados?.vitrine.itens ?? []).map((i) => ({ ...i, foto: urlDaFoto(i.foto_url) })), [dados]);
  const escolhidos = itens.filter((i) => (carrinho[i.id] ?? 0) > 0);
  /*
   * Custos fixos dentro do preço (19/12/2026): o preço da lista e da janela é o do item sozinho; no
   * carrinho, o servidor divide os custos fixos do pedido entre as unidades e cada preço desce. Os
   * números do carrinho vêm da cotação; enquanto ela não chega, vale o preço da lista (nunca menor).
   */
  const chaveDoCarrinho = escolhidos.map((i) => `${i.id}:${carrinho[i.id]}:${(escolhas[i.id] ?? []).join("+")}`).join(",");
  const [cotacao, setCotacao] = useState<{ chave: string; c: Cotacao } | null>(null);
  useEffect(() => {
    if (!endereco || !chaveDoCarrinho) return;
    let vivo = true;
    const t = setTimeout(() => {
      cotarCarrinho(endereco, escolhidos.map((i) => ({ id: i.id, quantidade: carrinho[i.id], ...(escolhas[i.id]?.length ? { opcionais: escolhas[i.id] } : {}) })))
        .then((c) => { if (vivo) setCotacao({ chave: chaveDoCarrinho, c }); })
        .catch(() => undefined);
    }, 200);
    return () => { vivo = false; clearTimeout(t); };
  }, [endereco, chaveDoCarrinho]); // eslint-disable-line react-hooks/exhaustive-deps
  const cotado = cotacao?.chave === chaveDoCarrinho ? cotacao.c : null;
  const linhas: LinhaDoPedido[] = escolhidos.map((i) => ({
    id: i.id, nome: i.nome, foto: i.foto, icone: i.icone, qtd: carrinho[i.id],
    detalhe: linhaDosOpcionais(carrinho[i.id], i, escolhas[i.id]) ?? detalhe(i.descricao),
    unitario: pedido?.itens.find((c) => c.item_id === i.id)?.preco_vitrine ?? cotado?.itens.find((c) => c.id === i.id)?.preco_vitrine ?? unitarioCom(i, escolhas[i.id]),
  }));
  const qtd = linhas.reduce((s, l) => s + l.qtd, 0);
  const soma = cotado ? cotado.soma_itens : Math.round(linhas.reduce((s, l) => s + l.unitario * l.qtd, 0) * 100) / 100;
  // a linha "Taxa de serviço" só existe na regra antiga (o servidor manda 0 desde 19/12/2026)
  const taxa = qtd > 0 ? (cotado ? cotado.taxa_servico : dados?.vitrine.taxa_servico ?? 0) : 0;
  const total = cotado ? cotado.total : Math.round((soma + taxa) * 100) / 100;

  const ir = (e: Etapa) => { setErro(null); setDir(ORDEM.indexOf(e) >= ORDEM.indexOf(etapa) ? 1 : -1); setEtapa(e); };
  const mudar = (id: number, n: number) => { setPedido(null); setCarrinho((c) => ({ ...c, [id]: Math.max(0, Math.min(99, n)) })); };

  // ?carrinho=<id>:<qtd>,... e ?tela= (só para os prints lado a lado): monta o carrinho e abre o passo
  useEffect(() => {
    if (tela !== "pronta" || !dados) return;
    const busca = new URLSearchParams(window.location.search);
    // ?carrinho=<id>:<qtd>[:<opcional>+<opcional>],...
    const montado = (busca.get("carrinho") || "").split(",").map((par) => par.split(":")).map(([id, n, o]) => [Number(id), Number(n), (o || "").split("+").filter(Boolean).map(Number)] as const)
      .filter(([id, n]) => itens.some((i) => i.id === id && i.disponivel) && n > 0);
    if (montado.length) {
      setCarrinho(Object.fromEntries(montado.map(([id, n]) => [id, n])));
      setEscolhas(Object.fromEntries(montado.map(([id, , o]) => [id, o])));
    }
    const item = Number(busca.get("item"));
    if (item && itens.some((i) => i.id === item)) setItemAberto(item);
    const t = busca.get("tela");
    if (!t) return;
    if (t === "quando") {
      setLocal({ cep: "04117-000", numero: "120", complemento: "Apto 32", rua: "", bairro: "", cidade: "", uf: "" });
      setMarcados({ [dias[0].id]: [0, 1], [dias[1].id]: [0], [dias[2].id]: [2, 3] });
    }
    if (t === "pedido" || t === "quando") setEtapa(t);
  }, [tela]); // eslint-disable-line react-hooks/exhaustive-deps

  const algumMarcado = Object.values(marcados).some((a) => a.length > 0);
  const lugarPronto = !!local.numero.trim() && !!local.cidade.trim();

  const montarPedido = async () => {
    setOcupado(true); setErro(null);
    try {
      const novo = await criarPedido(endereco, {
        itens: escolhidos.map((i) => ({ id: i.id, quantidade: carrinho[i.id], ...(escolhas[i.id]?.length ? { opcionais: escolhas[i.id] } : {}) })),
        datas: datasParaOServidor(dias, marcados),
        endereco: { cep: local.cep, rua: local.rua || local.bairro || local.cidade, numero: local.numero, complemento: local.complemento, bairro: local.bairro, cidade: local.cidade, uf: local.uf },
      });
      setPedido(novo);
      setMetodo("pix");
      ir("pagamento");
    } catch (e) {
      if (e instanceof ErroDaVitrine && e.status === 401) { setConta(true); return; }
      if (e instanceof ErroDaVitrine && e.codigo === "item_indisponivel") { await carregar(); ir("vitrine"); }
      const m = e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.";
      setErro(m); mostrar(m);
    } finally { setOcupado(false); }
  };

  const irParaPagamento = () => {
    if (!algumMarcado) { mostrar("Marque pelo menos um horário"); return; }
    if (!lugarPronto) { mostrar(local.cep.replace(/\D/g, "").length < 8 ? "Digite o CEP do serviço" : !local.numero.trim() ? "Digite o número do endereço" : "Digite a rua e a cidade"); return; }
    if (pedido) { ir("pagamento"); return; }
    if (!isLoggedIn) { setConta(true); return; }
    void montarPedido();
  };

  const metodos: Metodo[] = useMemo(() => {
    if (!pedido) return [];
    const o = pedido.opcoes;
    return [
      { id: "pix", meio: "pix", parcelas: 1, total: o.pix.total, desconto: o.pix.desconto_pix, rotulo: "Pix" },
      { id: "cartao", meio: "cartao", parcelas: 1, total: o.cartao.total, desconto: 0, rotulo: "Cartão de crédito" },
      // parcela mínima do profissional (Rafael, 19/12/2026 12h25): o servidor já corta; aqui é a mesma regra de reserva
      ...o.parcelado.filter((p) => cabeNaParcelaMinima(p, dados?.vitrine.parcela_minima)).map((p) => ({ id: `cartao${p.parcelas}`, meio: "cartao" as const, parcelas: p.parcelas, parcela: p.parcela, total: p.total, desconto: 0, rotulo: `Cartão em ${p.parcelas}x`, sub: `${p.parcelas}x de ${reais(p.parcela)}` })),
    ];
  }, [pedido, dados]);
  const escolhido = metodos.find((m) => m.id === metodo) ?? metodos[0];

  const irParaOPedido = (codigo: string) => navigate(`/vitrine/pedido/${codigo}?novo=1`);

  const pagarPeloServidor = async (cardToken?: string) => {
    if (!pedido || !escolhido) return;
    setOcupado(true); setErro(null);
    try {
      if (termos?.precisa_aceitar) {
        if (!aceitouTermos) throw new Error("Para pagar, aceite os Termos de Uso.");
        if (termos.versao_atual) await aceitarTermos(termos.versao_atual);
        setTermos({ ...termos, precisa_aceitar: false });
      }
      const r = await escolherPagamento(pedido.codigo, escolhido.meio, escolhido.parcelas, cardToken);
      if (r.pagamento.modo === "simulado") { await pagarSimulado(pedido.codigo); irParaOPedido(pedido.codigo); }
      else if (r.pagamento.situacao === "pago") irParaOPedido(pedido.codigo);
      else if (r.pagamento.pix) { setCartaoAberto(false); setPix(r.pagamento.pix); }
      else throw new Error("A operadora não confirmou o pagamento. Confira os dados ou tente o Pix.");
    } catch (e) {
      const m = e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.";
      setErro(m); mostrar(m);
    } finally { setOcupado(false); }
  };

  const pagar = () => {
    if (termos?.precisa_aceitar && !aceitouTermos) { mostrar("Para pagar, aceite os Termos de Uso"); return; }
    if (escolhido?.meio === "cartao" && cartaoDisponivel()) { setCartaoAberto(true); return; }
    void pagarPeloServidor();
  };

  const conferir = async (manual: boolean) => {
    if (!pedido || conferindo) return;
    if (manual) setConferindo(true);
    try {
      const r = await conferirPagamento(pedido.codigo);
      if (r.pedido.status !== "aguardando_pagamento") { setPix(null); irParaOPedido(pedido.codigo); }
      else if (manual) mostrar("Ainda não recebemos o Pix");
    } catch { if (manual) mostrar("Não deu para conferir agora"); }
    finally { if (manual) setConferindo(false); }
  };

  if (tela === "carregando") return <Carregando />;
  if (tela === "nao_encontrada") return <PaginaVazia titulo="Vitrine não encontrada" texto="O link pode ter sido trocado ou a Vitrine está pausada. Peça o link novo ao profissional." />;
  if (tela === "erro" || !dados) return <PaginaVazia titulo="Não deu para abrir agora" texto="Confira a internet e tente de novo." acao={<div style={{ width: "100%", maxWidth: 320 }}><Botao texto="Tentar de novo" onPress={() => { setTela("carregando"); void carregar(); }} /></div>} />;

  const pro = dados.profissional;
  const capa = itens.find((i) => i.foto)?.foto ?? null;
  const item = itemAberto != null ? itens.find((i) => i.id === itemAberto) ?? null : null;
  const passo = etapa === "pedido" ? 1 : etapa === "quando" ? 2 : 3;
  const titulo = passo === 1 ? "Seu pedido" : passo === 2 ? "Quando e onde" : "Pagamento";
  const diasCurtos = dias.filter((d) => (marcados[d.id]?.length ?? 0) > 0).map((d) => d.curto).join(", ");

  return (
    <div className={`vc${parado ? " parado" : ""}`} data-testid="vitrine-publica">
      <div className="vc-coluna">
        {etapa === "vitrine" ? (
          <Listagem
            titulo={nomeDoCabecalho(pro.nome, pro.nome_completo, pro.profissao)} foto={urlDaFoto(pro.foto)} capa={capa} primeiroNome={pro.nome}
            subtitulo={[dados?.vitrine.area, dados?.vitrine.horario].filter(Boolean).join(" · ") || null}
            itens={itens} carrinho={carrinho} escolhas={escolhas} aoMudar={mudar} aoAbrirItem={setItemAberto} aoComoFunciona={() => setComoFunciona(true)}
            aoVerCarrinho={() => ir("pedido")} qtd={qtd} soma={soma}
          />
        ) : (
          <>
            <Topo titulo={titulo} passo={passo} aoVoltar={() => ir(ORDEM[Math.max(0, ORDEM.indexOf(etapa) - 1)])} />
            <div style={{ flex: 1 }}>
              <Troca key={etapa} direcao={dir}>
                {etapa === "pedido" && <PassoPedido linhas={linhas} aoMudar={mudar} aoAdicionar={() => ir("vitrine")} taxa={taxa} total={total} />}
                {etapa === "quando" && <PassoQuando dias={dias} marcados={marcados} setMarcados={(f) => { setPedido(null); setMarcados(f); }} local={local} setLocal={(f) => { setPedido(null); setLocal(f); }} />}
                {etapa === "pagamento" && pedido && (
                  <PassoPagamento linhas={linhas} resumoDosDias={diasCurtos} metodos={metodos} metodo={metodo} setMetodo={setMetodo} taxa={pedido.taxa_servico}
                    chegada={chegada?.como ?? null} primeiroNome={chegada?.nome ?? null}
                    termos={termos?.precisa_aceitar ? (
                      <label data-testid="aceite-termos" style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: "20px", color: K.sub }}>
                        <input type="checkbox" checked={aceitouTermos} onChange={(e) => setAceitouTermos(e.target.checked)} style={{ width: 18, height: 18, marginTop: 1, accentColor: K.acao }} />
                        <span>Li e aceito os <a href="/termos-de-uso" target="_blank" rel="noreferrer">Termos de Uso</a>, inclusive as regras de estorno.</span>
                      </label>
                    ) : null} />
                )}
              </Troca>
            </div>
            {etapa === "pedido" && <Rodape><Botao testID="ir-quando" texto="Escolher quando e onde" valor={<ValorRolando valor={total} cor="#fff" />} onPress={() => ir("quando")} desligado={qtd === 0} /></Rodape>}
            {etapa === "quando" && (
              <Rodape linha={<LinhaDosMarcados dias={dias} marcados={marcados} />}>
                <Erro texto={erro} />
                <Botao testID="ir-pagamento" texto={ocupado ? "Um instante…" : "Ir para o pagamento"} valor={<ValorRolando valor={total} cor="#fff" />} onPress={irParaPagamento} desligado={ocupado} />
              </Rodape>
            )}
            {etapa === "pagamento" && escolhido && (
              <Rodape linha={<LinhaProtegido />}>
                <Botao testID="pagar" texto={ocupado ? "Um instante…" : escolhido.meio === "pix" ? "Pagar com Pix" : "Pagar com cartão"} valor={<ValorRolando valor={escolhido.total} cor="#fff" />} onPress={pagar} desligado={ocupado} />
              </Rodape>
            )}
          </>
        )}
      </div>

      <JanelaDoItem item={item} aberta={item != null} noCarrinho={item ? carrinho[item.id] ?? 0 : 0} escolhidos={item ? escolhas[item.id] ?? [] : []} aoFechar={() => setItemAberto(null)}
        aoSalvar={(n, opc) => { if (item) { setEscolhas((e) => ({ ...e, [item.id]: n > 0 ? opc : [] })); mudar(item.id, n); } setItemAberto(null); }} />
      <FolhaComoFunciona aberta={comoFunciona} aoFechar={() => setComoFunciona(false)} nome={pro.nome} />
      <FolhaDaConta aberta={conta} aoFechar={() => setConta(false)} aoEntrar={(como, nome) => { setChegada({ como, nome }); setConta(false); void montarPedido(); }} />
      <FolhaDoPix aberta={pix != null} total={escolhido?.total ?? 0} pix={pix ?? null} aoFechar={() => setPix(null)} aoConferir={(m) => void conferir(m)} aoAviso={mostrar} conferindo={conferindo} />
      <Folha aberta={cartaoAberto} aoFechar={() => setCartaoAberto(false)} titulo="Pague com cartão" testID="folha-cartao">
        <div className="cv-form" style={{ padding: "0 20px" }}>
          {escolhido && <CardForm total={escolhido.total} enviando={ocupado} onToken={(c) => void pagarPeloServidor(c.token)} onUsarPix={() => { setCartaoAberto(false); setMetodo("pix"); }} />}
        </div>
      </Folha>
      <AvisoRapido texto={aviso.t} aberto={aviso.on} />
    </div>
  );
}
