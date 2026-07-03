import axios from "axios";
import { loadTokens, saveTokens, clearTokens } from "./tokenStore.js";

const AUTHORIZE_URL = "https://www.fitbit.com/oauth2/authorize";
const TOKEN_URL = "https://api.fitbit.com/oauth2/token";
const API_BASE = "https://api.fitbit.com";

// Scopes needed for the dashboard: daily activity, heart rate, sleep, weight, profile.
const SCOPES = ["activity", "heartrate", "sleep", "weight", "profile"].join(" ");

function basicAuthHeader() {
  const creds = `${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`;
  return `Basic ${Buffer.from(creds).toString("base64")}`;
}

export function buildAuthorizeUrl(state) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.FITBIT_CLIENT_ID,
    redirect_uri: process.env.FITBIT_REDIRECT_URI,
    scope: SCOPES,
    state,
  });
  return `${AUTHORIZE_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens(code) {
  const params = new URLSearchParams({
    client_id: process.env.FITBIT_CLIENT_ID,
    grant_type: "authorization_code",
    redirect_uri: process.env.FITBIT_REDIRECT_URI,
    code,
  });
  const { data } = await axios.post(TOKEN_URL, params, {
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
  persistTokens(data);
  return data;
}

async function refreshTokens(refreshToken) {
  const params = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  const { data } = await axios.post(TOKEN_URL, params, {
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
  persistTokens(data);
  return data;
}

function persistTokens(data) {
  saveTokens({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user_id: data.user_id,
    scope: data.scope,
    expires_at: Date.now() + data.expires_in * 1000,
  });
}

export function isLoggedIn() {
  return !!loadTokens();
}

export function logout() {
  clearTokens();
}

async function getValidAccessToken() {
  const tokens = loadTokens();
  if (!tokens) {
    const err = new Error("Not authenticated with Fitbit");
    err.status = 401;
    throw err;
  }
  // Refresh a little before actual expiry to avoid races.
  if (Date.now() > tokens.expires_at - 60_000) {
    const refreshed = await refreshTokens(tokens.refresh_token);
    return refreshed.access_token;
  }
  return tokens.access_token;
}

// Authenticated GET against the Fitbit Web API, e.g. fitbitGet("/1/user/-/profile.json")
export async function fitbitGet(endpoint) {
  const accessToken = await getValidAccessToken();
  try {
    const { data } = await axios.get(`${API_BASE}${endpoint}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return data;
  } catch (err) {
    if (err.response) {
      const wrapped = new Error(
        `Fitbit API error ${err.response.status} for ${endpoint}: ${JSON.stringify(err.response.data)}`
      );
      wrapped.status = err.response.status;
      throw wrapped;
    }
    throw err;
  }
}
