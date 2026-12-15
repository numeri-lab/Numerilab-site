export function chargerPublications(signal) {
  return fetch("/api/publications", { signal });
}

export function chargerArticleParSlug(slug, signal) {
  return fetch(`/api/publications/${encodeURIComponent(slug)}`, { signal });
}
