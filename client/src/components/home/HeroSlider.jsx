import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Button } from '../ui';
import { assetUrl } from '../../utils/asset';
import './HeroSlider.css';

const FALLBACK = [
  {
    _id: 'fallback',
    title: "Upgrade Your Style with Shakeel'S Collections.",
    subtitle: 'Discover Premium Fashion, Fragrances & Accessories.',
    offerText: 'New Collection',
    image: '/static/seed/banner-signature.svg',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
  },
];

/**
 * Homepage hero. Slides come from the banners the admin manages
 * (image, offer text, title, subtitle, button). Rotates every 6 seconds,
 * pauses on hover, and can be changed with the arrows or dots.
 */
export default function HeroSlider({ banners, loading }) {
  const slides = banners?.length ? banners : FALLBACK;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((i) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const t = setTimeout(() => go(index + 1), 6000);
    return () => clearTimeout(t);
  }, [index, paused, slides.length, go]);

  useEffect(() => setIndex(0), [slides.length]);

  if (loading) return <section className="hero hero--loading" aria-hidden="true" />;

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Current offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, i) => {
        const Heading = i === 0 ? 'h1' : 'h2';
        return (
          <div
            key={slide._id}
            className={`hero__slide ${i === index ? 'is-active' : ''}`}
            aria-hidden={i !== index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
          >
            {slide.image && (
              <img
                className="hero__image"
                src={assetUrl(slide.image)}
                alt=""
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
              />
            )}
            <div className="hero__overlay" />
            <div className="container hero__content">
              {slide.offerText && <p className="hero__offer">{slide.offerText}</p>}
              <Heading className="hero__title">{slide.title}</Heading>
              {slide.subtitle && <p className="hero__subtitle">{slide.subtitle}</p>}
              <div className="hero__actions">
                <Button to={slide.ctaLink || '/shop'} size="lg" iconRight={<ArrowRight size={18} />} tabIndex={i === index ? 0 : -1}>
                  {slide.ctaText || 'Shop Now'}
                </Button>
                <Button to="/shop?onSale=true" size="lg" variant="outline-light" tabIndex={i === index ? 0 : -1}>
                  View Offers
                </Button>
              </div>
            </div>
          </div>
        );
      })}

      {slides.length > 1 && (
        <>
          <button type="button" className="hero__arrow hero__arrow--prev" onClick={() => go(index - 1)} aria-label="Previous slide">
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="hero__arrow hero__arrow--next" onClick={() => go(index + 1)} aria-label="Next slide">
            <ChevronRight size={22} />
          </button>
          <div className="hero__dots">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                className={i === index ? 'is-active' : ''}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
