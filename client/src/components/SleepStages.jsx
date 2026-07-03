const STAGE_META = {
  deep: { label: "Diepe slaap", color: "var(--series-violet)" },
  rem: { label: "REM-slaap", color: "var(--series-aqua)" },
  light: { label: "Lichte slaap", color: "var(--series-blue)" },
  wake: { label: "Wakker", color: "var(--series-orange)" },
};

const STAGE_ORDER = ["deep", "rem", "light", "wake"];

function formatMinutes(min) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h > 0 ? `${h}u ${m}m` : `${m}m`;
}

export default function SleepStages({ summary }) {
  if (!summary) {
    return (
      <div style={{ color: "var(--text-muted)", fontSize: 13, padding: "24px 0" }}>
        Geen slaapdata voor deze nacht
      </div>
    );
  }

  const total = STAGE_ORDER.reduce((sum, key) => sum + (summary[key]?.minutes || 0), 0);
  if (total === 0) {
    return (
      <div style={{ color: "var(--text-muted)", fontSize: 13, padding: "24px 0" }}>
        Geen fase-detail beschikbaar voor deze nacht
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          height: 16,
          borderRadius: 8,
          overflow: "hidden",
          gap: 2,
          background: "var(--surface-1)",
        }}
      >
        {STAGE_ORDER.map((key) => {
          const minutes = summary[key]?.minutes || 0;
          if (minutes === 0) return null;
          const pct = (minutes / total) * 100;
          return (
            <div
              key={key}
              title={`${STAGE_META[key].label}: ${formatMinutes(minutes)}`}
              style={{ width: `${pct}%`, background: STAGE_META[key].color }}
            />
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 12 }}>
        {STAGE_ORDER.map((key) => {
          const minutes = summary[key]?.minutes || 0;
          return (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: STAGE_META[key].color,
                  display: "inline-block",
                }}
              />
              <span style={{ color: "var(--text-secondary)" }}>{STAGE_META[key].label}</span>
              <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                {formatMinutes(minutes)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
