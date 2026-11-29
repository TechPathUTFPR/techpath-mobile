import { Redirect } from 'expo-router';
import { Button } from '../src/components/Button';
import { StateMessage } from '../src/components/StateMessage';
import { useAssessment } from '../src/features/assessment/AssessmentContext';
import { useAuth } from '../src/features/auth/AuthContext';

/**
 * Ponto de entrada e destino padrão do guard de rotas:
 *  - sem sessão                → /login
 *  - com sessão, sem resultados → /landing (primeira vez)
 *  - com sessão e resultados    → /home
 */
export default function Index() {
  const { status } = useAuth();
  const { ready, history, loadError, refresh } = useAssessment();

  if (status === 'signedOut') return <Redirect href="/login" />;
  if (status === 'loading' || !ready) return <StateMessage loading message="Carregando seus dados…" />;
  if (loadError && history.length === 0) {
    return (
      <StateMessage title="Não foi possível carregar seus dados" message={loadError}>
        <Button label="Tentar de novo" onPress={refresh} />
      </StateMessage>
    );
  }
  return <Redirect href={history.length > 0 ? '/home' : '/landing'} />;
}
