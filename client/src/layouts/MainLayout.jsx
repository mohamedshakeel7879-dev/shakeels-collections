import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { WhatsAppIcon } from '../components/ui/icons';
import { BRAND } from '../utils/constants';

/** Wraps every customer-facing page: sticky navbar, page, footer and a WhatsApp button. */
export default function MainLayout() {
  const { pathname } = useLocation();

  // Start each new page at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
      <a
        href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent("Hello Shakeel'S Collections, I have a question.")}`}
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <WhatsAppIcon size={28} />
      </a>
    </div>
  );
}
