import type { Metadata } from 'next';
import { SITE_URL } from '@/app/metadata-utils';

export async function generateMetadata({ params, searchParams = {} }: {
  params: { slug: string; slug2: string }; searchParams?: Record<string, string | string[] | undefined>;
}): Promise<Metadata> {
  const filtered = Object.keys(searchParams).some(key => !key.startsWith('utm_') && !['gclid', 'fbclid'].includes(key));
  return { title: 'Bike Discussion | ebike.pk', alternates: { canonical: `${SITE_URL}/threads/${encodeURIComponent(params.slug)}/${encodeURIComponent(params.slug2)}` },
    robots: { index: !filtered, follow: true } };
}

import Forum_details from "@/ebikeForum/forumPages/threads_detail"


const threads = () => {

    return (
        <>
            <Forum_details />
        </>
    )
}
export default threads