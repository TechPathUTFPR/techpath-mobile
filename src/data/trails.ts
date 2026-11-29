import { TrailDef, TrailStepDef } from '../features/trail/types';
import { AREAS } from './areas';

/**
 * CATÁLOGO DE TRILHAS PADRÃO (uma por área).
 * É a trilha recomendada pela área principal do resultado e o FALLBACK OFFLINE da
 * trilha personalizada por IA: se a IA falhar ou estiver sem rede, o usuário segue esta.
 * Ids de trilha e de etapa são estáveis (o progresso é guardado por eles).
 */

type StepInput = Omit<TrailStepDef, 'id'>;

const CONTENT: Record<string, StepInput[]> = {
  DEV: [
    {
      title: 'Lógica de programação',
      description: 'A base para escrever qualquer programa.',
      whyImportant: 'Toda linguagem usa as mesmas ideias: variáveis, decisões e repetições. Dominar a lógica faz as próximas etapas ficarem muito mais fáceis.',
      topics: ['Variáveis e tipos de dados', 'Condicionais (if/else)', 'Laços de repetição', 'Funções', 'Resolver exercícios pequenos todos os dias'],
      practice: 'Resolva 10 exercícios curtos (ex.: calculadora de média, tabuada, par ou ímpar) em uma linguagem como JavaScript ou Python.',
      searchTerms: ['programming logic', 'algorithms for beginners'],
      weeks: 3,
    },
    {
      title: 'Uma linguagem a fundo',
      description: 'Escolha JavaScript/TypeScript ou Python e vá além do básico.',
      whyImportant: 'Conhecer bem uma linguagem permite construir projetos completos e aprender outras com rapidez.',
      topics: ['Estruturas de dados (listas, objetos/dicionários)', 'Tratamento de erros', 'Módulos e pacotes', 'Leitura de documentação'],
      practice: 'Crie um programa de linha de comando que gerencie uma lista de tarefas salva em arquivo.',
      searchTerms: ['javascript', 'python programming'],
      weeks: 4,
    },
    {
      title: 'Git e GitHub',
      description: 'Versionar código e colaborar com outras pessoas.',
      whyImportant: 'Todo time de software usa controle de versão. É também onde fica o seu portfólio.',
      topics: ['commit, branch e merge', 'Pull requests e revisão de código', 'Resolução de conflitos', 'README bem escrito'],
      practice: 'Publique o projeto da etapa anterior no GitHub com um README explicando como rodar.',
      searchTerms: ['git version control'],
      weeks: 1,
    },
    {
      title: 'Web: front-end e back-end',
      description: 'Como sites e APIs funcionam por dentro.',
      whyImportant: 'A maioria das vagas de entrada envolve aplicações web e APIs HTTP.',
      topics: ['HTML, CSS e o DOM', 'HTTP, rotas e JSON', 'Uma API simples (Node/Express ou NestJS)', 'Banco de dados relacional e SQL básico'],
      practice: 'Construa uma API de tarefas com cadastro, listagem, edição e exclusão, e uma página que consuma essa API.',
      searchTerms: ['web development', 'rest api'],
      weeks: 5,
    },
    {
      title: 'Projeto de portfólio',
      description: 'Um projeto completo para mostrar em entrevistas.',
      whyImportant: 'Projetos reais mostram o que você sabe fazer melhor do que qualquer certificado.',
      topics: ['Escopo pequeno e bem definido', 'Testes automatizados básicos', 'Deploy gratuito', 'Apresentar o projeto em 2 minutos'],
      practice: 'Escolha um problema do seu dia a dia, resolva com um app web ou mobile e publique online.',
      searchTerms: ['software projects portfolio'],
      weeks: 4,
    },
  ],
  UX: [
    {
      title: 'Fundamentos de UX',
      description: 'O que é experiência do usuário e por que ela importa.',
      whyImportant: 'UX é resolver o problema certo para as pessoas certas antes de desenhar telas.',
      topics: ['Usabilidade e as 10 heurísticas de Nielsen', 'Design centrado no usuário', 'Jornada do usuário', 'Acessibilidade básica'],
      practice: 'Avalie um app que você usa todo dia com as 10 heurísticas e anote 5 problemas.',
      searchTerms: ['user experience', 'usability heuristics'],
      weeks: 2,
    },
    {
      title: 'Pesquisa com usuários',
      description: 'Descobrir o que as pessoas precisam de verdade.',
      whyImportant: 'Decisões baseadas em pesquisa evitam construir algo que ninguém usa.',
      topics: ['Entrevistas', 'Personas e mapas de empatia', 'Questionários', 'Síntese de descobertas'],
      practice: 'Entreviste 3 colegas sobre como escolhem o que estudar e monte uma persona.',
      searchTerms: ['user research methods'],
      weeks: 2,
    },
    {
      title: 'Arquitetura de informação e wireframes',
      description: 'Organizar conteúdo e desenhar a estrutura das telas.',
      whyImportant: 'Uma boa estrutura deixa o produto fácil de navegar antes mesmo da parte visual.',
      topics: ['Card sorting', 'Fluxos de navegação', 'Wireframes de baixa fidelidade', 'Hierarquia de conteúdo'],
      practice: 'Desenhe no papel os wireframes de 4 telas de um app de receitas.',
      searchTerms: ['information architecture', 'wireframing'],
      weeks: 2,
    },
    {
      title: 'UI e Figma',
      description: 'Interface visual e protótipos navegáveis.',
      whyImportant: 'O Figma é a ferramenta padrão do mercado e o protótipo é como o time valida a ideia.',
      topics: ['Grid, espaçamento e tipografia', 'Cores e contraste', 'Componentes e auto layout', 'Protótipo navegável'],
      practice: 'Transforme os wireframes da etapa anterior em um protótipo navegável no Figma.',
      searchTerms: ['user interface design', 'figma'],
      weeks: 3,
    },
    {
      title: 'Teste de usabilidade e portfólio',
      description: 'Validar com pessoas reais e contar a história do projeto.',
      whyImportant: 'Recrutadores querem ver o processo: problema, pesquisa, decisões e resultado.',
      topics: ['Roteiro de teste', 'Métricas simples (sucesso, tempo, erros)', 'Iteração', 'Estudo de caso'],
      practice: 'Teste seu protótipo com 5 pessoas, ajuste e escreva um estudo de caso de uma página.',
      searchTerms: ['usability testing', 'ux portfolio'],
      weeks: 3,
    },
  ],
  QA: [
    {
      title: 'Fundamentos de teste de software',
      description: 'Por que testar e o que é qualidade.',
      whyImportant: 'Entender os princípios evita testar "no escuro" e ajuda a encontrar os defeitos que importam.',
      topics: ['Erro, defeito e falha', 'Níveis de teste (unidade, integração, sistema)', 'Tipos de teste (funcional, não funcional)', 'Os 7 princípios do teste'],
      practice: 'Escolha um formulário de cadastro de um site e liste 15 casos de teste para ele.',
      searchTerms: ['software testing fundamentals', 'ISTQB'],
      weeks: 2,
    },
    {
      title: 'Casos de teste e técnicas',
      description: 'Planejar testes que cobrem o que é importante.',
      whyImportant: 'Técnicas como partição e valor-limite encontram muitos defeitos com poucos testes.',
      topics: ['Partição de equivalência', 'Análise de valor-limite', 'Tabela de decisão', 'Escrita de casos e relatórios de bug'],
      practice: 'Aplique valor-limite no campo "idade" (0 a 120) e registre os bugs encontrados em um app de exemplo.',
      searchTerms: ['test design techniques'],
      weeks: 2,
    },
    {
      title: 'Testes de API',
      description: 'Testar o back-end sem depender da tela.',
      whyImportant: 'Grande parte das regras de negócio está nas APIs; testá-las é rápido e confiável.',
      topics: ['HTTP, status e JSON', 'Postman ou Insomnia', 'Asserções e coleções', 'Testes de erro (400, 401, 404)'],
      practice: 'Monte uma coleção no Postman para uma API pública com 10 requisições e asserções.',
      searchTerms: ['api testing'],
      weeks: 2,
    },
    {
      title: 'Automação de testes',
      description: 'Deixar o computador repetir os testes por você.',
      whyImportant: 'Testes automatizados rodam a cada mudança e evitam que bugs antigos voltem.',
      topics: ['Testes unitários (Jest/Vitest)', 'Testes de interface (Playwright ou Cypress)', 'Page Objects', 'Boas práticas de dados de teste'],
      practice: 'Automatize o fluxo de login de um site de demonstração com Playwright.',
      searchTerms: ['test automation', 'selenium'],
      weeks: 4,
    },
    {
      title: 'Qualidade contínua',
      description: 'Testes no dia a dia do time.',
      whyImportant: 'QA moderno participa desde o refinamento até o deploy, não só no fim.',
      topics: ['Testes no pipeline de CI', 'BDD e critérios de aceite', 'Testes exploratórios', 'Métricas de qualidade'],
      practice: 'Configure um GitHub Actions que rode seus testes automatizados a cada push.',
      searchTerms: ['continuous testing', 'behavior driven development'],
      weeks: 2,
    },
  ],
  DSO: [
    {
      title: 'Linux e terminal',
      description: 'O ambiente onde a maioria dos servidores roda.',
      whyImportant: 'Quase toda infraestrutura usa Linux; o terminal é a ferramenta principal da área.',
      topics: ['Navegação e arquivos', 'Permissões e usuários', 'Processos e serviços', 'Scripts em Bash'],
      practice: 'Escreva um script Bash que faça backup de uma pasta com data no nome.',
      searchTerms: ['linux command line', 'bash scripting'],
      weeks: 3,
    },
    {
      title: 'Redes e nuvem',
      description: 'Como as aplicações se comunicam e onde ficam hospedadas.',
      whyImportant: 'Sem entender redes e nuvem não dá para publicar nem proteger um sistema.',
      topics: ['IP, DNS, portas e HTTP/HTTPS', 'Modelos de nuvem (IaaS, PaaS, SaaS)', 'Máquinas virtuais', 'Custos e regiões'],
      practice: 'Publique uma página simples em uma máquina virtual gratuita e configure um domínio.',
      searchTerms: ['computer networking', 'cloud computing'],
      weeks: 3,
    },
    {
      title: 'Containers com Docker',
      description: 'Empacotar aplicações para rodarem igual em qualquer lugar.',
      whyImportant: 'Containers são o padrão para desenvolver e publicar sistemas hoje.',
      topics: ['Imagens e containers', 'Dockerfile', 'Volumes e redes', 'Docker Compose'],
      practice: 'Coloque uma API e um banco PostgreSQL para rodar com um docker-compose.yml.',
      searchTerms: ['docker containers'],
      weeks: 2,
    },
    {
      title: 'CI/CD e automação',
      description: 'O caminho automático do código até a produção.',
      whyImportant: 'Automatizar build, testes e deploy reduz erros e acelera entregas.',
      topics: ['Pipelines no GitHub Actions', 'Build e testes automáticos', 'Deploy automatizado', 'Infraestrutura como código (noções de Terraform)'],
      practice: 'Crie um pipeline que rode os testes e publique a imagem Docker a cada merge.',
      searchTerms: ['continuous integration', 'infrastructure as code'],
      weeks: 3,
    },
    {
      title: 'Segurança e observabilidade',
      description: 'Proteger e monitorar o sistema em produção.',
      whyImportant: 'O "Sec" de DevSecOps: segurança precisa estar em todas as etapas, e problemas precisam ser vistos rápido.',
      topics: ['OWASP Top 10', 'Gestão de segredos (nunca no repositório)', 'Logs, métricas e alertas', 'Backups e recuperação'],
      practice: 'Adicione verificação de dependências vulneráveis ao seu pipeline e configure um alerta simples.',
      searchTerms: ['devsecops', 'owasp'],
      weeks: 3,
    },
  ],
  DAD: [
    {
      title: 'Planilhas e estatística básica',
      description: 'Organizar dados e tirar as primeiras conclusões.',
      whyImportant: 'Planilhas ainda são a ferramenta de dados mais usada nas empresas.',
      topics: ['Fórmulas e tabelas dinâmicas', 'Média, mediana e desvio padrão', 'Limpeza de dados', 'Gráficos adequados'],
      practice: 'Baixe um conjunto de dados público (ex.: IBGE) e responda 3 perguntas com tabela dinâmica.',
      searchTerms: ['statistics for beginners', 'excel data analysis'],
      weeks: 2,
    },
    {
      title: 'SQL',
      description: 'Consultar bancos de dados diretamente.',
      whyImportant: 'Quase toda vaga de dados pede SQL: é como você acessa os dados da empresa.',
      topics: ['SELECT, WHERE e ORDER BY', 'JOIN entre tabelas', 'GROUP BY e agregações', 'Subconsultas'],
      practice: 'Resolva 20 exercícios de SQL em uma plataforma gratuita.',
      searchTerms: ['sql'],
      weeks: 3,
    },
    {
      title: 'Python para dados',
      description: 'Automatizar análises com código.',
      whyImportant: 'Python com pandas resolve em minutos o que levaria horas em planilhas.',
      topics: ['pandas: leitura e filtros', 'Agrupamentos e junções', 'Tratamento de valores ausentes', 'Notebooks'],
      practice: 'Refaça a análise da etapa 1 em um notebook com pandas.',
      searchTerms: ['python data analysis', 'pandas'],
      weeks: 4,
    },
    {
      title: 'Visualização e storytelling',
      description: 'Transformar números em decisões.',
      whyImportant: 'Uma análise só gera valor quando alguém entende e age a partir dela.',
      topics: ['Escolha do gráfico certo', 'Dashboards (Power BI ou Looker Studio)', 'Narrativa com dados', 'Erros comuns em gráficos'],
      practice: 'Monte um dashboard com 4 indicadores e apresente as conclusões em 3 minutos.',
      searchTerms: ['data visualization', 'storytelling with data'],
      weeks: 2,
    },
    {
      title: 'Introdução a IA e aprendizado de máquina',
      description: 'O próximo passo depois da análise.',
      whyImportant: 'Modelos preditivos e IA generativa estão cada vez mais presentes no trabalho com dados.',
      topics: ['Regressão e classificação', 'Treino e teste', 'Métricas de avaliação', 'Ética e vieses'],
      practice: 'Treine um modelo simples (scikit-learn) para prever um valor do seu conjunto de dados.',
      searchTerms: ['machine learning', 'artificial intelligence'],
      weeks: 4,
    },
  ],
  PRD: [
    {
      title: 'O papel de produto',
      description: 'O que faz quem gerencia um produto digital.',
      whyImportant: 'Produto decide o que construir e por quê — entender o papel ajuda a escolher onde atuar.',
      topics: ['Product Manager x Product Owner', 'Ciclo de vida do produto', 'Visão e estratégia', 'Métricas de sucesso'],
      practice: 'Escreva a visão de um app que você usa: para quem é, que problema resolve e como mede sucesso.',
      searchTerms: ['product management'],
      weeks: 2,
    },
    {
      title: 'Descoberta de produto',
      description: 'Encontrar o problema certo antes da solução.',
      whyImportant: 'A maioria das funcionalidades não é usada; descoberta reduz esse desperdício.',
      topics: ['Entrevistas com clientes', 'Hipóteses e experimentos', 'Proposta de valor', 'MVP'],
      practice: 'Defina 3 hipóteses para uma ideia de produto e como testaria cada uma em uma semana.',
      searchTerms: ['product discovery', 'lean startup'],
      weeks: 2,
    },
    {
      title: 'Ágil e Scrum na prática',
      description: 'Trabalhar em ciclos curtos com o time.',
      whyImportant: 'É o modo de trabalho da maioria dos times de software.',
      topics: ['Scrum: papéis, eventos e artefatos', 'Kanban', 'Histórias de usuário e critérios de aceite', 'Refinamento do backlog'],
      practice: 'Escreva 5 histórias de usuário com critérios de aceite para o TechPath.',
      searchTerms: ['scrum', 'agile'],
      weeks: 2,
    },
    {
      title: 'Priorização e roadmap',
      description: 'Dizer "não" com critério.',
      whyImportant: 'Os recursos são limitados; priorizar bem é o que mais gera resultado.',
      topics: ['RICE e MoSCoW', 'Roadmap baseado em resultados', 'Comunicação com stakeholders', 'Trade-offs técnicos'],
      practice: 'Priorize 10 ideias de funcionalidade usando RICE e monte um roadmap de 3 meses.',
      searchTerms: ['product roadmap', 'prioritization'],
      weeks: 2,
    },
    {
      title: 'Métricas e dados de produto',
      description: 'Saber se o produto está funcionando.',
      whyImportant: 'Sem métricas, decisões de produto viram opinião.',
      topics: ['Funil e métricas AARRR', 'Retenção e engajamento', 'Testes A/B', 'Noções de SQL para PMs'],
      practice: 'Defina a métrica principal de um produto e 3 métricas de apoio, com como seriam medidas.',
      searchTerms: ['product metrics', 'a/b testing'],
      weeks: 2,
    },
  ],
};

