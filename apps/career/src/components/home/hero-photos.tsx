'use client';

import { useEffect, useState } from 'react';
import { HERO_PHOTOS } from './photos';

/** Hero: one photo every 2s, cross-fading. Stays on the first photo when the OS asks for reduced motion. */
export function HeroPhotos() {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setShown((n) => (n + 1) % HERO_PHOTOS.length), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-[0_12px_32px_rgba(8,32,70,0.18)]">
      {HERO_PHOTOS.map((photo, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files in public/home
        <img
          key={photo.src}
          src={photo.src}
          alt=""
          loading={i === 0 ? 'eager' : 'lazy'}
          style={{ objectPosition: photo.position }}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i === shown ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </div>
  );
}
