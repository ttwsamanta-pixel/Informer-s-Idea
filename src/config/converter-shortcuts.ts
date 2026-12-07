import { Image, FileText, Music2, Video, Archive } from 'lucide-react';
import type { ToolDefinition } from '@/types/tools';

export type ConverterShortcut = { name: string; href: string; slug?: string };

const pair = (from: string, to: string): ConverterShortcut => ({
  slug: `${from}-to-${to}`,
  name: `${from.toUpperCase()} to ${to.toUpperCase()}`,
  href: `/converter-tools?from=${from}&to=${to}`,
});
const category = (name: string, value: string): ConverterShortcut => ({
  name,
  href: `/converter-tools?category=${encodeURIComponent(value)}`,
});
export const converterShortcutGroups = [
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

export function converterFavoriteKey(
  shortcut: ConverterShortcut,
  tools: Pick<ToolDefinition, 'slug'>[],
) {
  return shortcut.slug && tools.some((tool) => tool.slug === shortcut.slug)
    ? shortcut.slug
    : 'converter:' + shortcut.href;
}
