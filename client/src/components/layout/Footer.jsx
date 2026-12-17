import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import logo from '../../assets/logo.webp';
import { BRAND, CATALOG } from '../../utils/constants';
import { InstagramIcon, WhatsAppIcon } from '../ui/icons';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" aria-label={`${BRAND.name}, home`}>
            <img src={logo} alt={`${BRAND.name} logo`} width="220" height="171" loading="lazy" />
          </Link>
          <p className="footer__about">
            Premium men's fashion, fragrances and accessories, curated in Dubai for the modern gentleman.
          </p>
          <div className="footer__social">
            <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href={`https://wa.me/${BRAND.whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <WhatsAppIcon />
            </a>
            <a href={`mailto:${BRAND.email}`} aria-label="Email">
              <Mail size={20} />
            </a>
          </div>
        </div>

        <nav className="footer__col" aria-label="Quick links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">Shopping</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/account/orders">Track My Order</Link>
        </nav>

        <nav className="footer__col" aria-label="Shop categories">
          <h3>Shop</h3>
          {CATALOG.map((c) => (
            <Link key={c.slug} to={`/shop?category=${c.slug}`}>
              {c.name}
            </Link>
          ))}
          <Link to="/shop?onSale=true">Special Offers</Link>
        </nav>

        <div className="footer__col">
          <h3>Get in Touch</h3>
          <a href={`mailto:${BRAND.email}`} className="footer__contact">
            <Mail size={16} /> {BRAND.email}
          </a>
          <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`} className="footer__contact">
            <Phone size={16} /> {BRAND.phone}
          </a>
          <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="footer__contact">
            <MapPin size={16} /> {BRAND.location}
          </a>
          <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="footer__contact">
            <InstagramIcon size={16} /> @shakee7879
          </a>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>
            © {year} {BRAND.name}. All rights reserved. <span className="footer__tagline script">{BRAND.tagline}</span>
          </p>
          <nav aria-label="Legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
