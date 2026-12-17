import { Minus, Plus } from 'lucide-react';
import './QuantitySelector.css';

/**
 * − [ 2 ] +  used on the product page and in the cart.
 * The value is always kept between `min` and `max` (max = stock available).
 */
export default function QuantitySelector({ value, onChange, min = 1, max = 99, size = 'md', disabled = false, label = 'Quantity' }) {
  const clamp = (n) => Math.min(max, Math.max(min, n));

  return (
    <div className={`qty qty--${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <input
        className="qty__input"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(clamp(n));
        }}
      />
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
