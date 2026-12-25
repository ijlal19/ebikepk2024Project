import * as React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import MechanicsDetails from '@/ebikeWeb/pageLayouts/mechanic-details';
import { SITE_URL, slugify, formatTitleText } from '@/app/metadata-utils';
import Gconfig from 'globalconfig';

type Props = { params: { mechanicname: string; mechanicid: string } };
const getMechanic = React.cache(async (id: string) => {
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
  const response = await fetch(`${Gconfig.ebikeApi}mechanic/get-mechanic-by-id/${Number(id)}`, { next: { revalidate: 3600 } });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Failed to fetch mechanic: ${response.status}`);
  const data = await response.json();
  if (!data?.id || !data?.shop_name) notFound();
  if (String(data.id) !== String(Number(id))) throw new Error('Mechanic API returned a different ID');
  if (data.is_approved === false) notFound();
  return data;
});
async function resolveMechanic(params: Props['params']) {
  const data = await getMechanic(params.mechanicid);
  const path = `/mechanics/${slugify(data.shop_name)}/${data.id}`;
  if (path !== `/mechanics/${encodeURIComponent(params.mechanicname)}/${params.mechanicid}`) permanentRedirect(path);
  return { data, url: SITE_URL + path };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data, url } = await resolveMechanic(params);
  const brand = formatTitleText(data.bike_brand?.brandName);
  const city = data.city?.city_name;
  const title = `${data.shop_name}${brand ? ` | ${brand} Bike Mechanic` : ' | Bike Mechanic'}${city ? ` in ${city}` : ''} | ebike.pk`;
  const description = [data.shop_name, brand ? `${brand} bike mechanic` : 'Bike mechanic', city, data.address, 'Contact the business directly for services and availability.'].filter(Boolean).join('. ');
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, ...(data.bike_brand?.logoUrl ? { images: [data.bike_brand.logoUrl] } : {}) },
  };
}
export default async function MechanicsProfile({ params }: Props) {
  const { data } = await resolveMechanic(params);
  return <MechanicsDetails initialBusiness={data} />;
}
