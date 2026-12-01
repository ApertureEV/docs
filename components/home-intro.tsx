'use client';
import { useEffect, useRef, useState } from 'react';
import { Lockup } from '@/components/brand';

/**
 * Landing-page intro, rendered on the home page only: the lockup draws in the centre of the screen
 * (the arc draws, the orb pops), then flies into the nav logo slot. Everywhere else the nav logo is static.
 *
 * The draw and pop are pure CSS (see .ap-intro in global.css), so they start before hydration. JS only
 * adds the move into the nav. Without JS the overlay fades out by itself, and under
 * prefers-reduced-motion it is never shown.
 */
export function HomeIntro() {
  const [active, setActive] = useState(true);
  const overlay = useRef<HTMLDivElement>(null);
  const logo = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(false);
      return;
    }
    const finish = () => setActive(false);
    const t = window.setTimeout(() => {
      const from = logo.current;
      const target = document.querySelector<SVGSVGElement>('.ap-navlogo svg');
      const box = overlay.current;
      if (!from || !box || !target || target.getBoundingClientRect().width === 0) return finish();
      const a = from.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const s = b.width / a.width;
      // Stop the CSS fallback fade so the move is in charge.
      box.style.animation = 'none';
      const ease = 'cubic-bezier(.22,1,.36,1)';
      from.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], {
        duration: 750,
        easing: ease,
        fill: 'forwards',
      });
      box.animate([{ backgroundColor: getComputedStyle(box).backgroundColor }, { backgroundColor: 'transparent' }], {
        duration: 600,
        easing: 'ease-out',
        fill: 'forwards',
      }).onfinish = () => window.setTimeout(finish, 160);
    }, 1500);
    return () => window.clearTimeout(t);
  }, []);

  if (!active) return null;
  return (
    <div ref={overlay} className="ap-intro" data-active="" aria-hidden onClick={() => setActive(false)}>
      <Lockup ref={logo} animated className="ap-intro-logo" />
    </div>
  );
}
