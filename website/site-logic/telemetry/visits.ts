// One POST per full page load, counted atomically in Redis by /api/visits. The promise is memoised
// at module scope so React Strict Mode's dev double-invoke (and any re-mount) records the visit only
// once; a fresh load starts a new module scope and a new visit. Vercel Web Analytics holds the full
// breakdown in the dashboard.
let visitPromise: Promise<number> | null = null;
export function recordVisit(): Promise<number> {
  if (!visitPromise) {
    visitPromise = fetch('/api/visits', { method: 'POST' })
      .then((r) => r.json())
      .then((d: { count?: number }) => (typeof d.count === 'number' ? d.count : NaN))
      .catch(() => NaN);
  }
  return visitPromise;
}
