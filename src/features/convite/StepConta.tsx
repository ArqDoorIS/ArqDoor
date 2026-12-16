import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { Loader2, Eye, EyeOff, Mail, Lock, User, CalendarDays, BadgeCheck, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { celularValido, formatCelular, formatCpf, validateCpf } from "@/lib/utils";
import CelularDoGoogle from "@/components/modals/CelularDoGoogle";
import type { GoogleLoginPayload, User as UserType } from "@/lib/Interfaces";

type Props = {
  user: UserType | null;
  /** "cadastro" quando a conta foi criada aqui; "login" quando entrou numa que já existia. */
  onSuccess: (como?: "cadastro" | "login") => void;
  /**
   * Tipo da conta nova (10/12/2026): o link do pedido cria conta de profissional, sem CPF
   * (o resto do perfil fica para o app). Padrão: cliente, como sempre foi.
   */
  tipo?: "contratante" | "prestador";
  titulo?: string;
  subtitulo?: string;
};

type Mode = "opcoes" | "login" | "cadastro";

// Icone do Google (SVG nativo, sem imagem externa)
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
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
        placeholder={placeholder}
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

function FormLogin({ onSuccess }: { onSuccess: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const ok = await login({ email, password });
      if (ok) onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="login-email">E-mail</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            autoComplete="email"
            required
            className="pl-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="login-password">Senha</Label>
        <div className="relative pl-0">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <div className="pl-9">
            {/* O icone de olho fica dentro do PasswordInput via pr-10 */}
          </div>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={setPassword}
            placeholder="Sua senha"
            autoComplete="current-password"
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-brand hover:bg-brand-dark h-11"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Entrar
      </Button>
    </form>
  );
}

function FormCadastro({ onSuccess, tipo = "contratante" }: { onSuccess: (como?: "cadastro" | "login") => void; tipo?: "contratante" | "prestador" }) {
  const pedeCpf = tipo === "contratante";
  const { login } = useAuth();
  const { toast } = useToast();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [celular, setCelular] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termos, setTermos] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cpfDigits = cpf.replace(/\D/g, "");

    if (pedeCpf && !validateCpf(cpfDigits)) {
      toast({ title: "CPF inválido", description: "Verifique os dígitos.", variant: "destructive" });
      return;
    }
    if (!celularValido(celular)) {
      toast({ title: "Celular inválido", description: "Informe o celular com DDD (10 ou 11 dígitos).", variant: "destructive" });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: "Senhas diferentes", description: "A confirmação precisa ser igual à senha.", variant: "destructive" });
      return;
    }
    if (!termos) {
      toast({ title: "Aceite os termos", description: "É necessário aceitar os termos para continuar.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest("POST", "/users", {
        name: nome.trim(),
        email: email.trim().toLowerCase(),
        ...(pedeCpf ? { cpf: cpfDigits } : {}),
        phone: celular.replace(/\D/g, ""),
        birth: nascimento,
        gender: "Prefiro não dizer",
        type: tipo,
        password,
        confirmPassword,
        termos_aceitos: true,
      });
      const body = await res.json().catch(() => null);

      if (res.status === 409) {
        toast({
          title: "E-mail ou CPF já cadastrado",
          description: body?.message || "Tente fazer login.",
          variant: "destructive",
        });
        return;
      }
      if (!res.ok || body?.success === false) {
        toast({
          title: "Erro no cadastro",
          description:
            body?.error?.details?.[0]?.message ||
            body?.message ||
            "Revise os dados e tente novamente.",
          variant: "destructive",
        });
        return;
      }

      // Cadastro OK: faz login automaticamente
      const loggedIn = await login({ email: email.trim().toLowerCase(), password });
      if (loggedIn) onSuccess("cadastro");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="cad-nome">Nome completo</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cad-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome completo"
            autoComplete="name"
            required
            className="pl-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cad-email">E-mail</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cad-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            autoComplete="email"
            required
            className="pl-9"
          />
        </div>
      </div>
      {pedeCpf && (
      <div className="space-y-1.5">
        <Label htmlFor="cad-cpf">
          CPF <span className="text-brand-dark">*</span>
        </Label>
        <div className="relative">
          <BadgeCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cad-cpf"
            value={cpf}
            onChange={(e) => setCpf(formatCpf(e.target.value))}
            placeholder="000.000.000-00"
            autoComplete="off"
            inputMode="numeric"
            required
            className="pl-9"
          />
        </div>
        <p className="text-xs text-muted-foreground">Necessário para assinar o contrato.</p>
      </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="cad-celular">Celular / WhatsApp</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cad-celular"
            value={celular}
            onChange={(e) => setCelular(formatCelular(e.target.value))}
            placeholder="(11) 99999-9999"
            autoComplete="tel"
            inputMode="tel"
            required
            className="pl-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cad-nascimento">Data de nascimento</Label>
        <div className="relative">
          <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cad-nascimento"
            type="date"
            value={nascimento}
            onChange={(e) => setNascimento(e.target.value)}
            required
            className="pl-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cad-password">Senha</Label>
        <PasswordInput
          id="cad-password"
          value={password}
          onChange={setPassword}
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cad-confirm">Confirmar senha</Label>
        <PasswordInput
          id="cad-confirm"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repita a senha"
          autoComplete="new-password"
        />
      </div>
      <div className="flex items-start gap-2 pt-1">
        <Checkbox
          id="cad-termos"
          checked={termos}
          onCheckedChange={(v) => setTermos(v === true)}
        />
        <Label htmlFor="cad-termos" className="text-xs leading-relaxed text-muted-foreground cursor-pointer">
          Li e aceito os{" "}
          <a href="/termos-de-uso" target="_blank" rel="noreferrer" className="underline text-brand-dark">
            Termos de uso
          </a>{" "}
          e a{" "}
          <a href="/termos-de-uso#privacidade" target="_blank" rel="noreferrer" className="underline text-brand-dark">
            Política de privacidade
          </a>
          .
        </Label>
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-brand hover:bg-brand-dark h-11"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Criar conta e continuar
      </Button>
    </form>
  );
}

function FormCpf({ user, onSuccess }: { user: UserType; onSuccess: () => void }) {
  const { updateUserLocal } = useAuth();
  const { toast } = useToast();
  const [cpf, setCpf] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cpf.replace(/\D/g, "");
    if (!validateCpf(digits)) {
      toast({ title: "CPF inválido", description: "Verifique os dígitos.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest("PUT", `/users/${user.id}`, { cpf: digits });
      const body = await res.json().catch(() => null);
      if (!res.ok || body?.success === false) {
        throw new Error(body?.message || "Erro ao salvar CPF.");
      }
      updateUserLocal({ cpf: digits });
      toast({ title: "CPF salvo." });
      onSuccess();
    } catch (err: any) {
      toast({ title: "Erro ao salvar CPF", description: err?.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <p className="text-sm text-ink">
        Sua conta não tem CPF cadastrado. Você precisa informar o CPF para assinar o contrato.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="cpf-field">CPF</Label>
        <div className="relative">
          <BadgeCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="cpf-field"
            value={cpf}
            onChange={(e) => setCpf(formatCpf(e.target.value))}
            placeholder="000.000.000-00"
            inputMode="numeric"
            required
            className="pl-9"
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={saving}
        className="w-full bg-brand hover:bg-brand-dark h-11"
      >
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Salvar e continuar
      </Button>
    </form>
  );
}

export function StepConta({ user, onSuccess, tipo = "contratante", titulo, subtitulo }: Props) {
  const { loginWithGoogle } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>("opcoes");
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleEnabled = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;
  // Conta nova pelo Google precisa do celular (08/12/2026): guarda o pedido e abre a janela.
  const [googleSemCelular, setGoogleSemCelular] = useState<GoogleLoginPayload | null>(null);

  const concluirGoogle = async (payload: GoogleLoginPayload) => {
    setGoogleLoading(true);
    try {
      const result = await loginWithGoogle(payload);
      if (result?.status === "precisa_celular") {
        setGoogleSemCelular(payload);
        return;
      }
      setGoogleSemCelular(null);
      if (result?.status === "logged_in" || result?.status === "logged_in_needs_onboarding") {
        onSuccess();
      } else if (result?.status === "registered") {
        toast({
          title: "Conta criada",
          description: "Faça login com Google para continuar.",
        });
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      await concluirGoogle({
        accessToken: tokenResponse.access_token,
        type: tipo,
        mode: "login",
      });
    },
    onError: () => {
      toast({ title: "Erro no login com Google", variant: "destructive" });
      setGoogleLoading(false);
    },
  });

  // Caso especial: usuario logado sem CPF (depois dos hooks: o usuario muda com a folha aberta)
  const cpfDigits = (user?.cpf || "").replace(/\D/g, "");
  const needsCpf = tipo === "contratante" && !!user && cpfDigits.length !== 11;
  if (needsCpf) {
    return (
      <div className="space-y-5" data-testid="step-conta">
        <div>
          <h2 className="text-xl font-bold text-ink-strong">Confirmar CPF</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Para assinar você precisa ter CPF cadastrado.
          </p>
        </div>
        <FormCpf user={user} onSuccess={onSuccess} />
      </div>
    );
  }


  return (
    <div className="space-y-5" data-testid="step-conta">
      <div>
        <h2 className="text-xl font-bold text-ink-strong">{titulo ?? "Entre para assinar"}</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {subtitulo ?? "Faça login ou crie sua conta para assinar o contrato."}
        </p>
      </div>

      {mode === "opcoes" && (
        <div className="space-y-3">
          {googleEnabled && (
            <Button
              variant="outline"
              className="w-full h-12 gap-3 text-sm font-medium"
              onClick={() => handleGoogleLogin()}
              disabled={googleLoading}
              aria-label="Entrar com Google"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Entrar com Google
            </Button>
          )}
          {googleEnabled && <AvisoTermosGoogle />}

          {googleEnabled && (
            <div className="relative flex items-center gap-3 py-1">
              <div className="flex-1 h-px bg-surface-cream" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">ou</span>
              <div className="flex-1 h-px bg-surface-cream" />
            </div>
          )}

          <Button
            variant="outline"
            className="w-full h-12 text-sm font-medium"
            onClick={() => setMode("login")}
          >
            Entrar com e-mail e senha
          </Button>
          <Button
            className="w-full h-12 bg-brand hover:bg-brand-dark text-sm font-medium"
            onClick={() => setMode("cadastro")}
          >
            Criar uma conta nova
          </Button>
        </div>
      )}

      {mode === "login" && (
        <div className="space-y-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground -ml-1"
            onClick={() => setMode("opcoes")}
          >
            Voltar
          </Button>
          <FormLogin onSuccess={() => onSuccess("login")} />
          <p className="text-sm text-center text-muted-foreground">
            Não tem conta?{" "}
            <button
              type="button"
              onClick={() => setMode("cadastro")}
              className="text-brand-dark font-medium hover:underline"
            >
              Criar uma
            </button>
          </p>
        </div>
      )}

      {mode === "cadastro" && (
        <div className="space-y-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground -ml-1"
            onClick={() => setMode("opcoes")}
          >
            Voltar
          </Button>
          {googleEnabled && (
            <>
              <Button
                variant="outline"
                className="w-full h-11 gap-3 text-sm font-medium"
                onClick={() => handleGoogleLogin()}
                disabled={googleLoading}
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                Cadastrar com Google
              </Button>
              <AvisoTermosGoogle />
              <div className="relative flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-surface-cream" />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">ou</span>
                <div className="flex-1 h-px bg-surface-cream" />
              </div>
            </>
          )}
          <FormCadastro onSuccess={onSuccess} tipo={tipo} />
          <p className="text-sm text-center text-muted-foreground">
            Já tem conta?{" "}
            <button
              type="button"
              onClick={() => setMode("login")}
              className="text-brand-dark font-medium hover:underline"
            >
              Entrar
            </button>
          </p>
        </div>
      )}

      <CelularDoGoogle
        aberta={!!googleSemCelular}
        aoFechar={() => setGoogleSemCelular(null)}
        aoConfirmar={async (celular) => {
          if (googleSemCelular) await concluirGoogle({ ...googleSemCelular, phone: celular });
        }}
      />
    </div>
  );
}

/** Conta criada pelo Google também aceita os termos: o servidor grava o aceite, então o cliente precisa ver antes. */
function AvisoTermosGoogle() {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground text-center" data-testid="aviso-termos-google">
      Continuando com o Google, você aceita os{" "}
      <a href="/termos-de-uso" target="_blank" rel="noreferrer" className="underline text-brand-dark">Termos de uso</a>{" "}
      e a{" "}
      <a href="/termos-de-uso#privacidade" target="_blank" rel="noreferrer" className="underline text-brand-dark">Política de privacidade</a>.
    </p>
  );
}
