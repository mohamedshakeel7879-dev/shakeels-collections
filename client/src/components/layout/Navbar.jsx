import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search, Heart, ShoppingBag, User, Menu, X, ChevronDown, LogOut, Package, LayoutDashboard, Truck,
} from 'lucide-react';
import emblem from '../../assets/logo-emblem.webp';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { BRAND, CATALOG, NAV_LINKS } from '../../utils/constants';
import { productApi } from '../../services';
import useDebounce from '../../hooks/useDebounce';
import { formatPrice } from '../../utils/format';
import { assetUrl } from '../../utils/asset';
import './Navbar.css';

const shopLink = (cat, sub) =>
  sub ? `/shop?category=${cat.slug}&subcategory=${sub.slug}` : `/shop?category=${cat.slug}`;

function Logo({ onClick }) {
  return (
    <Link to="/" className="brand" onClick={onClick} aria-label={`${BRAND.name}, home`}>
      <img src={emblem} alt="" className="brand__emblem" width="48" height="48" />
      <span className="brand__text">
        <span className="brand__name">Shakeel'S</span>
        <span className="brand__sub">Collections</span>
      </span>
    </Link>
  );
}

function SearchPanel({ open, onClose }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const debounced = useDebounce(term.trim(), 250);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else setTerm('');
  }, [open]);

  useEffect(() => {
    if (debounced.length < 2) return setResults([]);
    let active = true;
    productApi
      .list({ search: debounced, limit: 5, sort: 'popular' })
      .then((r) => active && setResults(r.data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [debounced]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(term.trim())}`);
    onClose();
  };

  return (
    <div className="search-panel" role="dialog" aria-label="Search products">
      <form className="search-panel__form container" onSubmit={submit} role="search">
        <Search size={22} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search shirts, perfumes, watches…"
          aria-label="Search products"
        />
        <button type="button" onClick={onClose} aria-label="Close search" className="icon-btn">
          <X size={22} />
        </button>
      </form>
      {results.length > 0 && (
        <ul className="search-panel__results container">
          {results.map((p) => (
            <li key={p._id}>
              <Link to={`/product/${p._id}`} onClick={onClose}>
                <img src={assetUrl(p.images?.[0])} alt="" width="48" height="60" />
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.subcategoryName || p.categoryName}</small>
                </span>
                <span className="search-panel__price">{formatPrice(p.finalPrice)}</span>
              </Link>
            </li>
          ))}
          <li>
            <button type="submit" className="search-panel__all" onClick={submit}>
              See all results for “{term.trim()}”
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}

function AccountMenu() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!user) {
    return (
      <Link to="/login" className="icon-btn" aria-label="Log in or register" title="Log in">
        <User size={21} />
      </Link>
    );
  }

  return (
    <div className="account-menu" ref={ref}>
      <button
        type="button"
        className="icon-btn account-menu__trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <span className="account-menu__avatar">{user.name.charAt(0).toUpperCase()}</span>
      </button>
      {open && (
        <div className="account-menu__panel" role="menu">
          <p className="account-menu__hello">
            Hello, <strong>{user.name.split(' ')[0]}</strong>
          </p>
          {isAdmin && (
            <Link to="/admin" role="menuitem">
              <LayoutDashboard size={16} /> Admin Dashboard
            </Link>
          )}
          <Link to="/account" role="menuitem">
            <User size={16} /> My Profile
          </Link>
          {!isAdmin && (
            <>
              <Link to="/account/orders" role="menuitem">
                <Package size={16} /> My Orders
              </Link>
              <Link to="/account/wishlist" role="menuitem">
                <Heart size={16} /> Wishlist
              </Link>
            </>
          )}
          <button type="button" role="menuitem" onClick={logout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const wishlist = useWishlist();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const isShop = location.pathname.startsWith('/shop') || location.pathname.startsWith('/product');

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="announcement">
        <div className="container announcement__inner">
          <Truck size={15} aria-hidden="true" />
          <span>Free delivery across the UAE on orders over AED 200 · Cash on Delivery available</span>
        </div>
      </div>

      <div className="navbar">
        <div className="container navbar__inner">
          <button
            type="button"
            className="icon-btn navbar__burger"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Menu size={24} />
          </button>

          <Logo />

          <nav className="navbar__links" aria-label="Main">
            {NAV_LINKS.map((link) =>
              link.to === '/shop' ? (
                <div className="nav-dropdown" key={link.to}>
                  <NavLink to="/shop" className={() => `nav-link ${isShop ? 'active' : ''}`}>
                    {link.label} <ChevronDown size={14} aria-hidden="true" />
                  </NavLink>
                  <div className="mega-menu">
                    <div className="mega-menu__inner">
                      {CATALOG.map((cat) => (
                        <div key={cat.slug} className="mega-menu__col">
                          <Link to={shopLink(cat)} className="mega-menu__title">
                            {cat.name}
                          </Link>
                          {cat.subcategories.map((sub) => (
                            <Link key={sub.slug} to={shopLink(cat, sub)}>
                              {sub.name}
                            </Link>
                          ))}
                          {!cat.subcategories.length && <Link to={shopLink(cat)}>View all {cat.name.toLowerCase()}</Link>}
                        </div>
                      ))}
                      <div className="mega-menu__col mega-menu__promo">
                        <p className="eyebrow">Special offers</p>
                        <p>Up to 30% off selected styles</p>
                        <Link to="/shop?onSale=true" className="btn btn--gold btn--sm">
                          Shop the sale
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink key={link.to} to={link.to} end className="nav-link">
                  {link.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="navbar__actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={21} />
            </button>
            {!isAdmin && (
              <Link to="/account/wishlist" className="icon-btn navbar__hide-sm" aria-label={`Wishlist, ${wishlist.count} items`}>
                <Heart size={21} />
                {wishlist.count > 0 && <span className="icon-btn__count">{wishlist.count}</span>}
              </Link>
            )}
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${count} items`}>
              <ShoppingBag size={21} />
              {count > 0 && <span className="icon-btn__count">{count}</span>}
            </Link>
            <AccountMenu />
          </div>
        </div>
      </div>

      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile drawer */}
      <div className={`drawer ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="drawer__backdrop" onClick={() => setMenuOpen(false)} />
        <aside className="drawer__panel" aria-label="Menu">
          <div className="drawer__head">
            <Logo onClick={() => setMenuOpen(false)} />
            <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X size={24} />
            </button>
          </div>
          <nav className="drawer__nav" aria-label="Mobile">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/shop" end>Shopping · All products</NavLink>
            {CATALOG.map((cat) => (
              <div key={cat.slug} className="drawer__group">
                {cat.subcategories.length ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === cat.slug ? null : cat.slug)}
                      aria-expanded={expanded === cat.slug}
                    >
                      {cat.name}
                      <ChevronDown size={18} className={expanded === cat.slug ? 'is-rotated' : ''} />
                    </button>
                    {expanded === cat.slug && (
                      <div className="drawer__sub">
                        <Link to={shopLink(cat)}>All {cat.name}</Link>
                        {cat.subcategories.map((sub) => (
                          <Link key={sub.slug} to={shopLink(cat, sub)}>
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link to={shopLink(cat)}>{cat.name}</Link>
                )}
              </div>
            ))}
            <NavLink to="/about">About Us</NavLink>
            <NavLink to="/contact">Contact Us</NavLink>
          </nav>
          <div className="drawer__account">
            {user ? (
              <>
                {isAdmin && <Link to="/admin">Admin Dashboard</Link>}
                <Link to="/account">My Profile</Link>
                {!isAdmin && <Link to="/account/orders">My Orders</Link>}
                {!isAdmin && <Link to="/account/wishlist">Wishlist</Link>}
                <button type="button" onClick={logout}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--gold btn--block">Log in</Link>
                <Link to="/register" className="btn btn--outline-light btn--block">Create account</Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </header>
  );
}
