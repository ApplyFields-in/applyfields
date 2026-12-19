'use client';

import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

/**
 * Plays a Lottie JSON from /public. The player and the file load only when this mounts, so a big
 * animation costs nothing on pages that never show it. Decorative: the text next to it says the thing.
 * With reduced motion on, it shows one still frame.
 */
export function Lottie({ src, stillFrame = 0, className }: { src: string; stillFrame?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    let anim: AnimationItem | undefined;
    let cancelled = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    Promise.all([import('lottie-web/build/player/lottie_light'), fetch(src).then((r) => r.json())])
      .then(([{ default: lottie }, animationData]) => {
        if (cancelled) return;
        anim = lottie.loadAnimation({
          container,
          renderer: 'svg',
          loop: !still,
          autoplay: !still,
          animationData,
          rendererSettings: { preserveAspectRatio: 'xMidYMid slice' },
        });
        if (still) anim.goToAndStop(stillFrame, true);
      })
      .catch(() => {}); // the box stays empty; the text still explains

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [src, stillFrame]);

  return <div ref={ref} aria-hidden="true" className={className} />;
}
