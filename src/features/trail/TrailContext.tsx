import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { TRAILS } from "../../data/trails";
import { useAuth } from "../auth/AuthContext";
import { useAssessment } from "../assessment/AssessmentContext";
import { asyncKeyValueStorage } from "../assessment/asyncStorage";
import { mergeCatalog } from "./aiTrail";
import {
  MyTrail,
  TrailView,
  buildMyTrails,
  buildTrailView,
  markStepCompleted,
  pickContinueTrail,
} from "./trailModel";
import {
  emptyTrailStore,
  loadAiTrails,
  loadTrailStore,
  saveAiTrails,
  saveTrailStore,
} from "./trailStorage";
import { ProgressStore, TrailDef } from "./types";

export type CompleteResult =
  | { ok: true; alreadyCompleted: boolean }
  | { ok: false; error: string };

type TrailContextValue = {
  /** Progresso do usuário carregado do aparelho. */
  ready: boolean;
  /** Trilhas do usuário (derivadas das avaliações concluídas), com progresso. */
  myTrails: MyTrail[];
  /** Trilha em andamento (para a Home). null = nenhuma. */
  continueTrail: MyTrail | null;
  /** Visão completa de UMA trilha (etapas, estados, %). null = trilha inexistente. */
  getView: (trailId: string | undefined | null) => TrailView | null;
  /** Trilha de IA gerada para uma avaliação (ou null). */
  getAiTrail: (assessmentId: string | undefined | null) => TrailDef | null;
  /** Marca a etapa como concluída. Só altera o estado se a gravação der certo. */
  completeStep: (trailId: string, stepId: string) => Promise<CompleteResult>;
  /** Guarda (ou substitui) uma trilha de IA neste aparelho; zera o progresso dela se foi regenerada. */
  saveAiTrail: (trail: TrailDef) => Promise<void>;
  /** Remove a trilha de IA de uma avaliação (volta para a trilha padrão). */
  removeAiTrail: (assessmentId: string) => Promise<void>;
  /** Favorita / desfavorita uma trilha (salvo neste aparelho). */
  toggleTrailFavorite: (trailId: string) => Promise<void>;
};

const Ctx = createContext<TrailContextValue | null>(null);

/**
 * ÚNICA fonte das trilhas e do progresso. Home, Minhas Trilhas, Visão Geral, Conteúdo da Etapa
 * e Etapa Concluída leem daqui: marcar uma etapa atualiza todas ao mesmo tempo.
 *
 * Persistência LOCAL (AsyncStorage, por usuário): progresso das etapas e cópia das trilhas
 * geradas pela IA (para abrirem offline). A trilha de IA também fica salva no servidor
 * (tabela trilhas_ia) e é recuperada de lá pela tela /ai-trail.
 */
