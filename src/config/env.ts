/**
 * Configuração lida de variáveis de ambiente do Expo (prefixo EXPO_PUBLIC_).
 *
 * ATENÇÃO: variáveis EXPO_PUBLIC_* são embutidas no bundle do app e ficam
 * visíveis para qualquer pessoa. Use apenas para URLs públicas — NUNCA para
 * senhas, chaves secretas ou tokens. A chave do Gemini fica SÓ no backend.
 *
 * O acesso precisa ser `process.env.EXPO_PUBLIC_NOME` (propriedade estática),
 * senão o Expo não consegue substituir o valor no build.
 */
export const env = {
  /** URL base do backend TechPath (sem barra no final). Ex.: http://192.168.0.15:3000 */
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, ''),
  /** URL da página de Termos de Serviço (ainda não definida no projeto web). */
  termsUrl: (process.env.EXPO_PUBLIC_TERMS_URL ?? '').trim(),
  /** URL da página de Política de Privacidade (ainda não definida no projeto web). */
  privacyUrl: (process.env.EXPO_PUBLIC_PRIVACY_URL ?? '').trim(),
};
