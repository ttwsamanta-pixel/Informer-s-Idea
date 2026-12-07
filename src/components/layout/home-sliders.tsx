'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ToolIcon } from '@/components/ui/icon';
import type { ToolDefinition } from '@/types/tools';

const slideDurationMs = 550;
const slideIntervalMs = 5500;

export function HomeBanner({ images }: { images: string[] }) {
  const slides = images.length ? images : ['/home/toolkit-hero.webp'];
  const count = slides.length;
  const [slide, setSlide] = useState({ position: 0, animate: false });
  const active = slide.position % count;

  useEffect(() => {
    if (count < 2) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (document.hidden || motion.matches) return;
      setSlide((current) => ({
        position: Math.min(current.position + 1, count),
        animate: true,
      }));
    }, slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [count, slide.position]);

  // Animate onto a copy of the first slide, then reset without a visible rewind.
  useEffect(() => {
    if (slide.position !== count) return;
    const timer = window.setTimeout(
      () => setSlide({ position: 0, animate: false }),
      slideDurationMs + 25,
    );
    return () => window.clearTimeout(timer);
  }, [count, slide.position]);

  return (
    <section className="home-banner" aria-label="Homepage banners">
      <div className="home-banner-viewport">
        <div
          className="home-banner-track"
          style={{
            transform: `translateX(-${slide.position * 100}%)`,
            transitionDuration: slide.animate ? `${slideDurationMs}ms` : '0ms',
          }}
        >
          {(count > 1 ? [...slides, slides[0]] : slides).map((src, index) => (
            <img
              key={index}
              src={src}
              alt=""
              width={1600}
              height={900}
              fetchPriority={index === 0 ? 'high' : undefined}
              loading={index > 1 ? 'lazy' : undefined}
            />
          ))}
        </div>
      </div>
      {count > 1 && (
        <div
          className="home-slider-controls"
          role="group"
          aria-label="Select a banner"
        >
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className="home-slide-dot"
              aria-label={`Show banner ${index + 1}`}
              aria-pressed={active === index}
              onClick={() => setSlide({ position: index, animate: false })}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function HomeToolStrip({
  tools,
}: {
  tools: Pick<ToolDefinition, 'slug' | 'name' | 'icon'>[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = track.current;
    const original = firstSet.current;
    if (!element || !original) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const hover = matchMedia('(hover: hover)');
    let width = original.getBoundingClientRect().width;
    const resize = new ResizeObserver(() => {
      width = original.getBoundingClientRect().width;
    });
    resize.observe(original);
    let frame = 0;
    let previous = 0;
    let remainder = 0;
    let touchedAt = -Infinity;
    const touch = () => {
      touchedAt = performance.now();
    };
    const tick = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 33) : 0;
      previous = now;
      if (
        width > element.clientWidth &&
        now - touchedAt > 1200 &&
        !(hover.matches && element.matches(':hover')) &&
        !element.matches(':focus-within')
      ) {
        const distance = elapsed * 0.045 + remainder;
        const pixels = Math.floor(distance);
        remainder = distance - pixels;
        if (pixels) element.scrollLeft = (element.scrollLeft + pixels) % width;
      }
      frame = requestAnimationFrame(tick);
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
    };
    element.addEventListener('touchstart', touch, { passive: true });
    element.addEventListener('touchmove', touch, { passive: true });
    element.addEventListener('touchend', touch, { passive: true });
    reducedMotion.addEventListener('change', syncMotion);
    syncMotion();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      element.removeEventListener('touchstart', touch);
      element.removeEventListener('touchmove', touch);
      element.removeEventListener('touchend', touch);
      reducedMotion.removeEventListener('change', syncMotion);
    };
  }, [tools.length]);

  if (!tools.length) return null;
  return (
    <section className="home-tool-strip" aria-label="Browse tools">
      <div ref={track} className="home-tool-track">
        {[false, true].map((duplicate) => (
          <div
            key={String(duplicate)}
            ref={duplicate ? undefined : firstSet}
            className="home-tool-set"
            aria-hidden={duplicate || undefined}
          >
            {tools.map((tool) => (
              <Link
                key={tool.slug}
                href={'/tools/' + tool.slug}
                prefetch={false}
                tabIndex={duplicate ? -1 : undefined}
              >
                <span className="home-tool-icon">
                  <ToolIcon name={tool.icon} size={18} />
                </span>
                {tool.name}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
