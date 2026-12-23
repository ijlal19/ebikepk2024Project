import { NextResponse } from 'next/server';
import Gconfig from 'globalconfig';
import { SITE_URL } from '@/app/metadata-utils';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import { sitemapXml } from '@/ebikeWeb/utils/sitemapXml';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, { params }: {
    params: {
        id: string;
    };
}) {
    if (!/^\d+$/.test(params.id) || !Number.isSafeInteger(Number(params.id)) || Number(params.id) > 214748)
        return new NextResponse('Not found', { status: 404 });
    let after = Number(params.id) * 10000;
    const end = after + 10000;
    const rows: any[] = [];
    do {
        const response = await fetch(`${Gconfig.ebikeApi}classified/sitemap-ads?after=${after || ''}&end=${end}`, { cache: 'no-store' });
        if (!response.ok)
            return new NextResponse('Sitemap temporarily unavailable', { status: 503 });
        const result = await response.json();
        if (!Array.isArray(result.data))
            return new NextResponse('Invalid sitemap data', { status: 503 });
        rows.push(...result.data.map((ad: any) => ({ url: SITE_URL + buildUsedBikePath(ad), lastModified: ad.updatedAt || ad.createdAt })));
        if (!result.next)
            break;
        if (!Number.isSafeInteger(result.next) || result.next <= after || result.next > end)
            return new NextResponse('Invalid sitemap cursor', { status: 503 });
        after = result.next;
    } while (after < end);
    if (!rows.length)
        return new NextResponse('Not found', { status: 404 });
    return new NextResponse(sitemapXml(rows), { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=300' } });
}
