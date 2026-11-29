import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { MenuCard } from '../src/components/MenuCard';
import { ProfilePhoto } from '../src/components/ProfilePhoto';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { useAuth } from '../src/features/auth/AuthContext';
import { useProfilePhoto } from '../src/features/profile/useProfilePhoto';
import { friendlyMessage } from '../src/services/apiError';
import { deleteAccount } from '../src/services/userService';
import { useNavigateOnce } from '../src/hooks/useNavigateOnce';
import { profileLayout as L } from '../src/theme/screens';
import { colors, layout } from '../src/theme/tokens';
import { confirmSignOut } from '../src/utils/confirmSignOut';

const MENU: { label: string; route: Href }[] = [
  { label: 'Minhas Trilhas', route: '/trails' },
  { label: 'Histórico de Resultados', route: '/history' },
  { label: 'Editar Cadastro', route: '/edit-profile' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const navigateOnce = useNavigateOnce();
  const { user, signOut } = useAuth(); // atualiza sozinho após Editar Cadastro
  const photo = useProfilePhoto();
  const [deleting, setDeleting] = useState(false);

  // Sem nome usa o e-mail; sem nenhum dos dois, "Usuário".
  const displayName = user?.name?.trim() || user?.email?.trim() || 'Usuário';

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  // Ao sair, o guard de rotas (app/_layout.tsx) leva ao Login automaticamente.
  const handleSignOut = () => confirmSignOut(signOut);

  const handleDeleteAccount = () =>
    Alert.alert(
      'Excluir conta?',
      'Sua conta e todas as suas avaliações serão apagadas do servidor. Isso não pode ser desfeito.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir conta',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount();
              await signOut();
            } catch (error) {
              Alert.alert('Não foi possível excluir a conta', friendlyMessage(error));
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Meu Perfil" onBack={goBack} />

      <ScrollView style={styles.flex} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <ProfilePhoto uri={photo.uri} onEditPress={photo.openMenu} />

        <Text style={styles.name} numberOfLines={1}>
          {displayName}
        </Text>

        <View style={styles.cards}>
          {MENU.map((item) => (
            <MenuCard
              key={item.label}
              label={item.label}
              onPress={() => navigateOnce((r) => r.push(item.route))}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Sair" onPress={handleSignOut} />
        <View style={{ height: 12 }} />
        <Button label="Excluir minha conta" variant="secondary" onPress={handleDeleteAccount} loading={deleting} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  body: { paddingTop: L.avatarTop, paddingBottom: 16 },
  name: {
    marginTop: L.nameTop,
    paddingHorizontal: layout.screenPaddingHorizontal,
    textAlign: 'center',
    fontSize: L.nameFontSize,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  cards: { marginTop: L.cardsTop, marginHorizontal: L.cardMarginHorizontal, gap: L.cardGap },
  footer: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: 8,
    paddingBottom: L.footerPaddingBottom,
  },
});
