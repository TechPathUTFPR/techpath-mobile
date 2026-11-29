import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "react-native";
import { historyLayout, trailsLayout as L } from "../theme/screens";
import { colors } from "../theme/tokens";

/**
 * Cartão de trilha (Minhas Trilhas): capa retangular + nome. Sem capa cadastrada, mostra o
 * quadrado escuro PROVISÓRIO do Figma. A estrela favorita/desfavorita (filtro "Favoritos").
 */
export function TrailCard({
  name,
  coverUrl,
  width,
  onPress,
  favorite,
  onToggleFavorite,
}: {
  name: string;
  coverUrl?: string;
  width: number;
  onPress: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
}) {
  return (
    <View style={{ width }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={name}
        style={({ pressed }) => [{ width }, pressed && styles.pressed]}
      >
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={{ width, height: width }}
            accessibilityLabel={`Capa de ${name}`}
          />
        ) : (
          <View style={[styles.cover, { width, height: width }]} />
        )}
        <Text style={styles.caption} numberOfLines={2}>
          {name}
        </Text>
      </Pressable>
      {onToggleFavorite ? (
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            favorite ? `Remover ${name} dos favoritos` : `Favoritar ${name}`
          }
          accessibilityState={{ selected: !!favorite }}
          style={styles.favButton}
        >
          <Text style={[styles.fav, favorite && styles.favOn]}>
            {favorite ? "★ Favorita" : "☆ Favoritar"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  cover: { backgroundColor: historyLayout.coverColor, borderRadius: 2 },
  favButton: { marginTop: 4, alignSelf: "flex-start" },
  fav: { fontSize: 12, fontWeight: "600", color: colors.textStrong },
  favOn: { color: "#7A4FD6" },
  caption: {
    marginTop: L.captionTop,
    fontSize: L.captionFont,
    lineHeight: L.captionLine,
    color: colors.textPrimary,
  },
});
