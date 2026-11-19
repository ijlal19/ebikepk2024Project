import type { Metadata } from 'next';
import SellBikeComp from '@/ebikeWeb/pageLayouts/sell-used-bike';

export const metadata: Metadata = {
    title: 'Post a Bike Ad | ebike.pk',
    robots: {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false },
    },
};

export default function PublicAdPage() {
    return <SellBikeComp publicSubmission />;
}
