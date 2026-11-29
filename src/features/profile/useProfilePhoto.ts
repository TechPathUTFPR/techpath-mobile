import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { decidePermission, permissionMessage, toDataUri } from './photoRules';

const KEY_PREFIX = 'techpath.photo.v1:';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.6,
  base64: true,
};

/**
 * RECURSO NATIVO (SCRUM-57): foto de perfil pela CÂMERA ou GALERIA (expo-image-picker).
 * - Pede a permissão só quando o usuário escolhe a opção (não na abertura do app).
 * - Permissão negada: explica, mantém o avatar padrão e oferece abrir as configurações.
 * - A foto fica salva NESTE aparelho, por usuário (AsyncStorage, em base64 recortada 1:1).
 */
export function useProfilePhoto() {
  const { userKey } = useAuth();
  const [uri, setUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setUri(null);
    if (!userKey) return;
    AsyncStorage.getItem(KEY_PREFIX + userKey)
      .then((saved) => active && setUri(saved))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userKey]);

  const save = useCallback(
    async (value: string | null) => {
      if (!userKey) return;
      if (value) await AsyncStorage.setItem(KEY_PREFIX + userKey, value);
      else await AsyncStorage.removeItem(KEY_PREFIX + userKey);
      setUri(value);
    },
    [userKey],
  );

  const pick = useCallback(
    async (source: 'camera' | 'library') => {
      setBusy(true);
      try {
        const permission =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        const decision = decidePermission(permission);
        if (decision !== 'granted') {
          Alert.alert(
            'Permissão negada',
            permissionMessage(source, decision),
            decision === 'open_settings'
              ? [
                  { text: 'Agora não', style: 'cancel' },
                  { text: 'Abrir configurações', onPress: () => Linking.openSettings().catch(() => undefined) },
                ]
              : [{ text: 'OK' }],
          );
          return;
        }
        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
            : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
        if (result.canceled) return;
        const dataUri = toDataUri(result.assets[0]?.base64);
        if (!dataUri) {
          Alert.alert('Foto muito grande', 'Escolha outra foto ou recorte uma área menor.');
          return;
        }
        await save(dataUri);
      } catch {
        Alert.alert(
          'Não foi possível usar a câmera/galeria',
          'Tente de novo. Se estiver no simulador, a câmera pode não estar disponível.',
        );
      } finally {
        setBusy(false);
      }
    },
    [save],
  );

  /** Menu: Tirar foto / Escolher da galeria / Remover foto. */
  const openMenu = useCallback(() => {
    const buttons: { text: string; style?: 'cancel' | 'destructive'; onPress?: () => void }[] = [
      { text: 'Tirar foto', onPress: () => pick('camera') },
      { text: 'Escolher da galeria', onPress: () => pick('library') },
    ];
    if (uri) {
      buttons.push({
        text: 'Remover foto',
        style: 'destructive',
        onPress: () => save(null).catch(() => undefined),
      });
    }
    buttons.push({ text: 'Cancelar', style: 'cancel' });
    Alert.alert('Foto de perfil', 'A foto fica salva só neste aparelho.', buttons);
  }, [pick, save, uri]);

  return { uri, busy, openMenu };
}
