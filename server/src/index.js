import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import apiRoutes from "./routes/api.js";
import { isLoggedIn } from "./fitbitClient.js";

const required = ["FITBIT_CLIENT_ID", "FITBIT_CLIENT_SECRET", "FITBIT_REDIRECT_URI"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(
    `Missing required environment variables: ${missing.join(", ")}\n` +
      "Copy server/.env.example to server/.env and fill in your Fitbit app credentials."
  );
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.use("/auth", authRoutes);

app.use("/api", (req, res, next) => {
  if (!isLoggedIn()) return res.status(401).json({ error: "not_connected" });
  next();
});
app.use("/api", apiRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal error" });
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Health dashboard server running on http://localhost:${port}`);
});
