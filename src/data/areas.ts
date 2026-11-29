/**
 * Áreas avaliadas (somente dados PÚBLICOS: código, nome e descrição).
 * O banco de perguntas, as áreas de cada pergunta e os pesos ficam SÓ no backend
 * (RN05/RN10) — o app não sabe qual resposta favorece qual área.
 */
export type AreaInfo = { code: string; name: string; description: string };

export const AREAS: AreaInfo[] = [
  {
    code: 'DEV',
    name: 'Desenvolvimento de Software',
    description: 'Constrói sistemas, sites e aplicativos escrevendo código e resolvendo problemas com lógica.',
  },
  {
    code: 'UX',
    name: 'UX/UI Design',
    description: 'Projeta a experiência e a interface, garantindo que produtos sejam fáceis e agradáveis de usar.',
  },
  {
    code: 'QA',
    name: 'Qualidade de Software (QA)',
    description: 'Garante que o software funcione corretamente, planejando e executando testes e encontrando falhas.',
  },
  {
    code: 'DSO',
    name: 'DevSecOps',
    description: 'Automatiza, mantém e protege a infraestrutura, os servidores e o caminho do código até a produção.',
  },
  {
    code: 'DAD',
    name: 'Análise de Dados',
    description: 'Coleta, organiza e interpreta dados para gerar informações que apoiam decisões.',
  },
  {
    code: 'PRD',
    name: 'Gestão de Produto',
    description:
      'Define o que será construído e por quê, prioriza demandas e faz a ponte entre negócio, usuários e time técnico.',
  },
];

export const areaByCode = (code: string | null | undefined) => AREAS.find((a) => a.code === code) ?? null;

/** Termo padrão de busca de livros (Open Library) por área. */
export const AREA_SEARCH_TERMS: Record<string, string> = {
  DEV: 'programming',
  UX: 'user experience design',
  QA: 'software testing',
  DSO: 'devops',
  DAD: 'data analysis',
  PRD: 'product management',
};
