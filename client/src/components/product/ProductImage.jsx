import { useState } from 'react';
import emblem from '../../assets/logo-emblem.webp';
import { assetUrl } from '../../utils/asset';
import './ProductImage.css';

/**
 * Product photo with:
 * - a fixed aspect ratio, so the grid never jumps while images load,
 * - native lazy loading,
 * - a fade-in once loaded,
 * - a branded placeholder when there is no image or it fails to load.
 */
export default function ProductImage({ src, alt, ratio = '4 / 5', className = '', eager = false, label }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const showPlaceholder = !src || failed;

  return (
    <div className={`product-image ${className}`} style={{ aspectRatio: ratio }}>
      {showPlaceholder ? (
        <div className="product-image__placeholder" role="img" aria-label={alt}>
          <img src={emblem} alt="" aria-hidden="true" />
          {label && <span>{label}</span>}
        </div>
      ) : (
        <img
          src={assetUrl(src)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`product-image__img ${loaded ? 'is-loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
