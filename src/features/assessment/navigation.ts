import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert } from 'react-native';

/**
 * Volta ao "início" do usuário. Quem decide o destino é o app/index.tsx
 * (Landing sem resultados, Home com resultados, Login sem sessão).
 */
export function useGoToStart() {
  const router = useRouter();
  return useCallback(async () => {
    router.replace('/');
  }, [router]);
}

/** Confirma antes de sair; nada é descartado em silêncio. */
export function confirmLeave(options: { title: string; message: string; onConfirm: () => void }) {
  Alert.alert(options.title, options.message, [
    { text: 'Continuar', style: 'cancel' },
    { text: 'Sair', style: 'destructive', onPress: options.onConfirm },
  ]);
}
