import { useEffect, useState, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { OIDC_STORAGE_KEYS, saveOidcTokens, type OidcTokenResponse } from "../oidc/storage";

async function exchangeCode(code: string, redirectUri: string): Promise<OidcTokenResponse> {
  const codeVerifier = sessionStorage.getItem(OIDC_STORAGE_KEYS.pkceVerifier);
  if (!codeVerifier) {
    throw new Error("Missing PKCE verifier in sessionStorage.");
  }
  const res = await fetch("/api/oidc/exchange", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, redirect_uri: redirectUri, code_verifier: codeVerifier }),
  });
  const json = await res.json();
  if (!res.ok) {
    const msg = json?.error?.error_message ?? json?.error ?? `Token exchange failed (${res.status})`;
    throw new Error(msg);
  }
  return json as OidcTokenResponse;
}

const OidcCallback = (): ReactElement => {
  const [status, setStatus] = useState<string>("Completing login…");
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      const qp = new URLSearchParams(window.location.search);
      const code = qp.get("code");
      const returnedState = qp.get("state");
      const err = qp.get("error");
      const errDesc = qp.get("error_description");

      if (err) {
        setError(errDesc ? `${err}: ${errDesc}` : err);
        setStatus("Login failed");
        return;
      }

      if (!code) {
        setError("Missing `code` in callback URL.");
        setStatus("Login failed");
        return;
      }

      const expectedState = sessionStorage.getItem(OIDC_STORAGE_KEYS.state);
      if (!expectedState || !returnedState || returnedState !== expectedState) {
        setError("State mismatch. Please retry login.");
        setStatus("Login failed");
        return;
      }

      const verifier = sessionStorage.getItem(OIDC_STORAGE_KEYS.pkceVerifier);
      if (!verifier) {
        setError("Missing PKCE verifier. Please retry login.");
        setStatus("Login failed");
        return;
      }

      const redirectUri = new URL("/oidc/callback", window.location.origin).toString();
      setStatus("Exchanging code for tokens…");
      const tokens = await exchangeCode(code, redirectUri);
      saveOidcTokens(tokens);

      // Clean up one-time params
      sessionStorage.removeItem(OIDC_STORAGE_KEYS.pkceVerifier);
      sessionStorage.removeItem(OIDC_STORAGE_KEYS.state);

      setStatus("Login complete. Redirecting…");
      navigate("/saleor-test", { replace: true });
    };

    run().catch((e: any) => {
      setError(e?.message ?? "Unexpected error during token exchange.");
      setStatus("Login failed");
    });
  }, [navigate]);

  return (
    <div className="card">
      <h1>OIDC Callback</h1>
      <p>{status}</p>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default OidcCallback;



