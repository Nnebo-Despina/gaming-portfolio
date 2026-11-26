import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../api";

/** const { data, loading, error, reload } = useFetch("/faqs/") */
export default function useFetch(path, { token, initial = null } = {}) {
  const [state, setState] = useState({ data: initial, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (path === null) return undefined; // lets callers wait for a value before fetching
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    apiFetch(path, { token, signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setState((s) => ({ ...s, loading: false, error }));
      });
    return () => controller.abort();
  }, [path, token, tick]);

  return { ...state, reload };
}
