import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AffinityCard } from '../src/components/AffinityCard';
import { BrandHeader } from '../src/components/BrandHeader';
import { Button } from '../src/components/Button';
import { ResultNotices } from '../src/components/ResultNotices';
import { StateMessage } from '../src/components/StateMessage';
import { useAssessment } from '../src/features/assessment/AssessmentContext';
import { splitAreas } from '../src/features/assessment/logic';
import { confirmLeave, useGoToStart } from '../src/features/assessment/navigation';
import { trailForArea } from '../src/data/trails';
import { openTrail } from '../src/features/trail/navigation';
import { useTrails } from '../src/features/trail/TrailContext';
import { useAuth } from '../src/features/auth/AuthContext';
import { Alert } from 'react-native';
import { useNavigateOnce } from '../src/hooks/useNavigateOnce';
import { resultLayout as L } from '../src/theme/screens';
import { colors } from '../src/theme/tokens';
import { firstName } from '../src/utils/userName';

/**
 * Resultado resumido. Mostra o resultado calculado pelo BACKEND (POST /avaliacoes/:id/finalizar);
 * abrir ou voltar a esta tela NUNCA recalcula nada.
 */
export default function ResultScreen() {
  const navigateOnce = useNavigateOnce();
  const goToStart = useGoToStart();
  const { result, state } = useAssessment();
  const { getAiTrail } = useTrails();
  const { user } = useAuth();
  const name = firstName(user?.name);

  const { principal } = splitAreas(result);

  const handleExit = () =>
    confirmLeave({
      title: 'Sair do resultado?',
      message: 'Seu resultado fica salvo na sua conta e pode ser aberto pelo Histórico.',
      onConfirm: goToStart,
    });

  // Abre a trilha DESTE resultado: a personalizada pela IA, se existir; senão a padrão da área.
  const handleTrail = () => {
    const trail = getAiTrail(result?.id) ?? trailForArea(principal?.areaId);
    if (!trail) {
      Alert.alert('Trilha indisponível', 'Ainda não há uma trilha cadastrada para esta área.');
      return;
    }
    navigateOnce((r) => openTrail(r, trail.id));
  };

  if (!principal) {
    const answered = Object.keys(state.answers).length;
    const message =
      answered > 0
        ? 'Não há um resultado para exibir agora. Continue sua avaliação para ver o resultado.'
        : 'Você ainda não concluiu uma avaliação.';
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <BrandHeader onExit={handleExit} />
        <StateMessage title="Resultado indisponível" message={message}>
          <Button label="Ir para o início" onPress={goToStart} />
        </StateMessage>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <BrandHeader onExit={handleExit} />

      <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title} accessibilityRole="header">
          {name ? `Parabéns, ${name}!` : 'Parabéns!'}
        </Text>
        <Text style={styles.subtitle}>Você concluiu a avaliação.</Text>
        <Text style={styles.intro}>Aqui está seu resultado.</Text>

        <View style={styles.card}>
          <AffinityCard
            areaName={principal.name}
            percent={principal.percent}
            description={principal.description}
            descriptionLines={3}
            imageUri={principal.imageUrl}
            minHeight={L.cardMinHeight}
          />
        </View>

        <View style={styles.notices}>
          <ResultNotices result={result} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Ver minha trilha de estudos" variant="brand" onPress={handleTrail} />
        <View style={{ height: L.footerGap }} />
        <Button label="Ver resultado completo" onPress={() => navigateOnce((r) => r.push('/result-details'))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: L.margin, paddingBottom: 16 },
  title: {
    marginTop: L.titleTop,
    fontSize: L.titleFont,
    lineHeight: L.titleLine,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: L.subtitleTop,
    fontSize: L.subtitleFont,
    lineHeight: L.subtitleLine,
    color: colors.textPrimary,
  },
  intro: {
    marginTop: L.introTop,
    textAlign: 'center',
    fontSize: L.introFont,
    lineHeight: L.introLine,
    color: colors.textPrimary,
  },
  card: { marginTop: L.cardTop },
  notices: { marginTop: 12 },
  footer: { paddingHorizontal: L.footerPaddingHorizontal, paddingTop: 8, paddingBottom: L.footerPaddingBottom },
});
