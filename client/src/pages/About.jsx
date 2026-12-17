import { Target, Eye, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui';
import { WhyChooseUs } from '../components/home/HomeSections';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { assetUrl } from '../utils/asset';
import './About.css';

/** About Us: uses the exact wording supplied for the brand. */
export default function About() {
  useDocumentTitle('About Us');
  return (
    <>
      <section className="page-hero page-hero--center about-hero">
        <div className="container page-hero__inner">
          <p className="eyebrow">Our story</p>
          <h1>About Us</h1>
          <p className="script about-hero__tagline">Your Style, Your Choice, Our Collection.</p>
        </div>
      </section>

      <section className="section">
        <div className="container about-story">
          <div className="about-story__image">
            <img src={assetUrl('/static/seed/about-story.svg')} alt="A curated selection of shirts, watches and fragrances" loading="lazy" />
          </div>
          <div className="about-story__text">
            <p className="about-story__lead">Welcome to Shakeel’S Collections, where style meets quality and elegance!</p>
            <p>
              We are passionate about bringing you a carefully curated collection of stylish, trendy, and high-quality
              products that match your lifestyle. Our goal is to make shopping simple, enjoyable, and affordable while
              ensuring customer satisfaction at every step.
            </p>
            <p>
              At Shakeel’S Collections, we believe that everyone deserves access to quality products and the latest
              trends. We focus on offering excellent value, reliable service, and a smooth shopping experience.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container about-mv">
          <article>
            <span className="about-mv__icon"><Target size={28} strokeWidth={1.5} /></span>
            <h2>Our Mission</h2>
            <p>To deliver quality, style, and customer satisfaction through every collection.</p>
          </article>
          <article>
            <span className="about-mv__icon"><Eye size={28} strokeWidth={1.5} /></span>
            <h2>Our Vision</h2>
            <p>
              To become a trusted brand that customers choose for quality products, affordable prices, and exceptional
              shopping experiences.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container about-craft">
          <div className="about-craft__text">
            <p className="eyebrow">Curated in Dubai</p>
            <h2>Thank you for choosing Shakeel’S Collections.</h2>
            <p className="about-craft__quote">Your trust inspires us to grow!</p>
            <Button to="/shop" iconRight={<ArrowRight size={18} />} size="lg">Explore the collection</Button>
          </div>
          <div className="about-story__image">
            <img src={assetUrl('/static/seed/about-craft.svg')} alt="Leather shoes, a gold chain and a ring" loading="lazy" />
          </div>
        </div>
      </section>

      <WhyChooseUs />
    </>
  );
}
