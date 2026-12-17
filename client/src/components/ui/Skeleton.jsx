import './Skeleton.css';

/** Grey shimmering block shown while content loads, so the layout doesn't jump. */
export default function Skeleton({ width = '100%', height = 16, radius, className = '', style }) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}
