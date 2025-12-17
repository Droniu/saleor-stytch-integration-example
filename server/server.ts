import express, { Express } from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authorizeToken from "./middleware/authorizeToken";
import stytch from "stytch";

const app: Express = express();
dotenv.config({ path: ".env.local" });
app.use(cookieParser());
app.use(express.json());
const port: number = Number(process.env.PORT) || 3001;

const stytchClient = new stytch.Client({
  project_id: process.env.STYTCH_PROJECT_ID as string,
  secret: process.env.STYTCH_SECRET as string,
});

app.get("/api/resources", authorizeToken(), (req, res) => {
  const identity = req.identity;
  res.json({
    message:
      "If you're seeing this, your call was successfully authorized! You are " +
      identity.user_id,
    identity,
  });
});

app.post("/api/oidc/exchange", (req, res) => {
  (async () => {
    try {
      const { code, redirect_uri, code_verifier } = req.body ?? {};
      if (!code || !redirect_uri || !code_verifier) {
        res
          .status(400)
          .json({ error: "Missing code, redirect_uri, or code_verifier" });
        return;
      }

      const client_id = process.env.STYTCH_CONNECTED_APP_CLIENT_ID;
      const token_url =
        process.env.STYTCH_CONNECTED_APP_TOKEN_URL ??
        "https://test.stytch.com/v1/oauth/token";

      if (!client_id || !token_url) {
        res.status(500).json({
          error:
            "Server missing STYTCH_CONNECTED_APP_CLIENT_ID (and optionally STYTCH_CONNECTED_APP_TOKEN_URL)",
        });
        return;
      }

      const body = new URLSearchParams();
      body.set("grant_type", "authorization_code");
      body.set("code", code);
      body.set("redirect_uri", redirect_uri);
      body.set("client_id", client_id);
      body.set("code_verifier", code_verifier);

      const tokenRes = await fetch(token_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      });

      const json = await tokenRes.json();
      if (!tokenRes.ok) {
        res.status(tokenRes.status).json({ error: json });
        return;
      }

      res.json(json);
    } catch (e: any) {
      res.status(500).json({ error: e?.message ?? "Internal server error" });
    }
  })();
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
