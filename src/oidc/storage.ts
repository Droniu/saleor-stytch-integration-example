export const OIDC_STORAGE_KEYS = {
  pkceVerifier: "stytch_oidc_pkce_verifier",
  state: "stytch_oidc_state",
  nonce: "stytch_oidc_nonce",
  tokens: "stytch_oidc_tokens",
} as const;

export type OidcTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in?: number;
  refresh_token?: string;
  id_token?: string;
  scope?: string;
};

export function saveOidcTokens(tokens: OidcTokenResponse): void {
  sessionStorage.setItem(OIDC_STORAGE_KEYS.tokens, JSON.stringify(tokens));
}

export function loadOidcTokens(): OidcTokenResponse | null {
  const raw = sessionStorage.getItem(OIDC_STORAGE_KEYS.tokens);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OidcTokenResponse;
  } catch {
    return null;
  }
}

export function clearOidcSession(): void {
  sessionStorage.removeItem(OIDC_STORAGE_KEYS.pkceVerifier);
  sessionStorage.removeItem(OIDC_STORAGE_KEYS.state);
  sessionStorage.removeItem(OIDC_STORAGE_KEYS.nonce);
  sessionStorage.removeItem(OIDC_STORAGE_KEYS.tokens);
}
