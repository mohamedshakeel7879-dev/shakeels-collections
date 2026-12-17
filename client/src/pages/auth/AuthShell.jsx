import logo from '../../assets/logo.webp';
import { BRAND } from '../../utils/constants';
import './Auth.css';

/** Split layout for login/register/password pages: brand panel + form. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <section className="auth">
      <div className="auth__brand" aria-hidden="true">
        <img src={logo} alt="" width="420" height="326" />
        <p>Premium fashion, fragrances &amp; accessories for the modern gentleman.</p>
      </div>
      <div className="auth__panel">
        <div className="auth__card">
          <h1>{title}</h1>
          {subtitle && <p className="auth__subtitle">{subtitle}</p>}
          {children}
          {footer && <div className="auth__footer">{footer}</div>}
          <p className="sr-only">{BRAND.name}</p>
        </div>
      </div>
    </section>
  );
}
