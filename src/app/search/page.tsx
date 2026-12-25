// import SearchPage from "../../search/index";

import dynamic from "next/dynamic";
import type { Metadata } from 'next';
import { SITE_URL } from '@/app/metadata-utils';
export const metadata: Metadata = {
    title: 'Search Bike Ads and Articles | ebike.pk',
    robots: { index: false, follow: true },
    alternates: { canonical: `${SITE_URL}/search` },
};
const SearchPage = dynamic(() => import("../../search/index"), { ssr: false });

const Searchroute = () => {
    return (
        <div>
            <SearchPage />
        </div>
    )
}
export default Searchroute
