import { useEffect, useState } from "react";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { getStatus } from "./api.js";

export default function App() {
  const [connected, setConnected] = useState(null);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth_error")) setAuthError(params.get("auth_error"));
    if (params.has("connected") || params.has("auth_error")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    getStatus()
      .then(setConnected)
      .catch(() => setConnected(false));
  }, []);

  if (connected === null) {
    return (
      <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--text-muted)" }}>Laden…</span>
      </div>
    );
  }

  if (!connected) {
    return <Login error={authError} />;
  }

  return <Dashboard onDisconnected={() => setConnected(false)} />;
}
