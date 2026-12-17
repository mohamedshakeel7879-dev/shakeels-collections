import './Spinner.css';

/** Small inline loading ring. Inherits the text colour, so it works on any button. */
export default function Spinner({ size = 20, label }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
