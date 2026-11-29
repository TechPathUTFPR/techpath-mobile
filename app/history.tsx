import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { FilterChip } from '../src/components/FilterChip';
import { HistoryCard } from '../src/components/HistoryCard';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { StateMessage } from '../src/components/StateMessage';
import { useAssessment } from '../src/features/assessment/AssessmentContext';
import { HistoryFilter, applyHistoryFilter, emptyMessage } from '../src/features/history/filters';
import { useNavigateOnce } from '../src/hooks/useNavigateOnce';
import { historyLayout as L } from '../src/theme/screens';
import { colors } from '../src/theme/tokens';

const FILTERS: { key: HistoryFilter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'favoritos', label: 'Favoritos' },
  { key: 'recentes', label: 'Recentes' },
];

/**
 * Histórico de Resultados (GET /avaliacoes): avaliações concluídas do usuário autenticado.
 * Toque abre o Resultado Completo; "Excluir" apaga no servidor (DELETE /avaliacoes/:id);
 * "Favoritar" fica só neste aparelho. Puxe para baixo para atualizar. Sem conexão, mostra
 * a última cópia salva no aparelho.
 */
export default function HistoryScreen() {
  const router = useRouter();
  const navigateOnce = useNavigateOnce();
  const { width } = useWindowDimensions();
  const { ready, history, loadError, offline, refresh, openHistoryResult, deleteAssessment, toggleFavorite } =
    useAssessment();
  const [filter, setFilter] = useState<HistoryFilter>('recentes');
  const [refreshing, setRefreshing] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const open = async (id: string) => {
    if (opening) return;
    setOpening(id);
    const res = await openHistoryResult(id);
    setOpening(null);
    if (res.ok) navigateOnce((r) => r.push('/result-details'));
    else Alert.alert('Não foi possível abrir', res.error ?? 'Tente novamente.');
  };

  const confirmDelete = (id: string, title: string) =>
    Alert.alert('Excluir avaliação?', `O resultado "${title}" será apagado da sua conta. Isso não pode ser desfeito.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const res = await deleteAssessment(id);
          if (!res.ok) Alert.alert('Não foi possível excluir', res.error ?? 'Tente novamente.');
        },
      },
    ]);

  const data = useMemo(() => applyHistoryFilter(history, filter), [history, filter]);
  const cardWidth = Math.floor((width - 2 * L.gridMarginHorizontal - L.gridGap) / 2);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Histórico de Resultados" onBack={goBack} />

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <FilterChip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </View>

      {!ready ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.textPrimary} />
        </View>
      ) : loadError && history.length === 0 ? (
        <StateMessage title="Não foi possível carregar o histórico" message={loadError}>
          <Button label="Tentar de novo" onPress={onRefresh} />
        </StateMessage>
      ) : (
        <FlatList
          ListHeaderComponent={
            offline || loadError ? (
              <Text style={styles.offline}>Sem conexão: mostrando a última cópia salva neste aparelho.</Text>
            ) : undefined
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          style={styles.flex}
          data={data}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: L.gridGap }}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HistoryCard
              item={item}
              width={cardWidth}
              onPress={() => open(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onDelete={() => confirmDelete(item.id, item.title)}
            />
          )}
          ListEmptyComponent={<Text style={styles.empty}>{emptyMessage(filter)}</Text>}
        />
      )}

      <View style={styles.footer}>
        <Button label="Nova Avaliação" compact onPress={() => navigateOnce((r) => r.push('/how-it-works'))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  chips: {
    marginTop: L.chipsTop,
    marginHorizontal: L.chipsMarginHorizontal,
    flexDirection: 'row',
    gap: L.chipsGap,
  },
  grid: { paddingHorizontal: L.gridMarginHorizontal, paddingTop: L.gridTop, paddingBottom: 16, rowGap: L.rowGap },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  offline: { marginBottom: 12, fontSize: 12, color: colors.textStrong, textAlign: 'center' },
  empty: { marginTop: 40, textAlign: 'center', fontSize: 14, color: colors.textStrong, paddingHorizontal: 8 },
  footer: { paddingTop: L.footerPaddingTop, paddingBottom: L.footerPaddingBottom },
});
