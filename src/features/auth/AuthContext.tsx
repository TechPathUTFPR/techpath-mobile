import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { setUnauthorizedHandler } from '../../services/api';
import { Session, SessionUser, getUserKey, restoreSession, signOut as clearSession } from '../../services/session';

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  /** Chave dos dados locais do usuário (id). null quando deslogado. */
  userKey: string | null;
  /** true quando a sessão foi restaurada sem conseguir falar com o servidor. */
  offline: boolean;
  /** Chamado depois de login/cadastro/edição de perfil bem-sucedidos. */
  setSession: (session: Session) => void;
  signOut: () => Promise<void>;
  /** Tenta revalidar a sessão no servidor (ex.: botão "tentar de novo" offline). */
  retry: () => Promise<void>;
};

const Ctx = createContext<AuthContextValue | null>(null);

/**
 * Fonte ÚNICA do estado de autenticação (SCRUM-55/56).
 *  - Ao abrir o app, restaura a sessão salva (token no SecureStore) e valida em GET /users/me.
 *  - Qualquer 401 do backend encerra a sessão (token expirado/revogado).
 *  - O guard de rotas em app/_layout.tsx usa `status` para liberar ou bloquear telas.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [offline, setOffline] = useState(false);
  const expiredNotice = useRef(false);

  const restore = useCallback(async () => {
    const result = await restoreSession().catch(() => ({ status: 'signedOut' as const }));
    if (result.status === 'signedIn') {
      setUser(result.session.user);
      setOffline(result.offline);
      setStatus('signedIn');
    } else {
      setUser(null);
      setOffline(false);
      setStatus('signedOut');
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  const signOut = useCallback(async () => {
    await clearSession().catch(() => undefined);
    setUser(null);
    setOffline(false);
    setStatus('signedOut');
  }, []);

  // 401 em qualquer chamada autenticada → sessão expirada.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!expiredNotice.current) {
        expiredNotice.current = true;
        Alert.alert('Sessão expirada', 'Por segurança, entre novamente.', [
          { text: 'OK', onPress: () => (expiredNotice.current = false) },
        ]);
      }
      signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const setSession = useCallback((session: Session) => {
    setUser(session.user);
    setOffline(false);
    setStatus('signedIn');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      userKey: status === 'signedIn' && user ? getUserKey({ user }) : null,
      offline,
      setSession,
      signOut,
      retry: restore,
    }),
    [status, user, offline, setSession, signOut, restore],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return ctx;
}
