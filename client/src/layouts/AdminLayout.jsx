import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, FolderTree, Image, ShoppingCart, Users, Mail, Newspaper, Store, LogOut, Menu, X,
} from 'lucide-react';
import emblem from '../assets/logo-emblem.webp';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import '../pages/admin/admin.css';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/banners', label: 'Banners', icon: Image },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Newspaper },
];

/** Admin dashboard shell: dark sidebar (drawer on mobile) + content. */
export default function AdminLayout() {
  useDocumentTitle('Admin');
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);

  return (
    <div className={`admin ${open ? 'is-open' : ''}`}>
      <aside className="admin__sidebar" aria-label="Admin menu">
        <div className="admin__brand">
          <img src={emblem} alt="" width="40" height="40" />
          <div>
            <strong>Shakeel'S</strong>
            <span>Admin</span>
          </div>
          <button type="button" className="icon-btn admin__close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={22} />
          </button>
        </div>
        <nav className="admin__nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin__nav admin__nav--bottom">
          <Link to="/" target="_blank" rel="noopener">
            <Store size={18} /> View store
          </Link>
          <button type="button" onClick={logout}>
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>
      <div className="admin__backdrop" onClick={() => setOpen(false)} />

      <div className="admin__main">
        <header className="admin__topbar">
          <button type="button" className="icon-btn admin__burger" onClick={() => setOpen(true)} aria-label="Open admin menu">
            <Menu size={22} />
          </button>
          <span className="admin__hello">
            Signed in as <strong>{user.name}</strong>
          </span>
          <span className="admin__avatar">{user.name.charAt(0)}</span>
        </header>
        <main className="admin__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
