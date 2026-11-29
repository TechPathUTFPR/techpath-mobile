# PRD — TechPath Mobile (SCRUM-66)

Revisado em 28/11/2026 para a entrega final. As mudanças em relação ao plano das etapas 1 e 2 estão em
"Mudanças desde o plano inicial", no fim.

## Problema

Estudantes e profissionais de TI têm dificuldade em saber qual área (Desenvolvimento, UX/UI, Qualidade, DevOps,
Dados, Produto) combina com seu perfil. O resultado são estudos pouco direcionados e decisões de carreira sem base.

## Público

- Estudantes de cursos de TI (graduação e técnico) em busca de orientação.
- Profissionais em transição de carreira dentro de TI.

## Objetivo

Em poucos minutos, a pessoa responde um questionário, vê o ranking de afinidade das 6 áreas com justificativa e sai
com uma trilha de estudos concreta, que pode ser adaptada ao seu objetivo e ao tempo disponível.

## Requisitos funcionais

| # | Requisito | Tela(s) |
| --- | --- | --- |
| RF01 | Criar conta com e-mail e senha (mínimo 8 caracteres) | Criar Conta |
| RF02 | Entrar com e-mail e senha; manter a sessão ao fechar o app; sair | Login, Perfil |
| RF03 | Bloquear todas as telas internas para quem não está autenticado | Todas |
| RF04 | Responder 30 afirmações em escala de 5 pontos, em ordem embaralhada por avaliação | Questionário |
| RF05 | Salvar cada resposta no servidor e retomar a avaliação de onde parou, em qualquer aparelho | Questionário, Landing, Home |
| RF06 | Calcular o resultado **no servidor** (afinidade por área, perfil híbrido, em descoberta, respostas uniformes) | Resultado |
| RF07 | Exibir o ranking completo com justificativa por área | Resultado Completo |
| RF08 | Listar o histórico de avaliações, abrir, favoritar e excluir | Histórico |
| RF09 | Exibir a trilha padrão da área com etapas, conteúdo e prática | Visão Geral, Conteúdo da Etapa |
| RF10 | Marcar etapas como concluídas e ver o progresso atualizado em todo o app | Etapa Concluída, Home, Minhas Trilhas |
| RF11 | Favoritar trilhas e filtrar por Todos, Favoritos e Recentes | Minhas Trilhas |
| RF12 | Gerar, regenerar e excluir uma trilha personalizada por IA a partir do resultado e de um objetivo em texto livre | Trilha com IA |
| RF13 | Quando a IA falhar ou responder fora do formato, explicar o motivo e oferecer a trilha padrão | Trilha com IA |
| RF14 | Buscar livros da área e de cada etapa numa API pública, com carregamento, vazio e erro | Livros recomendados |
| RF15 | Tirar ou escolher uma foto de perfil, tratando a permissão negada | Perfil |
| RF16 | Editar nome, e-mail e senha (com senha atual) no servidor | Editar Cadastro |
| RF17 | Excluir a própria conta e todos os dados no servidor | Perfil |
| RF18 | Mostrar os dados salvos quando estiver sem internet, com aviso | Home, Histórico, Trilhas |

## Requisitos não funcionais

- Expo SDK 58 rodando no Expo Go; TypeScript.
- Nenhuma chave de API no app nem no repositório (RNF01).
- O app nunca recebe área nem peso das perguntas (RN05 da especificação do questionário).
- Respostas de erro claras em português; nenhum botão sem função.
- Regras de negócio puras com testes automatizados e CI.

## Escopo

**Dentro:** os itens RF01–RF18, com o backend próprio (NestJS + PostgreSQL) e o Gemini chamado pelo backend.

**Fora (e por quê):**

| Item | Motivo |
| --- | --- |
| Login com Google | Exige OAuth configurado no backend; o botão do protótipo foi retirado para não ficar sem função |
| Redefinir senha por e-mail | Exige envio de e-mail com token; a tela existe e avisa que o recurso não está disponível |
| Questionário adaptativo e painel administrativo no app | O painel é do projeto web; o app usa o questionário v1 fixo |
| Relatório em PDF por e-mail | Previsto para o web; fora do app |
| Recomendação de vagas, gamificação, idiomas | Fora do MVP (one page spec) |

## Protótipos

Os protótipos das telas estão no Figma do grupo e foram entregues na etapa 1. As medidas usadas no código estão em
`src/theme/screens.ts`. **Pendente do grupo:** exportar as telas do Figma (PNG) para `docs/prototipos/` e colocar o link
do Figma aqui, para que o repositório contenha os protótipos.

## Mudanças desde o plano inicial

| Antes | Agora | Por quê |
| --- | --- | --- |
| Login simulado por padrão | Login real (JWT) sempre | Requisito de autenticação real; o simulado não protegia nada |
| Cálculo do resultado e banco de perguntas no app | Só no servidor | Especificação (RN05, RN10): o app não pode saber o peso das respostas |
| Avaliações e histórico só no aparelho | No PostgreSQL, com cache local | Persistência remota e retomada em outro aparelho |
| Trilhas de exemplo | Trilhas padrão com conteúdo real por área + trilha por IA | Funcionalidade de IA útil no fluxo |
| Editar Cadastro só no aparelho | `PATCH /users/me` | CRUD remoto |
| Sem favoritos | Favoritos em avaliações e trilhas | Filtro "Favoritos" deixou de ser um placeholder |
| API externa: vagas (Remotive) | Livros (Open Library) | Ver [ADR-003](adr/ADR-003-api-externa-open-library.md) |