export function TrailProvider({ children }: { children: ReactNode }) {
  const { userKey } = useAuth();
  const { ready: assessmentReady, history } = useAssessment();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<ProgressStore>(
    emptyTrailStore().progress,
  );
  const [aiTrails, setAiTrails] = useState<TrailDef[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const favoritesRef = useRef<string[]>([]);

  const progressRef = useRef<ProgressStore>(progress);
  const aiTrailsRef = useRef<TrailDef[]>([]);
  const userKeyRef = useRef<string | null>(null);
  const inFlight = useRef<Set<string>>(new Set());

  // Carrega junto com os dados do usuário; limpa ao sair da conta.
  useEffect(() => {
    if (!assessmentReady || !userKey) {
      userKeyRef.current = null;
      progressRef.current = {};
      aiTrailsRef.current = [];
      favoritesRef.current = [];
      setProgress({});
      setAiTrails([]);
      setFavorites([]);
      setReady(false);
      return;
    }
    let active = true;
    (async () => {
      userKeyRef.current = userKey;
      const [store, ai] = await Promise.all([
        loadTrailStore(asyncKeyValueStorage, userKey).catch(() =>
          emptyTrailStore(),
        ),
        loadAiTrails(asyncKeyValueStorage, userKey).catch(() => []),
      ]);
      if (!active) return;
      progressRef.current = store.progress;
      aiTrailsRef.current = ai;
      favoritesRef.current = store.favorites ?? [];
      setProgress(store.progress);
      setAiTrails(ai);
      setFavorites(store.favorites ?? []);
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [assessmentReady, userKey]);

  // Só valem trilhas de IA de avaliações que ainda existem no histórico.
  const liveAiTrails = useMemo(() => {
    const ids = new Set(history.map((h) => h.id));
    return aiTrails.filter((t) => t.assessmentId && ids.has(t.assessmentId));
  }, [aiTrails, history]);

  const catalog = useMemo(
    () => mergeCatalog(liveAiTrails, TRAILS),
    [liveAiTrails],
  );
  const myTrails = useMemo(
    () => buildMyTrails(history, progress, catalog, favorites),
    [history, progress, catalog, favorites],
  );
  const continueTrail = useMemo(() => pickContinueTrail(myTrails), [myTrails]);

  const findTrail = useCallback(
    (trailId: string | undefined | null) =>
      trailId ? (catalog.find((t) => t.id === trailId) ?? null) : null,
    [catalog],
  );

  const getView = useCallback(
    (trailId: string | undefined | null): TrailView | null => {
      const trail = findTrail(trailId);
      return trail ? buildTrailView(trail, progress[trail.id] ?? {}) : null;
    },
    [findTrail, progress],
  );

  const getAiTrail = useCallback(
    (assessmentId: string | undefined | null) =>
      (assessmentId
        ? aiTrails.find((t) => t.assessmentId === assessmentId)
        : undefined) ?? null,
    [aiTrails],
  );

  const completeStep = useCallback(
    async (trailId: string, stepId: string): Promise<CompleteResult> => {
      const key = userKeyRef.current;
      if (!key)
        return {
          ok: false,
          error: "Sua sessão não está ativa. Entre novamente.",
        };

      const trail = findTrail(trailId);
      if (!trail || !trail.steps.some((s) => s.id === stepId))
        return { ok: false, error: "Etapa não encontrada." };

      // já concluída: não registra de novo
      if (progressRef.current[trailId]?.[stepId])
        return { ok: true, alreadyCompleted: true };

      const lock = `${trailId}:${stepId}`;
      if (inFlight.current.has(lock))
        return { ok: false, error: "Salvando… aguarde." }; // evita duplicar
      inFlight.current.add(lock);
      try {
        const next = markStepCompleted(
          progressRef.current,
          trailId,
          stepId,
          new Date().toISOString(),
        );
        // grava ANTES de atualizar a interface: se falhar, nada fica marcado
        await saveTrailStore(asyncKeyValueStorage, key, {
          version: 1,
          progress: next,
          favorites: favoritesRef.current,
        });
        progressRef.current = next;
        setProgress(next);
        return { ok: true, alreadyCompleted: false };
      } catch {
        return {
          ok: false,
          error:
            "Não foi possível salvar a conclusão neste aparelho. A etapa NÃO foi marcada como concluída.",
        };
      } finally {
        inFlight.current.delete(lock);
      }
    },
    [findTrail],
  );

  const persistAi = useCallback(
    async (next: TrailDef[], nextProgress: ProgressStore) => {
      const key = userKeyRef.current;
      if (!key) return;
      await saveAiTrails(asyncKeyValueStorage, key, next);
      if (nextProgress !== progressRef.current) {
        await saveTrailStore(asyncKeyValueStorage, key, {
          version: 1,
          progress: nextProgress,
          favorites: favoritesRef.current,
        });
      }
      aiTrailsRef.current = next;
      progressRef.current = nextProgress;
      setAiTrails(next);
      setProgress(nextProgress);
    },
    [],
  );

  const saveAiTrail = useCallback(
    async (trail: TrailDef) => {
      const previous = aiTrailsRef.current.find((t) => t.id === trail.id);
      const changed = !previous || previous.generatedAt !== trail.generatedAt;
      const next = [
        ...aiTrailsRef.current.filter((t) => t.id !== trail.id),
        trail,
      ];
      let nextProgress = progressRef.current;
      if (changed && previous && progressRef.current[trail.id]) {
        // trilha regenerada: as etapas mudaram, então o progresso antigo não vale mais
        const { [trail.id]: _old, ...rest } = progressRef.current;
        nextProgress = rest;
      }
      await persistAi(next, nextProgress);
    },
    [persistAi],
  );

  const removeAiTrail = useCallback(
    async (assessmentId: string) => {
      const removed = aiTrailsRef.current.filter(
        (t) => t.assessmentId === assessmentId,
      );
      const next = aiTrailsRef.current.filter(
        (t) => t.assessmentId !== assessmentId,
      );
      const nextProgress = { ...progressRef.current };
      removed.forEach((t) => delete nextProgress[t.id]);
      await persistAi(next, nextProgress);
    },
    [persistAi],
  );

  const toggleTrailFavorite = useCallback(async (trailId: string) => {
    const key = userKeyRef.current;
    if (!key) return;
    const current = favoritesRef.current;
    const next = current.includes(trailId)
      ? current.filter((id) => id !== trailId)
      : [...current, trailId];
    favoritesRef.current = next;
    setFavorites(next);
    try {
      await saveTrailStore(asyncKeyValueStorage, key, {
        version: 1,
        progress: progressRef.current,
        favorites: next,
      });
    } catch {
      // não conseguiu gravar: desfaz para a tela não mentir
      favoritesRef.current = current;
      setFavorites(current);
    }
  }, []);

  const value = useMemo(
    () => ({
      ready,
      myTrails,
      continueTrail,
      getView,
      getAiTrail,
      completeStep,
      saveAiTrail,
      removeAiTrail,
      toggleTrailFavorite,
    }),
    [
      ready,
      myTrails,
      continueTrail,
      getView,
      getAiTrail,
      completeStep,
      saveAiTrail,
      removeAiTrail,
      toggleTrailFavorite,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTrails(): TrailContextValue {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("useTrails precisa estar dentro de <TrailProvider>.");
  return ctx;
}
