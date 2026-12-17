import { Heart } from 'lucide-react';
import { Button, EmptyState, Skeleton } from '../../components/ui';
import { ProductGrid } from '../../components/product';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useProductActions from '../../hooks/useProductActions';
import { userApi } from '../../services';
import { useWishlist } from '../../context/WishlistContext';

export default function Wishlist() {
  useDocumentTitle('My Wishlist');
  const actions = useProductActions();
  const { ids } = useWishlist();
  const { data, loading } = useAsync(() => userApi.getWishlist(), []);
  // Hide items as soon as their heart is clicked
  const products = (data || []).filter((p) => ids.has(String(p._id)));

  if (loading) return <Skeleton height={300} radius={12} />;
  if (!products.length) {
    return (
      <EmptyState
        icon={<Heart />}
        title="Your wishlist is empty"
        message="Tap the heart on any product to save it here for later."
        action={<Button to="/shop" variant="dark">Discover products</Button>}
      />
    );
  }
  return (
    <>
      <h2>My Wishlist ({products.length})</h2>
      <ProductGrid products={products} columns={3} {...actions} />
    </>
  );
}
