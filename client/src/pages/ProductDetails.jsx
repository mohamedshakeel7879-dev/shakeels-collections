import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Heart, ShoppingBag, Zap, Truck, Banknote, ShieldCheck, PackageX } from 'lucide-react';
import {
  Badge, Breadcrumbs, Button, EmptyState, QuantitySelector, StarRating, TextArea, SectionHeading, Skeleton,
} from '../components/ui';
import { Price, ProductGrid, ProductImage } from '../components/product';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useProductActions from '../hooks/useProductActions';
import { productApi } from '../services';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { stockStatus } from '../utils/product';
import { formatDate } from '../utils/format';
import './ProductDetails.css';

const COLOR_HEX = {
  Black: '#1d1d1f', White: '#f2f1ec', Navy: '#1f2f4f', 'Sky Blue': '#8fb6dc', Olive: '#5c6440', Beige: '#cdbb98',
  Maroon: '#6b1f2a', Charcoal: '#3a3c40', Grey: '#8a8d91', Sand: '#d8c7a5', Emerald: '#1f5c46', Khaki: '#b5a27a',
  Brown: '#5e3a22', Tan: '#a8723f', Burgundy: '#5a1a24', Gold: '#d4af37', Silver: '#bfc4c9', 'Rose Gold': '#c98f73',
  Blue: '#1f3a6b', Green: '#1f5c46',
};

