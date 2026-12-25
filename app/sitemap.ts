import type { MetadataRoute } from 'next';
import { SEARCHABLE } from '@/lib/site-map';

// The list of pages search engines read. It comes from the menu's own list, so
// a new page is in it the day it is in the menu.
export default function sitemap(): MetadataRoute.Sitemap {
  return SEARCHABLE.map((page) => ({ url: new URL(page, 'https://birdleague.app').href }));
}
