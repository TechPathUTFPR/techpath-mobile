# ADR-004 — IA generativa: Gemini chamado pelo backend, com saída estruturada e fallback

**Status:** aceita · **Contexto:** SCRUM-58, SCRUM-59

## Contexto

A funcionalidade de IA precisa ser útil dentro do fluxo e continuar utilizável quando a API falhar ou responder
fora do formato. Nenhuma chave pode ir para o repositório nem para o app.

## O que a IA faz

Gera uma **trilha de estudos personalizada** a partir do resultado real da pessoa (percentuais das 6 áreas, perfil
híbrido ou em descoberta), de um **objetivo em texto livre**, do nível e das horas por semana. Isso não se faz com
código convencional: o texto livre ("estágio em 6 meses, já sei HTML") muda o plano inteiro.

## Alternativas consideradas

1. **Chamar o Gemini direto do app** com `EXPO_PUBLIC_GEMINI_KEY`. Descartada: variáveis `EXPO_PUBLIC_*` vão dentro
   do app, e qualquer um extrairia a chave.
2. **Chatbot de carreira.** Descartado: a disciplina diz que um chatbot genérico não conta, e ele não usaria o resultado.
3. **Gemini pelo backend, com JSON validado** (escolhida).

## Decisão

- `POST /avaliacoes/:id/trilha-ia` (backend) monta o prompt com o resultado salvo no banco. A chave fica só em
  `GEMINI_API_KEY`. O objetivo do usuário vai no prompt marcado como **dado**, não como instrução.
- Pede `responseMimeType: application/json` com `responseSchema`. Mesmo assim, `parseTrilhaIa` valida tudo
  (3 a 8 etapas, semanas de 1 a 12, campos obrigatórios). Se vier fora do formato, faz **uma nova tentativa** e
  depois responde 502.
- A IA **não gera links**, só termos de busca. Os links reais vêm da Open Library.
- Modelo padrão `gemini-3.8-flash` (o `gemini-2.5-flash` passou a responder 404 para novos usuários em 11/2026).
  Em 429/500/503, tempo esgotado ou falha de rede, o backend repete o modelo uma vez. Se continuar falhando, ou
  em 404, tenta os modelos de `GEMINI_FALLBACK_MODELS`. Cada chamada tem até `GEMINI_TIMEOUT_MS` (padrão 45 s) e
  tudo cabe em `GEMINI_TOTAL_BUDGET_MS` (padrão 80 s), porque o app espera no máximo 100 s.
- Erros mapeados: sem chave → 503, cota/rede → 503, formato → 502, gerações seguidas → 429 (15 s).
  O app mostra o motivo e sempre oferece a **trilha padrão**.
- A trilha gerada é salva no servidor (`trilhas_ia`) e copiada no aparelho, então abre offline.

## Consequências

- (+) Chave protegida, comportamento previsível e testado (schema, prompt e parse têm testes unitários).
- (+) A pessoa nunca fica sem trilha.
- (−) Cada geração leva alguns segundos e depende da cota gratuita do Gemini.
- (−) O texto gerado não é revisado por humanos, por isso a tela identifica que é "Personalizada por IA".
