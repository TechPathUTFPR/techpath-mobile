# TechPath Mobile

App do **TechPath** em React Native + Expo: um questionário de 30 afirmações indica a área de TI que mais combina
com você (Desenvolvimento, UX/UI, QA, DevOps, Dados ou Produto) e monta uma trilha de estudos, que pode ser
personalizada por IA.

- **Backend:** [techpath-backend](https://github.com/TechPathUTFPR/techpath-backend) (NestJS + PostgreSQL). O app não funciona sem ele.
- **Como usar o app:** [docs/TUTORIAL.md](docs/TUTORIAL.md)
- **Requisitos e decisões:** [docs/PRD.md](docs/PRD.md) · [docs/adr/](docs/adr/) · modelagem do banco e regras de acesso em `techpath-backend/docs/`
- **Diário de uso de IA:** [docs/DIARIO_IA.md](docs/DIARIO_IA.md) (continua o `Diário de Bordo.pdf`)

## O que o app faz

| Requisito da disciplina | Onde está |
| --- | --- |
| Expo + Expo Go (SDK 58) | `package.json` com versões fixadas |
| 5+ telas além de login/cadastro | 18 telas em `app/` (Home, Questionário, Resultado, Histórico, Trilhas, Trilha com IA, Livros, Perfil…) |
| Autenticação com sessão persistente e telas privadas protegidas | `POST /users/login` (JWT), token no SecureStore, `Stack.Protected` em `app/_layout.tsx` |
| Persistência remota + local, CRUD na interface | Avaliações no PostgreSQL via API (criar, ler, responder, excluir), editar e excluir a conta; cache local, progresso, favoritos e foto no AsyncStorage |
| API externa com carregamento e erro | Open Library (livros por área e por etapa) em `app/resources.tsx` |
| Recurso nativo com permissão negada tratada | Câmera/galeria para a foto de perfil (`src/features/profile/useProfilePhoto.ts`) |
| Funcionalidade com LLM útil e tolerante a falhas | Trilha de estudos personalizada pelo Gemini (`app/ai-trail.tsx`), com a trilha padrão como alternativa |
| Nenhuma chave versionada | A chave do Gemini fica só no servidor (`GEMINI_API_KEY`); o app só tem a URL da API |

## Pré-requisitos

- **Node.js 20 ou 22** (LTS) e npm.
- App **Expo Go** atualizado no celular (Play Store / App Store). O projeto usa o **SDK 58**.
- Celular e computador na **mesma rede Wi-Fi**.
- O **backend rodando** (próxima seção).

## 1. Subir o backend

No repositório `techpath-backend` (detalhes no README dele):

```bash
cp .env.example .env          # ajuste JWT_SECRET; GEMINI_API_KEY é opcional
docker compose up --build     # API em http://localhost:3000 + PostgreSQL
```

Sem Docker: `npm install`, um PostgreSQL local com a `DATABASE_URL` do `.env`, `npm run db:setup` e `npm run start:dev`.
As 30 perguntas, as 6 áreas e as 5 opções são criadas automaticamente quando a API sobe.

> Sem `GEMINI_API_KEY` tudo funciona, menos a geração de trilha por IA: o app mostra o aviso e oferece a trilha padrão.

## 2. Rodar o app

Dentro desta pasta (`techpath-mobile`):

```bash
npm install
cp .env.example .env.local
```

Edite `.env.local` e coloque em `EXPO_PUBLIC_API_URL` o endereço do backend **visto pelo celular**:

| Onde o app roda | Valor |
| --- | --- |
| Celular físico com Expo Go | `http://IP-DO-COMPUTADOR:3000` (ex.: `http://192.168.0.15:3000`) |
| Emulador Android | `http://10.0.2.2:3000` |
| Simulador iOS | `http://localhost:3000` |

Não sabe o IP? Rode `npm start`: o terminal mostra `exp://192.168.0.15:8081`, e o IP é o mesmo.

```bash
npm start
```

Leia o QR code (Android: pelo Expo Go; iPhone: pela câmera). Sempre que mudar o `.env.local`, rode `npm start` de novo
(ele já limpa o cache). Se a rede bloquear a conexão (comum em faculdade), use `npm run start:tunnel`: o túnel serve só
para o app, e o celular ainda precisa alcançar o backend pelo IP.

## Variáveis de ambiente (`.env.local`)

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | sim | URL do techpath-backend |
| `EXPO_PUBLIC_TERMS_URL` | não | Página de Termos de Uso (vazia → o app avisa que não está disponível) |
| `EXPO_PUBLIC_PRIVACY_URL` | não | Página de Política de Privacidade |

Variáveis `EXPO_PUBLIC_*` vão dentro do app e qualquer pessoa pode lê-las, por isso **nenhum segredo** fica aqui.
O `.env.local` não é versionado (`.gitignore`).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Servidor do Expo (limpa o cache) |
| `npm run start:tunnel` | Mesmo, via túnel |
| `npm run android` / `npm run ios` | Abre no emulador/simulador |
| `npm run typecheck` | Checagem de tipos (TypeScript) |
| `npm test` | Testes automatizados das regras puras (Vitest) |
| `npm run doctor` | Diagnóstico de dependências do Expo |

Os mesmos `typecheck` e `test` rodam no GitHub Actions a cada push/PR (`.github/workflows/ci.yml`).

## Estrutura

```
app/                      telas (Expo Router; cada arquivo é uma rota)
  _layout.tsx             provedores + guarda de rotas (públicas x privadas)
src/
  components/             componentes visuais reutilizáveis
  features/auth/          sessão (AuthContext)
  features/assessment/    questionário, resultado e histórico (API + cache local)
  features/trail/         trilhas, progresso, favoritos e trilha de IA
  features/resources/     API externa (Open Library)
  features/profile/       foto de perfil (câmera/galeria)
  services/               cliente HTTP, erros, sessão, token
  data/                   áreas e trilhas padrão
  __tests__/              testes (Vitest)
docs/                     tutorial, PRD, ADRs, diário de IA, roteiro da apresentação
```

## Problemas comuns

| Sintoma | Solução |
| --- | --- |
| "Project is incompatible with this version of Expo Go" | Atualize o Expo Go na loja |
| "Não foi possível conectar ao servidor" | Confira o IP no `.env.local`; abra `http://IP:3000/questionario/opcoes` no navegador do celular (deve responder 401, sinal de que chegou); libere a porta 3000 no firewall; rode `npm start` de novo |
| "O endereço da API não está configurado" | Falta o `.env.local` ou o `EXPO_PUBLIC_API_URL` |
| "A IA está indisponível" ao gerar trilha | O backend está sem `GEMINI_API_KEY` ou a cota acabou: use a trilha padrão |
| "Unable to resolve module X" | `npm install` e `npm start` |
| Banco antigo dá erro ao subir o backend | Veja o aviso "Atualizando um banco criado com o schema antigo" no README do backend (`prisma db push --accept-data-loss` uma vez) |
