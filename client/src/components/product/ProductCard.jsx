import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import StarRating from '../ui/StarRating';
import Price from './Price';
import ProductImage from './ProductImage';
import { productUrl, productDiscount, stockStatus } from '../../utils/product';
import { assetUrl } from '../../utils/asset';
import './ProductCard.css';

/**
 * The product card used in every grid: shop, trending, offers, new arrivals, wishlist.
 *
 * Shows (per the brief): image, name, price, discount price, discount %, star rating,
 * availability, View Details, Add to Cart and Wishlist.
 *
 * It only displays and reports clicks. The parent decides what happens:
 *   <ProductCard product={p} onAddToCart={add} onToggleWishlist={toggle} isWishlisted={has(p._id)} />
 */
export default function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  addingToCart = false,
}) {
  const { name, images = [], price, discountPrice, rating = 0, numReviews = 0, stock = 0 } = product;
  const url = productUrl(product);
  const discount = productDiscount(product);
  const status = stockStatus(stock);
  const outOfStock = status.key === 'out';
  const categoryLabel = product.subcategoryName || product.categoryName;

  return (
    <article className={`product-card ${outOfStock ? 'product-card--out' : ''}`}>
      <div className="product-card__media">
        <Link to={url} className="product-card__image-link" tabIndex={-1} aria-hidden="true">
          <ProductImage src={images[0]} alt={name} label={categoryLabel} />
          {images[1] && (
            <img src={assetUrl(images[1])} alt="" className="product-card__alt-image" loading="lazy" decoding="async" />
          )}
        </Link>

        <div className="product-card__badges">
          {product.isNewArrival && <Badge variant="dark">New</Badge>}
          {discount > 0 && <Badge variant="gold">-{discount}%</Badge>}
          {outOfStock && <Badge variant="muted">Sold out</Badge>}
        </div>

        {onToggleWishlist && (
          <button
            type="button"
            className={`product-card__wishlist ${isWishlisted ? 'is-active' : ''}`}
            onClick={() => onToggleWishlist(product)}
            aria-pressed={isWishlisted}
            aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          >
            <Heart size={18} />
          </button>
        )}
      </div>

      <div className="product-card__body">
        {categoryLabel && <p className="product-card__category">{categoryLabel}</p>}
        <h3 className="product-card__name">
          <Link to={url}>{name}</Link>
        </h3>

        <StarRating value={rating} count={numReviews} size={13} />

        <div className="product-card__meta">
          <Price price={price} discountPrice={discountPrice} showPercent={false} />
          <span className={`product-card__stock product-card__stock--${status.key}`}>{status.label}</span>
        </div>

        <div className="product-card__actions">
          <Button
            to={url}
            variant="outline"
            size="sm"
            className="product-card__view"
            aria-label={`View details of ${name}`}
            title="View details"
            iconLeft={<Eye size={16} />}
          >
            <span className="product-card__view-text">View Details</span>
          </Button>
          <Button
            variant="dark"
            size="sm"
            className="product-card__add"
            onClick={() => onAddToCart?.(product)}
            disabled={outOfStock}
            loading={addingToCart}
            iconLeft={<ShoppingBag size={16} />}
          >
            {outOfStock ? 'Sold Out' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </article>
  );
}
