import { NavLink, Outlet } from 'react-router-dom';
import { User, Package, Heart, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AccountLayout.css';

/** Customer account area: side menu + the current account page. */
export default function AccountLayout() {
  const { user, isAdmin, logout } = useAuth();
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <p className="eyebrow">My account</p>
          <h1>Welcome, {user.name.split(' ')[0]}</h1>
        </div>
      </section>
      <div className="container account">
        <nav className="account__nav" aria-label="Account">
          <NavLink to="/account" end>
            <User size={18} /> Profile
          </NavLink>
          {isAdmin ? (
            <NavLink to="/admin">
              <LayoutDashboard size={18} /> Admin Dashboard
            </NavLink>
          ) : (
            <>
              <NavLink to="/account/orders">
                <Package size={18} /> My Orders
              </NavLink>
              <NavLink to="/account/wishlist">
                <Heart size={18} /> Wishlist
              </NavLink>
            </>
          )}
          <button type="button" onClick={logout}>
            <LogOut size={18} /> Log out
          </button>
        </nav>
        <div className="account__content">
          <Outlet />
        </div>
      </div>
    </>
  );
}
