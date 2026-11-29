import { useNavigation, usePreventRemove, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { emailInputProps } from '../src/components/inputProps';
import { LabeledField } from '../src/components/LabeledField';
import { PasswordField } from '../src/components/PasswordField';
import { ProfilePhoto } from '../src/components/ProfilePhoto';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { TextField } from '../src/components/TextField';
import { useAuth } from '../src/features/auth/AuthContext';
import { useProfilePhoto } from '../src/features/profile/useProfilePhoto';
import { friendlyMessage } from '../src/services/apiError';
import { updateProfile } from '../src/services/userService';
import { editLayout as L, profileLayout } from '../src/theme/screens';
import { colors, fontSizes, layout } from '../src/theme/tokens';
import {
  validateEmail,
  validateName,
  validateNewPassword,
  validatePasswordConfirmation,
} from '../src/utils/validation';

type FieldErrors = {
  name: string | null;
  email: string | null;
  password: string | null;
  confirm: string | null;
  current: string | null;
};
const NO_ERRORS: FieldErrors = { name: null, email: null, password: null, confirm: null, current: null };

/**
 * Editar Cadastro (SCRUM-61): PATCH /users/me no servidor. Trocar a senha exige a
 * senha atual. A foto de perfil usa câmera/galeria e fica salva neste aparelho.
 */

export default function EditProfileScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  const [loaded, setLoaded] = useState(false);
  const [initial, setInitial] = useState({ name: '', email: '' });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [current, setCurrent] = useState('');
  const { user, setSession } = useAuth();
  const photo = useProfilePhoto();
  const [errors, setErrors] = useState<FieldErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);
  const currentRef = useRef<TextInputInstance>(null);
  const submittingRef = useRef(false);

  // Carrega os dados atuais do usuário autenticado (uma vez).
  useEffect(() => {
    if (loaded || !user) return;
    const values = { name: user.name ?? '', email: user.email ?? '' };
    setInitial(values);
    setName(values.name);
    setEmail(values.email);
    setLoaded(true);
  }, [user, loaded]);

  const dirty =
    loaded && (name !== initial.name || email !== initial.email || password !== '' || confirm !== '' || current !== '');

  // Avisa antes de sair com alterações não salvas (seta, gesto de voltar ou botão do Android).
  const [saved, setSaved] = useState(false);
  usePreventRemove(dirty && !saved, ({ data }) => {
    Alert.alert('Descartar alterações?', 'Você tem alterações não salvas. Se sair agora, elas serão perdidas.', [
      { text: 'Continuar editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  const handleSave = async () => {
    if (submittingRef.current) return;

    // Senha é opcional: só é validada se o usuário preencheu algum dos dois campos.
    const changingPassword = password !== '' || confirm !== '';
    const next: FieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: changingPassword ? validateNewPassword(password) : null,
      confirm: changingPassword ? validatePasswordConfirmation(password, confirm) : null,
      current: changingPassword && !current ? 'Informe sua senha atual para trocar a senha.' : null,
    };
    setErrors(next);
    setFormError(null);

    const firstInvalid = next.name
      ? nameRef
      : next.email
        ? emailRef
        : next.password
          ? passwordRef
          : next.confirm
            ? confirmRef
            : next.current
              ? currentRef
              : null;
    if (firstInvalid) {
      firstInvalid.current?.focus();
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const session = await updateProfile({
        name,
        email,
        password: changingPassword ? password : undefined,
        currentPassword: changingPassword ? current : undefined,
      });
      setSession(session);
      const saved = { name: session.user.name ?? name.trim(), email: session.user.email ?? email.trim() };
      setInitial(saved);
      setName(saved.name);
      setEmail(saved.email);
      setPassword('');
      setConfirm('');
      setCurrent('');
      setSaved(true);
      Alert.alert('Cadastro atualizado', 'Suas alterações foram salvas na sua conta.', [{ text: 'OK', onPress: goBack }], {
        cancelable: false,
      });
    } catch (error) {
      // Mantém tudo preenchido e explica o que aconteceu (ex.: e-mail já usado, senha atual errada).
      setFormError(friendlyMessage(error, 'Não foi possível salvar. Tente novamente.'));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Editar Cadastro" onBack={goBack} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ProfilePhoto uri={photo.uri} onEditPress={photo.openMenu} />

          <View style={styles.form}>
            <LabeledField label="Nome Usuário" gap={L.fieldGap}>
              <TextField
                ref={nameRef}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: null }));
                }}
                placeholder="Nome do Usuário"
                error={errors.name}
                editable={loaded && !loading}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                accessibilityLabel="Nome do usuário"
              />
            </LabeledField>

            <LabeledField label="Email" gap={L.fieldGap}>
              <TextField
                ref={emailRef}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                }}
                placeholder="email@dominio.com"
                error={errors.email}
                editable={loaded && !loading}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                accessibilityLabel="E-mail"
                {...emailInputProps}
              />
            </LabeledField>

            <LabeledField label="Senha" gap={L.fieldGap}>
              <PasswordField
                ref={passwordRef}
                showToggle={false}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password || errors.confirm) {
                    setErrors((prev) => ({ ...prev, password: null, confirm: null }));
                  }
                }}
                placeholder="***"
                error={errors.password}
                editable={loaded && !loading}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
                accessibilityLabel="Nova senha (opcional)"
              />
            </LabeledField>

            <LabeledField label="Confirmar Senha" gap={L.fieldGap}>
              <PasswordField
                ref={confirmRef}
                showToggle={false}
                value={confirm}
                onChangeText={(text) => {
                  setConfirm(text);
                  if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: null }));
                }}
                onBlur={() => {
                  if (confirm && password && confirm !== password) {
                    setErrors((prev) => ({ ...prev, confirm: 'As senhas não coincidem.' }));
                  }
                }}
                placeholder="***"
                error={errors.confirm}
                editable={loaded && !loading}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType={password ? 'next' : 'done'}
                onSubmitEditing={() => (password ? currentRef.current?.focus() : handleSave())}
                accessibilityLabel="Confirmar senha"
              />
            </LabeledField>

            {password || confirm ? (
              <LabeledField label="Senha atual" gap={L.fieldGap}>
                <PasswordField
                  ref={currentRef}
                  showToggle={false}
                  value={current}
                  onChangeText={(text) => {
                    setCurrent(text);
                    if (errors.current) setErrors((prev) => ({ ...prev, current: null }));
                  }}
                  placeholder="***"
                  error={errors.current}
                  editable={loaded && !loading}
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  accessibilityLabel="Senha atual (obrigatória para trocar a senha)"
                />
              </LabeledField>
            ) : null}

            {formError ? (
              <Text style={styles.formError} accessibilityRole="alert">
                {formError}
              </Text>
            ) : null}

            <View style={styles.submit}>
              <Button label="Salvar" onPress={handleSave} loading={loading} disabled={!loaded} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: profileLayout.avatarTop,
    paddingBottom: L.contentPaddingBottom,
  },
  form: { marginTop: L.formTop },
  formError: { marginTop: 8, fontSize: fontSizes.error, color: colors.error, textAlign: 'center' },
  submit: { marginTop: L.submitTop },
});
