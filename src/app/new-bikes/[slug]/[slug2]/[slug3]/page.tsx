import * as React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Gconfig from 'globalconfig';
import NewBikeDetailsComp from '@/ebikeWeb/pageLayouts/new-bike-detail/index';
import { SITE_URL } from '@/app/metadata-utils';
import { buildNewBikePath } from '@/ebikeWeb/utils/newBikeUrl';

export const revalidate = 60;
type Props = { params: { slug: string; slug2: string; slug3: string } };

async function getBikeDetails(id: string) {
  if (!/^\d+$/.test(id) || Number(id) <= 0) notFound();
  const response = await fetch(`${Gconfig.ebikeApi}new-bikes/get-new-bikes-by-id-with-random-bikes/${id}`, {
    next: { revalidate: 60 },
  });
  if (response.status === 404) notFound();
  // Temporary API failures must not become cached 404s.
  if (!response.ok) throw new Error(`Failed to fetch new bike: ${response.status}`);
  const data = await response.json();
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid new bike response');
  if (!data.bike) {
    // The API returns {} for a missing ID. Other error payloads are failures.
    if (Object.keys(data).length === 0 || data.success === true) notFound();
    throw new Error('New bike API returned an error');
  }
  if (String(data.bike.id) !== String(Number(id))) throw new Error('New bike API returned a different ID');

  let path = buildNewBikePath(data.bike);
  if (!path) {
    // Resolve brands added after the bundled brand list was generated.
    const brandsResponse = await fetch(`${Gconfig.ebikeApi}brand/get-brand`, { next: { revalidate: 60 } });
    if (!brandsResponse.ok) throw new Error(`Failed to fetch bike brands: ${brandsResponse.status}`);
    const brands = await brandsResponse.json();
    const brand = Array.isArray(brands) ? brands.find(item => String(item.id) === String(data.bike.brandId)) : undefined;
    path = buildNewBikePath({ ...data.bike, bike_brand: brand });
  }
  return { data, path };
}

async function resolveBike(params: Props['params']) {
  const result = await getBikeDetails(params.slug3);
  const requestedPath = `/new-bikes/${encodeURIComponent(params.slug)}/${encodeURIComponent(params.slug2)}/${encodeURIComponent(params.slug3)}`;
  if (result.path && requestedPath !== result.path) permanentRedirect(result.path);
  return result;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data, path } = await resolveBike(params);
  const bike = data.bike;
  const title = bike.meta_title ? `${bike.meta_title} | ebike.pk` : 'ebike.pk';
  const description = bike.meta_description ? `${bike.meta_description} | ebike.pk` : 'New Bikes for sale in pakistan | ebike.pk';
  const url = path ? `${SITE_URL}${path}` : undefined;
  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: { title, description, ...(url ? { url } : {}) },
  };
}

export default async function NewBikeDetail({ params }: Props) {
  const { data } = await resolveBike(params);
  return <NewBikeDetailsComp _responsedetails={[data]} />;
}
