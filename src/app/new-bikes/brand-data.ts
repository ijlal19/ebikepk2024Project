import { cache } from 'react';
import Gconfig from 'globalconfig';

export type CatalogBrand = { id: number | string; brandName: string; updatedAt?: string; createdAt?: string };

export const getCatalogBrands = cache(async (): Promise<CatalogBrand[]> => {
  const response = await fetch(`${Gconfig.ebikeApi}brand/get-brand`, { next: { revalidate: 3600 } });
  if (!response.ok) throw new Error(`Failed to fetch brands: ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Brand API returned an invalid catalog');
  return data.filter(brand => brand?.id && typeof brand.brandName === 'string' && brand.brandName.trim());
});

export const getCatalogBrandBikes = cache(async (brandName: string): Promise<any[]> => {
  const response = await fetch(`${Gconfig.ebikeApi}new-bikes/get-new-bikes-by-brand/`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    // Send the stored name, including legacy underscores/whitespace, to the API.
    body: JSON.stringify({ brand: brandName }), next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Failed to fetch brand bikes: ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Brand bikes API returned an invalid catalog');
  return data;
});
