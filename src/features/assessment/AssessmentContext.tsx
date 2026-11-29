import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, friendlyMessage, isOfflineError } from '../../services/apiError';
import { useAuth } from '../auth/AuthContext';
import { assessmentApi } from './assessmentApi';
import {
  answersFromAvaliacao,
  pendingAnswers,
  stateFromAvaliacao,
  toAssessmentResult,
  toHistoryItem,
  toggleFavorite as toggleFavoriteList,
} from './apiMapping';
import { asyncKeyValueStorage } from './asyncStorage';
import {
  AdvanceOutcome,
  AssessmentState,
  goBack as goBackState,
  initialState,
  selectOption,
  tryAdvance,
} from './logic';
import { UserCache, emptyCache, loadUserCache, removeFromCache, saveUserCache } from './storage';
import { Answers, ApiOption, AssessmentResult, HistoryItem } from './types';

export type NextOutcome = AdvanceOutcome | 'error';

type AssessmentContextValue = {
  /** Dados do usuário carregados (servidor ou cache). */
  ready: boolean;
  /** Erro ao carregar do servidor (pode haver dados do cache mesmo assim). */
  loadError: string | null;
  /** true = mostrando dados do cache porque o servidor não respondeu. */
  offline: boolean;
  /** Estado da avaliação em andamento (o que a tela do questionário exibe). */
  state: AssessmentState;
  /** Há uma avaliação em andamento no servidor ("Continuar de onde parei"). */
  hasInProgress: boolean;
  /** Avaliações concluídas, da mais antiga para a mais recente. */
  history: HistoryItem[];
  /** Resultado em exibição (recém-calculado ou aberto do histórico). */
  result: AssessmentResult | null;
  /** Salvando resposta / finalizando. */
  saving: boolean;
  /** Recarrega histórico e avaliação em andamento do servidor. */
  refresh: () => Promise<void>;
  /** POST /avaliacoes: inicia ou retoma a avaliação (RN07). Lança ApiError. */
  begin: () => Promise<void>;
  select: (optionId: string) => void;
  /** Salva a resposta atual (PUT) e avança; na última, finaliza (POST /finalizar). */
  goNext: () => Promise<{ outcome: NextOutcome; error?: string }>;
  goBack: () => void;
  /** Abre o resultado de uma avaliação do histórico (cache → servidor). */
  openHistoryResult: (id: string) => Promise<{ ok: boolean; error?: string }>;
  /** DELETE /avaliacoes/:id. */
  deleteAssessment: (id: string) => Promise<{ ok: boolean; error?: string }>;
  /** Favoritar/desfavoritar (só neste aparelho). */
  toggleFavorite: (id: string) => Promise<void>;
};

const Ctx = createContext<AssessmentContextValue | null>(null);

/**
 * Questionário, resultado e histórico com PERSISTÊNCIA REMOTA (SCRUM-60):
 * tudo vem da API /avaliacoes do backend — o cálculo é só no servidor (RN10).
 * Um cache local por usuário (AsyncStorage) permite abrir histórico e resultados
 * sem conexão; favoritos existem só no aparelho.
 *
 * Carrega sozinho quando o usuário entra e limpa a memória quando ele sai.
 */
