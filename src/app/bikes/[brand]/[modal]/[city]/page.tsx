import { notFound, permanentRedirect } from 'next/navigation';
import { BrandArr, CityArr, YearArr } from '@/ebikeWeb/constants/globalData';
import { browseSlug } from '@/ebikeWeb/utils/usedBikeBrowse';
import { collectionMetadata, renderCollection, Search, Collection } from '@/app/used-bikes/collection-page';
import { getBrowseCatalogue, getBrowsePages, getBrowseCities, getBrowseBrands } from '@/app/used-bikes/browse-data';
export const dynamic = 'force-dynamic';
type Props = {
    params: {
        brand: string;
        modal: string;
        city: string;
    };
    searchParams?: Search;
};
async function resolve({ params, searchParams = {} }: Props): Promise<Collection> {
    const [brands, cities] = await Promise.all([getBrowseBrands(), getBrowseCities()]);
    const brandSlug = browseSlug(params.brand), modelSlug = browseSlug(params.modal), citySlug = browseSlug(params.city);
    const brand = brandSlug === 'all' ? null : brands.find((b: any) => browseSlug(b.brandName) === brandSlug);
    const city = citySlug === 'all' ? null : cities.find((c: any) => browseSlug(c.city_name) === citySlug);
    const year = modelSlug === 'all' ? null : YearArr.find(y => String(y.year) === modelSlug);
    if ((brandSlug !== 'all' && !brand) || (citySlug !== 'all' && !city))
        notFound();
    const filters: Record<string, any> = {};
    if (brand)
        filters.brand_filter = [String(brand.id)];
    if (city)
        filters.city_filter = [String(city.id)];
    if (year)
        filters.years_filter = [String(year.id)];
    let model: any = null;
    if (modelSlug !== 'all' && !year) {
        const catalogue = await getBrowseCatalogue();
        model = catalogue.find((m: any) => (!brand || String(m.brandId) === String(brand.id)) && [m.slug, m.name, ...m.aliases].some(v => browseSlug(v) === modelSlug));
        if (!model)
            notFound();
        filters.modelId = model.id;
        const pages = await getBrowsePages();
        const page = pages.find((p: any) => Number(p.rules.modelId) === Number(model.id));
        if (page)
            permanentRedirect(`/used-bikes/${page.slug}${city ? '/' + browseSlug(city.city_name) : ''}${searchParams.page && searchParams.page !== '1' ? '?page=' + encodeURIComponent(String(searchParams.page)) : ''}`);
    }
    let target = '';
    if (!model && !year) {
        if (brand && city)
            target = `/used-bikes/${brandSlug}-used-bikes-in-${citySlug}-city/${brand.id}/${city.id}`;
        else if (brand)
            target = `/used-bikes/bike-by-brand/${brandSlug}/${brand.id}`;
        else if (city)
            target = `/used-bikes/bike-by-city/${citySlug}/${city.id}`;
        else
            target = '/used-bikes';
    }
    else if (year && !brand && !city)
        target = `/used-bikes/bike-by-year/${year.year}/${year.id}`;
    if (target)
        permanentRedirect(target + (searchParams.page && searchParams.page !== '1' ? '?page=' + encodeURIComponent(String(searchParams.page)) : ''));
    const path = `/bikes/${brandSlug}/${modelSlug}/${citySlug}`;
    const label = `Used ${[brand?.brandName?.replace(/_/g, ' '), model?.name, year?.year].filter(Boolean).join(' ')} Bikes for Sale in ${city?.city_name || 'Pakistan'}`;
    return { label, path, filters, indexable: !model };
}
export async function generateMetadata(props: Props) { return collectionMetadata(await resolve(props), props.searchParams); }
export default async function LegacyBikes(props: Props) { return renderCollection(await resolve(props), props.searchParams); }
