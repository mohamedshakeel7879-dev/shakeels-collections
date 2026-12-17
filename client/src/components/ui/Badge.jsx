import './Badge.css';

/**
 * Small label: "New", "-20%", "Out of stock", order statuses in the admin.
 * variants: gold | dark | success | warning | danger | info | muted
 */
export default function Badge({ variant = 'dark', className = '', children, ...rest }) {
  return (
    <span className={`badge badge--${variant} ${className}`} {...rest}>
      {children}
    </span>
  );
}
