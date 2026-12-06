'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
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
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const end = element.scrollWidth - element.clientWidth;
    if (end <= 0) return;
    const destination =
      direction > 0 && element.scrollLeft >= end - 2
        ? 0
        : direction < 0 && element.scrollLeft <= 2
          ? end
          : element.scrollLeft +
            direction * Math.max(120, element.clientWidth * 0.45);
    element.scrollTo({
      left: destination,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };
  useAutoplay(() => move(1), 3500, !paused && !hovered);
  return (
    <section className="container home-tool-strip" aria-label="Browse tools">
      <div
        className="home-tool-rail"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setHovered(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
        }}
      >
        <Link href="/all-tools" className="home-all-tools">
          <Grid2X2 size={17} /> All Tools
        </Link>
        <button
          type="button"
          className="home-slider-button"
          aria-label="Previous tools"
          onClick={() => move(-1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div ref={track} className="home-tool-track">
          {tools.map((tool) => (
            <Link key={tool.slug} href={'/tools/' + tool.slug}>
              <ToolIcon name={tool.icon} size={19} />
              {tool.name}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="home-slider-button"
          aria-label="Next tools"
          onClick={() => move(1)}
        >
          <ChevronRight size={18} />
        </button>
        <button
          type="button"
          className="home-slider-button"
          aria-label={paused ? 'Play tool slider' : 'Pause tool slider'}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
    </section>
  );
}
