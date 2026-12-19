import type { ApiCallResult, BayesianABRequest, BayesianABResponse, HealthResponse } from "./types";
import { evaluateLocalBayesianAB } from "../simulations/distributions";

async function fetchJson<T>(
  path: string,
  init?: RequestInit,
  timeoutMs = 4500,
): Promise<{ data: T; durationMs: number }> {
  const controller = new AbortController();
  const externalSignal = init?.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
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
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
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

export async function runBayesianAB(
  payload: BayesianABRequest,
  signal?: AbortSignal,
): Promise<ApiCallResult<BayesianABResponse>> {
  try {
    const { data, durationMs } = await fetchJson<BayesianABResponse>("/api/v1/stats/bayesian-ab", {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
    });
    return { data, durationMs, source: "live-api" };
  } catch (err) {
    // Propagate caller-initiated cancellations so superseded slider moves do not flicker to offline mode.
    if (signal?.aborted || (err instanceof DOMException && err.name === "AbortError" && signal?.aborted)) {
      throw err;
    }
    const started = performance.now();
    const data = evaluateLocalBayesianAB(payload);
    return { data, durationMs: Math.max(1, Math.round(performance.now() - started)), source: "local-fallback" };
  }
}
