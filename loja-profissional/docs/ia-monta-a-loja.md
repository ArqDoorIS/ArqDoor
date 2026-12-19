# Loja do profissional: gerar na IA, disponibilizar, receber na conta

Status: proposta técnica para o Rafael e o Vitor avaliarem. Nada daqui está ligado ao app nem
ao back-end, e nada cobra ninguém. Data: 17/12/2026 (segunda rodada no mesmo dia).

O mecanismo tem três etapas: **gerar** a loja com a IA, **disponibilizar** por um link que o
profissional manda aos clientes, e **receber na conta** pelo pagamento protegido que já existe.

## 1. Etapa 1: gerar na IA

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
4. **O profissional aprova cada item.** O item aparece como cartão na conversa, como o
   cliente vai ver, com a conta de exemplo escrita ("2 unidades = R$ 60; com Tomada de 20A,
   R$ 80", `contaDeExemplo`) e as marcas "Falta: ..." e "A confirmar: ...". Ele edita ou toca
   "Aprovar" (`marcarConferido`). Vale também para item que ele digitou sem a IA.
5. **"Depende".** Se ele diz "depende" ou "tem que ver", a IA não insiste num preço: devolve
   `orcamento: { servico }` e o serviço entra na lista do card "Pedir orçamento"
   (`aplicarOrcamentoDaIA`), que leva ao fluxo de proposta por link que já existe.
6. **Publica** (etapa 2).

Regras da conversa, conferidas pelo código em `conferirRespostaDaIA` (a resposta volta para a
IA corrigir):
- preço, preço de opcional, pedido mínimo e visita só se ele disse;
- a IA não sugere preço a partir do catálogo interno, do SINAPI nem de conhecimento geral;
- a IA não fala da taxa (o app mostra, calculada pelo código);
- é "loja" ou "serviços da loja", nunca "catálogo" (para não confundir com o catálogo
  interno da IA);
- serviço que "depende" não vira item com preço.
- Os preços da loja não alimentam o catálogo interno nem a ficha do profissional (a ficha
  segue desligada em produção).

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
| Parecer do CPO de 17/12/2026 | item aprovado um a um com conta de exemplo; zona exigida por tipo; publica só o aprovado; preço editado volta para conferência; "depende" vai para orçamento; IA sem taxa e sem "catálogo" |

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
   back-end (CommonJS) ou importar como módulo. Publicar e pausar passam por
   `mudarEstado` no servidor (etapa 2).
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
3. **Botão Publicar.** Libera com a parte da loja completa e ao menos 1 item aprovado; publica
   só os aprovados (etapa 2).

Site (`ArqDoor`): a página pública da loja nasce desta pasta quando for decidido onde ela
mora (rota do React em `src/` ou página estática em `public/`). Esta versão não mexe em
nenhum dos dois.

## 5. Etapa 2: disponibilizar

**Estados** (`estado` na loja, `mudarEstado` e `TRANSICOES` em `js/validar.js`):

| De | Para | Quem | Condição | O que o cliente vê no link |
|---|---|---|---|---|
| rascunho | publicada | só o dono | `podePublicar`: perfil, link e regras completos e ao menos 1 item aprovado | a loja com os itens aprovados |
| publicada | pausada | só o dono | nenhuma | perfil, zonas, aviso "Loja pausada", card "Pedir orçamento"; sem itens nem carrinho |
| pausada | publicada | só o dono | `podePublicar` de novo | a loja com os itens aprovados |

- Não existe "despublicar": pausar cobre. Apagar a loja fica para depois.
- **Publica só o aprovado.** Item com "Falta" ou "A confirmar" fica em rascunho e não aparece
  no link (`versaoPublica`). Produto só é aprovado com a zona "Entrega de produtos"; serviço,
  com "Serviço em casa".
- **Editar depois de publicar.** O profissional edita a qualquer hora (`editarItem`). Mudou
  preço, unidade, tipo ou opcionais: o item volta para "A confirmar" até ele aprovar de novo.
  Texto que ele mesmo escreve não pede nova aprovação e deixa de ser sugestão da IA.
- **Duas cópias no servidor.** `rascunho` (o que ele edita) e `publicada` (o que o link
  mostra, gerada por `versaoPublica` no momento de publicar ou aprovar). Proposta para a
  primeira versão: item que voltou para conferência sai do link até a nova aprovação, para o
  cliente nunca pagar um preço que o profissional está mudando. Alternativa: manter a última
  versão aprovada no link até a nova aprovação (decisão do Rafael, item 8.3).
- **Link público.** `apelido` na loja (letras minúsculas, números e hífen), proposto como
  `arqdoor.com/loja/<apelido>`, criado pelo código a partir do nome e editável por ele. O app
  oferece "Enviar pelo WhatsApp" e "Copiar link", como no envio da proposta (X3). O link de
  loja em rascunho mostra "Esta loja ainda não foi publicada".
- **Rotas propostas:** `GET/PUT /lojas/minha` (rascunho, com `versao` para a trava otimista),
  `POST /lojas/minha/estado` (`{ para }`, roda `mudarEstado` no servidor), `GET
  /publico/loja/:apelido` (só a cópia publicada; pausada devolve o perfil e `estado`).
- **Antes de publicar, a conta de recebimento.** Sem recebedor ativo na Pagar.me o cliente não
  tem como pagar (ver etapa 3). O servidor recusa publicar sem ele, com a mesma mensagem do
  "Antes da primeira proposta" do app.

## 6. Etapa 3: receber na conta

Nada desta versão cobra. Abaixo, como o pedido da loja entra no pagamento protegido e no
repasse que já existem no back-end (develop de 16/12/2026, lido só para leitura).

**O que já existe e serve como está**

| Peça | Onde | Como funciona hoje |
|---|---|---|
| Valor da taxa | `src/constants/platformFee.js` (`computePlatformFee`, `computeContractFee`) | 5% (`PLATFORM_FEE_RATE`), piso de R$ 25 (`PLATFORM_FEE_MIN`), teto de R$ 1.500 (`PLATFORM_FEE_CAP`), sobre o total do contrato, uma vez; mais R$ 3,67 (`GATEWAY_TRANSFER_FEE`) uma vez por contrato |
| Quem paga a taxa | `src/utils/quemPagaTaxa.js`; `taxa_paga_por` em `createInviteValidator.js` | "cliente" (padrão: taxa por cima) ou "profissional" (sai do que ele recebe). O custo do meio de pagamento fica sempre com o cliente |
| Custo do meio de pagamento | `platformFee.js` (`computeGatewayPassThrough`, `buildPaymentMethodOptions`) | Pix, cartão à vista e parcelado, somado por cima conforme o método |
| Cobrança com split | `src/services/payment/pagarmeOrdersService.js` | Orders API v5, `split` `flat`: o profissional recebe exatamente `original_price`, a ArqDoor fica com a taxa |
| Custódia (escrow) | `src/services/payment/pagarmeRecipientService.js`, `paymentTimingService.js` | O recebedor nasce com `transfer_enabled: false`: a parte do profissional fica retida no saldo dele dentro da Pagar.me; o dinheiro não passa pela conta da ArqDoor. Modo `escrow` = cliente paga antes |
| Recebedor do profissional | `src/controllers/provider/activateProviderRecipientController.js` | Ativação explícita da conta de recebimento |
| Confirmação do pagamento | `handlePagarmeWebhookService.js`, `settleImmediatelyService.js`, `refreshStepFinancialClearanceService.js` | Webhook e cartão liquidado na hora marcam a fase como paga e compensada |
| Liberação | `updateConfirmFreelancerService.js` (profissional entrega), `updateSignatureStepService.js` (cliente aprova), `aprovacaoAutomaticaService.js` | Sem resposta do cliente em 3 dias (`PRAZO_DE_CONFERENCIA_DIAS`), aprova sozinho |
| Pronta para repasse | `src/utils/prontaParaRepasse.js` | Paga e compensada, concluída com entrega e aprovação, sem repasse ainda |
| Repasse | `adminPayTransferController.js`, `src/services/repasse/registroDeRepasse.js` | Desde 07/12/2026 o saque é feito à mão no painel da Pagar.me e registrado no painel admin (`POST /admin/transfers/:ticketId/registrar`); nenhum código pede saque. Prazo: até 3 dias úteis depois da liberação |
| Página web do cliente sem app | `conviteWebController.js`, rotas `/invites/public/:token/*` | Preço com taxas antes de existir contrato, vincular conta, aceitar e assinar |

**Como um pedido da loja vira cobrança (proposta)**

1. O cliente monta o carrinho no link e toca "Pagar". O servidor recalcula tudo a partir da
   cópia publicada (itens, quantidades, opcionais, visita); o navegador só manda ids e
   quantidades, nunca valores.
2. O pedido vira um contrato de **uma fase** (o serviço do pedido), com `original_price` =
   itens + visita, `fee_amount` por `computeContractFee` e `price` conforme `taxa_paga_por` da
   loja (`regras.taxaPagaPor`, escolha do profissional no app). Sem fase de assinatura: o
   aceite é o próprio pagamento.
3. A cobrança usa o mesmo `pagarmeOrdersService` com split, em modo `escrow`: a parte do
   profissional fica retida no recebedor dele.
4. O profissional confirma o horário pelo chat, faz o serviço e marca a entrega; o cliente
   confirma, ou a aprovação automática confirma em 3 dias. A copy da loja já diz isso: "Seu
   pagamento fica protegido pela ArqDoor até você confirmar o serviço".
5. A fase entra em `prontaParaRepasse` e segue o repasse de hoje (manual no painel da
   Pagar.me, registrado no admin).
6. Reclamação, reembolso e desconto: os de uma fase de contrato, sem regra nova.

**O que falta construir**

- Modelo do pedido da loja (tabela `PedidoDaLoja` ou contrato com origem "loja") ligando
  carrinho, contrato e fase, e a rota `POST /publico/loja/:apelido/pedido` que cria tudo.
- Conta do cliente: hoje pagar exige conta (`authToken` nas rotas de aceite). Para a loja,
  o mesmo caminho do convite web: entrar ou criar conta no meio do checkout.
- Recalcular o carrinho no servidor (levar `js/contas.js` para o back-end) e somar a taxa do
  `platformFee.js`, não a de `js/plataforma.js`.
- Agenda: "Hoje/Amanhã/Outro dia, Manhã/Tarde" vira só preferência no pedido; o horário é
  confirmado no chat.
- Endereço do serviço com CEP e conferência da zona (bairros e raio) antes de cobrar.
- Pedido mínimo conferido no servidor.
- Telemetria (pedido criado, pago, confirmado) e a linha do pedido no painel admin.
- Decidir a taxa do pedido da loja (item 8.1): com a regra de hoje, um pedido de R$ 110 paga
  R$ 25 de taxa mais R$ 3,67 da transferência, e não os R$ 3 do protótipo.

## 7. Fora desta versão

Cobrança de verdade (etapa 3 está só mapeada), agenda, endereço com CEP, foto por item,
telemetria e a taxa real do pedido (item 8.1).

## 8. Em aberto (decisão do Rafael)

1. **Taxa do pedido da loja.** O protótipo mostra R$ 3 por pedido, pago pelo cliente. A regra
  vigente de taxas da ArqDoor é 5% com piso de R$ 25 e teto de R$ 1.500. Num pedido de
  R$ 110, a regra vigente dá R$ 25. O código deixa o valor isolado em `js/plataforma.js` até a
  decisão.
2. **Onde a loja mora** (rota do site ou página separada) e o endereço público
   (`arqdoor.com/loja/<apelido>` é proposta).
3. **Item editado depois de publicar:** sai do link até a nova aprovação (proposta) ou fica com
   a última versão aprovada.
4. **Conferência por extenso do preço** quando houver risco de zero a mais (o CPO pede decisão
   de faixa com dado, que ainda não há).
