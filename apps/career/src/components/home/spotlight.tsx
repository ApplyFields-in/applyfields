'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HomePhoto } from './photos';

export interface SpotlightSlide {
  href: string;
  kicker: string;
  title: string;
  text: string;
  cta: string;
  photo: HomePhoto;
}

/**
 * "Career spotlight" carousel: moves every 5s, pauses while hovered or focused, and never moves on its own
 * under reduced motion. Arrows and dots always work.
 */
export function Spotlight({ slides }: { slides: SpotlightSlide[] }) {
  const [shown, setShown] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (step: number) => setShown((n) => (n + step + slides.length) % slides.length);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setShown((n) => (n + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Career spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-72 overflow-hidden rounded-2xl bg-[#082046] text-white sm:h-64"
    >
      {slides.map((slide, i) => (
        <div
          key={slide.href}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
          aria-hidden={i !== shown}
          className={`absolute inset-0 grid grid-cols-1 grid-rows-[100%] transition-opacity duration-500 sm:grid-cols-[1.2fr_1fr] ${i === shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files in public/home */}
          <img
            src={slide.photo.src}
            alt=""
            loading="lazy"
            style={{ objectPosition: slide.photo.position }}
            className="absolute inset-0 size-full object-cover opacity-35 sm:static sm:order-2 sm:opacity-100 sm:[mask-image:linear-gradient(to_right,transparent,#000_35%)]"
          />
          <div className="relative flex flex-col justify-center px-6 pb-12 sm:order-1 sm:px-10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#e8c98f]">{slide.kicker}</p>
            <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight">{slide.title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-[#c9d3e3]">{slide.text}</p>
            <Link
              href={slide.href}
              tabIndex={i === shown ? 0 : -1}
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-md bg-[#F4E8D1] px-4 py-2 text-xs font-bold text-[#082046] transition hover:bg-white"
            >
              {slide.cta} <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ))}

      <div className="absolute bottom-4 left-6 flex items-center gap-1.5 sm:left-10">
        {slides.map((slide, i) => (
          <button
            key={slide.href}
            type="button"
            onClick={() => setShown(i)}
            aria-label={`Show slide ${i + 1}: ${slide.title}`}
            aria-current={i === shown}
            className={`h-1.5 rounded-full transition-all ${i === shown ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
      <div className="absolute right-4 bottom-3 flex gap-1.5">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="grid size-8 place-items-center rounded-full bg-white/15 transition hover:bg-white/30">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="grid size-8 place-items-center rounded-full bg-white/15 transition hover:bg-white/30">
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
