import { useCallback, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

/** Everything a product grid needs: add to cart (with spinner) and wishlist hearts. */
export default function useProductActions() {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const [addingId, setAddingId] = useState(null);

  const onAddToCart = useCallback(
    async (product) => {
      setAddingId(product._id);
      await addItem(product);
      setAddingId(null);
    },
    [addItem]
  );

  return { onAddToCart, onToggleWishlist: wishlist.toggle, isWishlisted: wishlist.has, addingId };
}
