'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ImageIcon,
  FileText,
  QrCode,
  Pause,
  Play,
} from 'lucide-react';
import { ToolIcon } from '@/components/ui/icon';
import type { ToolDefinition } from '@/types/tools';

const banners = [
  {
    title: 'Explore all tools',
    url: '/all-tools',
    icons: [ImageIcon, FileText, QrCode],
    description: 'Image, PDF, QR code and everyday browser tools',
  },
  {
    title: 'Edit and convert images',
    url: '/image-tools',
    icons: [ImageIcon],
    description: 'Resize, compress, crop and convert photos',
  },
  {
    title: 'Work with PDFs',
    url: '/pdf-tools',
    icons: [FileText],
    description: 'Merge, split, compress and convert PDFs',
  },
];

function useAutoplay(step: () => void, delay: number, active: boolean) {
  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const timer = window.setInterval(() => {
      if (!document.hidden) step();
    }, delay);
    return () => window.clearInterval(timer);
  }, [step, delay, active]);
}

export function HomeBanner({ artwork }: { artwork?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  useAutoplay(
    () => setIndex((i) => (i + 1) % banners.length),
    5500,
    !paused && !hovered,
  );
  const banner = banners[index];
  return (
    <section
      aria-label="Featured tools"
      className="home-banner"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
      }}
    >
      <Link href={banner.url} className="home-slide" key={banner.url}>
        {index === 0 && artwork ? (
          <img
            src={artwork}
            alt={banner.description}
            width={768}
            height={512}
            fetchPriority="high"
          />
        ) : (
          <div className="home-slide-art" aria-hidden="true">
            {banner.icons.map((Icon, i) => (
              <Icon key={i} size={64} strokeWidth={1.5} />
            ))}
          </div>
        )}
        <span>
          {banner.title} <ArrowRight size={17} />
        </span>
      </Link>
      <div className="home-slider-controls">
        {banners.map((item, i) => (
          <button
            key={item.url}
            type="button"
            className="home-slide-dot"
            aria-label={item.title}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          />
        ))}
        <button
          type="button"
          className="home-slider-button"
          aria-label={paused ? 'Play featured slides' : 'Pause featured slides'}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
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
