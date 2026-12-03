import { CalendarDays, CheckCircle2, CircleSlash, LayoutGrid, ListChecks, Paperclip, Percent, Wallet, XCircle } from "lucide-react";

/**
 * Cartão aberto na conversa com a IA (03/12/2026). No app, alguns botões abrem um cartão em vez
 * de mandar uma fala ("Ver sugestões" abre o que entra no preço, "Abrir o organizador", "Abrir o
 * calendário", a pergunta da taxa, a régua do orçamento). O backend grava cada um como uma linha
 * `de: "cartao"` da conversa (services/ai/cartoesDaConversa.js): qual cartão, como terminou,
 * resumo e o que a pessoa fez. Aqui ele aparece como um bloco cinza, diferente das falas.
 */
export type LinhaDeCartao = {
  de: "cartao";
  id?: string;
  cartao: string;
  titulo?: string;
  fim?: "aberto" | "confirmou" | "fechou" | "recusou" | string;
  resumo?: string;
  acoes?: string[];
  texto?: string;
  em?: string | null;
};

export const ehCartao = (m: { de?: string } | null | undefined): m is LinhaDeCartao => m?.de === "cartao";

const ICONE: Record<string, typeof ListChecks> = {
  incluso: ListChecks,
  organizador: Wallet,
  calendario: CalendarDays,
  taxa: Percent,
  rascunho: LayoutGrid,
  anexo: Paperclip,
  orcamento: Wallet,
  prazo: CalendarDays,
  intencao: ListChecks,
};

export const FIM_DO_CARTAO: Record<string, string> = {
  aberto: "ficou aberto",
  confirmou: "confirmou",
  fechou: "fechou sem confirmar",
  recusou: "não abriu",
};

/** "Cartão O que entra no preço (confirmou): resumo · ações" para o .txt. */
export function cartaoEmTexto(m: LinhaDeCartao): string {
  const fim = FIM_DO_CARTAO[m.fim ?? "aberto"] ?? m.fim ?? "";
  const acoes = (m.acoes ?? []).length ? ` · ${(m.acoes ?? []).join("; ")}` : "";
  return `Cartão ${m.titulo ?? m.cartao} (${fim})${m.resumo ? `: ${m.resumo}` : ""}${acoes}`;
}

export function CartaoNaConversa({ m, quando }: { m: LinhaDeCartao; quando?: string }) {
  const Icone = ICONE[m.cartao] ?? LayoutGrid;
  const fim = m.fim ?? "aberto";
  const Selo = fim === "confirmou" ? CheckCircle2 : fim === "recusou" ? CircleSlash : fim === "fechou" ? XCircle : null;
  const corDoSelo = fim === "confirmou" ? "bg-emerald-50 text-emerald-700" : fim === "aberto" ? "bg-amber-50 text-amber-700" : "bg-slate-200 text-slate-700";
  return (
    <div data-testid="cartao-da-conversa" className="mx-auto w-full max-w-[92%] rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-700">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-slate-600"><Icone className="h-3.5 w-3.5" /></span>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Cartão</span>
        <span className="font-semibold text-slate-800">{m.titulo ?? m.cartao}</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${corDoSelo}`}>{Selo ? <Selo className="h-3 w-3" /> : null}{FIM_DO_CARTAO[fim] ?? fim}</span>
        {quando ? <span className="ml-auto text-[10px] text-slate-500">{quando}</span> : null}
      </div>
      {m.resumo ? <p className="mt-1 whitespace-pre-wrap text-[13px] text-slate-700">{m.resumo}</p> : null}
      {(m.acoes ?? []).length ? (
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[12px] text-slate-500">
          {(m.acoes ?? []).map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      ) : null}
    </div>
  );
}
