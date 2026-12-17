import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

/**
 * Returns the page numbers to show, with '…' for gaps.
 *   getPageItems(5, 10) → [1, '…', 4, 5, 6, '…', 10]
 */
export function getPageItems(page, pages, siblings = 1) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);

  const start = Math.max(2, page - siblings);
  const end = Math.min(pages - 1, page + siblings);
  const items = [1];
  if (start > 2) items.push('…');
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < pages - 1) items.push('…');
  items.push(pages);
  return items;
}

export default function Pagination({ page, pages, onPageChange, className = '' }) {
  if (!pages || pages <= 1) return null;
  const items = getPageItems(page, pages);

  return (
    <nav className={`pagination ${className}`} aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>

      <ol className="pagination__list">
        {items.map((item, i) =>
          item === '…' ? (
            <li key={`gap-${i}`} className="pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className={`pagination__btn ${item === page ? 'is-active' : ''}`}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </button>
            </li>
          )
        )}
      </ol>

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
