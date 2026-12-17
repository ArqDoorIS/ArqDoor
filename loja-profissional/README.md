# Loja do profissional (versão 1, demonstração)

Página da loja do profissional (cardápio de serviços com preço fechado, produtos, carrinho e
pagamento protegido pela ArqDoor), dirigida por dados, mais a preparação para a IA de Proposta
montar a loja com o profissional, item por item.

**Pasta autônoma.** Fica fora de `src/` e de `public/`: não entra no build do Vite, no
`tsconfig`, no vitest nem na imagem Docker. Um merge desta pasta não publica nada em
arqdoor.com. Sem dependência e sem build: HTML, CSS e módulos JS do navegador.

**Nada é cobrado.** Os valores são ilustrativos e o botão "Pagar" só mostra a confirmação.

## Abrir

Precisa de um servidor de arquivos qualquer (o `fetch` do JSON não funciona em `file://`):

```
cd loja-profissional && python3 -m http.server 8765
# http://localhost:8765/index.html                 loja do exemplo (Adilson)
# http://localhost:8765/index.html?loja=exemplo/adilson.json
# http://localhost:8765/index.html?demo=carrinho    estado pronto para foto
# http://localhost:8765/demo-ia.html                montar a loja com a IA (falas fixas)
```

## Testes

```
node --test loja-profissional/testes/validar.test.mjs
```

Node 20 ou mais, sem `npm install`. Cobrem a validação (item e loja), a ponte com a IA, as
contas do carrinho, os textos e a conformidade dos exemplos com os schemas.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `css/loja.css`, `js/loja.js` | A loja. Visual e textos do protótipo aprovado em 17/12/2026 (prints v3). |
| `exemplo/adilson.json` | Dados de exemplo (profissional fictício). Imagens neutras em `exemplo/*.svg`. |
| `schema/loja.schema.json` | Formato da loja (JSON Schema 2020-12). |
| `schema/item-da-ia.schema.json` | Formato de cada resposta da IA ao montar a loja (compatível com o modo estrito). |
| `js/validar.js` | `validarItem`, `validarLoja`, `conferirRespostaDaIA`, `aplicarRespostaDaIA`, `marcarConferido`. |
| `js/contas.js` | Contas do carrinho em centavos. |
| `js/plataforma.js` | Taxa (ilustrativa) e o que nunca vem dos dados. |
| `js/formato.js` | Textos montados pelo código (preço, zonas, unidade). |
| `demo-ia.html`, `js/demo-ia.js`, `js/roteiro-da-demo.js` | Demonstração do fluxo com a IA, sem IA. |
| `docs/ia-monta-a-loja.md` | Especificação do fluxo e dos pontos de integração no app e no back-end. |

## Regras que o código garante

- **Falta / a confirmar, nunca valor errado.** Campo que não veio aparece como "Falta: preço".
  O que a IA escreveu sem o profissional dizer fica "A confirmar" até ele tocar "Conferi".
  A loja só publica sem pendência nenhuma.
- **Preço só do profissional.** Preço, preço de opcional, pedido mínimo e visita só entram se
  ele disse o valor. A IA que puser um número por conta própria tem a resposta devolvida.
- **Taxa e total saem do código.** `taxa`, `total` e afins são recusados nos dados e na
  resposta da IA.
