import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './SectionHeading.css';

/**
 * Heading used at the top of every homepage and shop section.
 *
 *   <SectionHeading eyebrow="Just in" title="New Arrivals"
 *                   subtitle="…" action={{ label: 'View all', to: '/shop?sort=newest' }} />
 *
 * align: center | left    tone: light (on white) | dark (on black)
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  tone = 'light',
  action,
  as: Tag = 'h2',
  className = '',
}) {
  return (
    <header className={`section-heading section-heading--${align} section-heading--${tone} ${className}`}>
      <div className="section-heading__text">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Tag className="section-heading__title">{title}</Tag>
        {align === 'center' && <hr className="gold-rule section-heading__rule" />}
        {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
      </div>
      {action && (
        <Link to={action.to} className="section-heading__action">
          {action.label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </header>
  );
}
