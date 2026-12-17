import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Lock } from 'lucide-react';
import { Button, Checkbox, Input, Select, TextArea } from '../components/ui';
import { ProductImage } from '../components/product';
import OrderSummary from '../components/product/OrderSummary';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderApi, catalogApi } from '../services';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { UAE_EMIRATES } from '../utils/constants';
import { formatPrice } from '../utils/format';
import './Checkout.css';

const PHONE = /^\+?[0-9\s()-]{7,20}$/;

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = 'Please enter your full name';
  if (!PHONE.test(f.phone.trim())) e.phone = 'Please enter a valid phone number';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Please enter a valid email address';
  if (f.address.trim().length < 5) e.address = 'Please enter your delivery address';
  if (f.city.trim().length < 2) e.city = 'Please enter your city or area';
  if (!UAE_EMIRATES.includes(f.emirate)) e.emirate = 'Please choose your emirate';
  return e;
}

export default function Checkout() {
  useDocumentTitle('Checkout');
  const { user } = useAuth();
  const { items, totals, loading, refresh } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const settings = useAsync(() => catalogApi.settings(), []);
  const onlineEnabled = Boolean(settings.data?.onlinePaymentEnabled);

  const [form, setForm] = useState({
    fullName: user.name || '',
    phone: user.phone || '',
    email: user.email || '',
    address: user.savedAddress?.address || '',
    city: user.savedAddress?.city || '',
    emirate: user.savedAddress?.emirate || '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [saveAddress, setSaveAddress] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    refresh(); // make sure prices and stock are current
  }, [refresh]);

  if (!loading && items.length === 0 && !placed) return <Navigate to="/cart" replace />;

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) {
      document.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setPlacing(true);
    try {
      const order = await orderApi.create({ shipping: form, paymentMethod, saveAddress });
      setPlaced(true);
      await refresh();
      navigate(`/order-success/${order._id}`, { replace: true });
    } catch (err) {
      setServerError(err.message);
      if (err.errors) setErrors(Object.fromEntries(err.errors.map((x) => [x.field.replace('shipping.', ''), x.message])));
      toast.error(err.message);
      refresh();
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <p className="eyebrow">Secure checkout</p>
          <h1>Checkout</h1>
        </div>
      </section>

      <form className="container checkout" onSubmit={submit} noValidate>
        <div className="checkout__main">
          <section className="card">
            <h2 className="checkout__h">1. Delivery details</h2>
            <div className="form-grid">
              <Input label="Full name" name="fullName" value={form.fullName} onChange={set('fullName')} error={errors.fullName} required autoComplete="name" />
              <Input label="Phone number" name="phone" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} required autoComplete="tel" placeholder="+971 5X XXX XXXX" />
              <Input label="Email" name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} required autoComplete="email" className="span-2" />
              <Input label="Delivery address" name="address" value={form.address} onChange={set('address')} error={errors.address} required autoComplete="street-address" placeholder="Building / villa, street, area" className="span-2" />
              <Input label="City / area" name="city" value={form.city} onChange={set('city')} error={errors.city} required autoComplete="address-level2" placeholder="e.g. Al Barsha" />
              <Select label="Emirate (UAE location)" name="emirate" value={form.emirate} onChange={set('emirate')} error={errors.emirate} options={UAE_EMIRATES} placeholder="Choose your emirate" required />
              <TextArea label="Delivery notes (optional)" name="notes" rows={2} value={form.notes} onChange={set('notes')} placeholder="e.g. Call before delivery" className="span-2" maxLength={300} />
              <Checkbox label="Save this address for next time" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="span-2" />
            </div>
          </section>

          <section className="card">
            <h2 className="checkout__h">2. Payment method</h2>
            <div className="pay-options" role="radiogroup" aria-label="Payment method">
              <label className={`pay-option ${paymentMethod === 'COD' ? 'is-active' : ''}`}>
                <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                <Banknote size={24} aria-hidden="true" />
                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives at your door</small>
                </span>
              </label>
              <label className={`pay-option ${paymentMethod === 'ONLINE' ? 'is-active' : ''} ${!onlineEnabled ? 'is-disabled' : ''}`}>
                <input type="radio" name="payment" value="ONLINE" checked={paymentMethod === 'ONLINE'} onChange={() => setPaymentMethod('ONLINE')} disabled={!onlineEnabled} />
                <CreditCard size={24} aria-hidden="true" />
                <span>
                  <strong>Online card payment</strong>
                  <small>{onlineEnabled ? 'Visa, Mastercard, Apple Pay' : 'Coming soon'}</small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <OrderSummary
          totals={totals}
          footer={
            <>
              {serverError && <p className="form-error">{serverError}</p>}
              <Button type="submit" size="lg" fullWidth loading={placing} iconLeft={<Lock size={16} />}>
                Place Order · {formatPrice(totals.total)}
              </Button>
              <p className="checkout__terms">
                By placing your order you agree to our <Link to="/terms" className="link">Terms &amp; Conditions</Link>.
              </p>
            </>
          }
        >
          <ul className="checkout__items">
            {items.map((i) => (
              <li key={i._id}>
                <span className="checkout__thumb">
                  <ProductImage src={i.product.image} alt="" />
                  <span className="checkout__qty">{i.quantity}</span>
                </span>
                <span className="checkout__item-name">
                  {i.product.name}
                  <small>{[i.size, i.color].filter(Boolean).join(' · ')}</small>
                </span>
                <span>{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </OrderSummary>
      </form>
    </>
  );
}
