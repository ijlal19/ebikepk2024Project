import type { Metadata } from 'next';
import { SITE_URL } from '@/app/metadata-utils';

export async function generateMetadata({ params, searchParams = {} }: {
  params: { slug: string; slug2: string }; searchParams?: Record<string, string | string[] | undefined>;
}): Promise<Metadata> {
  const filtered = Object.keys(searchParams).some(key => !key.startsWith('utm_') && !['gclid', 'fbclid'].includes(key));
  return { title: 'Bike Forum | ebike.pk', alternates: { canonical: `${SITE_URL}/forum/${encodeURIComponent(params.slug)}/${encodeURIComponent(params.slug2)}` },
    robots: { index: !filtered, follow: true } };
}

import Forum_details from "@/ebikeForum/forumPages/threads_detail"
import Home from "@/ebikeForum/forumPages/threads"
import Header from "@/ebikeForum/forumSharedComponent/header"
import Allforums from "@/ebikeForum/forumPages/threads"


const forums_details = () => {

    return (
        <>
            <Header />
            <Allforums />
        </>
    )
}

export default forums_details