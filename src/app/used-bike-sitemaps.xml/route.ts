import { NextResponse } from 'next/server';
import Gconfig from 'globalconfig';
import { SITE_URL } from '@/app/metadata-utils';
import { sitemapXml } from '@/ebikeWeb/utils/sitemapXml';
export const dynamic = 'force-dynamic';
export async function GET() {
    const response = await fetch(`${Gconfig.ebikeApi}classified/sitemap-summary`, { cache: 'no-store' });
    if (!response.ok)
        return new NextResponse('Sitemap temporarily unavailable', { status: 503 });
    const { maxId, blockSize } = await response.json();
    if (!Number.isSafeInteger(maxId) || maxId < 0 || blockSize !== 10000)
        return new NextResponse('Invalid sitemap data', { status: 503 });
    const rows = Array.from({ length: maxId ? Math.floor((maxId - 1) / blockSize) + 1 : 0 }, (_, i) => ({ url: `${SITE_URL}/used-bike-sitemap/${i}` }));
    return new NextResponse(sitemapXml(rows, true), { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=300' } });
}
