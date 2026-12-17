import ProductCard from './ProductCard';
import ProductCardSkeleton from './ProductCardSkeleton';
import './ProductGrid.css';

/**
 * Responsive product grid: 2 columns on phones, 3 on tablets, 4 on desktop.
 * While `loading` it shows skeleton cards instead.
 *
 *   <ProductGrid products={items} loading={loading}
 *                onAddToCart={add} onToggleWishlist={toggle} isWishlisted={(id) => …} />
 */
export default function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  columns = 4,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = () => false,
  addingId,
}) {
  return (
    <div className={`product-grid product-grid--${columns}`} aria-busy={loading || undefined}>
      {loading
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={isWishlisted(product._id)}
              addingToCart={addingId === product._id}
            />
          ))}
    </div>
  );
}
