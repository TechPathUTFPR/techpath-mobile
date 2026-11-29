import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HistoryItem } from '../features/assessment/types';
import { formatDate } from '../utils/format';
import { historyLayout as L } from '../theme/screens';
import { colors } from '../theme/tokens';

type Props = {
  item: HistoryItem;
  width: number;
  onPress: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
};

/**
 * Cartão do histórico: capa + área(s) principal(is), data e %, com ações de
 * favoritar (só neste aparelho) e excluir (no servidor). Segurar o cartão também exclui.
 */
export function HistoryCard({ item, width, onPress, onToggleFavorite, onDelete }: Props) {
  const date = formatDate(item.completedAt);
  return (
    <View style={{ width }}>
      <Pressable
        onPress={onPress}
        onLongPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}${date ? `, ${date}` : ''}. Toque para abrir o resultado.`}
        accessibilityHint="Segure para excluir"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <View style={[styles.cover, { width, height: width }]}>
          <Text style={styles.coverText}>{Math.round(item.percent)}%</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.meta}>{date || '—'}</Text>
      </Pressable>
      <View style={styles.actions}>
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={item.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          accessibilityState={{ selected: item.favorite }}
        >
          <Text style={[styles.action, item.favorite && styles.favorite]}>{item.favorite ? '★ Favorito' : '☆ Favoritar'}</Text>
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel="Excluir avaliação">
          <Text style={[styles.action, styles.delete]}>Excluir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  cover: {
    backgroundColor: L.coverColor,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverText: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  title: {
    marginTop: L.captionTop,
    fontSize: L.captionFont,
    lineHeight: L.captionLine,
    color: colors.textPrimary,
  },
  meta: { fontSize: 12, lineHeight: 16, color: colors.textMuted },
  actions: { marginTop: 6, flexDirection: 'row', justifyContent: 'space-between' },
  action: { fontSize: 12, fontWeight: '600', color: colors.textStrong },
  favorite: { color: '#7A4FD6' },
  delete: { color: colors.error },
});
