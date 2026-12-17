import { useEffect } from 'react';
import { BRAND } from '../utils/constants';

/** Sets the browser tab title: "Shirts | Shakeel'S Collections". */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${BRAND.name}` : `${BRAND.name} | Men's Fashion, Perfumes & Accessories`;
  }, [title]);
}
