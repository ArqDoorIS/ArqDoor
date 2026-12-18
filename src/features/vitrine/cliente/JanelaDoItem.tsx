/**
 * Janela do item (toque na linha do item da listagem): foto, descrição longa, preço, opcionais
 * (quando o servidor mandar) e quantidade. Não há tela aprovada para esta janela no Claude
 * Design: ela usa as peças aprovadas da v8 (Folha, Botao, contador, cores e textos) sem
 * desenho novo. No celular sobe de baixo; no computador é uma janela centralizada de 390 px.
 *
 * Também a folha "Como funciona" da faixa de proteção, com os textos já aprovados.
 */
import { useEffect, useState } from "react";
import { Lock, ShieldCheck, Wallet } from "lucide-react";
import { Folha } from "./Folha";
import { Contador, FotoOuIcone, precoCurto, unidadeCurta, type ItemDaLista } from "./Listagem";
import { Botao, K, T, Toque, ValorRolando } from "./pecas";

export type Opcional = { id: number | string; nome: string; preco: number };

export function JanelaDoItem({ item, opcionais = [], noCarrinho, aberta, aoFechar, aoSalvar }: {
  item: ItemDaLista | null; opcionais?: Opcional[]; noCarrinho: number; aberta: boolean; aoFechar: () => void; aoSalvar: (qtd: number) => void;
}) {
  const [qtd, setQtd] = useState(Math.max(1, noCarrinho));
  useEffect(() => { if (aberta) setQtd(Math.max(1, noCarrinho)); }, [aberta, noCarrinho]);
  if (!item) return null;
  const total = item.preco_vitrine * qtd;
  return (
    <Folha aberta={aberta} aoFechar={aoFechar} titulo={item.nome} centro testID="janela-do-item">
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        {item.foto
          ? <img src={item.foto} alt={`Foto de ${item.nome.toLowerCase()}`} style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 14, display: "block" }} />
          : <FotoOuIcone item={item} tam={72} raio={12} />}
        {item.descricao && <T as="p" data-testid="janela-descricao" style={{ fontSize: 15, lineHeight: "22px", color: K.sub, whiteSpace: "pre-line" }}>{item.descricao}</T>}
        <T as="p" peso="medium" style={{ fontSize: 18, color: K.tinta }}>{precoCurto(item.preco_vitrine)} <span style={{ fontSize: 14, fontWeight: 400, color: K.sub2 }}>/ {unidadeCurta(item.unidade)}</span></T>
        {opcionais.length > 0 && (
          <div data-testid="janela-opcionais" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <T peso="medium" style={{ fontSize: 16, color: K.tinta }}>Opcionais</T>
            {opcionais.map((o) => (
              <div key={o.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}><T>{o.nome}</T><T>+ {precoCurto(o.preco)}</T></div>
            ))}
          </div>
        )}
        {item.disponivel ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 2 }}>
            <Contador n={qtd} min={1} nome={item.nome} aoMudar={setQtd} altura={54} />
            <div style={{ flex: 1 }}>
              <Botao testID="janela-adicionar" texto={noCarrinho > 0 ? "Atualizar" : "Adicionar"} valor={<ValorRolando valor={total} cor="#fff" />} onPress={() => aoSalvar(qtd)} />
            </div>
          </div>
        ) : (
          <T as="p" style={{ fontSize: 14, color: K.sub2 }}>Este serviço está indisponível agora.</T>
        )}
        {noCarrinho > 0 && (
          <Toque onPress={() => aoSalvar(0)} papel="link" vibra={false} testID="janela-tirar" fora={{ alignSelf: "center" }} style={{ padding: "2px 0" }}>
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
    { I: Lock, t: "O dinheiro fica protegido pela Arqdoor", s: `O ${nome} tem 5 dias para aceitar. Se não responder, o estorno é automático e o dinheiro volta inteiro para você.` },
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
