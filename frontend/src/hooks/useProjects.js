import useFetch from "./useApi";

/** useProjects("web-dev") or useProjects() for everything. Optionally { featured: true }. */
export default function useProjects(category, { featured = false } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (featured) params.set("featured", "true");
  const qs = params.toString();
  const { data, loading, error, reload } = useFetch(`/projects/${qs ? `?${qs}` : ""}`, { initial: [] });
  return { projects: data ?? [], loading, error, reload };
}
