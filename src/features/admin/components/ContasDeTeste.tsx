import { useState } from "react";
import { FlaskConical, Loader2, Plus } from "lucide-react";
import { API_BASE_URL, apiRequest } from "@/lib/queryClient";
import { ambienteDoServidor } from "@/lib/ambienteDoPainel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * Contas de teste no painel (30/11/2026). Pedido do Rafael: criar contas de cliente e de
 * profissional para testar no staging e marcá-las com a etiqueta "teste".
 *
 * Criar e marcar só com o servidor do staging: a API de produção recusa os dois (403), porque a
 * conta marcada some para todos os clientes (validação do admin, 15/12/2026). Desmarcar vale nos
 * dois ambientes. A etiqueta aparece nos dois.
 */
export const podeUsarContasDeTeste = (servidor: string = API_BASE_URL) => ambienteDoServidor(servidor) === "staging";

type Criada = {
  user_id: number;
  tipo: "cliente" | "profissional";
  nome: string;
  email: string;
  senha_gerada: string | null;
  profissao: string | null;
};

const VAZIO = { tipo: "cliente", nome: "", email: "", senha: "", telefone: "", cidade: "", uf: "", profissao: "" };

const campo =
  "mt-1 block h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

/** Etiqueta "Teste" da lista e do detalhe. */
export function EtiquetaDeTeste() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700">
      <FlaskConical className="h-3 w-3" />
      Teste
    </span>
  );
}

/** Botão "Nova conta de teste" com o formulário. `aoCriar` recarrega a lista. */
export function NovaContaDeTeste({ aoCriar }: { aoCriar?: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [form, setForm] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [criada, setCriada] = useState<Criada | null>(null);

  if (!podeUsarContasDeTeste()) return null;

  const muda = (chave: keyof typeof VAZIO) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [chave]: e.target.value }));

  const fechar = (v: boolean) => {
    setAberto(v);
    if (!v) {
      setForm(VAZIO);
      setErro(null);
      setCriada(null);
    }
  };

  const enviar = async () => {
    setEnviando(true);
    setErro(null);
    try {
      const corpo = Object.fromEntries(
        Object.entries(form).filter(([chave, valor]) => valor !== "" && (chave !== "profissao" || form.tipo === "profissional"))
      );
      const r = await apiRequest("POST", "/admin/contas-de-teste", corpo);
      const body = (await r.json().catch(() => ({}))) as { message?: string; data?: Criada };
      if (!r.ok || !body.data) throw new Error(body.message || "Não deu para criar a conta.");
      setCriada(body.data);
      aoCriar?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para criar a conta.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setAberto(true)}>
        <Plus className="mr-1 h-3 w-3" />
        Nova conta de teste
      </Button>
      <Dialog open={aberto} onOpenChange={fechar}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Nova conta de teste</DialogTitle>
            <DialogDescription>
              Sai pronta para entrar no app: e-mail confirmado, termos aceitos e perfil completo. O profissional sai
              verificado. A conta fica com a etiqueta Teste: fora das métricas e invisível para contas reais.
            </DialogDescription>
          </DialogHeader>
          {criada ? (
            <div className="space-y-2 text-sm text-slate-700">
              <p className="font-semibold text-emerald-700">Conta criada (#{criada.user_id}).</p>
              <p>
                {criada.tipo === "profissional" ? "Profissional" : "Cliente"}: {criada.nome}
                {criada.profissao ? ` (${criada.profissao})` : ""}
              </p>
              <p className="font-mono text-xs">{criada.email}</p>
              {criada.senha_gerada ? (
                <p className="rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-800">
                  Senha gerada, anote agora (não aparece de novo): <span className="font-mono">{criada.senha_gerada}</span>
                </p>
              ) : (
                <p className="text-xs text-slate-500">A senha é a que você escreveu.</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={() => { setCriada(null); setForm(VAZIO); }}>
                  Criar outra
                </Button>
                <Button size="sm" onClick={() => fechar(false)}>Fechar</Button>
              </div>
            </div>
          ) : (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                void enviar();
              }}
            >
              <label className="block text-xs font-medium text-slate-700">
                Tipo
                <select aria-label="Tipo da conta" value={form.tipo} onChange={muda("tipo")} className={campo}>
                  <option value="cliente">Cliente</option>
                  <option value="profissional">Profissional</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Nome
                <input aria-label="Nome" required value={form.nome} onChange={muda("nome")} className={campo} />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                E-mail
                <input aria-label="E-mail" required type="email" value={form.email} onChange={muda("email")} placeholder="qa.cliente@teste.arqdoor.invalid" className={campo} />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Senha (vazio = o painel gera uma)
                <input aria-label="Senha" type="text" minLength={8} value={form.senha} onChange={muda("senha")} className={campo} />
              </label>
              <div className="grid grid-cols-[1fr_4rem] gap-2">
                <label className="block text-xs font-medium text-slate-700">
                  Cidade
                  <input aria-label="Cidade" value={form.cidade} onChange={muda("cidade")} className={campo} />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  UF
                  <input aria-label="UF" maxLength={2} value={form.uf} onChange={muda("uf")} className={campo} />
                </label>
              </div>
              <label className="block text-xs font-medium text-slate-700">
                Telefone com DDD (opcional)
                <input aria-label="Telefone" value={form.telefone} onChange={muda("telefone")} className={campo} />
              </label>
              {form.tipo === "profissional" ? (
                <label className="block text-xs font-medium text-slate-700">
                  Profissão (vazio = Pedreiro)
                  <input aria-label="Profissão" value={form.profissao} onChange={muda("profissao")} className={campo} />
                </label>
              ) : null}
              {erro ? <p className="text-xs text-rose-700">{erro}</p> : null}
              <div className="flex justify-end pt-1">
                <Button type="submit" size="sm" disabled={enviando}>
                  {enviando ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <FlaskConical className="mr-1 h-3 w-3" />}
                  Criar conta de teste
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Botão do detalhe da pessoa: marca ou tira a etiqueta de teste. */
export function MarcarContaDeTeste({ userId, teste, aoMudar }: { userId: number; teste: boolean; aoMudar?: () => void }) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // marcar só no staging; tirar a etiqueta vale nos dois, para desfazer uma marca antiga em produção
  if (!teste && !podeUsarContasDeTeste()) return null;

  const trocar = async () => {
    setSalvando(true);
    setErro(null);
    try {
      const r = await apiRequest("PUT", `/admin/users/${userId}/conta-de-teste`, { teste: !teste });
      const body = (await r.json().catch(() => ({}))) as { message?: string };
      if (!r.ok) throw new Error(body.message || "Não deu para mudar a etiqueta.");
      aoMudar?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para mudar a etiqueta.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" disabled={salvando} onClick={() => void trocar()}>
        {salvando ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <FlaskConical className="mr-1 h-3 w-3" />}
        {teste ? "Tirar etiqueta de teste" : "Marcar como teste"}
      </Button>
      {erro ? <span className="text-xs text-rose-700">{erro}</span> : null}
    </>
  );
}
