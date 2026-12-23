import { getBrowseCities, getBrowseBrands } from '../../../browse-data';
import { notFound, permanentRedirect } from 'next/navigation';
import { legacyCollection } from '@/ebikeWeb/utils/usedBikeBrowse';
import { collectionMetadata, renderCollection, Search } from '../../../collection-page';
export const dynamic = 'force-dynamic';
type Props = {
    params: {
        slug: string;
        id: string;
        id1: string;
    };
    searchParams?: Search;
};
async function definition(params: Props['params']) { const [cities, brands] = await Promise.all([getBrowseCities(), getBrowseBrands()]); const c = legacyCollection(params, { cities, brands }); if (!c)
    notFound(); return c; }
export async function generateMetadata({ params, searchParams = {} }: Props) { return collectionMetadata(await definition(params), searchParams); }
export default async function LegacyCollection({ params, searchParams = {} }: Props) {
    const c = await definition(params);
    const requested = `/used-bikes/${params.slug}/${params.id}/${params.id1}`;
    if (requested !== c.path)
        permanentRedirect(c.path + (searchParams.page && searchParams.page !== '1' ? '?page=' + encodeURIComponent(String(searchParams.page)) : ''));
    return renderCollection(c, searchParams);
}
