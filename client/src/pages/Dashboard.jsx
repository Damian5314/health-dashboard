import { useEffect, useState } from "react";
import Header from "../components/Header.jsx";
import StatTile from "../components/StatTile.jsx";
import TrendChart from "../components/TrendChart.jsx";
import SleepStages from "../components/SleepStages.jsx";
import {
  getSummary,
  getStepsTrend,
  getHeart,
  getSleep,
  getWeightTrend,
  getProfile,
  logout,
} from "../api.js";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatDuration(minutes) {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}u ${m}m`;
}

function panelStyle() {
  return {
    background: "var(--surface-1)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    padding: 20,
  };
}

export default function Dashboard({ onDisconnected }) {
  const [date, setDate] = useState(todayISO());
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [heart, setHeart] = useState(null);
  const [sleep, setSleep] = useState(null);
  const [stepsTrend, setStepsTrend] = useState([]);
  const [weightTrend, setWeightTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile()
      .then((p) => setProfile(p.user))
      .catch(() => {});
    getStepsTrend("7d")
      .then((d) => setStepsTrend(mapSteps(d)))
      .catch(() => setStepsTrend([]));
    getWeightTrend("30d")
      .then((d) => setWeightTrend(mapWeight(d)))
      .catch(() => setWeightTrend([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([getSummary(date), getHeart(date), getSleep(date)]).then(
      ([summaryRes, heartRes, sleepRes]) => {
        if (cancelled) return;
        setSummary(summaryRes.status === "fulfilled" ? summaryRes.value : null);
        setHeart(heartRes.status === "fulfilled" ? heartRes.value : null);
        setSleep(sleepRes.status === "fulfilled" ? sleepRes.value : null);
        setLoading(false);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [date]);

  async function handleLogout() {
    await logout();
    onDisconnected();
  }

  const s = summary?.summary;
  const distanceKm = s?.distances?.find((d) => d.activity === "total")?.distance;
  const activeMinutes =
    (s?.veryActiveMinutes || 0) + (s?.fairlyActiveMinutes || 0) + (s?.lightlyActiveMinutes || 0);
  const restingHr = heart?.summary?.["activities-heart"]?.[0]?.value?.restingHeartRate;
  const intraday = mapHeartIntraday(heart?.intraday);
  const mainSleep = sleep?.sleep?.find((r) => r.isMainSleep) || sleep?.sleep?.[0];

  return (
    <div>
      <Header
        date={date}
        onDateChange={setDate}
        onLogout={handleLogout}
        displayName={profile?.displayName}
      />

      <main style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <StatTile label="Stappen" value={s?.steps ?? "—"} loading={loading} />
          <StatTile
            label="Calorieën"
            value={s?.caloriesOut ?? "—"}
            unit="kcal"
            loading={loading}
          />
          <StatTile
            label="Afstand"
            value={distanceKm ? distanceKm.toFixed(1) : "—"}
            unit="km"
            loading={loading}
          />
          <StatTile
            label="Actieve minuten"
            value={activeMinutes || "—"}
            unit="min"
            loading={loading}
          />
          <StatTile
            label="Rust-hartslag"
            value={restingHr ?? "—"}
            unit="bpm"
            loading={loading}
          />
          <StatTile
            label="Slaap"
            value={mainSleep ? formatDuration(mainSleep.minutesAsleep) : "—"}
            loading={loading}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
            gap: 20,
          }}
        >
          <section style={panelStyle()}>
            <h3 style={sectionTitle}>Hartslag ({date})</h3>
            {intraday.length ? (
              <TrendChart data={intraday} xKey="time" yKey="value" unit="bpm" color="var(--series-red)" />
            ) : (
              <div style={emptyNote}>
                Geen minuut-detail beschikbaar. Dit vereist een Fitbit-app met "Personal"
                (intraday) toegang.
              </div>
            )}
          </section>

          <section style={panelStyle()}>
            <h3 style={sectionTitle}>Stappen (laatste 7 dagen)</h3>
            <TrendChart data={stepsTrend} xKey="date" yKey="steps" unit="stappen" color="var(--series-blue)" />
          </section>

          <section style={panelStyle()}>
            <h3 style={sectionTitle}>Slaapfases ({date})</h3>
            <SleepStages summary={mainSleep?.levels?.summary} />
          </section>

          {weightTrend.length > 0 && (
            <section style={panelStyle()}>
              <h3 style={sectionTitle}>Gewicht (laatste 30 dagen)</h3>
              <TrendChart data={weightTrend} xKey="date" yKey="weight" unit="kg" color="var(--series-aqua)" />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

const sectionTitle = {
  margin: "0 0 12px",
  fontSize: 14,
  fontWeight: 600,
  color: "var(--text-primary)",
};

const emptyNote = {
  color: "var(--text-muted)",
  fontSize: 13,
  padding: "24px 0",
  lineHeight: 1.5,
};

function mapSteps(data) {
  const series = data?.["activities-steps"] || [];
  return series.map((d) => ({ date: shortDate(d.dateTime), steps: Number(d.value) }));
}

function mapWeight(data) {
  const series = data?.weight || [];
  return series
    .map((d) => ({ date: shortDate(d.date), weight: d.weight }))
    .sort((a, b) => (a.date > b.date ? 1 : -1));
}

function mapHeartIntraday(intraday) {
  const dataset = intraday?.["activities-heart-intraday"]?.dataset || [];
  // Thin a full day of 1-minute points down to every 5th sample so the chart stays readable.
  return dataset.filter((_, i) => i % 5 === 0).map((d) => ({ time: d.time.slice(0, 5), value: d.value }));
}

function shortDate(isoDate) {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}
