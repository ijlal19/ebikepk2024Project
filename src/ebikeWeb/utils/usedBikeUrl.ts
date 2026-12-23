// Shared by cards, structured data, sitemap and the detail route.
export function usedBikeSlug(title: unknown): string {
  return String(title || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'used-bike';
}

export function buildUsedBikePath(bike: { id?: unknown; title?: unknown } | null | undefined): string {
  const id = String(bike?.id ?? '');
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) return '/used-bikes';
  return `/used-bikes/${usedBikeSlug(bike?.title)}/${Number(id)}`;
}
