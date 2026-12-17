import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { userApi } from '../services';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

/** Saved products for logged-in customers. Guests are sent to log in. */
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    if (!user || user.role === 'admin') {
      setIds(new Set());
      return;
    }
    userApi
      .getWishlist()
      .then((products) => setIds(new Set(products.map((p) => String(p._id)))))
      .catch(() => {});
  }, [user]);

  const has = useCallback((id) => ids.has(String(id)), [ids]);

  const toggle = useCallback(
    async (product) => {
      if (!user) {
        toast.info('Please log in to save items to your wishlist');
        navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      const id = String(product._id);
      const saved = ids.has(id);
      // Update the heart immediately, then confirm with the server
      setIds((prev) => {
        const next = new Set(prev);
        if (saved) next.delete(id);
        else next.add(id);
        return next;
      });
      try {
        const res = saved ? await userApi.removeFromWishlist(id) : await userApi.addToWishlist(id);
        setIds(new Set(res.ids));
        toast.success(saved ? 'Removed from your wishlist' : 'Saved to your wishlist');
      } catch (err) {
        setIds((prev) => {
          const next = new Set(prev);
          if (saved) next.add(id);
          else next.delete(id);
          return next;
        });
        toast.error(err.message);
      }
    },
    [user, ids, toast, navigate, location]
  );

  const value = useMemo(() => ({ ids, count: ids.size, has, toggle }), [ids, has, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
