/**
 * Regras PURAS da foto de perfil (testáveis sem o módulo nativo).
 */
export type PermissionInfo = { granted: boolean; canAskAgain: boolean };

export type PermissionDecision = 'granted' | 'ask_again' | 'open_settings';

/**
 * - concedida → segue;
 * - negada mas ainda pode perguntar → explica e permite tentar de novo;
 * - negada "para sempre" → só pelas configurações do aparelho.
 */
export function decidePermission(p: PermissionInfo): PermissionDecision {
  if (p.granted) return 'granted';
  return p.canAskAgain ? 'ask_again' : 'open_settings';
}

/** Limite da foto guardada (base64). ~600 KB cobre 512×512 em qualidade 0,6 com folga. */
export const MAX_PHOTO_BASE64_LENGTH = 800_000;

export function toDataUri(base64: string | null | undefined): string | null {
  if (!base64 || base64.length > MAX_PHOTO_BASE64_LENGTH) return null;
  return `data:image/jpeg;base64,${base64}`;
}

export const permissionMessage = (source: 'camera' | 'library', decision: PermissionDecision) => {
  const what = source === 'camera' ? 'à câmera' : 'às suas fotos';
  return decision === 'open_settings'
    ? `O acesso ${what} foi negado. Para escolher uma foto, libere a permissão nas configurações do aparelho. Você pode continuar usando o app normalmente com o avatar padrão.`
    : `Sem acesso ${what} não é possível escolher a foto. Você pode tentar de novo quando quiser; o app continua funcionando com o avatar padrão.`;
};
