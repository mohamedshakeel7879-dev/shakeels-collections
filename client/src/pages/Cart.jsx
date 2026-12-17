import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, AlertTriangle } from 'lucide-react';
import { Button, EmptyState, QuantitySelector, Skeleton } from '../components/ui';
import { ProductImage } from '../components/product';
import OrderSummary from '../components/product/OrderSummary';
import { useCart } from '../context/CartContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatPrice } from '../utils/format';
import './Cart.css';

export default function Cart() {
  useDocumentTitle('Shopping Cart');
  const { items, totals, loading, updateQuantity, removeItem } = useCart();
  const hasStockIssue = items.some((i) => !i.inStock || i.exceedsStock);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <p className="eyebrow">Your selection</p>
          <h1>Shopping Cart</h1>
        </div>
      </section>

      <div className="container cart-page">
        {loading ? (
          <Skeleton height={240} radius={12} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is empty"
            message="Looks like you haven't added anything yet. Explore our latest collection."
            action={<Button to="/shop" variant="dark" iconRight={<ArrowRight size={16} />}>Start Shopping</Button>}
          />
        ) : (
          <div className="cart-page__grid">
            <section aria-label="Cart items">
              <div className="cart-head">
                <span>Product</span>
                <span>Quantity</span>
                <span>Total</span>
              </div>
              <ul className="cart-list">
                {items.map((item) => (
                  <li key={item._id} className="cart-item">
                    <Link to={`/product/${item.product._id}`} className="cart-item__image">
                      <ProductImage src={item.product.image} alt={item.product.name} />
                    </Link>
                    <div className="cart-item__info">
                      <p className="cart-item__cat">{item.product.categoryName}</p>
                      <Link to={`/product/${item.product._id}`} className="cart-item__name">
                        {item.product.name}
                      </Link>
                      <p className="cart-item__variant">
                        {[item.size && `Size: ${item.size}`, item.color && `Colour: ${item.color}`].filter(Boolean).join(' · ')}
                      </p>
                      <p className="cart-item__price">
                        {formatPrice(item.product.finalPrice)}
                        {item.product.discountPrice && <s>{formatPrice(item.product.price)}</s>}
                      </p>
                      {!item.inStock && (
                        <p className="cart-item__warn"><AlertTriangle size={14} /> Out of stock: please remove it</p>
                      )}
                      {item.inStock && item.exceedsStock && (
                        <p className="cart-item__warn"><AlertTriangle size={14} /> Only {item.product.stock} left: please lower the quantity</p>
                      )}
                    </div>
                    <div className="cart-item__qty">
                      <QuantitySelector
                        size="sm"
                        value={item.quantity}
                        max={Math.max(1, Math.min(10, item.product.stock))}
                        onChange={(q) => updateQuantity(item._id, q)}
                      />
                      <button type="button" className="cart-item__remove" onClick={() => removeItem(item._id)} aria-label={`Remove ${item.product.name}`}>
                        <Trash2 size={16} /> Remove
                      </button>
                    </div>
                    <p className="cart-item__total">{formatPrice(item.lineTotal)}</p>
                  </li>
                ))}
              </ul>
              <Link to="/shop" className="link cart-page__continue">← Continue shopping</Link>
            </section>

            <OrderSummary
              totals={totals}
              footer={
                <>
                  <Button to={hasStockIssue ? undefined : '/checkout'} disabled={hasStockIssue} size="lg" fullWidth iconRight={<ArrowRight size={18} />}>
                    Proceed to Checkout
                  </Button>
                  {hasStockIssue && <p className="field__error">Please fix the stock issues above to continue.</p>}
                  <p className="cart-page__note">Cash on Delivery available across the UAE</p>
                </>
              }
            />
          </div>
        )}
      </div>
    </>
  );
}
