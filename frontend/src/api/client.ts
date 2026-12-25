import type {
  ApiCallResult,
  BenchmarkRequest,
  BenchmarkResponse,
  ConformalRequest,
  ConformalResponse,
  HealthResponse,
  LifterRequest,
  LifterResponse,
  ProfileMapResponse,
} from "./types";

async function fetchJson<T>(
  path: string,
  init?: RequestInit,
  timeoutMs = 4500,
): Promise<ApiCallResult<T>> {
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

// Allows for a Lambda cold start on the first request.
const LAB_TIMEOUT_MS = 10_000;

function postJson<T>(path: string, payload: unknown, signal: AbortSignal): Promise<ApiCallResult<T>> {
  return fetchJson<T>(path, { method: "POST", body: JSON.stringify(payload), signal }, LAB_TIMEOUT_MS);
}

export const runConformal = (payload: ConformalRequest, signal: AbortSignal) =>
  postJson<ConformalResponse>("/api/v1/conformal/intervals", payload, signal);

export const runBenchmark = (payload: BenchmarkRequest, signal: AbortSignal) =>
  postJson<BenchmarkResponse>("/api/v1/football/benchmark", payload, signal);

export const classifyLifter = (payload: LifterRequest, signal: AbortSignal) =>
  postJson<LifterResponse>("/api/v1/powerlifting/profile", payload, signal);

export const fetchProfileMap = (_payload: null, signal: AbortSignal) =>
  fetchJson<ProfileMapResponse>("/api/v1/powerlifting/map", { signal }, LAB_TIMEOUT_MS);
