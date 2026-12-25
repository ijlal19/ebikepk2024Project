import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import Gconfig from 'globalconfig';
import { hasUsedBikeFilters } from '@/ebikeWeb/utils/usedBikeFilters';

// Only the anonymous listing is cached. Account data and interactive searches
// continue to use their existing uncached requests.
async function fetchListing(page: number, filters: Record<string,any> = {}) {
  const response = await fetch(`${Gconfig.ebikeApi}classified/get-custom-ads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...filters, page, adslimit: 12, availability: 'all', approved_only: true, exclude_sold: true,
      include_facets: true, require_image: true, active_only: true, summary_only: true, sort_by: filters.sort_by || 'updatedAt', sort_order: filters.sort_order || 'desc' }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Unable to load used bikes: ${response.status}`);
  const data = await response.json();
  if (data?.success === false || !Array.isArray(data?.data) || !Number.isFinite(Number(data.total))) {
    throw new Error('Invalid used bike listing response');
  }
  return data;
}
const getCachedListing = unstable_cache(fetchListing, ['public-used-bike-listing-v6'], { revalidate: 60 });
// Metadata and page rendering share one request, including filtered listings.
// This cache is request-scoped; it does not retain searches between visitors.
const getRequestListing = cache((page: number, filtersJson: string) => fetchListing(page, JSON.parse(filtersJson)));
export function getPublicUsedBikeListing(page: number, filters: Record<string,any> = {}) {
  const filtersJson = JSON.stringify(Object.fromEntries(Object.entries(filters).sort(([a], [b]) => a.localeCompare(b))));
  return hasUsedBikeFilters(filters) ? getRequestListing(page, filtersJson) : getCachedListing(page);
}
