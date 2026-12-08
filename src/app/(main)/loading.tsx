export default function Loading() {
  return (
    <div className="loading-state" role="status">
      <span className="sr-only">Loading page…</span>
      <div className="loading-heading" aria-hidden="true" />
      <div className="problem-grid" aria-hidden="true">
        {[1, 2, 3].map((item) => (
          <div key={item} className="loading-card" />
        ))}
      </div>
    </div>
  );
}
