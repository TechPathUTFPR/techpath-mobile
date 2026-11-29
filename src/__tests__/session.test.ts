import { describe, expect, it } from 'vitest';
import { isTokenExpired, isUserToken, userKeyOf } from '../services/sessionRules';
import { decodeJwtPayload } from '../utils/jwt';

const b64url = (obj: unknown) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const token = (payload: unknown) => `${b64url({ alg: 'HS256' })}.${b64url(payload)}.assinatura`;

describe('jwt / sessão', () => {
  it('decodifica payload com acentos e rejeita lixo', () => {
    expect(decodeJwtPayload(token({ sub: 'u1', name: 'João' }))).toEqual({ sub: 'u1', name: 'João' });
    expect(decodeJwtPayload('nada')).toBeNull();
    expect(decodeJwtPayload('a.!!!.c')).toBeNull();
  });

  it('isTokenExpired considera a margem de 30s', () => {
    const now = 1_000_000_000_000;
    expect(isTokenExpired(token({ exp: now / 1000 + 3600 }), now)).toBe(false);
    expect(isTokenExpired(token({ exp: now / 1000 + 10 }), now)).toBe(true);
    expect(isTokenExpired(token({ sub: 'u' }), now)).toBe(false);
  });

  it('só aceita token de usuário', () => {
    expect(isUserToken(token({ sub: 'u1', role: 'user' }))).toBe(true);
    expect(isUserToken(token({ sub: 'adm', role: 'admin' }))).toBe(false);
    expect(isUserToken('invalido')).toBe(false);
  });

  it('userKeyOf usa id, senão e-mail normalizado', () => {
    expect(userKeyOf({ id: 'abc', email: 'X@Y.com' })).toBe('abc');
    expect(userKeyOf({ email: ' X@Y.com ' })).toBe('x@y.com');
    expect(userKeyOf(null)).toBe('sem-usuario');
  });
});
