import { Router } from "express";
import { fitbitGet } from "../fitbitClient.js";

const router = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$|^today$/;
const PERIOD_RE = /^(1d|7d|30d|1w|1m|3m|6m|1y)$/;

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function asyncRoute(handler) {
  return (req, res, next) => handler(req, res, next).catch(next);
}

// Daily activity summary: steps, calories, distance, active minutes.
router.get(
  "/summary/:date",
  asyncRoute(async (req, res) => {
    const { date } = req.params;
    if (!DATE_RE.test(date)) return badRequest(res, "Invalid date");
    const data = await fitbitGet(`/1/user/-/activities/date/${date}.json`);
    res.json(data);
  })
);

// Steps over a trailing period, for the trend chart.
router.get(
  "/steps-trend/:period",
  asyncRoute(async (req, res) => {
    const { period } = req.params;
    if (!PERIOD_RE.test(period)) return badRequest(res, "Invalid period");
    const data = await fitbitGet(`/1/user/-/activities/steps/date/today/${period}.json`);
    res.json(data);
  })
);

// Heart rate: daily summary (resting HR + zones) plus 1-minute intraday if the
// app has Personal (intraday) access. Intraday failures are non-fatal.
router.get(
  "/heart/:date",
  asyncRoute(async (req, res) => {
    const { date } = req.params;
    if (!DATE_RE.test(date)) return badRequest(res, "Invalid date");

    const summary = await fitbitGet(`/1/user/-/activities/heart/date/${date}/1d.json`);

    let intraday = null;
    try {
      intraday = await fitbitGet(`/1/user/-/activities/heart/date/${date}/1d/1min.json`);
    } catch (err) {
      // Intraday requires "Personal" app access on Fitbit's side; degrade gracefully.
      intraday = null;
    }

    res.json({ summary, intraday });
  })
);

// Sleep for a single night.
router.get(
  "/sleep/:date",
  asyncRoute(async (req, res) => {
    const { date } = req.params;
    if (!DATE_RE.test(date)) return badRequest(res, "Invalid date");
    const data = await fitbitGet(`/1.2/user/-/sleep/date/${date}.json`);
    res.json(data);
  })
);

// Sleep across a date range, for the trend chart. Fitbit caps ranges at 100 days.
router.get(
  "/sleep-trend",
  asyncRoute(async (req, res) => {
    const { start, end } = req.query;
    if (!DATE_RE.test(start) || !DATE_RE.test(end)) return badRequest(res, "Invalid date range");
    const data = await fitbitGet(`/1.2/user/-/sleep/date/${start}/${end}.json`);
    res.json(data);
  })
);

// Body weight over a trailing period.
router.get(
  "/weight-trend/:period",
  asyncRoute(async (req, res) => {
    const { period } = req.params;
    if (!PERIOD_RE.test(period)) return badRequest(res, "Invalid period");
    const data = await fitbitGet(`/1/user/-/body/log/weight/date/today/${period}.json`);
    res.json(data);
  })
);

router.get(
  "/profile",
  asyncRoute(async (req, res) => {
    const data = await fitbitGet("/1/user/-/profile.json");
    res.json(data);
  })
);

export default router;
