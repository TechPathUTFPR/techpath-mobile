import { Alert } from 'react-native';

/** Pede confirmação e encerra a sessão (`signOut` do AuthContext apaga o token do aparelho). */
export function confirmSignOut(signOut: () => Promise<void>): void {
  Alert.alert('Sair da conta', 'Deseja realmente sair?', [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: 'Sair',
      style: 'destructive',
      onPress: async () => {
        try {
          await signOut();
        } catch {
          Alert.alert('Não foi possível sair', 'Ocorreu um erro ao encerrar a sessão. Tente novamente.');
        }
      },
    },
  ]);
}
