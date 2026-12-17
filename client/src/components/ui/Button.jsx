import { Link } from 'react-router-dom';
import Spinner from './Spinner';
import './Button.css';

/**
 * The one button used everywhere.
 *
 *   <Button>Shop Now</Button>                       gold (default)
 *   <Button variant="dark" size="lg" fullWidth>…    black, large, full width
 *   <Button to="/shop">…</Button>                   renders a router <Link>
 *   <Button href="https://wa.me/…">…</Button>       renders an external <a>
 *   <Button loading>Saving</Button>                 spinner + disabled
 *
 * variants: gold | dark | outline | outline-light | ghost | danger
 * sizes:    sm | md | lg
 */
export default function Button({
  variant = 'gold',
  size = 'md',
  to,
  href,
  loading = false,
  fullWidth = false,
  iconLeft,
  iconRight,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size !== 'md' && `btn--${size}`,
    fullWidth && 'btn--block',
    loading && 'btn--loading',
    !children && 'btn--icon-only',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? <Spinner size={16} /> : iconLeft}
      {children && <span>{children}</span>}
      {!loading && iconRight}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}
