import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { BRAND } from '../utils/constants';

/*
 * Starter Privacy Policy and Terms. They describe how this website actually works,
 * but they are not legal advice: have them reviewed for your business before launch.
 */

const UPDATED = 'December 2026';

export function PrivacyPolicy() {
  useDocumentTitle('Privacy Policy');
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <h1>Privacy Policy</h1>
          <p>Last updated: {UPDATED}</p>
        </div>
      </section>
      <div className="container section prose">
        <p>
          {BRAND.name} (“we”, “us”) respects your privacy. This policy explains what information we collect when you
          use our website and how we use it.
        </p>
        <h2>Information we collect</h2>
        <ul>
          <li>Account details: your name, email address, phone number and password (stored securely in encrypted form).</li>
          <li>Order details: delivery address, emirate, items purchased and payment method.</li>
          <li>Messages you send us through the contact form, and your email if you join our newsletter.</li>
        </ul>
        <h2>How we use it</h2>
        <ul>
          <li>To process, deliver and support your orders.</li>
          <li>To manage your account, wishlist and order history.</li>
          <li>To reply to your questions and, if you subscribed, to send you news and offers.</li>
        </ul>
        <h2>Sharing</h2>
        <p>
          We share your delivery details only with the courier delivering your order, and payment details only with
          our payment provider. We never sell your personal information.
        </p>
        <h2>Your choices</h2>
        <p>
          You can update your details at any time in <Link className="link" to="/account">My Account</Link>, or contact
          us at <a className="link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a> to ask for a copy of your data or
          for it to be deleted.
        </p>
      </div>
    </>
  );
}

export function Terms() {
  useDocumentTitle('Terms & Conditions');
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <h1>Terms &amp; Conditions</h1>
          <p>Last updated: {UPDATED}</p>
        </div>
      </section>
      <div className="container section prose">
        <p>By using the {BRAND.name} website and placing an order, you agree to these terms.</p>
        <h2>Orders</h2>
        <p>
          An order is confirmed once you receive an order number. We may cancel an order if an item becomes
          unavailable or if pricing information was clearly incorrect; if so, we will let you know and refund any
          amount paid.
        </p>
        <h2>Prices and payment</h2>
        <p>
          All prices are shown in UAE Dirhams (AED). Cash on Delivery is available across the UAE. Delivery is free on
          orders of AED 200 or more after discounts; a delivery fee applies to smaller orders and is shown before you
          confirm.
        </p>
        <h2>Delivery</h2>
        <p>
          We deliver to all seven emirates. Delivery times are estimates. Please make sure someone is available at the
          address you provide.
        </p>
        <h2>Cancellations</h2>
        <p>
          You can cancel an order yourself from <Link className="link" to="/account/orders">My Orders</Link> while it is still
          pending. Once it is being processed, please contact us.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about these terms? Email <a className="link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a> or call{' '}
          {BRAND.phone}.
        </p>
      </div>
    </>
  );
}
