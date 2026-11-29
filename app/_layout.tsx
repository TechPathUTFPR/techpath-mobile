import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StateMessage } from '../src/components/StateMessage';
import { AssessmentProvider } from '../src/features/assessment/AssessmentContext';
import { AuthProvider, useAuth } from '../src/features/auth/AuthContext';
import { TrailProvider } from '../src/features/trail/TrailContext';
import { brandColors } from '../src/theme/screens';
import { colors } from '../src/theme/tokens';

/**
 * GUARD CENTRAL DE ROTAS (SCRUM-56) com `Stack.Protected` do Expo Router:
 *  - telas privadas só existem na navegação quando há sessão (`signedIn`);
 *  - login/cadastro/redefinir senha só existem quando NÃO há sessão.
 * Se a sessão acaba (Sair, 401, token vencido), o Expo Router tira o usuário das
 * telas privadas e o `index` leva ao Login — nenhuma tela privada é alcançável
 * por link profundo, botão voltar ou estado antigo da pilha.
 */
function RootNavigator() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <StateMessage loading message="Abrindo o TechPath…" />;
  }

  const signedIn = status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />

      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="reset-password" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="landing" options={{ contentStyle: { backgroundColor: brandColors.lilac } }} />
        <Stack.Screen name="how-it-works" options={{ contentStyle: { backgroundColor: brandColors.lilac } }} />
        <Stack.Screen name="home" />
        <Stack.Screen name="assessment" options={{ gestureEnabled: false }} />
        <Stack.Screen name="result" />
        <Stack.Screen name="result-details" />
        <Stack.Screen name="history" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="trails" />
        <Stack.Screen name="trail-overview" />
        <Stack.Screen name="trail-step" />
        <Stack.Screen name="trail-progress" />
        <Stack.Screen name="ai-trail" />
        <Stack.Screen name="resources" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AssessmentProvider>
        <TrailProvider>
          {/* Ícones escuros da barra de status (fundo branco ou lilás claro, como no Figma). */}
          <StatusBar style="dark" />
          <RootNavigator />
        </TrailProvider>
      </AssessmentProvider>
    </AuthProvider>
  );
}
