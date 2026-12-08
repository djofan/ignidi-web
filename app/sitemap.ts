import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  // Legacy concept showcases remain noindex and are intentionally omitted.
  return [{ url: siteUrl }];
}
