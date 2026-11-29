import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { StateMessage } from '../src/components/StateMessage';
import { AREA_SEARCH_TERMS, areaByCode } from '../src/data/areas';
import { Book, searchBooks } from '../src/features/resources/openLibrary';
import { firstParam } from '../src/features/trail/navigation';
import { friendlyMessage } from '../src/services/apiError';
import { colors } from '../src/theme/tokens';

type Status = 'loading' | 'done' | 'error';

/**
 * Livros recomendados (rota /resources?area=QA ou ?q=termo) — API EXTERNA Open Library.
 * Estados de carregamento, erro (com "Tentar de novo") e lista vazia. Tocar abre o livro no site.
 */
export default function ResourcesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ area?: string | string[]; q?: string | string[] }>();
  const area = areaByCode(firstParam(params.area));
  const initialQuery = firstParam(params.q) ?? (area ? AREA_SEARCH_TERMS[area.code] : 'technology careers');

  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<Status>('loading');
  const [books, setBooks] = useState<Book[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (q: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');
    setError(null);
    try {
      const result = await searchBooks(q, controller.signal);
      if (controller.signal.aborted) return;
      setBooks(result);
      setStatus('done');
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(friendlyMessage(e, 'Não foi possível buscar livros agora.'));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    run(initialQuery);
    return () => abortRef.current?.abort();
  }, [initialQuery, run]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const openBook = (book: Book) =>
    Linking.openURL(book.url).catch(() => Alert.alert('Não foi possível abrir', 'Tente novamente mais tarde.'));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Livros recomendados" onBack={goBack} />

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar um tema (ex.: software testing)"
          returnKeyType="search"
          onSubmitEditing={() => query.trim() && run(query)}
          style={styles.input}
          autoCapitalize="none"
          accessibilityLabel="Tema da busca"
        />
        <Pressable
          onPress={() => query.trim() && run(query)}
          style={({ pressed }) => [styles.searchButton, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
          accessibilityLabel="Buscar"
        >
          <Text style={styles.searchButtonText}>Buscar</Text>
        </Pressable>
      </View>
      <Text style={styles.source}>
        {area ? `Sugestões para ${area.name}. ` : ''}Fonte: Open Library (openlibrary.org)
      </Text>

      {status === 'loading' ? (
        <StateMessage loading message="Buscando livros…" />
      ) : status === 'error' ? (
        <StateMessage title="Não foi possível buscar" message={error ?? undefined}>
          <Button label="Tentar de novo" onPress={() => run(query)} />
        </StateMessage>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhum livro encontrado para "{query}". Tente outro termo.</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openBook(item)}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
              accessibilityRole="link"
              accessibilityLabel={`${item.title}, de ${item.authors}. Abrir no site.`}
            >
              {item.coverUrl ? (
                <Image source={{ uri: item.coverUrl }} style={styles.cover} accessibilityIgnoresInvertColors />
              ) : (
                <View style={[styles.cover, styles.noCover]}>
                  <Text style={styles.noCoverText}>📖</Text>
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.authors}
                </Text>
                {item.year ? <Text style={styles.meta}>{item.year}</Text> : null}
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  searchRow: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginTop: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  searchButton: {
    borderRadius: 8,
    backgroundColor: colors.textPrimary,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  searchButtonText: { color: '#FFFFFF', fontWeight: '700' },
  source: { marginHorizontal: 16, marginTop: 6, fontSize: 11, color: colors.textMuted },
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    padding: 10,
  },
  cover: { width: 56, height: 84, borderRadius: 4, backgroundColor: '#EEE' },
  noCover: { alignItems: 'center', justifyContent: 'center' },
  noCoverText: { fontSize: 24 },
  info: { flex: 1, justifyContent: 'center', gap: 2 },
  title: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  meta: { fontSize: 13, color: colors.textStrong },
  empty: { marginTop: 40, textAlign: 'center', fontSize: 14, color: colors.textStrong },
});
