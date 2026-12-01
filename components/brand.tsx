import type { SVGProps } from 'react';
import { LOCKUP_VIEWBOX, MARK, WORDMARK } from '@/lib/brand';

/** The Ion mark parts in 64x64 space. `animated` adds pathLength so CSS can draw the arc. */
export function MarkParts({ animated = false }: { animated?: boolean }) {
  return (
    <>
      <path
        className="ap-arc"
        d={MARK.arc}
        fill="none"
        stroke="currentColor"
        strokeWidth={6.5}
        strokeLinecap="round"
        pathLength={animated ? 1 : undefined}
      />
      <circle className="ap-particle" {...MARK.particle} fill="currentColor" />
      <circle className="ap-orb" {...MARK.orb} fill="currentColor" />
    </>
  );
}

/** Mark + outlined "Aperture" wordmark. Uses currentColor, so it follows the theme. */
export function Lockup({ animated = false, ...props }: SVGProps<SVGSVGElement> & { animated?: boolean }) {
  return (
    <svg viewBox={LOCKUP_VIEWBOX} role="img" aria-label="Aperture" {...props}>
      <g transform="translate(0 8) scale(.75)">
        <MarkParts animated={animated} />
      </g>
      <path className="ap-word" d={WORDMARK} fill="currentColor" />
    </svg>
  );
}
