import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Truck, Banknote, ShieldCheck, MessageCircle, Gem, BadgePercent, Sparkles, HeartHandshake, Headset, Mail,
} from 'lucide-react';
import { Button, SectionHeading } from '../ui';
import { ProductGrid } from '../product';
import useAsync from '../../hooks/useAsync';
import useProductActions from '../../hooks/useProductActions';
import { productApi, contactApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { assetUrl } from '../../utils/asset';
import { BRAND } from '../../utils/constants';
import './HomeSections.css';

/* ── Trust strip under the hero ── */
const TRUST = [
  { icon: Truck, title: 'Free UAE Delivery', text: 'On orders over AED 200' },
  { icon: Banknote, title: 'Cash on Delivery', text: 'Pay when it arrives' },
  { icon: ShieldCheck, title: 'Secure Checkout', text: 'Your data is protected' },
  { icon: MessageCircle, title: 'WhatsApp Support', text: BRAND.phone },
];

export function TrustStrip() {
  return (
    <section className="trust" aria-label="Why shop with us">
      <div className="container trust__grid">
        {TRUST.map(({ icon: Icon, title, text }) => (
          <div key={title} className="trust__item">
            <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Featured categories ── */
const FEATURED = ['shirts', 't-shirts', 'pants', 'perfumes', 'shoes', 'accessories'];

export function CategoryShowcase({ tree = [] }) {
  // Flatten the tree, then keep the six cards the brief asks for, in order.
  const flat = tree.flatMap((main) => [
    { ...main, link: `/shop?category=${main.slug}` },
    ...main.subcategories.map((s) => ({ ...s, link: `/shop?category=${main.slug}&subcategory=${s.slug}` })),
  ]);
  const cards = FEATURED.map((slug) => flat.find((c) => c.slug === slug)).filter(Boolean);
  if (!cards.length) return null;

  return (
    <section className="section">
      <div className="container">
        <SectionHeading eyebrow="Explore" title="Shop by Category" subtitle="From crisp shirts to signature scents, find everything that defines your style." />
        <div className="categories">
          {cards.map((c) => (
            <Link key={c.slug} to={c.link} className="category-card">
              <img src={assetUrl(c.image)} alt="" loading="lazy" />
              <span className="category-card__shade" />
              <span className="category-card__body">
                <span className="category-card__name">{c.name}</span>
                <span className="category-card__cta">
                  Shop now <ArrowRight size={15} aria-hidden="true" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── A row of products from the API ── */
export function ProductSection({ eyebrow, title, subtitle, params, action, tone = 'light', className = '', count = 8 }) {
  const actions = useProductActions();
  const key = JSON.stringify(params);
  const { data, loading, error } = useAsync(() => productApi.list({ limit: count, ...params }), [key]);
  if (!loading && (error || !data?.data.length)) return null;

  return (
    <section className={`section ${tone === 'dark' ? 'section--dark' : ''} ${className}`}>
      <div className="container">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} align="left" tone={tone} action={action} />
        <ProductGrid products={data?.data} loading={loading} skeletonCount={count} {...actions} />
      </div>
    </section>
  );
}

/* ── Special offers: dark band ── */
export function SpecialOffers() {
  return (
    <ProductSection
      tone="dark"
      className="offers"
      eyebrow="Limited time"
      title="Special Offers"
      subtitle="Premium pieces at exceptional prices. While stocks last."
      params={{ onSale: 'true', sort: 'popular' }}
      count={4}
      action={{ label: 'All offers', to: '/shop?onSale=true' }}
    />
  );
}

/* ── Why choose us ── */
const REASONS = [
  { icon: Gem, title: 'Premium Quality', text: 'Carefully selected fabrics, leathers and materials that last.' },
  { icon: BadgePercent, title: 'Affordable Prices', text: 'Luxury style without the luxury mark-up.' },
  { icon: Sparkles, title: 'Stylish Collections', text: 'Curated pieces that follow the latest trends.' },
  { icon: HeartHandshake, title: 'Customer Satisfaction', text: 'Your happiness guides everything we do.' },
  { icon: Headset, title: 'Reliable Customer Support', text: 'Real people on WhatsApp, phone and email.' },
];

export function WhyChooseUs() {
  return (
    <section className="section section--grey">
      <div className="container">
        <SectionHeading eyebrow="The Shakeel'S promise" title="Why Choose Us" />
        <div className="reasons">
          {REASONS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="reason">
              <span className="reason__icon">
                <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Newsletter ── */
export function Newsletter() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Please enter a valid email address');
    setSending(true);
    try {
      const res = await contactApi.subscribe(email);
      toast.success(res.message);
      setDone(true);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
    return undefined;
  };

  return (
    <section className="newsletter">
      <div className="container newsletter__inner">
        <div>
          <p className="eyebrow">Stay in style</p>
          <h2>Join the Shakeel'S Circle</h2>
          <p className="newsletter__text">New arrivals, private offers and style notes, straight to your inbox.</p>
        </div>
        {done ? (
          <p className="newsletter__done">Thank you for subscribing! Watch your inbox for our next update.</p>
        ) : (
          <form className="newsletter__form" onSubmit={submit} noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Mail size={20} aria-hidden="true" />
            <input
              id="newsletter-email"
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" loading={sending}>
              Subscribe
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
