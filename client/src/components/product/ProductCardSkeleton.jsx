import Skeleton from '../ui/Skeleton';
import './ProductCard.css';

/** Same shape as ProductCard, shown while products load. */
export default function ProductCardSkeleton() {
  return (
    <div className="product-card" aria-hidden="true">
      <Skeleton height="auto" radius={0} style={{ aspectRatio: '4 / 5' }} />
      <div className="product-card__body">
        <Skeleton width="40%" height={10} />
        <Skeleton width="90%" height={14} />
        <Skeleton width="60%" height={14} />
        <Skeleton width="50%" height={12} />
        <Skeleton width="45%" height={18} style={{ marginTop: 'auto' }} />
        <Skeleton height={36} />
      </div>
    </div>
  );
}
