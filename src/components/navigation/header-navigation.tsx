'use client';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Grid2X2,
  Menu,
  Moon,
  Play,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { ConverterMenu } from './converter-menu';
import { Youtube } from '@/components/ui/youtube';
import { Logo } from '@/components/layout/logo';
import { ToolIcon } from '@/components/ui/icon';
import { FavoriteButton } from '@/components/tools/favorite-button';
import { useCatalog } from '@/components/backend/catalog-context';
import { useBranding } from '@/components/backend/branding-context';
import { channels } from '@/config/channels';
import { menuGroups, type NavigationMenu } from '@/config/navigation';

function MegaPanel({ menu }: { menu: NavigationMenu }) {
  const { tools, categories } = useCatalog();
  const groups = menuGroups(menu, tools, categories).filter(
    (group) => group.items.length,
  );
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = panel.current;
    const trigger = element?.parentElement?.querySelector('.menu-trigger');
    const header = element?.offsetParent;
    if (!element || !trigger || !header) return;
    const bounds = trigger.getBoundingClientRect();
    const parent = header.getBoundingClientRect();
    const width = element.offsetWidth;
    const center = bounds.left + bounds.width / 2 - parent.left;
    element.style.left =
      Math.max(16, Math.min(center - width / 2, parent.width - width - 16)) +
      'px';
  }, [menu.id, groups.length]);
  const split = groups.length === 1 && groups[0].items.length > 6;
  const columns = split ? 2 : Math.max(1, groups.length);
  return (
    <div
      ref={panel}
      className={
        'mega-panel' + (menu.id === 'converter' ? ' mega-panel-converter' : '')
      }
      style={
        menu.id !== 'converter'
          ? { width: `min(${columns * 248 + 32}px, calc(100% - 32px))` }
          : undefined
      }
      id={'menu-' + menu.id}
      aria-label={menu.label + ' menu'}
    >
      <div className="mega-panel-body">
        {menu.id === 'converter' ? (
          <ConverterMenu />
        ) : (
          <div
            className="mega-columns"
            style={{
              gridTemplateColumns: `repeat(${groups.length || 1}, minmax(0, 1fr))`,
            }}
          >
            {groups.map((group) => (
              <section className="mega-group" key={group.title}>
                <h2>{group.title}</h2>
                <ul className={split ? 'mega-split-list' : undefined}>
                  {group.items.map((tool) => (
                    <li className="menu-tool-row" key={tool.slug}>
                      <Link href={'/tools/' + tool.slug} prefetch={false}>
                        <span className="mega-tool-icon">
                          <ToolIcon name={tool.icon} size={16} />
                        </span>
                        <span>{tool.name}</span>
                      </Link>
                      <FavoriteButton slug={tool.slug} name={tool.name} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
      <div className="mega-bottom">
        <span>
          <ShieldCheck size={15} /> Files stay on your device.
        </span>
        <Link href={menu.href}>
          Browse {menu.label.toLowerCase()} <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
function ChannelLinks() {
  const branding = useBranding();
  return (
    <>
      {channels.map((channel) => (
        <a
          key={channel.handle}
          className="channel-card"
          href={
            (channel.handle.includes('bangla')
              ? branding.youtubeBangla
              : branding.youtube) || channel.url
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src={channel.logo}
            width={56}
            height={56}
            alt={channel.name + ' channel logo'}
          />
          <span>
            <small>{channel.label}</small>
            <strong>{channel.name}</strong>
            <span>{channel.description}</span>
            <em>{channel.handle}</em>
          </span>
          <ArrowUpRight size={17} />
        </a>
      ))}
    </>
  );
}

export function HeaderNavigation({
  dark,
  onTheme,
  onSearch,
}: {
  dark: boolean;
  onTheme: () => void;
  onSearch: () => void;
}) {
  const { tools, categories } = useCatalog();
  const navigationMenus = categories.map((c) => ({
    id: c.id,
    label: c.id === 'passport' ? 'Passport Photo' : c.name,
    categoryIds: [c.id],
    href: '/' + c.slug,
    description: c.description,
  }));
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressFocus = useRef(false);
  const scrollPosition = useRef(0);
  const cancelClose = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };
  const show = (id: string) => {
    cancelClose();
    scrollPosition.current = window.scrollY;
    setOpen(id);
  };
  const close = () => {
    cancelClose();
    setOpen(null);
  };
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) {
        setOpen(null);
        setMobile(false);
      }
    };
    const scroll = () => {
      if (window.scrollY !== scrollPosition.current) {
        scrollPosition.current = window.scrollY;
        setOpen(null);
      }
    };
    const resize = () => {
      setOpen(null);
      setMobile(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', scroll);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const disclosure = (
    id: string,
    label: ReactNode,
    panel: ReactNode,
    youtube = false,
  ) => (
    <div
      key={id}
      className={'hover-menu ' + (youtube ? 'youtube-menu' : '')}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') show(id);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') {
          cancelClose();
          timer.current = setTimeout(
            () => setOpen((current) => (current === id ? null : current)),
            140,
          );
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
          suppressFocus.current = true;
          e.currentTarget
            .querySelector<HTMLButtonElement>('.menu-trigger')
            ?.focus();
          suppressFocus.current = false;
        }
      }}
    >
      <button
        type="button"
        className={'menu-trigger ' + (youtube ? 'youtube-trigger' : '')}
        aria-label={youtube ? 'YouTube channels' : undefined}
        aria-expanded={open === id}
        aria-controls={'menu-' + id}
        onFocus={(e) => {
          if (
            !suppressFocus.current &&
            e.currentTarget.matches(':focus-visible')
          )
            show(id);
        }}
        onClick={(e) => {
          cancelClose();
          if (e.detail === 0 || !matchMedia('(hover: hover)').matches)
            setOpen((current) => (current === id ? null : id));
          else show(id);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            show(id);
            requestAnimationFrame(() =>
              document
                .getElementById('menu-' + id)
                ?.querySelector<HTMLAnchorElement>('a')
                ?.focus(),
            );
          }
        }}
      >
        {label}
        <ChevronDown size={13} />
      </button>
      {open === id && panel}
    </div>
  );
  return (
    <header
      className="site-header"
      ref={header}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) {
          close();
          setMobile(false);
        }
      }}
    >
      <div className="container nav-row">
        <Logo />
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/" onPointerEnter={close}>
            Home
          </Link>
          {navigationMenus.map((menu) =>
            disclosure(menu.id, menu.label, <MegaPanel menu={menu} />),
          )}
          <Link href="/all-tools" onPointerEnter={close} onFocus={close}>
            All Tools
          </Link>
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Search tools"
            onClick={() => {
              close();
              setMobile(false);
              onSearch();
            }}
          >
            <Search size={19} />
          </button>
          <button
            className="icon-button"
            aria-label="Toggle color theme"
            onClick={onTheme}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          {disclosure(
            'youtube',
            <>
              <Youtube size={22} />
              <span>
                YouTube<small>Watch & learn</small>
              </span>
            </>,
            <div
              className="youtube-panel"
              id="menu-youtube"
              aria-label="Our YouTube channels"
            >
              <div className="youtube-panel-heading">
                <span>
                  <Play size={15} fill="currentColor" />A little inspiration, on
                  video
                </span>
                <p>Two channels. Plenty to discover.</p>
              </div>
              <ChannelLinks />
              <div className="youtube-panel-foot">
                Find your next idea. Watch on YouTube <Youtube size={16} />
              </div>
            </div>,
            true,
          )}
          <button
            className="icon-button menu-toggle"
            aria-label={mobile ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobile}
            aria-controls="mobile-navigation"
            onClick={() => {
              close();
              setMobile(!mobile);
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {mobile && (
        <nav
          className="mobile-nav"
          id="mobile-navigation"
          aria-label="Mobile navigation"
        >
          <button className="button secondary full-width" onClick={onTheme}>
            {dark ? 'Switch to light theme' : 'Switch to dark theme'}
          </button>
          <Link href="/">
            Home <ArrowRight size={16} />
          </Link>
          {categories.map((c) => (
            <div className="mobile-tool-group" key={c.id}>
              <div className="mobile-category-row">
                <Link href={'/' + c.slug}>
                  <span className={c.color}>
                    <ToolIcon name={c.icon} size={18} />
                  </span>
                  {c.id === 'passport' ? 'Passport Photo' : c.name}
                </Link>
                <button
                  aria-label={'Show ' + c.name}
                  aria-expanded={open === 'mobile-' + c.id}
                  aria-controls={'mobile-' + c.id}
                  onClick={() =>
                    setOpen(open === 'mobile-' + c.id ? null : 'mobile-' + c.id)
                  }
                >
                  <ChevronDown size={17} />
                </button>
              </div>
              {open === 'mobile-' + c.id && (
                <div className="mobile-tool-links" id={'mobile-' + c.id}>
                  {c.id === 'converter' ? (
                    <ConverterMenu mobile />
                  ) : (
                    tools
                      .filter((t) => t.category === c.id)
                      .map((t) => (
                        <div className="menu-tool-row" key={t.slug}>
                          <Link href={'/tools/' + t.slug} prefetch={false}>
                            <ToolIcon name={t.icon} size={16} />
                            {t.name}
                          </Link>
                          <FavoriteButton slug={t.slug} name={t.name} />
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>
          ))}
          <Link href="/all-tools">
            All Tools <Grid2X2 size={17} />
          </Link>
          <div className="mobile-channel-links">
            <h2>Watch our channels</h2>
            <ChannelLinks />
          </div>
        </nav>
      )}
    </header>
  );
}
