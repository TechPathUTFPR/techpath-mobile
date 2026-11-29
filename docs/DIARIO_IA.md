# Diário de bordo de uso de IA — semestre 2026/2 (SCRUM-65)

Este arquivo **continua** o `Diário de Bordo.pdf` (registros 01 a 08, de 26/10 a 29/10/2026, sobre as telas da
etapa 2) e cobre a etapa final. Ferramenta usada: **Claude** (assistente de código da Anthropic), com acesso aos
repositórios do grupo, aos PDFs da disciplina e da especificação do PO, e ao print do Jira.

Regras que o grupo impôs à IA durante todo o semestre:

- Não apresentar simulação como real.
- Não inventar dados.
- Reaproveitar o que já existe.
- Explicar toda dependência adicionada.
- **Nunca fazer push nem abrir PR**: a IA entrega o código e o grupo testa e faz o commit.

## Correção de um registro anterior

O PDF diz que a etapa 2 teve "centenas de linhas de teste automatizado" e, no registro 08, "117 casos de teste da
lógica pura". **Esses testes rodaram no ambiente da IA, mas não foram entregues no repositório**: o
`techpath-mobile` não tinha nenhum arquivo de teste, nem Vitest no `package.json`. A afirmação induzia ao erro.
Agora há **50 testes** em `src/__tests__/`, que rodam com `npm test` e no GitHub Actions (SCRUM-68).

## Registro 09 — Etapa final: o que foi pedido (28/11/2026)

**Pedido:** concluir todas as tarefas "App Mobile" do Jira atribuídas ao integrante (SCRUM-55 a SCRUM-70), atender
aos requisitos da etapa 3 e entregar o código completo para teste antes de qualquer commit.

**Análise feita pela IA:**

- O login era simulado por padrão.
- Avaliações, histórico e cálculo ficavam só no aparelho, e o app tinha o banco de perguntas com os pesos.
  Isso contraria a especificação do PO: RN05 diz que o app não recebe área nem peso, e RN10 diz que o cálculo é no
  servidor.
- O backend guardava usuários em memória.
- Não havia API externa, recurso nativo nem IA.

## Registro 10 — Backend: avaliações, perfil e IA

**O que veio:**

- Schema Prisma reescrito conforme a especificação, com seed automático das 30 perguntas.
- Rotas `/avaliacoes` (iniciar/retomar, responder, finalizar, resultado, histórico, excluir).
- `PATCH`/`DELETE /users/me`.
- Rota `/avaliacoes/:id/trilha-ia` com o Gemini.
- 67 testes unitários e 17 e2e.

**Aceito:** reaproveitar o motor de cálculo `calculateProfile` que o grupo já tinha, em vez de escrever outro.

**Recusado ou alterado pelo grupo/IA:**

- **A IA gerar links de cursos.** Era a ideia inicial para a trilha. Foi recusada porque LLMs costumam inventar URLs
  que não existem, e um link quebrado dentro da trilha é pior que nenhum. Decisão: a IA devolve só **termos de
  busca**, e o prompt proíbe URLs. Os links reais vêm da Open Library.
- **Chave do Gemini no app** (`EXPO_PUBLIC_GEMINI_KEY`). É o caminho mais curto, mas a chave ficaria exposta dentro
  do app. Foi recusado, e a chamada ficou no servidor ([ADR-004](adr/ADR-004-ia-no-servidor.md)).
- **Senha atual errada devolvendo 401.** O app trata 401 como "sessão expirada" e deslogaria a pessoa. Mudou para 400.
- **Senha mínima de 6 caracteres** no backend antigo. Foi alinhada com o app, para 8.

**Verificação:** testes unitários e e2e com um PostgreSQL local, mais um script que percorre o fluxo inteiro pela API.

## Registro 11 — App: autenticação, avaliação remota e CRUD

**O que veio:**

- Login real (o simulado foi removido).
- Guarda central de rotas com `Stack.Protected`.
- Sessão no SecureStore validada no servidor.
- Avaliação, resultado e histórico pela API, com cache local para uso offline.
- Editar Cadastro remoto, excluir avaliação e excluir conta.

