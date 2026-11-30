import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { StateMessage } from '../src/components/StateMessage';
import { areaByCode } from '../src/data/areas';
import { trailForArea } from '../src/data/trails';
import { useAssessment } from '../src/features/assessment/AssessmentContext';
import {
  AiPreferences,
  AiTrailFormatError,
  DEFAULT_PREFERENCES,
  aiErrorMessage,
  aiTrailToTrailDef,
} from '../src/features/trail/aiTrail';
import { aiTrailApi } from '../src/features/trail/aiTrailApi';
import { firstParam, openTrail } from '../src/features/trail/navigation';
import { useTrails } from '../src/features/trail/TrailContext';
import { ApiError } from '../src/services/apiError';
import { colors } from '../src/theme/tokens';
import { formatDate } from '../src/utils/format';

const LEVELS: { key: AiPreferences['nivel']; label: string }[] = [
  { key: 'iniciante', label: 'Iniciante' },
  { key: 'intermediario', label: 'Intermediário' },
  { key: 'avancado', label: 'Avançado' },
];
const HOURS = [3, 6, 10, 15];
const LILAC = '#7A4FD6';

/**
 * TRILHA PERSONALIZADA POR IA (SCRUM-58/59) — rota /ai-trail?assessmentId=…
 *
 * A pessoa descreve em texto livre o objetivo (ex.: "quero um estágio em 6 meses, já sei um
 * pouco de Python") e escolhe nível e horas por semana. O BACKEND junta isso ao ranking do
 * resultado e pede ao Gemini um plano estruturado (etapas, tópicos, prática, termos de busca).
 * Isso é trabalhoso de fazer com código convencional: depende do texto livre de cada pessoa.
 *
 * Robustez: loading durante a geração; erro com mensagem por tipo (sem rede, IA fora do ar,
 * resposta fora do formato, limite de uso); em qualquer falha a trilha PADRÃO da área continua
 * disponível (fallback offline) e a última trilha gerada fica salva no aparelho.
 */
