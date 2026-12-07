'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Grid2X2, House, UserRound } from 'lucide-react';

const links = [
  { href: '/', label: 'Home', Icon: House },
  { href: '/all-tools', label: 'All Tools', Icon: Grid2X2 },
  { href: '/blog', label: 'Blog', Icon: BookOpen },
  { href: '/about', label: 'About', Icon: UserRound },
];

export function MobileBottomNav({ toolPaths }: { toolPaths: string[] }) {
  const pathname = usePathname();
  return (
    <nav className="mobile-bottom-nav" aria-label="Quick navigation">
      {links.map(({ href, label, Icon }) => {
        const active =
          pathname === href ||
          (href === '/blog' && pathname.startsWith('/blog/')) ||
          (href === '/all-tools' &&
            (pathname.startsWith('/tools/') || toolPaths.includes(pathname)));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
          >
            <Icon aria-hidden="true" size={21} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
