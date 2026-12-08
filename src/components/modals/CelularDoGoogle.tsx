import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { celularValido, formatCelular } from "@/lib/utils";

type Props = {
  aberta: boolean;
  aoFechar: () => void;
  /** recebe só os dígitos (10 ou 11) e repete o login do Google com eles */
  aoConfirmar: (celular: string) => Promise<void>;
};

/**
 * Celular de quem cria a conta pelo Google (decisão de 08/12/2026: celular obrigatório para
 * criar conta). O backend não cria conta nova sem ele e responde `precisa_celular`; a tela
 * abre esta janela e repete o login com o mesmo token do Google e o número. Quem já tem
 * conta entra direto e nunca vê a janela. Mesma folha do app (CelularDoGoogle.tsx).
 */
export default function CelularDoGoogle({ aberta, aoFechar, aoConfirmar }: Props) {
  const [celular, setCelular] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!celularValido(celular)) {
      setErro("Informe o celular com DDD (10 ou 11 dígitos).");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      await aoConfirmar(celular.replace(/\D/g, ""));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open={aberta} onOpenChange={(v) => !v && !enviando && aoFechar()}>
      <DialogContent className="max-w-sm" data-testid="celular-do-google">
        <DialogHeader>
          <DialogTitle>Seu celular</DialogTitle>
          <DialogDescription>Para criar sua conta, informe seu celular com DDD.</DialogDescription>
        </DialogHeader>
        <form onSubmit={confirmar} className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="google-celular">Celular / WhatsApp</Label>
            <Input
              id="google-celular"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(11) 99999-9999"
              value={celular}
              onChange={(e) => {
                setCelular(formatCelular(e.target.value));
                if (erro) setErro("");
              }}
              autoFocus
            />
            {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
          </div>
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Criar conta
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