export default function AiTrailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ assessmentId?: string | string[] }>();
  const { ready, history } = useAssessment();
  const { getAiTrail, saveAiTrail, removeAiTrail } = useTrails();

  // Avaliação de referência: a informada ou a mais recente.
  const assessmentId = firstParam(params.assessmentId) ?? history[history.length - 1]?.id;
  const item = history.find((h) => h.id === assessmentId) ?? null;
  const areaCode = item?.areaCodes[0] ?? null;
  const area = areaByCode(areaCode);
  const fallback = trailForArea(areaCode);
  const saved = getAiTrail(assessmentId);

  const [prefs, setPrefs] = useState<AiPreferences>(DEFAULT_PREFERENCES);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const busyRef = useRef(false);

  // Recupera do servidor a trilha já gerada (outro aparelho, reinstalação). Falha aqui é silenciosa:
  // a cópia local (se houver) continua valendo.
  useEffect(() => {
    if (!ready || !assessmentId || !area) return;
    let active = true;
    setSyncing(true);
    aiTrailApi
      .get(assessmentId)
      .then((api) => {
        if (active) return saveAiTrail(aiTrailToTrailDef(api, area.code, area.name));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setSyncing(false);
      });
    return () => {
      active = false;
    };
  }, [ready, assessmentId, area, saveAiTrail]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const generate = useCallback(async () => {
    if (busyRef.current || !assessmentId || !area) return;
    busyRef.current = true;
    setGenerating(true);
    setError(null);
    try {
      const api = await aiTrailApi.generate(assessmentId, { ...prefs, objetivo: prefs.objetivo.trim() });
      const trail = aiTrailToTrailDef(api, area.code, area.name);
      await saveAiTrail(trail);
      openTrail(router, trail.id);
    } catch (e) {
      const kind = e instanceof AiTrailFormatError ? 'format' : e instanceof ApiError ? e.kind : null;
      // 502 do backend = a IA respondeu fora do formato
      setError(aiErrorMessage(e instanceof ApiError && e.status === 502 ? 'format' : kind));
    } finally {
      busyRef.current = false;
      setGenerating(false);
    }
  }, [assessmentId, area, prefs, saveAiTrail, router]);

  const confirmGenerate = () => {
    if (saved) {
      Alert.alert(
        'Gerar uma nova trilha?',
        'A trilha atual será substituída e o progresso das etapas dela será zerado.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Gerar nova', onPress: generate },
        ],
      );
    } else {
      generate();
    }
  };

  const confirmRemove = () => {
    if (!assessmentId) return;
    Alert.alert('Excluir trilha da IA?', 'Você volta a seguir a trilha padrão da área.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await aiTrailApi.remove(assessmentId);
          } catch (e) {
            if (!(e instanceof ApiError && e.kind === 'not_found')) {
              Alert.alert('Não foi possível excluir no servidor', 'Tente de novo quando estiver conectado.');
              return;
            }
          }
          await removeAiTrail(assessmentId);
        },
      },
    ]);
  };

  if (!ready) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Trilha com IA" onBack={goBack} />
        <StateMessage loading message="Carregando…" />
      </SafeAreaView>
    );
  }

  if (!item || !area) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Trilha com IA" onBack={goBack} />
        <StateMessage
          title="Faça a avaliação primeiro"
          message="A trilha personalizada usa o resultado do seu questionário."
        >
          <Button label="Começar avaliação" onPress={() => router.replace('/how-it-works')} />
        </StateMessage>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Trilha com IA" onBack={goBack} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.lead}>
            Com base no seu resultado em <Text style={styles.bold}>{item.title}</Text>, a IA monta uma trilha de
            estudos sob medida para o seu objetivo e o seu tempo.
          </Text>

          {saved ? (
            <Pressable
              style={({ pressed }) => [styles.savedCard, pressed && { opacity: 0.8 }]}
              onPress={() => openTrail(router, saved.id)}
              accessibilityRole="button"
            >
              <Text style={styles.savedTag}>Sua trilha atual · {formatDate(saved.generatedAt ?? '')}</Text>
              <Text style={styles.savedTitle}>{saved.name}</Text>
              <Text style={styles.savedText} numberOfLines={3}>
                {saved.summary}
              </Text>
              <Text style={styles.link}>Abrir trilha ({saved.steps.length} etapas) ›</Text>
            </Pressable>
          ) : syncing ? (
            <Text style={styles.hint}>Procurando uma trilha já gerada…</Text>
          ) : null}

          <Text style={styles.label}>Qual é o seu objetivo? (opcional)</Text>
          <TextInput
            value={prefs.objetivo}
            onChangeText={(objetivo) => setPrefs((p) => ({ ...p, objetivo: objetivo.slice(0, 500) }))}
            placeholder="Ex.: Quero conseguir um estágio em 6 meses. Já sei um pouco de Python e gosto de dados."
            multiline
            maxLength={500}
            editable={!generating}
            style={styles.textarea}
            accessibilityLabel="Seu objetivo"
          />
          <Text style={styles.counter}>{prefs.objetivo.length}/500</Text>

          <Text style={styles.label}>Seu nível hoje</Text>
          <View style={styles.chips}>
            {LEVELS.map((l) => (
              <Chip
                key={l.key}
                label={l.label}
                selected={prefs.nivel === l.key}
                onPress={() => setPrefs((p) => ({ ...p, nivel: l.key }))}
              />
            ))}
          </View>

          <Text style={styles.label}>Horas por semana</Text>
          <View style={styles.chips}>
            {HOURS.map((h) => (
              <Chip
                key={h}
                label={`${h}h`}
                selected={prefs.horasPorSemana === h}
                onPress={() => setPrefs((p) => ({ ...p, horasPorSemana: h }))}
              />
            ))}
          </View>

          {error ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
              {fallback ? (
                <Pressable onPress={() => openTrail(router, fallback.id)} accessibilityRole="button">
                  <Text style={styles.link}>Seguir a trilha padrão de {area.name} ›</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {generating ? (
            <Text style={styles.hint}>A IA está montando sua trilha. Costuma levar de 10 a 40 segundos; se a IA estiver ocupada, até 1 minuto e meio…</Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Button
          label={saved ? 'Gerar nova trilha com IA' : 'Gerar minha trilha com IA'}
          variant="brand"
          onPress={confirmGenerate}
          loading={generating}
        />
        {saved ? (
          <>
            <View style={{ height: 10 }} />
            <Button label="Excluir trilha da IA" variant="secondary" onPress={confirmRemove} disabled={generating} />
          </>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 24 },
  lead: { fontSize: 15, lineHeight: 21, color: colors.textPrimary },
  bold: { fontWeight: '700' },
  savedCard: {
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CDB8F5',
    backgroundColor: '#FAF7FF',
    padding: 14,
    gap: 4,
  },
  savedTag: { fontSize: 12, fontWeight: '700', color: LILAC },
  savedTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  savedText: { fontSize: 13, lineHeight: 18, color: colors.textStrong },
  link: { marginTop: 6, fontSize: 13, fontWeight: '700', color: LILAC },
  label: { marginTop: 20, marginBottom: 8, fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  textarea: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    color: colors.textPrimary,
  },
  counter: { marginTop: 4, alignSelf: 'flex-end', fontSize: 11, color: colors.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelected: { backgroundColor: LILAC, borderColor: LILAC },
  chipText: { fontSize: 13, color: colors.textPrimary },
  chipTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  errorBox: { marginTop: 20, borderRadius: 10, backgroundColor: '#FDECEC', padding: 12, gap: 4 },
  errorText: { fontSize: 13, lineHeight: 18, color: colors.error },
  hint: { marginTop: 16, fontSize: 13, color: colors.textStrong, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
});
