import './PageLoader.css';

/** Shown while a lazy-loaded page downloads. */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="page-loader__ring" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
