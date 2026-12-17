import { formatPrice, discountPercent } from '../../utils/format';
import './Price.css';

/**
 * Shows the selling price, and when discounted also the original price
 * struck through and the % saved.
 *   <Price price={250} discountPrice={199} />   →  AED 199  AED 250  -20%
 * size: sm | md | lg
 */
export default function Price({ price, discountPrice, size = 'md', showPercent = true, className = '' }) {
  const percent = discountPercent(price, discountPrice);
  const onSale = percent > 0;

  return (
    <div className={`price price--${size} ${className}`}>
      <span className={`price__current ${onSale ? 'price__current--sale' : ''}`}>
        <span className="sr-only">{onSale ? 'Sale price: ' : 'Price: '}</span>
        {formatPrice(onSale ? discountPrice : price)}
      </span>
      {onSale && (
        <>
          <s className="price__original">
            <span className="sr-only">Original price: </span>
            {formatPrice(price)}
          </s>
          {showPercent && <span className="price__percent">-{percent}%</span>}
        </>
      )}
    </div>
  );
}
