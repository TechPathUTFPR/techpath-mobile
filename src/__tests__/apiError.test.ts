import { describe, expect, it } from 'vitest';
import { ApiError, errorFromResponse, friendlyMessage, isOfflineError, kindFromStatus, serverMessage } from '../services/apiError';

describe('apiError', () => {
  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [400, 'invalid'],
    [422, 'invalid'],
    [429, 'rate_limited'],
    [503, 'unavailable'],
    [500, 'server'],
  ])('status %i vira %s', (status, kind) => {
    expect(kindFromStatus(status)).toBe(kind);
  });

  it('usa a mensagem do NestJS (string ou lista)', () => {
    expect(serverMessage({ message: 'E-mail já cadastrado' })).toBe('E-mail já cadastrado');
    expect(serverMessage({ message: ['a', 1, 'b'] })).toBe('a; b');
    expect(serverMessage('x')).toBeNull();
  });

  it('não mostra texto técnico de erro 500', () => {
    const e = errorFromResponse(500, { message: 'PrismaClientKnownRequestError at line 42' });
    expect(e.message).not.toMatch(/Prisma/);
    expect(errorFromResponse(409, { message: 'E-mail já cadastrado' }).message).toBe('E-mail já cadastrado');
  });

  it('friendlyMessage e isOfflineError', () => {
    expect(friendlyMessage(new Error('boom'), 'fallback')).toBe('fallback');
    expect(friendlyMessage(new ApiError('network', 'sem rede'))).toBe('sem rede');
    expect(isOfflineError(new ApiError('network', 'x'))).toBe(true);
    expect(isOfflineError(new ApiError('server', 'x'))).toBe(false);
  });
});
