import { lazy, Suspense, useEffect } from "react";
import { esquecerEscolhaAntiga } from "@/features/admin/entradaDoPainel";
import { enderecoUnicoDoPainel, tirarEscolhaDoEndereco } from "@/lib/ambienteDoPainel";

const PainelRemake = lazy(() => import("@/features/admin/remake/PainelRemake"));

/**
 * O painel do admin é o novo (remake de 07/12/2026, features/admin/remake/PainelRemake.tsx), com o
 * login dele. O antigo saiu em 16/12/2026 (validação do admin, lote 4: "não quero essa opção de
 * abrir painel antigo", Vitor): o novo já alcançava tudo o que ele tinha, e os quadros dele que o
 * novo usa ficam em AcoesDoPainelAntigo.tsx. Um ?painel=antigo velho abre o novo.
 */
export default function Admin() {
  // um endereço só para o painel: admin.arqdoor.com (spec 2026-12-painel-um-endereco)
  const destino = enderecoUnicoDoPainel();
  useEffect(() => {
    if (destino) window.location.replace(destino);
    else tirarEscolhaDoEndereco();
  }, [destino]);
  useEffect(() => { esquecerEscolhaAntiga(); }, []);
  if (destino) return null;
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B0C0D" }} />}>
      <PainelRemake />
    </Suspense>
  );
}
