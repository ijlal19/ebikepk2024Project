import { collectionMetadata, renderCollection, resolveBrowse, Search } from '../collection-page';
export const dynamic = 'force-dynamic';
type Props = {
    params: {
        slug: string;
    };
    searchParams?: Search;
};
export async function generateMetadata({ params, searchParams = {} }: Props) { return collectionMetadata(await resolveBrowse(params.slug, undefined, searchParams), searchParams); }
export default async function Browse({ params, searchParams = {} }: Props) { return renderCollection(await resolveBrowse(params.slug, undefined, searchParams), searchParams); }
