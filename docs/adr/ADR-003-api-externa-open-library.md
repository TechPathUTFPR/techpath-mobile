# ADR-003 — API externa: Open Library (livros) em vez de vagas de emprego

**Status:** aceita · **Contexto:** SCRUM-62

## Contexto

A disciplina exige consumir ao menos uma API externa, com carregamento e tratamento de erro. A ideia inicial era
mostrar vagas da área recomendada.

## Alternativas consideradas

1. **Remotive (vagas remotas).** Testada em 11/2026: a API gratuita passou a devolver só cerca de 16 vagas
   atrasadas, ignora os filtros de categoria e limita o uso a poucas chamadas por dia. O resultado seria uma lista
   quase sempre igual e fora da área.
2. **Adzuna / Jooble (vagas).** Exigem chave de API. A chave teria de ir para o backend, com cadastro e cota,
   e as vagas são de outros países.
3. **YouTube Data API (vídeos).** Exige chave e tem cota diária.
4. **Open Library Search API (livros)** (escolhida). Pública, gratuita, sem chave, com filtros por termo.

## Decisão

- `src/features/resources/openLibrary.ts` busca `https://openlibrary.org/search.json` com timeout de 12 s.
- A tela **Livros recomendados** abre a partir do resultado (termo da área) e das etapas da trilha (termos da etapa,
  inclusive os sugeridos pela IA).
- Estados tratados: carregando, erro com **Tentar de novo**, lista vazia, e resposta fora do formato (vira erro, não quebra).
- A conversão da resposta (`parseBooks`) é pura e testada.

## Consequências

- (+) Nenhuma chave nova para proteger, e funciona na máquina de quem avalia.
- (+) Complementa a trilha: cada etapa tem leituras reais.
- (−) Livros não mostram o mercado de trabalho. Vagas ficam como evolução, via backend com chave.
- (−) A Open Library tem mais títulos em inglês, por isso os termos de busca das áreas estão em inglês.
