/**
 * Listagem da Vitrine (página do link), portada do Claude Design cd30236c:
 *   layout V2 da v3 (foto ou ícone à esquerda), marca opção 2 da v4 (faixa "Pagamento protegido
 *   pela Arqdoor" com "Como funciona"), item no carrinho como na v5b (fundo #fdf8f5, contador,
 *   preço do total) e a barra "Ver carrinho · N itens · total" da versão programada (171a6fb).
 * Medidas e cores copiadas do HTML do design (MarcaOpcao2.dc.html).
 *
 * O que o servidor ainda não tem fica de fora sem inventar: categorias (as abas e os títulos por
 * categoria viram um título "Serviços", como na v5b), área de atendimento e horário do
 * profissional (a segunda linha do cabeçalho) e pedido mínimo.
 */
import type { CSSProperties } from "react";
import { Minus, Plus } from "lucide-react";
import { IconeDoItem, SimboloArqDoor } from "./icones";
import { K, T, Toque, reais } from "./pecas";

export type ItemDaLista = { id: number; nome: string; descricao: string | null; unidade: string; preco_vitrine: number; disponivel: boolean; foto: string | null };

export const precoCurto = (v: number) => (Number.isInteger(v) ? reais(v, false) : reais(v));
export const unidadeCurta = (u: string) => (/^unidades?$/i.test(u.trim()) ? "un." : u.trim());
export function unidades(n: number, u: string) {
  const base = /^un(\.|idade)?s?$/i.test(u.trim()) ? "unidade" : u.trim();
  if (n === 1) return `1 ${base}`;
  if (/[aeiou]$/i.test(base)) return `${n} ${base}s`;
  if (/[rz]$/i.test(base)) return `${n} ${base}es`;
  return `${n} ${base}`;
}

