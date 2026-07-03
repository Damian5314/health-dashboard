import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const client = axios.create({ baseURL: API_URL });

export function loginUrl() {
  return `${API_URL}/auth/login`;
}

export async function getStatus() {
  const { data } = await client.get("/auth/status");
  return data.connected;
}

export async function logout() {
  await client.post("/auth/logout");
}

export async function getSummary(date) {
  const { data } = await client.get(`/api/summary/${date}`);
  return data;
}

export async function getStepsTrend(period) {
  const { data } = await client.get(`/api/steps-trend/${period}`);
  return data;
}

export async function getHeart(date) {
  const { data } = await client.get(`/api/heart/${date}`);
  return data;
}

export async function getSleep(date) {
  const { data } = await client.get(`/api/sleep/${date}`);
  return data;
}

export async function getSleepTrend(start, end) {
  const { data } = await client.get("/api/sleep-trend", { params: { start, end } });
  return data;
}

export async function getWeightTrend(period) {
  const { data } = await client.get(`/api/weight-trend/${period}`);
  return data;
}

export async function getProfile() {
  const { data } = await client.get("/api/profile");
  return data;
}
