/**
 * Janela do item (toque na linha do item da listagem): foto, descrição longa, preço, opcionais
 * com preço (marcar soma ao preço por unidade) e quantidade. Não há tela aprovada para esta
 * janela no Claude Design (o único rastro é o "/ un. · com opcionais" do Modelo A): ela é
 * montada só com peças aprovadas da v8 (Folha, Botao, contador, a opção marcada do pagamento,
 * cores e textos). No celular sobe de baixo; no computador é uma janela centralizada de 390 px.
 *
 * Também a folha "Como funciona" da faixa de proteção, com os textos já aprovados.
 */
import { useEffect, useState } from "react";
import { Check, Lock, ShieldCheck, Wallet } from "lucide-react";
import { Folha } from "./Folha";
import { Contador, FotoOuIcone, precoCurto, unidadeCurta, type ItemDaLista } from "./Listagem";
import { Botao, K, T, Toque, ValorRolando } from "./pecas";

export function JanelaDoItem({ item, noCarrinho, escolhidos = [], aberta, aoFechar, aoSalvar }: {
  item: ItemDaLista | null; noCarrinho: number; escolhidos?: number[]; aberta: boolean; aoFechar: () => void; aoSalvar: (qtd: number, opcionais: number[]) => void;
}) {
  const [qtd, setQtd] = useState(Math.max(1, noCarrinho));
  const [marcados, setMarcados] = useState<number[]>(escolhidos);
  useEffect(() => { if (aberta) { setQtd(Math.max(1, noCarrinho)); setMarcados(escolhidos); } }, [aberta]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!item) return null;
  const opcionais = item.opcionais ?? [];
  const unitario = item.preco_vitrine + opcionais.filter((o) => marcados.includes(o.id)).reduce((s, o) => s + o.preco_vitrine, 0);
  const total = Math.round(unitario * qtd * 100) / 100;
  const alternar = (id: number) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  return (
    <Folha aberta={aberta} aoFechar={aoFechar} titulo={item.nome} centro testID="janela-do-item">
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        {item.foto
          ? <img src={item.foto} alt={`Foto de ${item.nome.toLowerCase()}`} style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 14, display: "block" }} />
          : <FotoOuIcone item={item} tam={72} raio={12} />}
        {item.descricao && <T as="p" data-testid="janela-descricao" style={{ fontSize: 15, lineHeight: "22px", color: K.sub, whiteSpace: "pre-line" }}>{item.descricao}</T>}
        <T as="p" peso="medium" style={{ fontSize: 18, color: K.tinta }}>{precoCurto(item.preco_vitrine)} <span style={{ fontSize: 14, fontWeight: 400, color: K.sub2 }}>/ {unidadeCurta(item.unidade)}</span></T>
        {opcionais.length > 0 && (
          <div data-testid="janela-opcionais" role="group" aria-label="Opcionais" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Opcionais</T>
            {opcionais.map((o) => {
              const on = marcados.includes(o.id);
              return (
                <Toque key={o.id} onPress={() => alternar(o.id)} papel="checkbox" selecionado={on} fora={{ width: "100%" }} rotulo={`${o.nome}, mais ${precoCurto(o.preco_vitrine)}`} testID={`opcional-${o.id}`} desligado={!item.disponivel}
                  style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, padding: "0 14px", borderRadius: 12, border: `${on ? 2 : 1}px solid ${on ? K.acao : K.linha}`, backgroundColor: on ? "#fdf8f5" : "#ffffff" }}>
                  <span aria-hidden style={{ flex: "none", width: 22, height: 22, borderRadius: 6, border: on ? "none" : `1.5px solid ${K.linha}`, backgroundColor: on ? K.acao : "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {on && <Check size={14} color="#ffffff" strokeWidth={3} />}
                  </span>
                  <T style={{ flex: 1, fontSize: 15, color: K.tinta, textAlign: "left" }}>{o.nome}</T>
                  <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>+ {precoCurto(o.preco_vitrine)}</T>
                </Toque>
              );
            })}
          </div>
        )}
        {item.disponivel ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 2 }}>
            <Contador n={qtd} min={1} nome={item.nome} aoMudar={setQtd} altura={54} />
            <div style={{ flex: 1 }}>
              <Botao testID="janela-adicionar" texto={noCarrinho > 0 ? "Atualizar" : "Adicionar"} valor={<ValorRolando valor={total} cor="#fff" />} onPress={() => aoSalvar(qtd, marcados)} />
            </div>
          </div>
        ) : (
          <T as="p" style={{ fontSize: 14, color: K.sub2 }}>Este serviço está indisponível agora.</T>
        )}
        {noCarrinho > 0 && (
          <Toque onPress={() => aoSalvar(0, [])} papel="link" vibra={false} testID="janela-tirar" fora={{ alignSelf: "center" }} style={{ padding: "2px 0" }}>
            <T peso="medium" style={{ fontSize: 14, color: K.acao, textDecoration: "underline" }}>Tirar do carrinho</T>
          </Toque>
        )}
      </div>
    </Folha>
  );
}

export function FolhaComoFunciona({ aberta, aoFechar, nome }: { aberta: boolean; aoFechar: () => void; nome: string }) {
  const linhas = [
    { I: Wallet, t: "Você paga aqui", s: "No Pix ou no cartão, sem baixar nada." },
    { I: Lock, t: "O dinheiro fica protegido pela Arqdoor", s: `O ${nome} tem 5 dias para aceitar. Se não responder, o dinheiro volta inteiro para você. Estorno automático, em geral em até 2 dias úteis.` },
    { I: ShieldCheck, t: `O ${nome} só recebe depois que você confirma o serviço`, s: "O pagamento fica protegido até o serviço ser entregue." },
  ];
  return (
    <Folha aberta={aberta} aoFechar={aoFechar} titulo="Como funciona" testID="folha-como-funciona" centro>
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        {linhas.map(({ I, t, s }) => (
          <div key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ flex: "none", width: 36, height: 36, borderRadius: 10, background: K.fundo, display: "flex", alignItems: "center", justifyContent: "center" }}><I size={18} color={K.tinta} strokeWidth={1.8} /></span>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <T peso="medium" style={{ fontSize: 15, lineHeight: "21px", color: K.tinta }}>{t}</T>
              <T style={{ fontSize: 14, lineHeight: "20px", color: K.sub }}>{s}</T>
            </div>
          </div>
        ))}
        <Botao texto="Entendi" onPress={aoFechar} testID="como-funciona-entendi" />
      </div>
    </Folha>
  );
}
