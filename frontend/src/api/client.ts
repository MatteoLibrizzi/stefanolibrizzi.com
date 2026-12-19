import type { ApiCallResult, BayesianABRequest, BayesianABResponse, HealthResponse } from "./types";
import { evaluateLocalBayesianAB } from "../simulations/distributions";

async function fetchJson<T>(path: string, init?: RequestInit, timeoutMs = 4500): Promise<{ data: T; durationMs: number }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  try {
    const response = await fetch(path, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as T;
    return { data, durationMs: Math.round(performance.now() - started) };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkApiHealth(): Promise<HealthResponse | null> {
  try {
    const { data } = await fetchJson<HealthResponse>("/api/v1/health", undefined, 2500);
    return data;
  } catch {
    return null;
  }
}

export async function runBayesianAB(payload: BayesianABRequest): Promise<ApiCallResult<BayesianABResponse>> {
  try {
    const { data, durationMs } = await fetchJson<BayesianABResponse>("/api/v1/stats/bayesian-ab", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { data, durationMs, source: "live-api" };
  } catch {
    // Keep the interactive lab functional when previewing static builds without the Python server.
    const started = performance.now();
    const data = evaluateLocalBayesianAB(payload);
    return { data, durationMs: Math.max(1, Math.round(performance.now() - started)), source: "local-fallback" };
  }
}
