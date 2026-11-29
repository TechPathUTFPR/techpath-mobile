import { ApiError } from '../../services/apiError';

/**
 * API EXTERNA (SCRUM-62): Open Library Search API — pública, gratuita, sem chave.
 * Docs: https://openlibrary.org/dev/docs/api/search
 * Usada para sugerir livros da área do resultado e dos temas das etapas da trilha.
 */
const BASE = 'https://openlibrary.org';
const TIMEOUT_MS = 12000;

export type Book = {
  id: string;
  title: string;
  authors: string;
  year: number | null;
  coverUrl: string | null;
  url: string;
};

type RawDoc = {
  key?: unknown;
  title?: unknown;
  author_name?: unknown;
  first_publish_year?: unknown;
  cover_i?: unknown;
};

/** Converte a resposta da API em livros; ignora itens sem chave ou título. Pura (testada). */
export function parseBooks(data: unknown): Book[] {
  const docs = (data as { docs?: unknown } | null)?.docs;
  if (!Array.isArray(docs)) throw new ApiError('server', 'A biblioteca respondeu em um formato inesperado.');
  const seen = new Set<string>();
  return (docs as RawDoc[])
    .filter((d) => typeof d.key === 'string' && typeof d.title === 'string' && d.title.trim())
    .filter((d) => {
      const key = d.key as string;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((d) => {
      const key = d.key as string;
      const authors = Array.isArray(d.author_name)
        ? d.author_name.filter((a): a is string => typeof a === 'string').slice(0, 2).join(', ')
        : '';
      return {
        id: key,
        title: (d.title as string).trim(),
        authors: authors || 'Autor desconhecido',
        year: typeof d.first_publish_year === 'number' ? d.first_publish_year : null,
        coverUrl: typeof d.cover_i === 'number' ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        url: `${BASE}${key}`,
      };
    });
}

export function buildSearchUrl(query: string, limit = 20): string {
  const params = new URLSearchParams({
    q: query.trim(),
    limit: String(limit),
    fields: 'key,title,author_name,first_publish_year,cover_i',
  });
  return `${BASE}/search.json?${params.toString()}`;
}

export async function searchBooks(query: string, signal?: AbortSignal): Promise<Book[]> {
  if (!query.trim()) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());
  let response: Response;
  try {
    response = await fetch(buildSearchUrl(query), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch {
    if (signal?.aborted) throw new ApiError('network', 'Busca cancelada.');
    throw new ApiError('network', 'Não foi possível acessar a biblioteca (Open Library). Verifique sua conexão.');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new ApiError(
      response.status === 429 ? 'rate_limited' : 'unavailable',
      response.status === 429
        ? 'Muitas buscas seguidas. Aguarde alguns segundos.'
        : 'A biblioteca (Open Library) está indisponível agora. Tente de novo mais tarde.',
      response.status,
    );
  }
  return parseBooks(await response.json().catch(() => null));
}
