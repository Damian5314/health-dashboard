import { loginUrl } from "../api.js";

export default function Login({ error }) {
  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 420,
          background: "var(--surface-1)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: 32,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Health Dashboard</div>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.5 }}>
          Koppel je Fitbit-account om je stappen, hartslag, slaap en gewicht hier te
          bekijken — zonder dat je telefoon erbij nodig is.
        </p>
        {error && (
          <div
            style={{
              color: "var(--status-critical)",
              fontSize: 13,
              margin: "12px 0",
            }}
          >
            Verbinden mislukt: {error}
          </div>
        )}
        <a
          href={loginUrl()}
          style={{
            display: "inline-block",
            marginTop: 16,
            background: "var(--series-blue)",
            color: "#fff",
            padding: "10px 20px",
            borderRadius: 8,
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Verbind met Fitbit
        </a>
      </div>
    </div>
  );
}
