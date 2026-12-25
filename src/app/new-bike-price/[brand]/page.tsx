import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getCatalogBrands, getCatalogBrandBikes } from '@/app/new-bikes/brand-data';
import { buildNewBikePath } from '@/ebikeWeb/utils/newBikeUrl';
import { SITE_URL, formatTitleText } from '@/app/metadata-utils';
import styles from '@/ebikeWeb/pageLayouts/new-bikes-price/index.module.scss';

export const revalidate = 3600;
type Props = { params: { brand: string } };
async function getPriceData(id: string) {
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
  const brand = (await getCatalogBrands()).find(brand => String(brand.id) === String(Number(id)));
  if (!brand) notFound();
  if (id !== String(brand.id)) permanentRedirect(`/new-bike-price/${brand.id}`);
  const bikes = await getCatalogBrandBikes(brand.brandName);
  return { brand, bikes, name: formatTitleText(brand.brandName) };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, bikes, name } = await getPriceData(params.brand);
  const title = `${name} Bike Prices in Pakistan | ebike.pk`;
  const description = `Compare listed ${name} motorcycle prices in Pakistan, model details and price update dates. Confirm current prices with the dealer.`;
  const url = `${SITE_URL}/new-bike-price/${brand.id}`;
  return { title, description, alternates: { canonical: url },
    robots: { index: bikes.length > 0, follow: true },
    openGraph: { title, description, url, type: 'website' },
  };
}
export default async function BrandPrices({ params }: Props) {
  const { bikes, name } = await getPriceData(params.brand);
  return <main className={styles.bike_price_main}>
    <div className={styles.heading_box}><h1 className={styles.heading}>{name} Bike Prices in Pakistan</h1></div>
    <p>Compare listed model prices. ebike.pk provides price information; contact a dealer to confirm availability and the final price.</p>
    {bikes.length ? <table className={styles.bike_price_table}>
      <thead><tr>{['#', 'Bike Name', 'Price (PKR)', 'Last Update'].map(label => <th key={label} scope="col" className={styles.th}>{label}</th>)}</tr></thead>
      <tbody>{bikes.map((bike, index) => {
        const path = buildNewBikePath(bike);
        const price = Number(bike.price);
        return <tr key={bike.id || index}>
          <td className={styles.td}>{index + 1}</td>
          <td className={styles.td}>{path ? <Link href={path}>{bike.title}</Link> : bike.title || 'Model'}</td>
          <td className={styles.td}>{Number.isFinite(price) && price > 0 ? price.toLocaleString('en-PK') : 'Price on request'}</td>
          <td className={styles.td}>{bike.updatedAt && Number.isFinite(Date.parse(bike.updatedAt)) ? String(bike.updatedAt).slice(0, 10) : 'Not provided'}</td>
        </tr>;
      })}</tbody>
    </table> : <p>No models are currently listed for this brand.</p>}
    <Link href="/new-bikes">Explore bike models and specifications</Link>
  </main>;
}
