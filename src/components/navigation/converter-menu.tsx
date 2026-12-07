import Link from 'next/link';
import { useCatalog } from '@/components/backend/catalog-context';
import { FavoriteButton } from '@/components/tools/favorite-button';
import {
  converterFavoriteKey,
  converterShortcutGroups,
} from '@/config/converter-shortcuts';

export function ConverterMenu({ mobile = false }: { mobile?: boolean }) {
  const { tools } = useCatalog();
  return (
    <div
      className={
        mobile
          ? 'converter-menu-columns converter-menu-mobile'
          : 'converter-menu-columns'
      }
    >
      {converterShortcutGroups.map(({ title, icon: Icon, links }) => (
        <section className="mega-group" key={title}>
          <h2>
            <Icon size={19} />
            {title}
          </h2>
          <ul>
            {links.map((link) => (
              <li className="menu-tool-row" key={link.href}>
                <Link href={link.href} prefetch={false}>
                  <span className="mega-tool-icon">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span>{link.name}</span>
                </Link>
                <FavoriteButton
                  slug={converterFavoriteKey(link, tools)}
                  name={link.name}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