function Gallery({ images, name, label }) {
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [images]);
  return (
    <div className="gallery">
      <div className="gallery__main">
        <ProductImage src={images[active]} alt={name} label={label} eager />
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs" role="tablist" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Image ${i + 1}`}
              className={i === active ? 'is-active' : ''}
              onClick={() => setActive(i)}
            >
              <ProductImage src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Reviews({ product }) {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const { data, loading, reload } = useAsync(() => productApi.reviews(product._id, { page, limit: 5 }), [product._id, page]);

  useEffect(() => {
    if (!data) return;
    setItems((prev) => (page === 1 ? data.data : [...prev, ...data.data.filter((r) => !prev.some((p) => p._id === r._id))]));
  }, [data, page]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Please choose a star rating');
    setSending(true);
    try {
      const res = await productApi.addReview(product._id, { rating, comment });
      toast.success(res.message);
      setRating(0);
      setComment('');
      setPage(1);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
    return undefined;
  };

  const total = data?.pagination.total ?? product.numReviews;
  const breakdown = data?.breakdown || {};

  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews__summary">
        <h2 id="reviews-title">Customer Reviews</h2>
        <div className="reviews__score">
          <strong>{product.rating ? product.rating.toFixed(1) : '–'}</strong>
          <div>
            <StarRating value={product.rating} size={18} />
            <p className="text-muted">Based on {total} review{total === 1 ? '' : 's'}</p>
          </div>
        </div>
        <ul className="reviews__bars">
          {[5, 4, 3, 2, 1].map((r) => {
            const n = breakdown[r] || 0;
            return (
              <li key={r}>
                <span>{r} ★</span>
                <span className="reviews__bar">
                  <span style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
                </span>
                <span>{n}</span>
              </li>
            );
          })}
        </ul>

        {user && user.role !== 'admin' ? (
          <form className="reviews__form" onSubmit={submit}>
            <h3>Write a review</h3>
            <StarRating value={rating} onChange={setRating} />
            <TextArea label="Your review" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you like about it?" />
            <Button type="submit" variant="dark" loading={sending}>Submit review</Button>
          </form>
        ) : (
          !user && (
            <p className="reviews__login">
              <Link className="link" to={`/login?redirect=${encodeURIComponent(location.pathname)}`}>Log in</Link> to write a review.
            </p>
          )
        )}
      </div>

      <div className="reviews__list">
        {loading && page === 1 && <Skeleton height={90} />}
        {!loading && items.length === 0 && <p className="text-muted">No reviews yet. Be the first to share your thoughts.</p>}
        {items.map((r) => (
          <article key={r._id} className="review">
            <header>
              <span className="review__avatar">{r.name.charAt(0)}</span>
              <div>
                <strong>{r.name}</strong>
                <StarRating value={r.rating} size={13} />
              </div>
              <time dateTime={r.createdAt}>{formatDate(r.createdAt)}</time>
            </header>
            {r.comment && <p>{r.comment}</p>}
          </article>
        ))}
        {data && page < data.pagination.pages && (
          <Button variant="outline" onClick={() => setPage((p) => p + 1)} loading={loading}>
            Show more reviews
          </Button>
        )}
      </div>
    </section>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const actions = useProductActions();
  const { data, loading, error } = useAsync(() => productApi.get(id), [id]);
  const product = data?.data;
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  useDocumentTitle(product?.name || 'Product');

  useEffect(() => {
    setSize('');
    setColor(product?.colors?.[0] || '');
    setQty(1);
    setSizeError(false);
  }, [product]);

  if (loading) {
    return (
      <div className="container pdp">
        <div className="pdp__grid">
          <Skeleton height="auto" style={{ aspectRatio: '4 / 5' }} radius={12} />
          <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <Skeleton width="30%" />
            <Skeleton width="80%" height={36} />
            <Skeleton width="40%" height={24} />
            <Skeleton height={120} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section">
        <EmptyState icon={<PackageX />} title="Product not found" message="This product may have been removed or is no longer available." action={<Button to="/shop" variant="dark">Continue shopping</Button>} />
      </div>
    );
  }

  const status = stockStatus(product.stock);
  const outOfStock = status.key === 'out';
  const maxQty = Math.max(1, Math.min(product.stock, 10));
  const label = product.subcategoryName || product.categoryName;

  const add = async (mode) => {
    if (product.sizes?.length && !size) {
      setSizeError(true);
      document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(mode);
    const ok = await addItem(product, { quantity: qty, size, color, silent: mode === 'buy' });
    setBusy(null);
    if (ok && mode === 'buy') navigate('/checkout');
  };

  const crumbs = [
    { label: 'Home', to: '/' },
    { label: product.categoryName, to: `/shop?category=${product.category}` },
    product.subcategory && { label: product.subcategoryName, to: `/shop?category=${product.category}&subcategory=${product.subcategory}` },
    { label: product.name },
  ].filter(Boolean);

  return (
    <>
      <div className="container pdp">
        <Breadcrumbs items={crumbs} />
        <div className="pdp__grid">
          <Gallery images={product.images?.length ? product.images : ['']} name={product.name} label={label} />

          <div className="pdp__info">
            <p className="eyebrow">{label}</p>
            <h1 className="pdp__name">{product.name}</h1>
            <a href="#reviews" className="pdp__rating">
              <StarRating value={product.rating} count={product.numReviews} size={16} showValue />
            </a>

            <div className="pdp__price">
              <Price price={product.price} discountPrice={product.discountPrice} size="lg" />
              {product.discountPrice && (
                <span className="pdp__vat">You save AED {product.price - product.discountPrice}</span>
              )}
            </div>

            <div className="pdp__badges">
              <Badge variant={status.variant}>{status.label}</Badge>
              {product.isNewArrival && <Badge variant="dark">New arrival</Badge>}
              {!outOfStock && <span className="text-muted pdp__stock">{product.stock} in stock</span>}
            </div>

            <p className="pdp__desc">{product.description}</p>

            {product.colors?.length > 0 && (
              <div className="pdp__option">
                <p className="pdp__option-label">
                  Colour: <strong>{color}</strong>
                </p>
                <div className="swatches" role="radiogroup" aria-label="Colour">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={color === c}
                      aria-label={c}
                      title={c}
                      className={`swatch ${color === c ? 'is-active' : ''}`}
                      onClick={() => setColor(c)}
                    >
                      <span style={{ background: COLOR_HEX[c] || '#ccc' }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="pdp__option" id="size-picker">
                <p className="pdp__option-label">
                  Size: <strong>{size || 'Please choose'}</strong>
                </p>
                <div className="sizes" role="radiogroup" aria-label="Size">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={size === s}
                      className={`size ${size === s ? 'is-active' : ''}`}
                      onClick={() => {
                        setSize(s);
                        setSizeError(false);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {sizeError && <p className="field__error" role="alert">Please choose a size</p>}
              </div>
            )}

            <div className="pdp__buy">
              <QuantitySelector value={qty} onChange={setQty} max={maxQty} disabled={outOfStock} />
              <Button variant="dark" size="lg" onClick={() => add('cart')} loading={busy === 'cart'} disabled={outOfStock} iconLeft={<ShoppingBag size={18} />}>
                {outOfStock ? 'Sold Out' : 'Add to Cart'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className={`pdp__wish ${wishlist.has(product._id) ? 'is-active' : ''}`}
                onClick={() => wishlist.toggle(product)}
                aria-pressed={wishlist.has(product._id)}
                aria-label={wishlist.has(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                iconLeft={<Heart size={20} />}
              />
            </div>
            {!outOfStock && (
              <Button size="lg" fullWidth onClick={() => add('buy')} loading={busy === 'buy'} iconLeft={<Zap size={18} />}>
                Buy Now
              </Button>
            )}

            <ul className="pdp__perks">
              <li><Truck size={18} /> Free delivery across the UAE on orders over AED 200</li>
              <li><Banknote size={18} /> Cash on Delivery available</li>
              <li><ShieldCheck size={18} /> Secure checkout &amp; genuine products</li>
            </ul>
          </div>
        </div>

        {product.specifications?.length > 0 && (
          <section className="pdp__specs" aria-labelledby="specs-title">
            <h2 id="specs-title">Specifications</h2>
            <dl>
              {product.specifications.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
              {product.sizes?.length > 0 && (
                <div>
                  <dt>Available sizes</dt>
                  <dd>{product.sizes.join(', ')}</dd>
                </div>
              )}
              {product.colors?.length > 0 && (
                <div>
                  <dt>Available colours</dt>
                  <dd>{product.colors.join(', ')}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        <Reviews product={product} />
      </div>

      {data.related?.length > 0 && (
        <section className="section section--grey">
          <div className="container">
            <SectionHeading eyebrow="You may also like" title="Related Products" align="left" />
            <ProductGrid products={data.related} {...actions} />
          </div>
        </section>
      )}
    </>
  );
}
