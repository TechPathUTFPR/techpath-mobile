# Tutorial de uso do TechPath (SCRUM-64)

Este roteiro mostra o app inteiro em uns 10 minutos. Antes, suba o backend e o app conforme o [README](../README.md).

## 1. Criar a conta e entrar

1. O app abre no **Login**. Toque em **Criar conta**.
2. Informe e-mail, senha (mínimo de **8 caracteres**) e a confirmação. Toque em **Criar conta**.
   - E-mail já usado → mensagem do servidor. Senhas diferentes → "As senhas não coincidem."
3. Você entra direto. **Feche e reabra o app:** continua logado (a sessão fica salva no aparelho por 7 dias).
4. Tente abrir uma tela privada sem estar logado (por exemplo, após **Sair**): o app sempre volta ao Login.

## 2. Fazer a avaliação

1. Primeira vez: **Landing** → **Começar** → **Como Funciona** → **Começar minha Avaliação**.
2. São **30 afirmações** em ordem embaralhada, cada uma com 5 opções, de "Nunca é verdade" a "Sempre é verdade".
   - **Próxima** só avança depois de escolher uma opção. Ao tocar sem escolher, o app explica o motivo.
   - Cada resposta é **salva no servidor** quando você avança.
3. **Retomar:** responda algumas, toque em **Sair** (o app pede confirmação). Volte depois, mesmo em outro celular
   com a mesma conta: a avaliação continua da primeira pergunta sem resposta, na mesma ordem.
4. Na 30ª pergunta o botão vira **Concluir**. O servidor calcula o resultado.

## 3. Ver o resultado

- **Resultado:** a área principal e o percentual de afinidade. Avisos aparecem para perfil híbrido (duas ou mais
  áreas muito próximas), perfil em descoberta (tudo baixo) e respostas uniformes.
- **Ver resultado completo:** as 6 áreas em barras, com a justificativa de cada uma.
- **Livros recomendados da área:** abre a busca de livros (próxima seção).

## 4. Livros recomendados (API externa)

- Abre já pesquisando a área do resultado na **Open Library** (biblioteca pública e gratuita).
- Mostra carregamento enquanto busca. **Sem internet ou API fora do ar:** mensagem de erro + **Tentar de novo**.
  Sem resultados: aviso de lista vazia.
- Toque em um livro para abrir a página dele no navegador. Também dá para pesquisar outro termo.

## 5. Trilha de estudos

1. Em **Resultado**, toque em **Ver minha trilha de estudos**: a trilha padrão da área, com 5 etapas.
2. Abra uma etapa: conteúdo, "Pratique" e chips **Livros sobre o tema** (abrem a busca com aquele termo).
3. **Marcar como concluído** → tela **Etapa Concluída**. O percentual se atualiza na Home, em Minhas Trilhas e na
   Visão Geral ao mesmo tempo.
4. **Minhas Trilhas** (pelo Perfil): filtros Todos, Favoritos e Recentes. Toque em **☆ Favoritar** em uma trilha
   e veja-a no filtro **Favoritos**.

## 6. Trilha personalizada com IA (Gemini)

1. Na Home, toque em **Trilha com IA** (ou em "Personalize esta trilha com IA" na Visão Geral da trilha).
2. Escreva seu objetivo em texto livre (opcional), por exemplo: *"quero um estágio em front-end em 6 meses, já sei
   um pouco de HTML"*. Escolha o nível e as horas por semana.
3. **Gerar minha trilha com IA.** Em alguns segundos, o servidor pede ao Gemini um plano baseado no **seu resultado**
   (percentuais das 6 áreas) e no seu objetivo. A trilha aparece com etapas, semanas, tópicos, prática e termos de
   busca, e passa a valer no lugar da trilha padrão dessa área.
4. Ela fica salva no servidor e no aparelho, então abre mesmo sem internet. Pode **Gerar nova trilha com IA**
   (o app confirma, porque o progresso dessa trilha recomeça) ou **Excluir trilha da IA** (volta para a padrão).
5. **Se a IA falhar** (sem internet, servidor sem chave, cota esgotada ou resposta fora do formato): aparece o
   motivo e o botão para seguir a **trilha padrão**. O app nunca fica travado esperando a IA.

## 7. Histórico (CRUD)

- **Histórico de Resultados** (pelo Perfil): todas as avaliações concluídas, vindas do servidor.
- Toque em um cartão para abrir aquele resultado. **☆ Favoritar** marca a avaliação. **Excluir** apaga a avaliação
  no servidor, depois de confirmar.
- Puxe a lista para baixo para atualizar. Sem internet, mostra o que está salvo no aparelho, com um aviso.

## 8. Perfil

- Acesse pelo ícone de perfil no topo da Home ou tocando na saudação **"Olá, …!"**.
- **Foto:** toque no lápis → **Tirar foto** ou **Escolher da galeria** (ou **Remover foto**).
  - **Negue a permissão** para ver o tratamento: o app explica que a foto precisa do acesso, mantém o avatar padrão
    e, se o sistema não perguntar mais, oferece **Abrir configurações**.
- **Editar Cadastro:** muda nome e e-mail no servidor. Para trocar a senha, preencha a nova senha, a confirmação e a
  **senha atual**. Sair com alterações não salvas pede confirmação.
- **Sair:** encerra a sessão. **Excluir minha conta:** apaga a conta e todas as avaliações no servidor (pede confirmação).
- Se a sessão expirar, a próxima ação mostra "Sessão expirada" e volta ao Login.