function buildTrail(code: string): TrailDef {
  const area = AREAS.find((a) => a.code === code)!;
  const id = `trilha-${code.toLowerCase()}`;
  return {
    id,
    areaCode: code,
    name: `Trilha ${area.name}`,
    areaName: area.name,
    source: 'catalog',
    steps: (CONTENT[code] ?? []).map((step, i) => ({ ...step, id: `${id}-e${i + 1}` })),
  };
}

export const TRAILS: TrailDef[] = AREAS.map((a) => buildTrail(a.code));

export const getTrail = (id: string | undefined | null): TrailDef | null =>
  (id ? TRAILS.find((t) => t.id === id) : undefined) ?? null;

/** Trilha recomendada para uma área (código). */
export const trailForArea = (areaCode: string | undefined | null): TrailDef | null =>
  (areaCode ? TRAILS.find((t) => t.areaCode === areaCode) : undefined) ?? null;

/** Confere o catálogo (ids únicos etc.). Vazio = ok. */
export function validateTrails(trails: TrailDef[]): string[] {
  const issues: string[] = [];
  const trailIds = new Set<string>();
  trails.forEach((t) => {
    if (!t.id.trim()) issues.push('Trilha sem id.');
    if (trailIds.has(t.id)) issues.push(`Trilha ${t.id}: id repetido.`);
    trailIds.add(t.id);
    const stepIds = new Set<string>();
    t.steps.forEach((s) => {
      if (!s.id.trim()) issues.push(`Trilha ${t.id}: etapa sem id.`);
      if (stepIds.has(s.id)) issues.push(`Trilha ${t.id}: etapa ${s.id} com id repetido.`);
      stepIds.add(s.id);
      if (!s.title.trim()) issues.push(`Trilha ${t.id}, etapa ${s.id}: sem título.`);
    });
  });
  return issues;
}
