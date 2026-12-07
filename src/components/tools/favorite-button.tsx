'use client';

import { Star } from 'lucide-react';
import {
  readList,
  useStoredList,
  writePreference,
} from '@/hooks/use-preferences';

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const favorite = useStoredList('favorites').includes(slug);
  return (
    <button
      type="button"
      className={'favorite icon-button' + (favorite ? ' selected' : '')}
      aria-label={(favorite ? 'Remove from' : 'Add to') + ' favorites: ' + name}
      aria-pressed={favorite}
      onClick={() => {
        const saved = readList('favorites');
        writePreference(
          'favorites',
          JSON.stringify(
            saved.includes(slug)
              ? saved.filter((item) => item !== slug)
              : [...saved, slug],
          ),
        );
      }}
    >
      <Star
        size={17}
        fill={favorite ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
    </button>
  );
}