export function AssessmentProvider({ children }: { children: ReactNode }) {
  const { status, userKey } = useAuth();

  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [state, setState] = useState<AssessmentState>(initialState());
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [cache, setCache] = useState<UserCache>(emptyCache());
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [saving, setSaving] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const savedAnswersRef = useRef<Answers>({});
  const assessmentIdRef = useRef<string | null>(null);
  const optionsRef = useRef<ApiOption[] | null>(null);
  const cacheRef = useRef<UserCache>(cache);
  const userKeyRef = useRef<string | null>(null);
  const savingRef = useRef(false);

  const writeCache = useCallback((next: UserCache) => {
    cacheRef.current = next;
    setCache(next);
    const key = userKeyRef.current;
    if (key) saveUserCache(asyncKeyValueStorage, key, next).catch(() => undefined);
  }, []);

  const applyInProgress = useCallback((avaliacao: Parameters<typeof stateFromAvaliacao>[0] | null) => {
    if (!avaliacao || !optionsRef.current) {
      assessmentIdRef.current = null;
      setAssessmentId(null);
      savedAnswersRef.current = {};
      return;
    }
    const core = stateFromAvaliacao(avaliacao, optionsRef.current);
    savedAnswersRef.current = answersFromAvaliacao(avaliacao);
    assessmentIdRef.current = avaliacao.id;
    setAssessmentId(avaliacao.id);
    stateRef.current = core;
    setState(core);
  }, []);

  /** Busca histórico + avaliação em andamento no servidor; em falha, mantém o cache. */
  const sync = useCallback(async () => {
    const key = userKeyRef.current;
    if (!key) return;
    try {
      const [history, current, options] = await Promise.all([
        assessmentApi.history(),
        assessmentApi.inProgress(),
        optionsRef.current ? Promise.resolve(optionsRef.current) : assessmentApi.options(),
      ]);
      if (userKeyRef.current !== key) return; // trocou de usuário no meio
      optionsRef.current = options;
      applyInProgress(current.avaliacao);
      // remove do cache resultados de avaliações que não existem mais
      const ids = new Set(history.map((h) => h.id));
      const results = Object.fromEntries(Object.entries(cacheRef.current.results).filter(([id]) => ids.has(id)));
      writeCache({ ...cacheRef.current, history, results, syncedAt: new Date().toISOString() });
      setLoadError(null);
      setOffline(false);
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthorized') return; // AuthProvider cuida
      setLoadError(friendlyMessage(error, 'Não foi possível carregar seus dados.'));
      setOffline(isOfflineError(error));
    }
  }, [applyInProgress, writeCache]);

  // Entrou: carrega cache e sincroniza. Saiu: limpa tudo da memória.
  useEffect(() => {
    if (status !== 'signedIn' || !userKey) {
      userKeyRef.current = null;
      optionsRef.current = null;
      assessmentIdRef.current = null;
      savedAnswersRef.current = {};
      cacheRef.current = emptyCache();
      setCache(emptyCache());
      setAssessmentId(null);
      setState(initialState());
      setResult(null);
      setLoadError(null);
      setOffline(false);
      setReady(false);
      return;
    }
    let active = true;
    userKeyRef.current = userKey;
    setReady(false);
    (async () => {
      const local = await loadUserCache(asyncKeyValueStorage, userKey).catch(() => emptyCache());
      if (!active) return;
      cacheRef.current = local;
      setCache(local);
      await sync();
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [status, userKey, sync]);

  const refresh = useCallback(async () => {
    setReady(false);
    await sync();
    setReady(true);
  }, [sync]);

  const begin = useCallback(async () => {
    setResult(null);
    if (!optionsRef.current) optionsRef.current = await assessmentApi.options();
    const avaliacao = await assessmentApi.start();
    applyInProgress(avaliacao);
  }, [applyInProgress]);

  const select = useCallback((optionId: string) => {
    const next = selectOption(stateRef.current, optionId);
    if (next !== stateRef.current) {
      stateRef.current = next;
      setState(next);
    }
  }, []);

  const goBack = useCallback(() => {
    const next = goBackState(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const goNext = useCallback(async (): Promise<{ outcome: NextOutcome; error?: string }> => {
    if (savingRef.current) return { outcome: 'blocked' };
    const id = assessmentIdRef.current;
    const { state: next, outcome } = tryAdvance(stateRef.current);
    if (outcome === 'blocked' || !id) return { outcome: 'blocked' };

    savingRef.current = true;
    setSaving(true);
    try {
      // "Próxima" salva a resposta da pergunta atual (RN06); RN03: reenviar substitui.
      const current = stateRef.current.questions[stateRef.current.index];
      const toSave = pendingAnswers(stateRef.current.answers, savedAnswersRef.current, current ? [current.id] : []);
      if (toSave.length > 0) {
        await assessmentApi.saveAnswers(id, toSave);
        toSave.forEach((r) => {
          savedAnswersRef.current = { ...savedAnswersRef.current, [String(r.perguntaId)]: [String(r.opcaoId)] };
        });
      }

      if (outcome === 'advanced') {
        stateRef.current = next;
        setState(next);
        return { outcome };
      }

      // Última pergunta: envia o que faltar e finaliza (o backend valida 100% e calcula).
      const missing = pendingAnswers(stateRef.current.answers, savedAnswersRef.current);
      if (missing.length > 0) await assessmentApi.saveAnswers(id, missing);
      const api = await assessmentApi.finalize(id);
      const finished = toAssessmentResult(api);
      setResult(finished);
      stateRef.current = next;
      setState(next);
      assessmentIdRef.current = null;
      setAssessmentId(null);
      savedAnswersRef.current = {};
      writeCache({
        ...cacheRef.current,
        results: { ...cacheRef.current.results, [finished.id]: finished },
        history: [
          {
            id: api.avaliacaoId,
            concluidaEm: api.concluidaEm,
            perfilHibrido: api.perfilHibrido,
            areasPrincipais: api.ranking
              .filter((r) => r.principal)
              .map((r) => ({ codigo: r.codigo, nome: r.nome, percentual: r.percentual })),
          },
          ...cacheRef.current.history.filter((h) => h.id !== api.avaliacaoId),
        ],
      });
      sync(); // confirma com o servidor em segundo plano
      return { outcome: 'completed' };
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        // Alguma resposta não chegou ao servidor: recarrega e leva à primeira pendente.
        const current = await assessmentApi.start().catch(() => null);
        if (current) applyInProgress(current);
        return { outcome: 'error', error: error.message };
      }
      return {
        outcome: 'error',
        error: isOfflineError(error)
          ? 'Sem conexão: sua resposta não foi salva. Verifique a internet e toque em "Próxima" de novo.'
          : friendlyMessage(error, 'Não foi possível salvar sua resposta. Tente de novo.'),
      };
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [applyInProgress, sync, writeCache]);

  const openHistoryResult = useCallback(async (id: string) => {
    const cached = cacheRef.current.results[id];
    if (cached) {
      setResult(cached);
      return { ok: true };
    }
    try {
      const fetched = toAssessmentResult(await assessmentApi.result(id));
      writeCache({ ...cacheRef.current, results: { ...cacheRef.current.results, [id]: fetched } });
      setResult(fetched);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: friendlyMessage(error, 'Não foi possível abrir este resultado.') };
    }
  }, [writeCache]);

  const deleteAssessment = useCallback(async (id: string) => {
    try {
      await assessmentApi.remove(id);
    } catch (error) {
      if (!(error instanceof ApiError && error.kind === 'not_found')) {
        return { ok: false, error: friendlyMessage(error, 'Não foi possível excluir. Tente de novo.') };
      }
    }
    writeCache(removeFromCache(cacheRef.current, id));
    setResult((r) => (r?.id === id ? null : r));
    return { ok: true };
  }, [writeCache]);

  const toggleFavorite = useCallback(async (id: string) => {
    writeCache({ ...cacheRef.current, favorites: toggleFavoriteList(cacheRef.current.favorites, id) });
  }, [writeCache]);

  const history = useMemo(() => {
    const favorites = new Set(cache.favorites);
    return cache.history
      .map((h) => toHistoryItem(h, favorites))
      .filter((h): h is HistoryItem => h !== null)
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
  }, [cache]);

  const hasInProgress = !!assessmentId && Object.keys(state.answers).length > 0;

  const value = useMemo<AssessmentContextValue>(
    () => ({
      ready,
      loadError,
      offline,
      state,
      hasInProgress,
      history,
      result,
      saving,
      refresh,
      begin,
      select,
      goNext,
      goBack,
      openHistoryResult,
      deleteAssessment,
      toggleFavorite,
    }),
    [ready, loadError, offline, state, hasInProgress, history, result, saving, refresh, begin, select, goNext, goBack, openHistoryResult, deleteAssessment, toggleFavorite],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAssessment(): AssessmentContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAssessment precisa estar dentro de <AssessmentProvider>.');
  return ctx;
}

/** Compatibilidade com as telas: `true` quando os dados do usuário já estão carregados. */
export function useAssessmentBootstrap() {
  return useAssessment().ready;
}
