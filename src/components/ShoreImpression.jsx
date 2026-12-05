import { useId } from 'react';

// A small graphite impression of the same banks used by the panorama.
export function ShoreImpression() {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className="shore-impression"
      viewBox="0 0 960 194"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            values="0 0 0 0 .29  0 0 0 0 .28  0 0 0 0 .24  -.91 -2.1 -.32 0 .8"
            result="banks"
          />
          <feTurbulence type="fractalNoise" baseFrequency=".61 .8" numOctaves="1" seed="9" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.47" />
          <feComposite in="banks" operator="in" />
        </filter>
      </defs>
      <image
        href="/shore/dusk.webp"
        x="0"
        y="-122"
        width="960"
        height="320"
        preserveAspectRatio="none"
        filter={'url(#' + id + ')'}
      />
    </svg>
  );
}
