# IA de Proposta monta a loja do profissional: especificação

Status: proposta técnica para o Rafael e o Vitor avaliarem. Nada daqui está ligado ao app nem
ao back-end. Data: 17/12/2026.

## 1. Fluxo

1. **O profissional pede.** No app, "Montar minha loja com a IA" (no Perfil e no "+" do chat da
   IA). Abre a mesma tela da assistente com `origem=loja`.
2. **A IA pergunta e monta item por item.** Primeiro onde ele atende (bairros, raio, horário;
   entrega de produtos, se vende), pedido mínimo e visita. Depois um serviço ou produto de
   cada vez: nome, preço e unidade, opcionais. A cada fala a IA devolve o item que está
   montando no formato de `schema/item-da-ia.schema.json`.
3. **O código confere e aplica, não a IA.**
   - `conferirRespostaDaIA` é o gancho `validar` do `pedirEstruturado`: preço que ele não disse,
     taxa, unidade inexistente voltam para a IA corrigir antes de o app ver.
   - `aplicarRespostaDaIA` junta no rascunho. Campo que a IA escreveu sem ele dizer entra em
     `conferencia.camposSugeridos`; preço não dito é descartado e vira "Falta: preço".
4. **O profissional confere cada item.** O item aparece como cartão na conversa, com as
   marcas "Falta: ..." e "A confirmar: ...". Ele edita ou toca "Conferi, está certo"
   (`marcarConferido`).
5. **Publica.** O botão só libera com `validarLoja(...).podePublicar`. O servidor confere de
   novo antes de gravar (o app não é fonte de verdade).

A demonstração (`demo-ia.html`) percorre esse fluxo com falas fixas.

## 2. Contrato

- `schema/loja.schema.json`: a loja inteira (perfil, atendimento, regras, itens). Versão 1.
- `schema/item-da-ia.schema.json`: um turno da IA (`fala`, `pergunta`, `item`, `dadosDaLoja`).
  Todo objeto fechado e todos os campos obrigatórios, com `null` para o que não se sabe: é o
  formato que o `paraEstrito` do back-end aceita. Os limites (tamanho, mínimo) não vão no
  schema da IA porque o modo estrito os ignora; quem confere é `js/validar.js`.
- Marcação do que veio da IA, por item: `conferencia = { origem: "profissional" | "ia",
  conferido, camposSugeridos }`. Preço nunca pode estar em `camposSugeridos`.

## 3. Regras de produto aplicadas (decisão de 08/12/2026)

| Regra | Onde |
|---|---|
| IA de Proposta no mínimo Sonnet | chamada com `pisoSonnet: true` (item 4.1 abaixo) |
| "Falta / a confirmar", nunca valor errado | `validarItem`, `aplicarItemDaIA` |
| Preenchido pela IA sinalizado para conferir | `conferencia.camposSugeridos` + selo no cartão |
| Taxa e contas saem do código | `plataforma.js`, `contas.js`; `taxa`/`total` recusados |
| Ficha e memória desligadas em produção até os termos | o fluxo não depende da ficha; em produção a entrada vai sem ela |
| Catálogo de serviços sem preço e sem duração | o catálogo só sugere nome, categoria e descrição; preço é sempre dito |

## 4. Pontos de integração (levantados nos clones, só leitura)

Back-end (`arqdoor-backend`, develop de 16/12/2026):

1. **Rota de conversa.** Nova `POST /ai/loja/conversa` em `src/routers/routerAi.js`, com a mesma
   pilha de `POST /ai/orcamento/conversa`: `authToken, limiteProposta, corpoDaIA,
   registrarConversaDaIA("loja")`. O serviço chama `pedirEstruturado` de
   `src/services/ai/anthropicClient.js` com `schema` = item-da-ia, `validar` =
   `conferirRespostaDaIA`, `tipoDeIA: "proposta"` (mesmos ajustes do painel) e
   `pisoSonnet: true`.
2. **Entrada da IA.** O rascunho atual (itens com id, nome, preço, pendências), o perfil da
   conta (nome, profissão) e, para sugerir texto, `catalogoDeServicos.js` (sem preço). Nome de
   cliente e dado pessoal não entram.
3. **Rascunho no servidor.** Mesmo desenho de `src/services/ai/propostaEmAndamento.js` (X1):
   tabela nova `LojaDoProfissional` (user_id, rascunho JSON, publicada JSON, versao,
   publicada_em), trava otimista por `versao`, só o dono lê e grava, SQL direto (tabela nova
   fora de model lido por outras rotas). Pede migração, a ensaiar localmente antes.
4. **Validação no servidor.** Levar `js/validar.js`, `js/formato.js` e `js/plataforma.js` para o
   back-end (CommonJS) ou importar como módulo. Publicar = `PUT /lojas/minha/publicar`, que só
   grava se `podePublicar`.
5. **Leitura pública.** `GET /publico/loja/:apelido` devolve só a versão publicada. A taxa e o
   total do pedido saem do cálculo que já existe (`/ai/proposta/valores` e
   `src/constants/platformFee.js`), nunca do JSON da loja.
6. **Painel.** Cada item conferido pode virar uma linha de cartão em `cartoesDaConversa.js`
   (`cartao: "loja_item"`), para o admin ver o que a IA propôs e o que ele mudou.

App (`arqdoor-mobile`, branch do staging de 16/12/2026):

1. **Entrada.** `definirOrigemDaIA('loja')` (`src/features/assistente/lib/origem.ts`).
2. **Cartão do item.** `CartaoQueSeMonta` para o item novo; o selo de `Conferencia.tsx`
   (`textoDoSelo`) para "Sugestão da ArqDoor · confira" nos campos sugeridos.
   Correspondência proposta: `camposSugeridos` = origem `catalogo` do app.
3. **Botão Publicar.** Mesma regra do "Enviar" da proposta: só libera com tudo conferido.

Site (`ArqDoor`): a página pública da loja nasce desta pasta quando for decidido onde ela
mora (rota do React em `src/` ou página estática em `public/`). Esta versão não mexe em
nenhum dos dois.

## 5. Fora desta versão

Pagamento de verdade (checkout, escrow por pedido), agenda, endereço com CEP, foto por item,
apelido da loja, telemetria, e a taxa real do pedido (ver item 6).

## 6. Em aberto (decisão do Rafael)

- **Taxa do pedido da loja.** O protótipo mostra R$ 3 por pedido, pago pelo cliente. A regra
  vigente de taxas da ArqDoor é 5% com piso de R$ 25 e teto de R$ 1.500. Num pedido de
  R$ 110, a regra vigente dá R$ 25. O código deixa o valor isolado em `js/plataforma.js` até a
  decisão.
- **Onde a loja mora** (rota do site ou página separada) e o endereço público.