/** "Adilson Souza" + "Eletricista" → "Adilson S. · Eletricista" */
export function nomeDoCabecalho(nome: string, completo: string | null, profissao: string | null) {
  const partes = String(completo || nome).trim().split(/\s+/);
  const curto = partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1][0].toUpperCase()}.` : partes[0];
  return profissao ? `${curto} · ${profissao}` : curto;
}

const MAIS: CSSProperties = { flex: "none", width: 40, height: 40, borderRadius: 10, border: `1px solid ${K.linha}`, background: "#ffffff", color: K.tinta, display: "flex", alignItems: "center", justifyContent: "center" };

export function Contador({ n, aoMudar, nome, min = 0, altura = 40 }: { n: number; aoMudar: (n: number) => void; nome: string; min?: number; altura?: number }) {
  return (
    <div style={{ flex: "none", display: "flex", alignItems: "center", height: altura, border: `1px solid ${K.linha}`, borderRadius: 10, background: "#ffffff" }}>
      <Toque onPress={() => aoMudar(Math.max(min, n - 1))} desligado={n <= min} rotulo={`Tirar um: ${nome}`} testID={`menos-${nome}`} style={{ width: 40, height: altura - 2, alignItems: "center", justifyContent: "center", opacity: n <= min ? 0.35 : 1 }}>
        <Minus size={16} color={K.tinta} strokeWidth={2} />
      </Toque>
      <T peso="medium" aria-live="polite" style={{ width: 20, textAlign: "center", fontSize: 15, color: K.tinta }}>{n}</T>
      <Toque onPress={() => aoMudar(Math.min(99, n + 1))} rotulo={`Pôr mais um: ${nome}`} testID={`mais-um-${nome}`} style={{ width: 40, height: altura - 2, alignItems: "center", justifyContent: "center" }}>
        <Plus size={16} color={K.tinta} strokeWidth={2} />
      </Toque>
    </div>
  );
}

export function FotoOuIcone({ item, tam = 72, raio = 8 }: { item: ItemDaLista; tam?: number; raio?: number }) {
  if (item.foto) return <img src={item.foto} alt={`Foto de ${item.nome.toLowerCase()}`} style={{ flex: "none", width: tam, height: tam, borderRadius: raio, objectFit: "cover", display: "block" }} />;
  return (
    <div style={{ flex: "none", width: tam, height: tam, borderRadius: raio, background: "#f1ece7", color: "#5c534c", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <IconeDoItem nome={item.nome} />
    </div>
  );
}

export function Listagem({ titulo, foto, capa, primeiroNome, itens, carrinho, aoMudar, aoAbrirItem, aoComoFunciona, aoVerCarrinho, qtd, soma }: {
  titulo: string; foto: string | null; capa: string | null; primeiroNome: string;
  itens: ItemDaLista[]; carrinho: Record<number, number>;
  aoMudar: (id: number, n: number) => void; aoAbrirItem: (id: number) => void; aoComoFunciona: () => void; aoVerCarrinho: () => void;
  qtd: number; soma: number;
}) {
  return (
    <>
      <div data-testid="vitrine-listagem" style={{ position: "relative", flex: 1, background: K.fundo, color: K.tinta }}>
        {/* cabeçalho: capa, marca, foto e nome */}
        <div style={{ position: "relative", height: 176, backgroundColor: "#2a211b", backgroundImage: capa ? `url("${capa}")` : "linear-gradient(135deg, #4a3a2f, #2a211b)", backgroundSize: "cover", backgroundPosition: "center" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,11,8,.35) 0%, rgba(14,11,8,.5) 45%, rgba(14,11,8,.9) 100%)" }} />
          <span style={{ position: "absolute", top: 14, left: 16, width: 32, height: 32, borderRadius: 8, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }} aria-label="Arqdoor"><SimboloArqDoor largura={20} /></span>
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, display: "flex", alignItems: "center", gap: 12 }}>
            {foto
              ? <img src={foto} alt={`Foto de ${primeiroNome}`} style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "2px solid #ffffff", flex: "none" }} />
              : <div aria-hidden style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid #ffffff", flex: "none", background: "#f1ece7", color: K.tinta, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 500 }}>{primeiroNome.slice(0, 1).toUpperCase()}</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <T as="h1" peso="medium" data-testid="vitrine-nome" style={{ fontSize: 18, color: "#ffffff", lineHeight: "24px" }}>{titulo}</T>
            </div>
          </div>
        </div>

        {/* marca opção 2: faixa de proteção */}
        <div data-testid="faixa-protecao" style={{ margin: "16px 16px 0", padding: 14, background: "#ffffff", border: "1px solid #e9e4df", borderRadius: 12, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ flex: "none", width: 40, height: 40, borderRadius: 10, background: "#fdf8f5", display: "flex", alignItems: "center", justifyContent: "center" }}><SimboloArqDoor largura={24} /></span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
            <T as="p" peso="medium" style={{ fontSize: 14, lineHeight: "20px" }}>Pagamento protegido pela Arqdoor</T>
            <T as="p" style={{ fontSize: 13, lineHeight: "19px", color: "#6b625b" }}>Você paga aqui, o dinheiro fica protegido e o {primeiroNome} só recebe depois que você confirma o serviço.</T>
            <button type="button" data-testid="como-funciona" onClick={aoComoFunciona} style={{ fontSize: 13, fontWeight: 500, color: "#b8460c" }}>Como funciona</button>
          </div>
        </div>

        <div style={{ padding: "16px 16px 0" }}>
          <T as="h2" peso="medium" style={{ margin: "0 0 10px", fontSize: 18, lineHeight: "24px" }}>Serviços</T>
          {itens.length === 0 ? (
            <T as="p" style={{ fontSize: 14, color: "#6b625b" }}>Nenhum serviço disponível agora.</T>
          ) : (
            <div data-testid="vitrine-itens" style={{ background: "#ffffff", borderRadius: 10, overflow: "hidden" }}>
              {itens.map((i, k) => {
                const q = carrinho[i.id] ?? 0;
                const ultimo = k === itens.length - 1;
                return (
                  <div key={i.id} data-testid={`item-${i.id}`} className="vt-linha-item" style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, minHeight: 92, padding: "12px 12px 12px 14px", borderBottom: ultimo ? "none" : "1px solid #ece6e1", background: q > 0 ? "#fdf8f5" : undefined, opacity: i.disponivel ? 1 : 0.55 }}>
                    <button type="button" aria-label={`Ver ${i.nome}`} data-testid={`abrir-${i.id}`} onClick={() => aoAbrirItem(i.id)} style={{ position: "absolute", inset: 0, zIndex: 0 }} />
                    <FotoOuIcone item={i} />
                    <div style={{ position: "relative", zIndex: 0, pointerEvents: "none", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                      <T as="p" peso="medium" style={{ fontSize: 16, lineHeight: "22px" }}>{i.nome}</T>
                      {(i.descricao || q > 0) && (
                        <T as="p" className="clamp2" style={{ fontSize: 13, lineHeight: "18px", color: "#6b625b" }}>
                          {q > 0 ? [i.descricao?.split(/[.!?]/)[0]?.trim(), unidades(q, i.unidade)].filter(Boolean).join(" · ") : i.descricao}
                        </T>
                      )}
                      {q > 0
                        ? <T as="p" peso="medium" style={{ fontSize: 16 }} data-testid={`preco-${i.id}`}>{precoCurto(i.preco_vitrine * q)}</T>
                        : <T as="p" peso="medium" style={{ fontSize: 16 }} data-testid={`preco-${i.id}`}>{precoCurto(i.preco_vitrine)} <span style={{ fontSize: 13, fontWeight: 400, color: "#6b625b" }}>/ {unidadeCurta(i.unidade)}</span></T>}
                      {!i.disponivel && <T as="p" style={{ fontSize: 13, color: "#6b625b" }}>Indisponível agora</T>}
                    </div>
                    {i.disponivel && (
                      <div style={{ position: "relative", zIndex: 1 }}>
                        {q > 0
                          ? <Contador n={q} nome={i.nome} aoMudar={(n) => aoMudar(i.id, n)} />
                          : <Toque onPress={() => aoMudar(i.id, 1)} rotulo={`Adicionar ${i.nome.toLowerCase()}`} testID={`mais-${i.id}`} style={MAIS}><Plus size={16} strokeWidth={2} color={K.tinta} /></Toque>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: `28px 0 ${qtd > 0 ? 40 : 40}px`, color: "#6b625b" }}>
            <SimboloArqDoor largura={34} />
            <T as="p" style={{ fontSize: 12, textAlign: "center", lineHeight: "18px" }}>Página do {primeiroNome} na Arqdoor<br />O pagamento fica protegido até o serviço ser entregue.</T>
          </div>
        </div>
      </div>

      {qtd > 0 && (
        <div className="vc-fixo" style={{ background: "#ffffff", padding: "8px 16px 16px", borderTop: "1px solid #e9e4df", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", fontSize: 12, color: "#6b625b" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}><SimboloArqDoor largura={19} />Protegido pela Arqdoor</span>
          </div>
          <Toque testID="ver-carrinho" onPress={aoVerCarrinho} rotulo={`Ver carrinho, ${qtd} ${qtd === 1 ? "item" : "itens"}, ${reais(soma)}`} fora={{ width: "100%" }}
            style={{ height: 56, borderRadius: 14, backgroundColor: K.acao, flexDirection: "row", alignItems: "center", padding: "0 16px", gap: 10 }}>
            <span style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              <SimboloArqDoor largura={18} cor="#ffffff" />
            </span>
            <T peso="medium" style={{ flex: 1, fontSize: 16, color: "#fff", textAlign: "left" }}>Ver carrinho · {qtd} {qtd === 1 ? "item" : "itens"}</T>
            <T peso="medium" className="num" style={{ fontSize: 16, color: "#fff" }}>{reais(soma)}</T>
          </Toque>
        </div>
      )}
    </>
  );
}
