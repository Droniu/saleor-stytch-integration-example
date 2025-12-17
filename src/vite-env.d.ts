/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STYTCH_PUBLIC_TOKEN: string;
  readonly VITE_SALEOR_API_URL: string;

  // OIDC (Authorization Code + PKCE) config for Stytch acting as the IdP
  readonly VITE_STYTCH_OIDC_CLIENT_ID: string;
  readonly VITE_STYTCH_OIDC_AUTHORIZATION_URL: string;
  readonly VITE_STYTCH_OIDC_TOKEN_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
