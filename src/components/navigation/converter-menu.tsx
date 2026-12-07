import Link from 'next/link';
import { useCatalog } from '@/components/backend/catalog-context';
import { FavoriteButton } from '@/components/tools/favorite-button';
import {
  Image,
  FileText,
  Music2,
  Video,
  Archive,
  ArrowRight,
} from 'lucide-react';

type Shortcut = { name: string; href: string; slug?: string };

const pair = (from: string, to: string): Shortcut => ({
  slug: `${from}-to-${to}`,
  name: `${from.toUpperCase()} to ${to.toUpperCase()}`,
  href: `/converter-tools?from=${from}&to=${to}`,
});
const category = (name: string, value: string): Shortcut => ({
  name,
  href: `/converter-tools?category=${encodeURIComponent(value)}`,
});
const groups = [
  {
    title: 'Image',
    icon: Image,
    links: [
      category('Image Converter', 'Images'),
      pair('jpg', 'png'),
      pair('png', 'jpg'),
      pair('webp', 'jpg'),
      pair('webp', 'png'),
      pair('jpg', 'webp'),
      pair('png', 'webp'),
      pair('gif', 'png'),
      pair('bmp', 'jpg'),
      pair('jpg', 'pdf'),
    ],
  },
  {
    title: 'Document',
    icon: FileText,
    links: [
      category('Document Converter', 'Documents'),
      pair('docx', 'pdf'),
      pair('pdf', 'docx'),
      pair('docx', 'txt'),
      pair('txt', 'pdf'),
      pair('txt', 'docx'),
      pair('pdf', 'jpg'),
      pair('pdf', 'png'),
      pair('pdf', 'txt'),
      pair('txt', 'html'),
      pair('html', 'txt'),
      pair('md', 'txt'),
    ],
  },
  {
    title: 'Audio',
    icon: Music2,
    links: [
      category('Audio Converter', 'Audio'),
      pair('mp3', 'wav'),
      pair('m4a', 'wav'),
      pair('ogg', 'wav'),
      pair('flac', 'wav'),
      pair('weba', 'wav'),
    ],
  },
  {
    title: 'Video',
    icon: Video,
    links: [
      category('Video Converter', 'Video'),
      pair('mp4', 'mp3'),
      pair('mp4', 'wav'),
      pair('mov', 'mp4'),
      pair('webm', 'mp4'),
      pair('mp4', 'gif'),
      pair('mov', 'mp3'),
      pair('webm', 'gif'),
    ],
  },
  {
    title: 'Other',
    icon: Archive,
    links: [
      category('Spreadsheet Converter', 'Spreadsheets'),
      pair('csv', 'json'),
      pair('json', 'csv'),
      pair('csv', 'tsv'),
      pair('tsv', 'csv'),
      pair('txt', 'gz'),
      pair('gz', 'txt'),
    ],
  },
];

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
      {groups.map(({ title, icon: Icon, links }) => (
        <section className="mega-group" key={title}>
          <h2>
            <Icon size={19} />
            {title}
          </h2>
          <ul>
            {links.map((link) => {
              const tool = tools.find((item) => item.slug === link.slug);
              return (
                <li className="menu-tool-row" key={link.href}>
                  <Link href={link.href} prefetch={false}>
                    <span>{link.name}</span>
                    {!tool && <ArrowRight size={13} />}
                  </Link>
                  {tool && <FavoriteButton slug={tool.slug} name={tool.name} />}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
