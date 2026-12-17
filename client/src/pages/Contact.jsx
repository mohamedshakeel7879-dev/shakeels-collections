import { useState } from 'react';
import { Mail, Phone, MapPin, Send, ExternalLink } from 'lucide-react';
import { Button, Input, TextArea } from '../components/ui';
import { InstagramIcon, WhatsAppIcon } from '../components/ui/icons';
import { contactApi } from '../services';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { BRAND } from '../utils/constants';
import './Contact.css';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Please enter a valid email address';
  if (f.phone && !/^\+?[0-9\s()-]{7,20}$/.test(f.phone)) e.phone = 'Please enter a valid phone number';
  if (f.subject.trim().length < 2) e.subject = 'Please enter a subject';
  if (f.message.trim().length < 10) e.message = 'Please write a message of at least 10 characters';
  return e;
}

/** Contact Us: uses the exact wording and details supplied for the brand. */
export default function Contact() {
  useDocumentTitle('Contact Us');
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    try {
      const res = await contactApi.send(form);
      setSent(res.message);
      setForm(EMPTY);
      toast.success('Message sent');
    } catch (err) {
      toast.error(err.message);
      if (err.errors) setErrors(Object.fromEntries(err.errors.map((x) => [x.field, x.message])));
    } finally {
      setSending(false);
    }
  };

  const whatsapp = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent("Hello Shakeel'S Collections, I have a question.")}`;

  return (
    <>
      <section className="page-hero page-hero--center">
        <div className="container page-hero__inner">
          <p className="eyebrow">We're here to help</p>
          <h1>Contact Us</h1>
          <p className="contact-hero__lead">We’d love to hear from you!</p>
          <p>
            At Shakeel’S Collections, customer satisfaction is our priority. Whether you have questions about our
            products, need assistance with an order, or want to share feedback, we’re always happy to help.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact">
          <div className="contact__info">
            <h2>Get in Touch</h2>
            <ul className="contact__list">
              <li>
                <span className="contact__icon"><Mail size={20} /></span>
                <div>
                  <small>Email</small>
                  <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
                </div>
              </li>
              <li>
                <span className="contact__icon"><Phone size={20} /></span>
                <div>
                  <small>Phone / WhatsApp</small>
                  <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`}>{BRAND.phone}</a>
                </div>
              </li>
              <li>
                <span className="contact__icon"><MapPin size={20} /></span>
                <div>
                  <small>Location</small>
                  <span>{BRAND.location}</span>
                </div>
              </li>
              <li>
                <span className="contact__icon"><InstagramIcon size={20} /></span>
                <div>
                  <small>Instagram</small>
                  <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">@shakee7879</a>
                </div>
              </li>
            </ul>

            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn--lg contact__whatsapp">
              <WhatsAppIcon size={22} /> Chat on WhatsApp
            </a>

            <div className="contact__support">
              <h3>Customer Support</h3>
              <p>
                Have a question or need assistance? Feel free to contact us through email or phone. Our team will be
                happy to assist you.
              </p>
            </div>
          </div>

          <form className="card contact__form" onSubmit={submit} noValidate>
            <h2>Send us a message</h2>
            {sent && <p className="form-success" role="status">{sent}</p>}
            <div className="form-grid">
              <Input label="Name" value={form.name} onChange={set('name')} error={errors.name} required autoComplete="name" />
              <Input label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} required autoComplete="email" />
              <Input label="Phone number" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="Optional" />
              <Input label="Subject" value={form.subject} onChange={set('subject')} error={errors.subject} required />
              <TextArea label="Message" rows={6} value={form.message} onChange={set('message')} error={errors.message} required className="span-2" maxLength={3000} />
            </div>
            <Button type="submit" size="lg" loading={sending} iconLeft={<Send size={18} />}>Submit</Button>
          </form>
        </div>
      </section>

      <section className="contact-map" aria-label="Our location on Google Maps">
        <iframe
          title="Shakeel'S Collections location in Dubai"
          src={`https://maps.google.com/maps?q=${BRAND.mapCoords.lat},${BRAND.mapCoords.lng}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--dark contact-map__link">
          <ExternalLink size={16} /> Open in Google Maps
        </a>
      </section>
    </>
  );
}
