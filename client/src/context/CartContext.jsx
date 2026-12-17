import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cartApi } from '../services';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const GUEST_KEY = 'sc_guest_cart';
const EMPTY = { items: [], totals: { itemCount: 0, subtotal: 0, discount: 0, shippingFee: 0, total: 0, freeShippingThreshold: 200 } };

function readGuest() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY)) || [];
  } catch {
    return [];
  }
}
function writeGuest(items) {
  try {
    if (items.length) localStorage.setItem(GUEST_KEY, JSON.stringify(items));
    else localStorage.removeItem(GUEST_KEY);
  } catch {
    /* storage unavailable (private mode): cart lasts for this visit only */
  }
}

/**
 * Shopping cart.
 * - Logged in: stored on the server (follows the customer across devices).
 * - Guest: stored in this browser and priced by the server (/cart/preview),
 *   then merged into the account at login.
 * Prices always come from the server, never from the browser.
 */
export function CartProvider({ children }) {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const guestRef = useRef(readGuest());

  const loadGuest = useCallback(async () => {
    const guest = guestRef.current;
    if (!guest.length) return setCart(EMPTY);
    const res = await cartApi.preview(guest);
    // Drop lines the server no longer recognises (deleted products)
    const valid = new Set(res.items.map((i) => i._id));
    guestRef.current = guest.filter((g) => valid.has(g.key));
    writeGuest(guestRef.current);
    setCart(res);
    return undefined;
  }, []);

  const refresh = useCallback(async () => {
    try {
      if (user) setCart(await cartApi.get());
      else await loadGuest();
    } catch {
      /* keep the last known cart */
    } finally {
      setLoading(false);
    }
  }, [user, loadGuest]);

  // When the user logs in, move the guest cart into their account.
  useEffect(() => {
    if (!ready) return;
    (async () => {
      if (user && guestRef.current.length) {
        try {
          setCart(await cartApi.merge(guestRef.current));
          guestRef.current = [];
          writeGuest([]);
        } catch {
          /* ignore; refresh below */
        }
      }
      refresh();
    })();
  }, [user, ready, refresh]);

  const addItem = useCallback(
    async (product, { quantity = 1, size, color, silent = false } = {}) => {
      const chosenSize = size || product.sizes?.[0] || '';
      const chosenColor = color || product.colors?.[0] || '';
      try {
        if (user) {
          setCart(await cartApi.add({ productId: product._id, quantity, size: chosenSize, color: chosenColor }));
        } else {
          const key = `${product._id}|${chosenSize}|${chosenColor}`;
          const guest = [...guestRef.current];
          const line = guest.find((g) => g.key === key);
          if (line) line.quantity = Math.min(10, line.quantity + quantity);
          else guest.push({ key, productId: product._id, quantity, size: chosenSize, color: chosenColor });
          guestRef.current = guest;
          writeGuest(guest);
          await loadGuest();
        }
        if (!silent) toast.success(`${product.name} added to your cart`);
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [user, loadGuest, toast]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      try {
        if (user) setCart(await cartApi.update(itemId, quantity));
        else {
          guestRef.current = guestRef.current.map((g) => (g.key === itemId ? { ...g, quantity } : g));
          writeGuest(guestRef.current);
          await loadGuest();
        }
      } catch (err) {
        toast.error(err.message);
      }
    },
    [user, loadGuest, toast]
  );

  const removeItem = useCallback(
    async (itemId) => {
      try {
        if (user) setCart(await cartApi.remove(itemId));
        else {
          guestRef.current = guestRef.current.filter((g) => g.key !== itemId);
          writeGuest(guestRef.current);
          await loadGuest();
        }
      } catch (err) {
        toast.error(err.message);
      }
    },
    [user, loadGuest, toast]
  );

  const value = useMemo(
    () => ({ ...cart, count: cart.totals.itemCount, loading, addItem, updateQuantity, removeItem, refresh }),
    [cart, loading, addItem, updateQuantity, removeItem, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
