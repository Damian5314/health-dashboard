export default function Header({ date, onDateChange, onLogout, displayName }) {
  const today = new Date().toISOString().slice(0, 10);

  function shiftDate(days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    const next = d.toISOString().slice(0, 10);
    if (next <= today) onDateChange(next);
  }

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12,
        padding: "20px 24px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Health Dashboard</div>
        {displayName && (
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{displayName}</div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={() => shiftDate(-1)} style={navBtnStyle}>
          ←
        </button>
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => onDateChange(e.target.value)}
          style={{
            background: "var(--surface-1)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "6px 10px",
            color: "var(--text-primary)",
            fontSize: 13,
          }}
        />
        <button onClick={() => shiftDate(1)} disabled={date >= today} style={navBtnStyle}>
          →
        </button>
        <button onClick={onLogout} style={{ ...navBtnStyle, marginLeft: 8 }}>
          Loskoppelen
        </button>
      </div>
    </header>
  );
}

const navBtnStyle = {
  background: "var(--surface-1)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "6px 12px",
  color: "var(--text-primary)",
  cursor: "pointer",
  fontSize: 13,
};
