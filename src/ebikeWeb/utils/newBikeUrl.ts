import { BrandArr } from '@/ebikeWeb/constants/globalData';

export type NewBikeUrlData = {
  id?: number | string;
  brandId?: number | string;
  bikeUrl?: string | null;
  title?: string | null;
  url?: string | null;
  bike_brand?: { brandName?: string | null } | null;
};

function segment(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const text = String(value).trim();
  if (!text || /^(undefined|null)$/i.test(text)) return null;
  return text;
}

export function buildNewBikeBrandPath(brandName?: string | null): string | null {
  const brand = segment(brandName);
  return brand ? `/new-bikes/${encodeURIComponent(brand)}` : null;
}

export function findNewBikeBrand<T extends { brandName?: string | null }>(brands: T[], slug: string): T | undefined {
  const key = (value: string) => value.trim().toLowerCase().replace(/[\s_-]+/g, '-');
  return brands.find(brand => brand.brandName?.trim() === slug)
    || brands.find(brand => brand.brandName && key(brand.brandName) === key(slug));
}

// Preserve saved slugs, brand casing and underscores in existing public URLs.
export function buildNewBikePath(bike?: NewBikeUrlData | null): string | null {
  if (!bike) return null;
  let legacy: string[] = [];
  if (bike.url) {
    try {
      const parsed = new URL(bike.url, 'https://www.ebike.pk');
      if (parsed.origin === 'https://www.ebike.pk') {
        const parts = parsed.pathname.split('/').filter(Boolean).map(decodeURIComponent);
        if (parts.length === 4 && parts[0] === 'new-bikes') legacy = parts;
      }
    } catch { /* Ignore malformed legacy links. */ }
  }
  const id = segment(bike.id ?? legacy[3]);
  const knownBrand = bike.brandId == null ? undefined : BrandArr.find(brand => String(brand.id) === String(bike.brandId));
  const brand = segment(bike.bike_brand?.brandName) || segment(knownBrand?.brandName) || segment(legacy[1]);
  const slug = segment(bike.bikeUrl) || segment(legacy[2]) || segment(bike.title?.trim().toLowerCase().replace(/\s+/g, '-'));
  if (!id || !/^\d+$/.test(id) || Number(id) <= 0 || !brand || !slug) return null;
  return `/new-bikes/${encodeURIComponent(brand)}/${encodeURIComponent(slug)}/${id}`;
}
