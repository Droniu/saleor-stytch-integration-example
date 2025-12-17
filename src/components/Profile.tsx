import { useStytch, useStytchSession, useStytchUser } from "@stytch/react";
import { useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";

/*
The Profile component is shown to a user that is logged in.

This component renders the full User and Session object for education. 

This component also includes a log out button which is accomplished by making a method call to revoking the existing session
*/
const Profile = (): ReactElement => {
  const stytch = useStytch();
  const navigate = useNavigate();
  // Get the Stytch User object if available
  const { user } = useStytchUser();
  // Get the Stytch Session object if available
  const { session } = useStytchSession();
  const [apiMessage, setApiMessage] = useState<string>("");

  const callApi = async () => {
    const res = await fetch("/api/resources", { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      setApiMessage(data.message);
    } else {
      setApiMessage("Request failed");
    }
  };

  return (
    <div className="card">
      <h1>Profile</h1>
      <h2>User object</h2>
      <pre className="code-block">
        <code>{JSON.stringify(user, null, 2)}</code>
      </pre>

      <h2>Session object</h2>
      <pre className="code-block">
        <code>{JSON.stringify(session, null, 2)}</code>
      </pre>
      <p>
        You are logged in, and a Session has been created. The SDK stores the
        Session as a token and a JWT in the browser cookies as{" "}
        <span className="code">stytch_session</span> and{" "}
        <span className="code">stytch_session_jwt</span> respectively.
      </p>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <button className="primary" onClick={callApi}>
          Call Protected API
        </button>
        <button className="primary" onClick={() => navigate("/saleor-test")}>
          Test Saleor Integration
        </button>
        <button className="secondary" onClick={() => stytch.session.revoke()}>
          Log out
        </button>
      </div>
      {apiMessage && <p className="success">{apiMessage}</p>}
    </div>
  );
};

export default Profile;
