import { useEffect, useState } from "react";
import type { ApiCallResult } from "./types";

export interface LabQuery<T> {
  result: ApiCallResult<T> | null
  loading: boolean
  failed: boolean
  retry: () => void
}

// Pass a module-level `run` function: its identity is part of the effect key.
export function useLabQuery<P, T>(
  run: (payload: P, signal: AbortSignal) => Promise<ApiCallResult<T>>,
  payload: P,
): LabQuery<T> {
  const [result, setResult] = useState<ApiCallResult<T> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(payload);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const next = await run(JSON.parse(key) as P, controller.signal);
        if (controller.signal.aborted) return;
        setResult(next);
        setFailed(false);
      } catch {
        if (controller.signal.aborted) return;
        setFailed(true);
      }
      setLoading(false);
    }, 160);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [run, key, attempt]);

  return { result, loading, failed, retry: () => setAttempt((n) => n + 1) };
}
