# ADR-001 — Modelagem dos dados: relacional, com cópia das respostas e ordem sorteada

**Status:** aceita (revisada em 28/11/2026) · **Contexto:** SCRUM-60, SCRUM-63

## Contexto

Uma avaliação tem 30 perguntas sorteadas em ordem própria, pode ser interrompida e retomada em outro aparelho, e o
resultado precisa continuar igual mesmo que os pesos das perguntas mudem depois. O usuário também precisa ver o
histórico e excluir avaliações.

## Alternativas consideradas

1. **Firestore (NoSQL):** um documento por avaliação com as respostas dentro.
   Simples de começar e sugerido pela disciplina. Porém o cálculo precisaria rodar no servidor (Cloud Functions,
   que exigem plano pago) para não expor os pesos, e garantir "uma avaliação em andamento por usuário" exigiria
   transações manuais.
2. **Guardar tudo no aparelho** (AsyncStorage), como na etapa 2. Não atende persistência remota, não permite retomar
   em outro aparelho e obriga o app a conhecer os pesos.
3. **PostgreSQL relacional com tabelas normalizadas** (escolhida).

## Decisão

PostgreSQL via Prisma, no backend NestJS que o grupo já tinha. Diagrama completo em
`techpath-backend/docs/modelagem-banco.md`. Pontos principais:

- `avaliacao_perguntas` guarda a **ordem sorteada** de cada avaliação (chave `avaliacao_id + pergunta_id`, ordem única).
- `respostas` tem `UNIQUE (avaliacao_id, pergunta_id)`, de modo que responder de novo atualiza a resposta. Ela também
  **copia** `valor`, `peso` e `area_id` no momento da resposta.
- `resultado_area` grava o ranking calculado uma única vez, na finalização.
- Índice único parcial garante **no máximo uma avaliação em andamento** por usuário.
- `ON DELETE CASCADE` de usuário → avaliações → respostas, resultados e trilha de IA.

## Consequências

- (+) Integridade garantida pelo banco (unicidade, chaves estrangeiras, cascata), e não só pelo código.
- (+) O histórico é confiável: mudar um peso não altera resultados antigos.
- (+) O app nunca vê área nem peso.
- (−) O grupo mantém um servidor e um banco (deploy, variáveis), e a disciplina não dá suporte a isso.
- (−) Uma migração de esquema com perda de dados foi necessária uma vez (`db push --accept-data-loss`), porque as
  tabelas antigas do questionário tinham outro formato.
- Dados que só importam ao aparelho (progresso de etapas, favoritos, foto) ficam no AsyncStorage, separados por usuário.
