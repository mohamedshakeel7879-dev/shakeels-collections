import { useState } from 'react';
import { Mail, Search, ShoppingBag, ArrowRight, PackageOpen } from 'lucide-react';
import {
  Button,
  Input,
  PasswordInput,
  TextArea,
  Select,
  Checkbox,
  Badge,
  StarRating,
  SectionHeading,
  EmptyState,
  Modal,
  QuantitySelector,
  Pagination,
  Breadcrumbs,
} from '../../components/ui';
import { ProductGrid, Price } from '../../components/product';
import { useToast } from '../../context/ToastContext';
import { UAE_EMIRATES } from '../../utils/constants';
import { SAMPLE_PRODUCTS } from './sampleProducts';
import './StyleGuide.css';

const SWATCHES = [
  { name: 'Deep Black', token: '--color-black', hex: '#0B0B0B' },
  { name: 'Charcoal', token: '--color-charcoal', hex: '#171717' },
  { name: 'Gold', token: '--color-gold', hex: '#D4AF37' },
  { name: 'White', token: '--color-white', hex: '#FFFFFF' },
  { name: 'Light Grey', token: '--color-grey', hex: '#F5F5F5' },
];

function Block({ title, children, dark = false }) {
  return (
    <section className={`sg-block ${dark ? 'sg-block--dark' : ''}`}>
      <h2 className="sg-block__title">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Development-only page (/styleguide) to see and try every shared component.
 * It is not included in the production build's routes.
 */
export default function StyleGuide() {
  const toast = useToast();
  const [wishlist, setWishlist] = useState(new Set(['demo-2']));
  const [addingId, setAddingId] = useState(null);
  const [loadingGrid, setLoadingGrid] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(4);
  const [page, setPage] = useState(5);
  const [btnLoading, setBtnLoading] = useState(false);

  const handleAddToCart = (product) => {
    setAddingId(product._id);
    setTimeout(() => {
      setAddingId(null);
      toast.success(`${product.name} added to your cart`);
    }, 600);
  };

  const handleWishlist = (product) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(product._id)) {
        next.delete(product._id);
        toast.info('Removed from wishlist');
      } else {
        next.add(product._id);
        toast.success('Saved to wishlist');
      }
      return next;
    });
  };

  const reloadGrid = () => {
    setLoadingGrid(true);
    setTimeout(() => setLoadingGrid(false), 1500);
  };

  return (
    <div className="styleguide">
      <header className="sg-hero">
        <div className="container">
          <p className="eyebrow">Phase 2 · UI foundation</p>
          <h1>Component Style Guide</h1>
          <p className="script sg-hero__tagline">Your Style, Your Choice, Our Collection.</p>
        </div>
      </header>

      <div className="container sg-content">
        <Block title="Colours">
          <div className="sg-swatches">
            {SWATCHES.map((s) => (
              <div key={s.token} className="sg-swatch">
                <span className="sg-swatch__chip" style={{ background: `var(${s.token})` }} />
                <strong>{s.name}</strong>
                <code>{s.hex}</code>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Typography">
          <div className="sg-type">
            <p className="eyebrow">Eyebrow label</p>
            <h1>Playfair Display heading</h1>
            <h3>Section title in Playfair Display</h3>
            <p>
              Inter body text. Discover premium fashion, fragrances and accessories, carefully curated
              for the modern gentleman.
            </p>
            <p className="script sg-type__script">Your Style, Your Choice, Our Collection.</p>
          </div>
        </Block>

        <Block title="Buttons">
          <div className="sg-row">
            <Button iconRight={<ArrowRight size={16} />}>Shop Now</Button>
            <Button variant="dark">Add to Cart</Button>
            <Button variant="outline">View Details</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete</Button>
          </div>
          <div className="sg-row">
            <Button size="sm">Small</Button>
            <Button>Medium</Button>
            <Button size="lg">Large</Button>
            <Button
              variant="dark"
              loading={btnLoading}
              onClick={() => {
                setBtnLoading(true);
                setTimeout(() => setBtnLoading(false), 1500);
              }}
            >
              {btnLoading ? 'Saving' : 'Click to load'}
            </Button>
            <Button disabled>Disabled</Button>
            <Button variant="outline" aria-label="Search" iconLeft={<Search size={18} />} />
          </div>
        </Block>

        <Block title="Buttons on black" dark>
          <div className="sg-row">
            <Button size="lg">Shop Now</Button>
            <Button size="lg" variant="outline-light">
              Explore Offers
            </Button>
          </div>
        </Block>

        <Block title="Form fields">
          <form className="sg-form" onSubmit={(e) => e.preventDefault()} noValidate>
            <Input label="Full name" name="name" placeholder="Shakeel Ahmed" required />
            <Input label="Email address" type="email" icon={<Mail size={18} />} placeholder="you@example.com" />
            <Input label="Phone number" type="tel" placeholder="+971 5X XXX XXXX" hint="UAE mobile number" />
            <Input label="Email (with error)" type="email" defaultValue="wrong@" error="Please enter a valid email address" />
            <PasswordInput required hint="At least 8 characters with a number" />
            <Select label="Emirate" options={UAE_EMIRATES} placeholder="Choose your emirate" required defaultValue="" />
            <TextArea label="Message" placeholder="How can we help?" className="sg-form__full" />
            <Checkbox label="Remember me" defaultChecked />
          </form>
        </Block>

        <Block title="Badges, rating and price">
          <div className="sg-row">
            <Badge variant="gold">-25%</Badge>
            <Badge variant="dark">New</Badge>
            <Badge variant="success">Delivered</Badge>
            <Badge variant="warning">Pending</Badge>
            <Badge variant="info">Shipped</Badge>
            <Badge variant="danger">Cancelled</Badge>
            <Badge variant="muted">Sold out</Badge>
          </div>
          <div className="sg-row">
            <StarRating value={4.3} count={27} />
            <StarRating value={3.5} showValue />
            <span className="sg-label">Rate it:</span>
            <StarRating value={rating} onChange={setRating} />
            <span className="text-muted">({rating}/5)</span>
          </div>
          <div className="sg-row">
            <Price price={250} discountPrice={199} size="lg" />
            <Price price={320} />
            <Price price={899} discountPrice={699} size="sm" />
          </div>
        </Block>

        <Block title="Product cards">
          <div className="sg-row sg-row--between">
            <p className="text-muted">
              Try the heart and Add to Cart. Cards without photos show the branded placeholder.
            </p>
            <Button variant="outline" size="sm" onClick={reloadGrid}>
              Show loading state
            </Button>
          </div>
          <ProductGrid
            products={SAMPLE_PRODUCTS}
            loading={loadingGrid}
            skeletonCount={4}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleWishlist}
            isWishlisted={(id) => wishlist.has(id)}
            addingId={addingId}
          />
        </Block>

        <Block title="Section heading">
          <SectionHeading
            eyebrow="Just in"
            title="New Arrivals"
            subtitle="The latest additions to our collection, chosen for the modern gentleman."
          />
          <SectionHeading
            align="left"
            eyebrow="Most loved"
            title="Trending Now"
            action={{ label: 'View all', to: '/styleguide' }}
          />
        </Block>

        <Block title="Quantity, modal and toasts">
          <div className="sg-row">
            <QuantitySelector value={qty} onChange={setQty} max={5} />
            <span className="text-muted">Max 5 (stock limit)</span>
            <QuantitySelector value={qty} onChange={setQty} max={5} size="sm" />
          </div>
          <div className="sg-row">
            <Button variant="dark" onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
            <Button variant="outline" onClick={() => toast.success('Order placed successfully')}>
              Success toast
            </Button>
            <Button variant="outline" onClick={() => toast.error('Invalid email or password')}>
              Error toast
            </Button>
            <Button variant="outline" onClick={() => toast.info('Free delivery on orders over AED 200')}>
              Info toast
            </Button>
          </div>
        </Block>

        <Block title="Pagination and breadcrumbs">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Shopping', to: '/styleguide' },
              { label: 'Dress', to: '/styleguide' },
              { label: 'Shirts' },
            ]}
          />
          <Pagination page={page} pages={12} onPageChange={setPage} />
        </Block>

        <Block title="Empty state">
          <EmptyState
            icon={<PackageOpen />}
            title="Your cart is empty"
            message="Looks like you haven't added anything yet. Explore our latest collection."
            action={
              <Button variant="dark" iconLeft={<ShoppingBag size={16} />}>
                Start Shopping
              </Button>
            }
          />
        </Block>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Size Guide"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button variant="dark" onClick={() => setModalOpen(false)}>
              Got it
            </Button>
          </>
        }
      >
        <p className="text-muted" style={{ marginBottom: 'var(--space-4)' }}>
          Measurements in centimetres. Press Esc or click outside to close.
        </p>
        <table className="sg-table">
          <thead>
            <tr>
              <th>Size</th>
              <th>Chest</th>
              <th>Waist</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['S', '92–96', '76–81'],
              ['M', '97–102', '82–87'],
              ['L', '103–108', '88–93'],
              ['XL', '109–114', '94–99'],
            ].map(([s, c, w]) => (
              <tr key={s}>
                <td>{s}</td>
                <td>{c}</td>
                <td>{w}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>
    </div>
  );
}
