'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useStoredList, writePreference } from '@/hooks/use-preferences';
import { ArrowUpRight, Search, ArrowRight, Trash2 } from 'lucide-react';
import { useCatalog } from '@/components/backend/catalog-context';
import type { ToolDefinition } from '@/types/tools';
import { ToolIcon } from '@/components/ui/icon';
import { FavoriteButton } from './favorite-button';
import {
  converterFavoriteKey,
  converterShortcutGroups,
} from '@/config/converter-shortcuts';
export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const { categories } = useCatalog();
  const c = categories.find((c) => c.id === tool.category)!;
  return (
    <DirectoryCard
      favoriteKey={tool.slug}
      name={tool.name}
      description={tool.shortDescription}
      href={'/tools/' + tool.slug}
      icon={
        <span className={'tile-icon ' + c.color}>
          <ToolIcon name={tool.icon} />
        </span>
      }
    />
  );
}

function DirectoryCard({
  favoriteKey,
  name,
  description,
  href,
  icon,
}: {
  favoriteKey: string;
  name: string;
  description: string;
  href: string;
  icon: ReactNode;
}) {
  return (
    <article className="tool-card">
      <div className="tool-card-top">
        {icon}
        <FavoriteButton slug={favoriteKey} name={name} />
      </div>
      <Link href={href}>
        <h3>{name}</h3>
        <p>{description}</p>
        <span className="tool-card-link">
          Open tool <ArrowUpRight size={17} />
        </span>
      </Link>
    </article>
  );
}
export function Directory({ category }: { category?: string }) {
  const { tools, categories } = useCatalog();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(category || 'all');
  const [sort, setSort] = useState('default');
  const saved = useStoredList('favorites');
  useEffect(() => {
    const query = new URLSearchParams(location.search).get('q');
    if (query) queueMicrotask(() => setQuery(query));
  }, []);
  let results = tools
    .filter((t) =>
      (t.name + ' ' + t.shortDescription + ' ' + t.keywords.join(' '))
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .filter((t) => filter === 'all' || t.category === filter);
  if (sort === 'popular') results = results.filter((t) => t.popular);
  if (sort === 'favorites')
    results = results.filter((t) => saved.includes(t.slug));
  if (sort === 'alphabetical')
    results = [...results].sort((a, b) => a.name.localeCompare(b.name));
  const converterFavorites =
    sort === 'favorites' && (filter === 'all' || filter === 'converter')
      ? converterShortcutGroups.flatMap(({ icon, links }) =>
          links.flatMap((link) => {
            const key = converterFavoriteKey(link, tools);
            return key.startsWith('converter:') &&
              saved.includes(key) &&
              link.name.toLowerCase().includes(query.toLowerCase().trim())
              ? [{ ...link, key, Icon: icon }]
              : [];
          }),
        )
      : [];
  const resultCount = results.length + converterFavorites.length;
  return (
    <>
      <div className="directory-toolbar">
        <div className="search-field">
          <Search size={20} />
          <input
            aria-label="Search directory"
            placeholder="What would you like to do?"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              const url = new URL(location.href);
              if (e.target.value) url.searchParams.set('q', e.target.value);
              else url.searchParams.delete('q');
              history.replaceState(null, '', url.pathname + url.search);
            }}
          />
        </div>
        <select
          aria-label="Sort and filter tools"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">All tools</option>
          <option value="popular">Popular tools</option>
          <option value="alphabetical">A–Z</option>
          <option value="favorites">My favorites</option>
        </select>
      </div>
      {!category && (
        <div className="filter-chips">
          {[{ id: 'all', name: 'All categories' }, ...categories].map((c) => (
            <button
              className={filter === c.id ? 'active' : ''}
              onClick={() => setFilter(c.id)}
              key={c.id}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      <p className="result-count">
        {resultCount} tools · Free to use. Yours to explore.
      </p>
      <div className="tool-grid">
        {results.map((t) => (
          <ToolCard tool={t} key={t.slug} />
        ))}
        {converterFavorites.map(({ key, name, href, Icon }) => (
          <DirectoryCard
            key={key}
            favoriteKey={key}
            name={name}
            href={href}
            description="Open this shortcut in Converter Tools."
            icon={
              <span className="tile-icon orange">
                <Icon size={24} />
              </span>
            }
          />
        ))}
      </div>
      {!resultCount && (
        <div className="empty-state">
          <Search />
          <h3>No tools found</h3>
          <p>Try another search or save a tool with the star icon.</p>
        </div>
      )}
    </>
  );
}
export function RecentTools() {
  const { tools } = useCatalog();
  const recent = useStoredList('recent')
    .flatMap((slug) => tools.find((tool) => tool.slug === slug) ?? [])
    .slice(0, 4);
  if (!recent.length) return null;
  return (
    <section className="section container">
      <div className="section-heading">
        <h2>Pick up where you left off</h2>
        <button
          className="button secondary"
          type="button"
          onClick={() => writePreference('recent', '[]')}
        >
          <Trash2 size={16} /> Clear history
        </button>
      </div>
      <div className="home-recent-grid">
        {recent.map((tool) => (
          <Link href={'/tools/' + tool.slug} key={tool.slug}>
            <ToolIcon name={tool.icon} size={22} />
            <strong>{tool.name}</strong>
            <ArrowRight size={16} />
          </Link>
        ))}
      </div>
    </section>
  );
}
