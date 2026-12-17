/**
 * Campo de senha com o olho para mostrar e esconder o que foi digitado.
 *
 * Regra desde 17/12/2026 (pedido do Vitor, spec 2026-12-olho-na-senha): TODO campo de senha do
 * site e do painel tem o olho. Antes cada tela tinha a sua cópia, e várias (redefinir a senha,
 * assinar, perfil) não tinham nenhuma. O teste `olhoNaSenha.test.ts` falha se aparecer
 * `type="password"` fora deste arquivo.
 *
 * Dois jeitos de usar:
 * - `<PasswordInput />`: o `Input` do design system com o olho. Aceita as mesmas props.
 * - `useMostrarSenha()` + `<OlhoDaSenha />`: para campo com estilo próprio (convite público,
 *   seções antigas do painel), que não usa o `Input`.
 */
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Estado do olho. As props do campo travam maiúscula e correção: com a senha à mostra o campo
 * vira texto, e o teclado do celular passaria a mudar a primeira letra e corrigir a palavra. A
 * pessoa veria uma senha e mandaria outra.
 */
export function useMostrarSenha(inicialVisivel = false) {
  const [visivel, setVisivel] = React.useState(inicialVisivel);
  const alternar = React.useCallback(() => setVisivel((v) => !v), []);
  return {
    visivel,
    alternar,
    campoProps: {
      type: visivel ? "text" : "password",
      autoCapitalize: "none",
      autoCorrect: "off",
      spellCheck: false,
    } as const,
  };
}

export interface OlhoDaSenhaProps {
  visivel: boolean;
  alternar: () => void;
  className?: string;
  /** Para chave de API e afins: "Mostrar chave". Padrão: "senha". */
  oQue?: string;
}

/** O botão do olho. Fica dentro de um pai `relative`, encostado à direita do campo. */
export function OlhoDaSenha({ visivel, alternar, className, oQue = "senha" }: OlhoDaSenhaProps) {
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={visivel ? `Ocultar ${oQue}` : `Mostrar ${oQue}`}
      aria-pressed={visivel}
      className={cn(
        "absolute inset-y-0 right-1 inline-flex items-center rounded-md px-2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {visivel ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
    </button>
  );
}

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** Algo encostado à esquerda dentro do campo, como o cadeado da entrada. */
  prefixo?: React.ReactNode;
  /** Classe do contêiner (o campo em si recebe `className`). */
  containerClassName?: string;
  /** Classe do botão do olho, para acompanhar a cor do campo. */
  olhoClassName?: string;
  oQue?: string;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, containerClassName, olhoClassName, prefixo, oQue, ...props }, ref) => {
    const { visivel, alternar, campoProps } = useMostrarSenha();
    return (
      <div className={cn("relative", containerClassName)}>
        {prefixo}
        <Input ref={ref} {...props} {...campoProps} className={cn("pr-10", className)} />
        <OlhoDaSenha visivel={visivel} alternar={alternar} className={olhoClassName} oQue={oQue} />
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

export interface InputSecretoProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  containerClassName?: string;
  olhoClassName?: string;
  oQue?: string;
}

/**
 * O mesmo olho num `<input>` cru, para campo com estilo próprio (convite público, seções antigas
 * do painel). O estilo do campo vem de quem usa; aqui só entra o espaço do olho à direita.
 */
export const InputSecreto = React.forwardRef<HTMLInputElement, InputSecretoProps>(
  ({ containerClassName, olhoClassName, oQue, style, ...props }, ref) => {
    const { visivel, alternar, campoProps } = useMostrarSenha();
    return (
      <div className={cn("relative", containerClassName)}>
        <input ref={ref} {...props} {...campoProps} style={{ ...style, paddingRight: 40 }} />
        <OlhoDaSenha visivel={visivel} alternar={alternar} className={olhoClassName} oQue={oQue} />
      </div>
    );
  }
);
InputSecreto.displayName = "InputSecreto";
