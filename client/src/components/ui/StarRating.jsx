import { useState } from 'react';
import { Star } from 'lucide-react';
import './StarRating.css';

const STARS = [1, 2, 3, 4, 5];

/**
 * Display mode (product cards):   <StarRating value={4.3} count={27} />
 * Input mode (review form):       <StarRating value={rating} onChange={setRating} />
 *
 * Display mode shows partial stars (4.3 → four full stars and 30% of the fifth).
 */
export default function StarRating({ value = 0, count, size = 16, onChange, showValue = false, className = '' }) {
  const [hover, setHover] = useState(0);
  const rating = Math.max(0, Math.min(5, Number(value) || 0));

  if (onChange) {
    const shown = hover || rating;
    return (
      <div
        className={`stars stars--input ${className}`}
        role="radiogroup"
        aria-label="Your rating"
        onMouseLeave={() => setHover(0)}
      >
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            className={`stars__btn ${star <= shown ? 'is-on' : ''}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(0)}
          >
            <Star size={size + 8} strokeWidth={1.5} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`stars ${className}`}>
      <span className="sr-only">
        Rated {rating.toFixed(1)} out of 5{count !== undefined ? `, ${count} reviews` : ''}
      </span>
      <span className="stars__row" aria-hidden="true">
        {STARS.map((star) => {
          const fill = Math.max(0, Math.min(1, rating - (star - 1)));
          return (
            <span key={star} className="stars__star" style={{ width: size, height: size }}>
              <Star size={size} strokeWidth={1.5} className="stars__empty" />
              <span className="stars__fill" style={{ width: `${fill * 100}%` }}>
                <Star size={size} strokeWidth={1.5} />
              </span>
            </span>
          );
        })}
      </span>
      {showValue && (
        <span className="stars__value" aria-hidden="true">
          {rating.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className="stars__count" aria-hidden="true">
          ({count})
        </span>
      )}
    </div>
  );
}
