import { useState } from "react";
import { Loader2, FileText, ExternalLink, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { formatPrice } from "@/lib/utils";
import type { InviteData, ProviderData, AcceptAndSignResponse } from "./types";

type Props = {
  invite: InviteData;
  provider: ProviderData | null;
  token: string;
  pdfUrl: string;
  total: number;
  onSuccess: (result: AcceptAndSignResponse) => void;
  onCpfRequired: () => void;
  onOwnerError: () => void;
  /** Chamado quando o backend retorna 403 motivo=CPF_DIFERENTE */
  onCpfDiferente?: () => void;
  /** Chamado quando o backend retorna 423 (convite bloqueado no aceite) */
  onBloqueado?: () => void;
};


function PasswordInput({
  id,
  value,
  onChange,
  autoComplete = "current-password",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Sua senha"
        autoComplete={autoComplete}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground p-1"
        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        tabIndex={-1}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function StepRevisar({ invite, provider, token, pdfUrl, total, onSuccess, onCpfRequired, onOwnerError, onCpfDiferente, onBloqueado }: Props) {
  const { user, updateUserLocal } = useAuth();
  const { toast } = useToast();

  // Assinatura só com senha (decisão do Rafael, 20/11/2026: conta Google não assina).
  // Conta que entrou pelo Google não tem senha de login utilizável: cria a de assinatura aqui.
  const precisaCriarSenha =
    !user?.signature_password_configured && ((user as any)?.provider === "google" || !user?.signature_password_set);

  const [concordo, setConcordo] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [assinadoFalhou, setAssinadoFalhou] = useState(false);
  const [assinadoResult, setAssinadoResult] = useState<AcceptAndSignResponse | null>(null);
  const providerName = provider?.name || provider?.user?.name || "o prestador";

  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concordo) {
      toast({ title: "Confirme que leu o contrato antes de assinar.", variant: "destructive" });
      return;
    }
    if (!password) {
      toast({ title: precisaCriarSenha ? "Crie a sua senha de assinatura." : "Digite sua senha para assinar.", variant: "destructive" });
      return;
    }
    if (precisaCriarSenha) {
      if (password.length < 6 || password.length > 50) {
        setErrorMsg("A senha de assinatura precisa ter de 6 a 50 caracteres.");
        return;
      }
      if (password !== confirmacao) {
        setErrorMsg("As duas senhas não são iguais.");
        return;
      }
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      if (precisaCriarSenha) {
        const rs = await apiRequest("PUT", "/users/me/signature-password", { password });
        const ds = await rs.json().catch(() => null);
        if (!rs.ok) {
          setErrorMsg(ds?.message || "Não foi possível criar a senha de assinatura.");
          return;
        }
        updateUserLocal?.({ signature_password_configured: true });
      }
      const body = { li_e_concordo: true, password };

      const res = await apiRequest("POST", `/invites/public/${token}/accept-and-sign`, body);
      const data = await res.json().catch(() => null);

      if (res.status === 423) {
        if (onBloqueado) {
          onBloqueado();
        } else {
          setErrorMsg(data?.message || "Este link foi bloqueado.");
        }
        return;
      }

      if (res.status === 403) {
        if (data?.motivo === "CPF_DIFERENTE") {
          if (onCpfDiferente) {
            onCpfDiferente();
          } else {
            setErrorMsg(data?.message || "Este convite é para outra pessoa.");
          }
          return;
        }
        onOwnerError();
        return;
      }

      if (res.status === 400) {
        if (data?.motivo === "CPF_OBRIGATORIO") {
          onCpfRequired();
          return;
        }
        setErrorMsg(data?.message || "Não foi possível assinar. Verifique a senha.");
        return;
      }

      // um contrato ativo por profissional e cliente (30/11/2026): o link não cria um segundo
      if (res.status === 409 && data?.motivo === "CONTRATO_ATIVO") {
        setErrorMsg(data?.message || "Você já tem um contrato ativo com " + providerName + ". Para incluir algo a mais, peça um Serviço Extra no contrato atual.");
        return;
      }

      if (res.status === 409) {
        setErrorMsg("Este convite já foi aceito por outra conta. Contate " + providerName + " para um novo link.");
        return;
      }

      if (res.status === 410) {
        setErrorMsg("Este convite expirou. Peça um novo link a " + providerName + ".");
        return;
      }

      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || "Erro ao processar. Tente novamente.");
        return;
      }

      // Aceite OK, mas assinatura falhou (improvavel, backend avisa)
      if (data?.assinado === false) {
        setAssinadoFalhou(true);
        setAssinadoResult(data as AcceptAndSignResponse);
        return;
      }

      onSuccess(data as AcceptAndSignResponse);
    } catch (err: any) {
      setErrorMsg(err?.message || "Erro de rede. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Fallback: aceite ok mas assinatura falhou
  if (assinadoFalhou && assinadoResult) {
    return (
      <div className="space-y-5" data-testid="step-revisar">
        <div className="rounded-xl border border-warning/30 bg-warning-bg p-5 space-y-3">
          <h2 className="font-semibold text-warning-text">Proposta aceita, mas assinatura pendente</h2>
          <p className="text-sm text-ink">
            {assinadoResult.mensagem || "O aceite foi registrado, mas a assinatura não foi concluída neste momento."}
          </p>
          <Button
            variant="outline"
            onClick={() => window.open(pdfUrl, "_blank")}
            className="gap-2"
          >
            <FileText className="h-4 w-4" /> Assinar pelo PDF
          </Button>
        </div>
        <Button
          onClick={() => onSuccess(assinadoResult)}
          className="bg-brand hover:bg-brand-dark"
        >
          Continuar mesmo assim
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSign} className="space-y-5" data-testid="step-revisar">
      <div>
        <h2 className="text-xl font-bold text-ink-strong">Revisar e assinar</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Revise os detalhes do contrato e assine para continuar.
        </p>
      </div>

      {/* Resumo */}
      <div className="rounded-xl border border-line bg-white p-4 space-y-2">
        <p className="text-sm font-semibold text-ink">{invite.title}</p>
        {provider?.name || provider?.user?.name ? (
          <p className="text-sm text-muted-foreground">
            {provider.name || provider.user?.name}
            {provider.profession ? ` - ${provider.profession}` : ""}
          </p>
        ) : null}
        <p className="text-lg font-bold text-brand-dark">{formatPrice(total)}</p>
      </div>

      {/* Link PDF */}
      {pdfUrl && (
        <a
          href={pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-sm text-brand-dark hover:text-brand-dark font-medium"
        >
          <FileText className="h-4 w-4" />
          Abrir contrato em PDF
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}

      {/* Checkbox de concordancia */}
      <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-soft p-4">
        <Checkbox
          id="concordo"
          checked={concordo}
          onCheckedChange={(v) => setConcordo(v === true)}
          className="mt-0.5"
        />
        <Label htmlFor="concordo" className="text-sm leading-relaxed text-ink cursor-pointer">
          Li o contrato e concordo com as etapas, os valores e as condições.
        </Label>
      </div>

      {/* Confirmação com senha */}
      {precisaCriarSenha ? (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-ink">Crie a sua senha de assinatura</p>
            <p className="text-xs text-muted-foreground">Você entrou pelo Google, então a assinatura usa uma senha só dela. É ela que você vai usar para aprovar as fases.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sign-password">Senha de assinatura</Label>
            <PasswordInput id="sign-password" value={password} onChange={setPassword} autoComplete="new-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sign-password-2">Repita a senha</Label>
            <PasswordInput id="sign-password-2" value={confirmacao} onChange={setConfirmacao} autoComplete="new-password" />
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="sign-password">Confirme com a sua senha</Label>
          <p className="text-xs text-muted-foreground">A de assinatura, se você criou uma. Se não, a do login.</p>
          <PasswordInput id="sign-password" value={password} onChange={setPassword} />
        </div>
      )}

      {/* Erro */}
      {errorMsg && (
        <div className="rounded-xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger-dark" role="alert">
          {errorMsg}
        </div>
      )}

      {/* Icone de seguranca + botao */}
      <div className="flex items-center gap-3 pt-1">
        <ShieldCheck className="h-5 w-5 text-brand shrink-0" />
        <p className="text-xs text-muted-foreground flex-1">
          Sua assinatura gera um PDF com hash de verificação, guardado de forma segura.
        </p>
      </div>

      <Button
        type="submit"
        disabled={loading || !concordo}
        className="w-full sm:w-auto bg-brand hover:bg-brand-dark h-12 px-8 text-base font-semibold rounded-xl"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Aceitar e assinar
      </Button>
    </form>
  );
}
