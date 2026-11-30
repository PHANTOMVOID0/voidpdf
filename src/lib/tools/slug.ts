import { getAllTools } from '@/config/tools';

/** Convert a tool id (or slug) to the slug used in page URLs. */
export function toolSlug(idOrSlug: string): string {
  const all: any[] = (getAllTools() as any) || [];
  const t = all.find((x) => x && (x.id === idOrSlug || x.slug === idOrSlug));
  return (t && t.slug) || idOrSlug;
}
