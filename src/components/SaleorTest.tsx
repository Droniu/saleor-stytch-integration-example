import { useMemo, useState, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { clearOidcSession, loadOidcTokens } from "../oidc/storage";
import { startStytchOidcLogin } from "../oidc/pkce";

type SaleorMeResponse =
  | { data?: { me?: { id: string; email: string } | null }; errors?: Array<{ message: string }> }
  | any;

const SaleorTest = (): ReactElement => {
  const navigate = useNavigate();
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const tokens = useMemo(() => loadOidcTokens(), []);
  const accessToken = tokens?.access_token ?? "";
  const saleorApiUrl = import.meta.env.VITE_SALEOR_API_URL || "https://dummy-payment-env.eu.saleor.cloud/graphql/";

  const callSaleorMe = async () => {
    if (!accessToken) {
      setError("No access token found. Please log in with OIDC first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const res = await fetch(saleorApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          query: "query { me { id email } }",
        }),
      });

      const text = await res.text();
      if (!res.ok) {
        throw new Error(`Saleor returned ${res.status}: ${text}`);
      }

      const json = JSON.parse(text) as SaleorMeResponse;
      setResult(JSON.stringify(json, null, 2));
    } catch (e: any) {
      setError(e?.message ?? "Saleor test failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearOidcSession();
    navigate("/");
  };

  return (
    <div className="card">
      <h1>Saleor Integration Test</h1>

      <div style={{ marginBottom: "1rem" }}>
        <button className="secondary" onClick={() => navigate("/")}>
          ← Back to Profile
        </button>
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <p>
          <strong>Saleor API:</strong> <span className="code">{saleorApiUrl}</span>
        </p>
        <p>
          <strong>Access Token:</strong>{" "}
          <span className={accessToken ? "code" : "error"}>
            {accessToken ? "Present ✓" : "Missing - Login with OIDC first"}
          </span>
        </p>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {!accessToken && (
          <button className="primary" onClick={() => startStytchOidcLogin()}>
            Login with OIDC
          </button>
        )}
        {accessToken && (
          <>
            <button className="primary" onClick={callSaleorMe} disabled={loading}>
              {loading ? "Loading..." : "Test Saleor (me query)"}
            </button>
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>

      {error && (
        <div style={{ marginTop: "1rem" }}>
          <p className="error">{error}</p>
        </div>
      )}

      {result && (
        <div style={{ marginTop: "1.5rem" }}>
          <h2>Saleor Response</h2>
          <pre className="code-block">
            <code>{result}</code>
          </pre>
        </div>
      )}
    </div>
  );
};

export default SaleorTest;
