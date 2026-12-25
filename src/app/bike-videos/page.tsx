import * as React from 'react';
import Bike_Videos from '@/ebikeWeb/pageLayouts/bike-videos';
import type { Metadata } from 'next';
import { SITE_URL } from '@/app/metadata-utils';

export const metadata: Metadata = {
  title: 'Bike Reviews, Electric Bike Videos & Updates | ebike.pk',
  description: 'Watch motorcycle reviews, electric bike comparisons, maintenance tips and market updates from ebike.pk.',
  alternates: { canonical: `${SITE_URL}/bike-videos` },
  openGraph: { title: 'Bike Videos | ebike.pk', url: `${SITE_URL}/bike-videos`, type: 'website' },
};

export default function Bike_videos() { 
    return (
      <>
        <Bike_Videos />
      </>
    )
}
