/**
 * A Vitrine no perfil do profissional, no site (rodada 2, 17/12/2026). Sem Vitrine, pausada ou
 * sem item disponível, o servidor devolve null e a seção não aparece. O pedido segue na página
 * da Vitrine (/<nome>-<código>), a mesma do link: um caminho só de carrinho e pagamento.
 */
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Store } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { brl, vitrineDoPerfil } from "@/features/vitrine/api";

export function VitrineNoPerfil({ userId }: { userId: number }) {
  const { data } = useQuery({
    queryKey: ["vitrine-do-perfil", userId],
    queryFn: () => vitrineDoPerfil(userId),
    enabled: Number.isFinite(userId) && userId > 0,
    staleTime: 60_000,
    retry: false,
  });
  if (!data) return null;
  const itens = data.vitrine.itens.filter((i) => i.disponivel);
  return (
    <Card data-testid="vitrine-no-perfil">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2"><Store className="h-5 w-5" />Vitrine</CardTitle>
        <p className="text-sm text-muted-foreground">Serviços com preço fechado. Você paga pela ArqDoor e o profissional confirma o dia.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {itens.slice(0, 5).map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-3 border-b last:border-0 pb-2 last:pb-0">
            <span className="font-medium">{i.nome}</span>
            <span className="text-sm whitespace-nowrap"><b>{brl(i.preco_vitrine)}</b> <span className="text-muted-foreground">por {i.unidade}</span></span>
          </div>
        ))}
        {itens.length > 5 && <p className="text-xs text-muted-foreground">e mais {itens.length - 5} na Vitrine</p>}
        <Link href={`/${data.vitrine.endereco}`}>
          <Button className="w-full bg-brand hover:bg-brand-dark text-white" data-testid="abrir-vitrine-do-perfil">Ver a Vitrine e pedir</Button>
        </Link>
      </CardContent>
    </Card>
  );
}
