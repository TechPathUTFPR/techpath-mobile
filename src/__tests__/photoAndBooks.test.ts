import { describe, expect, it } from 'vitest';
import { MAX_PHOTO_BASE64_LENGTH, decidePermission, permissionMessage, toDataUri } from '../features/profile/photoRules';
import { buildSearchUrl, parseBooks } from '../features/resources/openLibrary';
import { ApiError } from '../services/apiError';

describe('foto de perfil: permissão negada', () => {
  it('decide o que fazer em cada caso', () => {
    expect(decidePermission({ granted: true, canAskAgain: true })).toBe('granted');
    expect(decidePermission({ granted: false, canAskAgain: true })).toBe('ask_again');
    expect(decidePermission({ granted: false, canAskAgain: false })).toBe('open_settings');
  });

  it('mensagens explicam e mantêm o app utilizável', () => {
    expect(permissionMessage('camera', 'open_settings')).toMatch(/configurações/);
    expect(permissionMessage('library', 'ask_again')).toMatch(/avatar padrão/);
  });

  it('toDataUri recusa vazio e foto grande demais', () => {
    expect(toDataUri('abc')).toBe('data:image/jpeg;base64,abc');
    expect(toDataUri('')).toBeNull();
    expect(toDataUri('a'.repeat(MAX_PHOTO_BASE64_LENGTH + 1))).toBeNull();
  });
});

describe('Open Library (API externa)', () => {
  it('converte, remove duplicados e itens sem título', () => {
    const books = parseBooks({
      docs: [
        { key: '/works/OL1W', title: ' Clean Code ', author_name: ['Robert Martin'], first_publish_year: 2008, cover_i: 99 },
        { key: '/works/OL1W', title: 'Clean Code' },
        { key: '/works/OL2W', title: '' },
        { title: 'sem chave' },
        { key: '/works/OL3W', title: 'Sem autor' },
      ],
    });
    expect(books).toHaveLength(2);
    expect(books[0]).toMatchObject({
      title: 'Clean Code',
      authors: 'Robert Martin',
      year: 2008,
      coverUrl: 'https://covers.openlibrary.org/b/id/99-M.jpg',
      url: 'https://openlibrary.org/works/OL1W',
    });
    expect(books[1].authors).toBe('Autor desconhecido');
  });

  it('formato inesperado vira ApiError (a tela mostra erro + tentar de novo)', () => {
    expect(() => parseBooks({ resultado: [] })).toThrow(ApiError);
    expect(() => parseBooks(null)).toThrow(ApiError);
  });

  it('monta a URL de busca codificada', () => {
    const url = new URL(buildSearchUrl('  user experience design ', 5));
    expect(url.searchParams.get('q')).toBe('user experience design');
    expect(url.searchParams.get('limit')).toBe('5');
  });
});
