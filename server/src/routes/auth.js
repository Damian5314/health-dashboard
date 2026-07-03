import { Router } from "express";
import crypto from "crypto";
import {
  buildAuthorizeUrl,
  exchangeCodeForTokens,
  isLoggedIn,
  logout,
} from "../fitbitClient.js";

const router = Router();

// Single-user local app: one pending state value is enough to guard against CSRF.
let pendingState = null;

router.get("/login", (req, res) => {
  pendingState = crypto.randomBytes(16).toString("hex");
  res.redirect(buildAuthorizeUrl(pendingState));
});

router.get("/callback", async (req, res) => {
  const { code, state, error, error_description: errorDescription } = req.query;
  const clientOrigin = process.env.CLIENT_ORIGIN;

  if (error) {
    return res.redirect(
      `${clientOrigin}/?auth_error=${encodeURIComponent(errorDescription || error)}`
    );
  }
  if (!state || state !== pendingState) {
    return res.redirect(`${clientOrigin}/?auth_error=invalid_state`);
  }
  pendingState = null;

  try {
    await exchangeCodeForTokens(code);
    res.redirect(`${clientOrigin}/?connected=1`);
  } catch (err) {
    console.error("Fitbit token exchange failed:", err.response?.data || err.message);
    res.redirect(`${clientOrigin}/?auth_error=token_exchange_failed`);
  }
});

router.get("/status", (req, res) => {
  res.json({ connected: isLoggedIn() });
});

router.post("/logout", (req, res) => {
  logout();
  res.json({ ok: true });
});

export default router;
