export default function StatTile({ label, value, unit, loading }) {
  return (
    <div
      style={{
        background: "var(--surface-1)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "16px 18px",
        minWidth: 140,
        flex: "1 1 140px",
      }}
    >
      <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "var(--text-primary)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {loading ? "—" : value}
        </span>
        {unit && !loading && (
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{unit}</span>
        )}
      </div>
    </div>
  );
}