**Decisões:**

- **Remover o cálculo e o banco de perguntas do app**, em vez de mantê-los como reserva offline. Mantê-los
  continuaria expondo os pesos e poderia divergir do servidor. Offline, o app mostra os resultados já salvos.
- **Guarda única de rotas no layout**, em vez de checar a sessão em cada tela, que seria mais fácil de esquecer.

## Registro 12 — API externa, câmera e trilha com IA

**O que veio:**

- Busca de livros na Open Library.
- Foto de perfil por câmera ou galeria (`expo-image-picker`), com tratamento de permissão negada e opção
  "Abrir configurações".
- Tela **Trilha com IA**: objetivo em texto livre, nível e horas, geração e regeneração, erro tipado e alternativa
  da trilha padrão.

**Recusado:**

- **Remotive (vagas) como API externa.** A IA sugeriu e a integração foi testada, mas a API gratuita passou a devolver
  só cerca de 16 vagas atrasadas, ignorava o filtro de área e limitava o uso a poucas chamadas por dia. Foi trocada
  pela Open Library ([ADR-003](adr/ADR-003-api-externa-open-library.md)).
- **Geolocalização ou notificações** como recurso nativo. Não teriam função real no fluxo. A câmera para a foto
  de perfil sim.
- **Enviar a foto para o servidor.** Exigiria armazenamento de arquivos no backend. A foto fica só no aparelho,
  e isso está documentado.

**Dependência nova:** `expo-image-picker` (câmera e galeria), na versão compatível com o SDK 58.

## Registro 13 — Qualidade, testes e documentação

**O que veio:**

- Zero erros de TypeScript. A IA trocou `addListener('beforeRemove')` pelo `usePreventRemove` do Expo Router e
  tipou as refs com `TextInputInstance`.
- Favoritos de trilha: o filtro "Favoritos" deixou de ser um placeholder.
- Remoção do botão "Continuar com o Google", que não fazia nada.
- 50 testes com Vitest e CI no GitHub Actions, no app e no backend.
- README e `.env.example` refeitos para subir a partir de um clone limpo.
- Este diário, PRD, 4 ADRs, tutorial, modelagem do banco e regras de acesso.

**Dependência nova:** `vitest` (somente desenvolvimento).

## Registro 14 — Modelo do Gemini descontinuado (29/11/2026)

**O que aconteceu:** no primeiro teste com chave real, a geração falhou com HTTP 404. A API informou que o
`gemini-2.5-flash`, o modelo padrão que a IA tinha escolhido, não aceita mais novos usuários. O modelo que veio
substituí-lo (`gemini-3.8-flash`) funcionou, mas logo depois deu 503 por alta demanda.

**O que foi feito:** o modelo padrão passou a ser o `gemini-3.8-flash`. O backend agora repete uma vez em caso de
sobrecarga e pode trocar para modelos reserva (`GEMINI_FALLBACK_MODELS`), registrando qual modelo gerou cada trilha.
Ganhou 5 testes novos.

**Lição:** o nome do modelo é configuração e muda com o tempo. Ter deixado a trilha padrão como alternativa
desde o início fez o app continuar utilizável durante a falha.

> **Para o grupo completar:** acrescente aqui os casos em que **vocês** recusaram sugestões da IA durante o semestre
> (o professor valoriza isso). Exemplos já registrados acima: links gerados pela LLM, chave no app, Remotive.

## Limitações conhecidas (transparência)

- A IA **não executou o app em um celular**. Ela verificou com checagem de tipos, testes, geração do bundle Android
  (`expo export`) e o fluxo completo da API contra um PostgreSQL local. O grupo precisa testar no Expo Go antes da
  apresentação.
- A geração real com o Gemini **não foi chamada** pela IA, porque não havia chave no ambiente. Foram testados o
  prompt, o schema, a validação, a nova tentativa e todos os caminhos de erro. Com a chave configurada no servidor,
  o grupo deve gerar ao menos uma trilha antes da apresentação.
- Redefinir senha continua sem fluxo de e-mail, e a tela avisa isso.
- Progresso das etapas, favoritos e foto ficam só no aparelho.
