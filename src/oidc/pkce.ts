import { OIDC_STORAGE_KEYS } from "./storage";

function base64UrlEncode(bytes: Uint8Array): string {
  // btoa expects a binary string
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomBase64Url(bytesLength: number): string {
  const bytes = new Uint8Array(bytesLength);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function sha256Base64Url(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return base64UrlEncode(new Uint8Array(digest));
}

export async function startStytchOidcLogin(params?: {
  redirectPath?: string;
  scope?: string;
}): Promise<void> {
  // Stytch does not expose a browser-friendly /authorize URL on test.stytch.com for this flow.
  // Instead, Stytch's IdentityProvider component expects OAuth params to be present in the URL
  // of *your* hosted authorization page (this repo already serves it at /oauth/authorize).
  const authorizationUrl = new URL("/oauth/authorize", window.location.origin).toString();
  const clientId = import.meta.env.VITE_STYTCH_OIDC_CLIENT_ID;

  const redirectUri = new URL(
    params?.redirectPath ?? "/oidc/callback",
    window.location.origin,
  ).toString();

  // PKCE is required for public clients (no client secret).
  const verifier = randomBase64Url(32);
  const challenge = await sha256Base64Url(verifier);

  const state = randomBase64Url(16);
  const nonce = randomBase64Url(16);

  sessionStorage.setItem(OIDC_STORAGE_KEYS.pkceVerifier, verifier);
  sessionStorage.setItem(OIDC_STORAGE_KEYS.state, state);
  sessionStorage.setItem(OIDC_STORAGE_KEYS.nonce, nonce);

  const scope = params?.scope ?? "openid profile email";

  const url = new URL(authorizationUrl);
  // Stytch Connected Apps authorize flow requires response_type=code
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", scope);
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");

  window.location.assign(url.toString());
}



