import * as React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import DealerDetails from '@/ebikeWeb/pageLayouts/dealer-details/index';
import { SITE_URL, slugify, formatTitleText } from '@/app/metadata-utils';
import Gconfig from 'globalconfig';

type Props = { params: { dealername: string; dealerid: string } };
const getDealer = React.cache(async (id: string) => {
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
  const response = await fetch(`${Gconfig.ebikeApi}dealer/get-dealer-by-id/${Number(id)}`, { next: { revalidate: 3600 } });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Failed to fetch dealer: ${response.status}`);
  const data = await response.json();
  if (!data?.id || !data?.shop_name) notFound();
  if (String(data.id) !== String(Number(id))) throw new Error('Dealer API returned a different ID');
  if (data.is_approved === false) notFound();
  return data;
});
async function resolveDealer(params: Props['params']) {
  const data = await getDealer(params.dealerid);
  const path = `/dealers/${slugify(data.shop_name)}/${data.id}`;
  if (path !== `/dealers/${encodeURIComponent(params.dealername)}/${params.dealerid}`) permanentRedirect(path);
  return { data, url: SITE_URL + path };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data, url } = await resolveDealer(params);
  const brand = formatTitleText(data.bike_brand?.brandName);
  const city = data.city?.city_name;
  const title = `${data.shop_name}${brand ? ` | ${brand} Bike Dealer` : ' | Bike Dealer'}${city ? ` in ${city}` : ''} | ebike.pk`;
  const description = [data.shop_name, brand ? `${brand} bike dealer` : 'Bike dealer', city, data.address, 'Contact the business directly for prices and availability.'].filter(Boolean).join('. ');
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, ...(data.bike_brand?.logoUrl ? { images: [data.bike_brand.logoUrl] } : {}) },
  };
}
export default async function DealersDetails({ params }: Props) {
  const { data } = await resolveDealer(params);
  return <DealerDetails initialBusiness={data} />;
}
