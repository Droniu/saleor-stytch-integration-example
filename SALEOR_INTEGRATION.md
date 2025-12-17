# Stytch + Saleor OIDC Integration

This integration allows users to authenticate with Stytch and use the resulting OIDC access token to authenticate with Saleor's GraphQL API.

## Quick Setup

### 1. Stytch Configuration

1. In [Stytch Dashboard](https://stytch.com/dashboard), create a **Connected App**:
   - Navigate to **APIs** → **Connected Apps**
   - In settings, change the authorization URL to `http://localhost:3000/oauth/authorize`
   - Click on add aplication, select First party and public method
   - Note your **Client ID**
   - Add `http://localhost:3000/oidc/callback` to the login redirect URLs

### 2. Saleor Configuration

1. In **Saleor Dashboard** → **Configuration** → **Plugins** → **OpenID Connect**:

| Field              | Value                                                                  |
| ------------------ | ---------------------------------------------------------------------- |
| **JWKS URL**       | `https://test.stytch.com/v1/public/{PROJECT_ID}/.well-known/jwks.json` |
| **User Info URL**  | `https://test.stytch.com/v1/sessions/authenticate`                     |
| **OAuth Audience** | `{PROJECT_ID}` (your Stytch project ID)                                |

Replace `{PROJECT_ID}` with your actual Stytch project ID.

### 3. Environment Variables

Copy `.env.template` to `.env.local` and fill in:

```bash
# Stytch
VITE_STYTCH_PUBLIC_TOKEN=public-token-test-xxxxx
STYTCH_PROJECT_ID=project-test-xxxxx
STYTCH_SECRET=secret-test-xxxxx

# Connected Apps
STYTCH_CONNECTED_APP_CLIENT_ID=connected-app-test-xxxxx
STYTCH_CONNECTED_APP_TOKEN_URL=https://test.stytch.com/v1/public/{PROJECT_ID}/oauth2/token
VITE_STYTCH_OIDC_CLIENT_ID=connected-app-test-xxxxx

# Saleor
VITE_SALEOR_API_URL=https://your-instance.saleor.cloud/graphql/
```

### 4. Test It

```bash
npm start
```

1. Login with Stytch
2. Click **"Test Saleor Integration"**
3. Click **"Login with OIDC"**
4. Click **"Test Saleor (me query)"**

Expected response:

```json
{
  "data": {
    "me": {
      "id": "VXNlcjox",
      "email": "user@example.com"
    }
  }
}
```

## How It Works

1. User authenticates with Stytch (magic link/OAuth)
2. User initiates OIDC flow (requires active Stytch session)
3. Backend exchanges authorization code for access token (PKCE)
4. Frontend uses token to call Saleor GraphQL API
5. Saleor validates token using Stytch's JWKS

**Flow:** `Stytch Auth` → `OIDC Token` → `Saleor API`
