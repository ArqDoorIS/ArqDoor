import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * "Aditivo" e "cobrança adicional" viram "Serviço Extra" no que a pessoa lê
 * (decisão de 30/11/2026). Os nomes internos (AdditionalPayment, additional_payment_id)
 * continuam. Aqui só se olha texto: comentários e console.* ficam de fora.
 */
const ARQUIVOS = [
  "src/pages/Messages.tsx",
  "src/components/modals/AdditionalPaymentCard.tsx",
  "src/components/modals/AdditionalPaymentList.tsx",
  "src/components/modals/AdditionalPaymentsListDialog.tsx",
  "src/components/modals/CreateAdditionalPaymentDialog.tsx",
  "src/components/modals/ProposalDetailsDialog.tsx",
  "src/features/messages/components/StepPaymentDialog.tsx",
  "src/features/admin/components/AdminFeesSection.tsx",
];

const NOME_ANTIGO = /aditivo|(cobran[cç]as?|pagamentos?) adiciona(l|is)|em adicionais|etapas \+ adicionais/i;

const linhasVisiveis = (fonte: string) =>
  fonte
    .split("\n")
    .map((linha) => linha.trim())
    .filter((linha) => !linha.startsWith("//") && !linha.startsWith("*") && !linha.startsWith("{/*") && !/console\.(log|warn|error)/.test(linha));

describe("Serviço Extra no site", () => {
  it.each(ARQUIVOS)("%s não mostra o nome antigo", (arquivo) => {
    const fonte = readFileSync(path.resolve(__dirname, "../..", arquivo), "utf8");
    const achadas = linhasVisiveis(fonte).filter((linha) => NOME_ANTIGO.test(linha));
    expect(achadas).toEqual([]);
  });
});
