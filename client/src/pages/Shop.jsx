import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, SearchX } from 'lucide-react';
import { Breadcrumbs, Button, Checkbox, EmptyState, Pagination, Select } from '../components/ui';
import { ProductGrid } from '../components/product';
import useAsync from '../hooks/useAsync';
import useProductActions from '../hooks/useProductActions';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { productApi, catalogApi } from '../services';
import { CATALOG } from '../utils/constants';
import './Shop.css';

const SORTS = [
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const PRICE_PRESETS = [
  { label: 'Under AED 150', min: '', max: '150' },
  { label: 'AED 150 – 300', min: '150', max: '300' },
  { label: 'AED 300 – 600', min: '300', max: '600' },
  { label: 'Over AED 600', min: '600', max: '' },
];

const FILTER_KEYS = ['category', 'subcategory', 'search', 'minPrice', 'maxPrice', 'inStock', 'onSale', 'sort', 'page'];

/**
 * Shopping page. Every filter lives in the URL (?category=dress&sort=price_asc…),
 * so results can be bookmarked and shared and the back button works.
 */
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const actions = useProductActions();
  const tree = useAsync(() => catalogApi.categories(), []);
  const categories = tree.data || CATALOG;

  const query = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']).filter(([, v]) => v));
  const page = Number(query.page) || 1;
  const queryKey = params.toString();
  const { data, loading, error } = useAsync(() => productApi.list({ ...query, limit: 12 }), [queryKey]);

  const [minPrice, setMinPrice] = useState(query.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(query.maxPrice || '');
  useEffect(() => {
    setMinPrice(params.get('minPrice') || '');
    setMaxPrice(params.get('maxPrice') || '');
  }, [params]);

  const activeMain = categories.find((c) => c.slug === query.category);
  const activeSub = activeMain?.subcategories?.find((s) => s.slug === query.subcategory);
  const heading = query.search
    ? `Results for “${query.search}”`
    : activeSub?.name || activeMain?.name || (query.onSale ? 'Special Offers' : 'All Products');
  useDocumentTitle(heading);

  /** Update some filters and go back to page 1. */
  const update = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete('page');
    setParams(next);
  };

  const setPage = (p) => {
    update({ page: p > 1 ? String(p) : '' }, { keepPage: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applyPrice = (e) => {
    e?.preventDefault();
    update({ minPrice, maxPrice });
    setFiltersOpen(false);
  };

  const activeChips = [
    query.search && { key: 'search', label: `“${query.search}”` },
    (query.minPrice || query.maxPrice) && {
      key: 'price',
      label: `AED ${query.minPrice || 0} – ${query.maxPrice || 'max'}`,
    },
    query.inStock && { key: 'inStock', label: 'In stock' },
    query.onSale && { key: 'onSale', label: 'On sale' },
  ].filter(Boolean);

  const removeChip = (key) => (key === 'price' ? update({ minPrice: '', maxPrice: '' }) : update({ [key]: '' }));
  const hasFilters = activeChips.length > 0 || query.category;

  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Shopping', to: '/shop' },
    activeMain && { label: activeMain.name, to: `/shop?category=${activeMain.slug}` },
    activeSub && { label: activeSub.name },
  ].filter(Boolean);

  return (
    <>
      <section className="page-hero shop-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={crumbs} tone="dark" />
          <h1>{heading}</h1>
          {activeSub?.description || activeMain?.description ? (
            <p>{activeSub?.description || activeMain?.description}</p>
          ) : (
            <p>Premium men's fashion, fragrances and accessories, delivered across the UAE.</p>
          )}
        </div>
      </section>

      <div className="container shop">
        {/* Category tabs */}
        <nav className="shop-tabs" aria-label="Categories">
          <button type="button" className={!query.category ? 'is-active' : ''} onClick={() => update({ category: '', subcategory: '' })}>
            All
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.slug}
              className={query.category === c.slug ? 'is-active' : ''}
              onClick={() => update({ category: c.slug, subcategory: '' })}
            >
              {c.name}
            </button>
          ))}
        </nav>
        {activeMain?.subcategories?.length > 0 && (
          <nav className="shop-subtabs" aria-label={`${activeMain.name} subcategories`}>
            <button type="button" className={!query.subcategory ? 'is-active' : ''} onClick={() => update({ subcategory: '' })}>
              All {activeMain.name}
            </button>
            {activeMain.subcategories.map((s) => (
              <button
                type="button"
                key={s.slug}
                className={query.subcategory === s.slug ? 'is-active' : ''}
                onClick={() => update({ subcategory: s.slug })}
              >
                {s.name}
              </button>
            ))}
          </nav>
        )}

        <div className="shop__layout">
          {/* Filters: sidebar on desktop, slide-in panel on mobile */}
          <div className={`filters ${filtersOpen ? 'is-open' : ''}`}>
            <div className="filters__backdrop" onClick={() => setFiltersOpen(false)} />
            <aside className="filters__panel" aria-label="Filters">
              <div className="filters__head">
                <h2>Filters</h2>
                <button type="button" className="icon-btn" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                  <X size={22} />
                </button>
              </div>

              <div className="filters__group">
                <h3>Category</h3>
                <ul className="filters__cats">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <button
                        type="button"
                        className={query.category === c.slug && !query.subcategory ? 'is-active' : ''}
                        onClick={() => {
                          update({ category: c.slug, subcategory: '' });
                          setFiltersOpen(false);
                        }}
                      >
                        {c.name}
                      </button>
                      {c.subcategories?.length > 0 && (
                        <ul>
                          {c.subcategories.map((s) => (
                            <li key={s.slug}>
                              <button
                                type="button"
                                className={query.subcategory === s.slug ? 'is-active' : ''}
                                onClick={() => {
                                  update({ category: c.slug, subcategory: s.slug });
                                  setFiltersOpen(false);
                                }}
                              >
                                {s.name}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="filters__group">
                <h3>Price (AED)</h3>
                <div className="filters__presets">
                  {PRICE_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.label}
                      className={query.minPrice === p.min && (query.maxPrice || '') === p.max && (p.min || p.max) ? 'is-active' : ''}
                      onClick={() => {
                        update({ minPrice: p.min, maxPrice: p.max });
                        setFiltersOpen(false);
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <form className="filters__price" onSubmit={applyPrice}>
                  <input type="number" min="0" inputMode="numeric" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} aria-label="Minimum price" />
                  <span aria-hidden="true">–</span>
                  <input type="number" min="0" inputMode="numeric" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price" />
                  <Button type="submit" variant="dark" size="sm">Go</Button>
                </form>
              </div>

              <div className="filters__group">
                <h3>Availability</h3>
                <Checkbox label="In stock only" checked={Boolean(query.inStock)} onChange={(e) => update({ inStock: e.target.checked ? 'true' : '' })} />
                <Checkbox label="On sale" checked={Boolean(query.onSale)} onChange={(e) => update({ onSale: e.target.checked ? 'true' : '' })} />
              </div>

              {hasFilters && (
                <Button variant="outline" fullWidth onClick={() => setParams(query.sort ? { sort: query.sort } : {})}>
                  Clear all filters
                </Button>
              )}
            </aside>
          </div>

          <section className="shop__results" aria-label="Products">
            <div className="shop__toolbar">
              <button type="button" className="btn btn--outline btn--sm shop__filter-btn" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal size={16} /> Filters
              </button>
              <p className="shop__count" aria-live="polite">
                {loading ? 'Loading…' : `${data?.pagination.total ?? 0} products`}
              </p>
              <Select
                className="shop__sort"
                aria-label="Sort products"
                options={SORTS}
                value={query.sort || 'newest'}
                onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
              />
            </div>

            {activeChips.length > 0 && (
              <div className="shop__chips">
                {activeChips.map((chip) => (
                  <button type="button" key={chip.key} onClick={() => removeChip(chip.key)} aria-label={`Remove filter ${chip.label}`}>
                    {chip.label} <X size={14} />
                  </button>
                ))}
              </div>
            )}

            {error && <p className="form-error">{error}</p>}

            {!loading && !error && data?.data.length === 0 ? (
              <EmptyState
                icon={<SearchX />}
                title="No products found"
                message="Try a different search, or remove some filters to see more products."
                action={<Button to="/shop" variant="dark">See all products</Button>}
              />
            ) : (
              <ProductGrid products={data?.data} loading={loading} skeletonCount={12} columns={3} {...actions} />
            )}

            <Pagination className="shop__pagination" page={page} pages={data?.pagination.pages} onPageChange={setPage} />
            {!loading && data?.pagination.total > 0 && (
              <p className="shop__showing">
                Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, data.pagination.total)} of {data.pagination.total}
              </p>
            )}
          </section>
        </div>

        <p className="shop__help">
          Can't find what you're looking for? <Link to="/contact" className="link">Ask our team</Link>
        </p>
      </div>
    </>
  );
}
