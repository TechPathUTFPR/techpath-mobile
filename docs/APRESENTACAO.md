# Roteiro da apresentação e checklist do Moodle (SCRUM-69)

Apresentação: **terça, 01/12/2026**, 10 minutos, ao vivo. Entrega no Moodle: **segunda, 30/11/2026, até 23h59**.
Lembre que **qualquer integrante pode ser questionado sobre qualquer parte**: todos devem ler os ADRs e o tutorial.

## Antes da aula (no dia anterior)

- [ ] Backend no ar, com `GEMINI_API_KEY` configurada no servidor, e banco atualizado
      (`npx prisma db push --accept-data-loss` uma vez, se o banco for do esquema antigo).
- [ ] Gerar uma trilha com IA de teste para confirmar a chave e a cota.
- [ ] Celular com Expo Go atualizado, já com a conta de demonstração criada e **uma avaliação concluída**
      (30 perguntas levam tempo; ao vivo, mostre só algumas e use a já concluída).
- [ ] Plano B de rede: hotspot do celular e `npm run start:tunnel`. Também deixe um vídeo curto gravado do fluxo,
      para o caso de a rede cair.
- [ ] Deixar uma permissão de câmera **negada** em outro aparelho (ou negar ao vivo) para mostrar o tratamento.

## Roteiro (10 min)

| Tempo | Quem | O que mostrar |
| --- | --- | --- |
| 0:00–1:00 | PO | Problema, público e o que o app entrega (PRD) |
| 1:00–2:00 | — | **Autenticação:** login, fechar e reabrir o app (sessão persiste), sair e tentar voltar (bloqueado) |
| 2:00–3:30 | — | **Questionário:** algumas perguntas; "Próxima" bloqueada sem resposta; sair e retomar de onde parou (salvo no servidor) |
| 3:30–4:30 | — | **Resultado** e **Resultado completo** (cálculo no servidor; o app não conhece os pesos) |
| 4:30–6:30 | — | **IA:** Trilha com IA com um objetivo em texto livre → trilha gerada. Mostrar o **fallback**: desligar o Wi-Fi e tentar gerar (mensagem + trilha padrão) |
| 6:30–7:30 | — | **API externa:** Livros da área / de uma etapa (carregamento, erro sem internet, tentar de novo) |
| 7:30–8:30 | — | **CRUD + nativo:** favoritar e excluir avaliação no Histórico; editar cadastro; foto pela câmera e permissão negada |
| 8:30–10:00 | DevOps/arquitetura | Banco (diagrama ER), regras de acesso, chave só no servidor, testes e CI, diário de IA com o que foi **recusado** |

## Perguntas prováveis (tenha a resposta)

- **Onde está a chave do Gemini?** Só na variável `GEMINI_API_KEY` do servidor. O app chama a nossa API. (ADR-004)
- **E se a IA responder errado?** O JSON é validado. Se vier fora do formato, há uma nova tentativa, depois erro 502,
  e o app oferece a trilha padrão.
- **Como uma tela privada é protegida?** Pela guarda única com `Stack.Protected` no `app/_layout.tsx`, e 401 encerra a sessão.
- **Por que não Firebase?** Já existia o backend NestJS do web: uma base de usuários e o cálculo num lugar só. (ADR-002)
- **Por que copiar o peso na resposta?** Para o histórico não mudar se um peso mudar depois. (ADR-001)
- **Por que Open Library e não vagas?** A Remotive degradou e as outras exigem chave. (ADR-003)
- **O que a IA sugeriu e vocês recusaram?** Links gerados pela LLM, chave no app e Remotive, além do cálculo, que saiu do app. (DIARIO_IA.md)

## Checklist de entrega no Moodle (30/11, até 23h59)

- [ ] Link dos repositórios atualizados: `techpath-mobile` e `techpath-backend` (commits do grupo).
- [ ] App sobe a partir de um **clone limpo** seguindo só o README (testar numa máquina de outro integrante).
- [ ] Banco funcional + variáveis documentadas: README do backend e do app, `.env.example` sem segredos.
- [ ] Autenticação com telas privadas protegidas.
- [ ] Regras de acesso: `techpath-backend/docs/regras-de-acesso.md`.
- [ ] Modelagem do banco: `techpath-backend/docs/modelagem-banco.md`.
- [ ] Funcionalidade de IA com fallback (ADR-004 + demonstração).
- [ ] Tutorial de uso: `docs/TUTORIAL.md`.
- [ ] Diário de bordo do semestre: `Diário de Bordo.pdf` + `docs/DIARIO_IA.md`.
- [ ] PRD e ADRs revisados: `docs/PRD.md` e `docs/adr/`.
- [ ] Protótipos no repositório: exportar o Figma para `docs/prototipos/` e colocar o link no PRD.
- [ ] Conferir que **nenhuma chave** foi commitada: `git grep -n "AIza"` deve voltar vazio.
