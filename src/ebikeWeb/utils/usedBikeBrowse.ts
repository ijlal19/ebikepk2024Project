import { CityArr, BrandArr, YearArr } from '@/ebikeWeb/constants/globalData';
import { usedBikeFilterUrl } from './usedBikeFilters';
export function browseSlug(value: unknown) {
    return String(value ?? '').trim().toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export function collectionPageNumber(value?: string | string[]) {
    if (value === undefined)
        return 1;
    if (Array.isArray(value) || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1)
        throw new Error('Invalid page');
    return Number(value);
}
export function collectionUrl(path: string, page = 1) { return path + (page > 1 ? `?page=${page}` : ''); }
export function legacyCollection(params: {
    slug: string;
    id: string;
    id1: string;
}, lookups: {
    cities?: any[];
    brands?: any[];
} = {}) {
    const cities = lookups.cities || CityArr;
    const brands = lookups.brands || BrandArr;
    const { slug, id, id1 } = params;
    const city = cities.find(c => String(c.id) === id1);
    const brand = brands.find(b => String(b.id) === id1);
    const year = YearArr.find(y => String(y.id) === id1);
    let label = '', path = '', filters: Record<string, any> = {};
    if (slug === 'bike-by-city' && city) {
        label = `Used Bikes for Sale in ${city.city_name}`;
        path = `/used-bikes/bike-by-city/${browseSlug(city.city_name)}/${city.id}`;
        filters = { city_filter: [String(city.id)] };
    }
    else if (slug === 'bike-by-brand' && brand) {
        label = `Used ${String(brand.brandName).replace(/_/g, ' ')} Bikes for Sale in Pakistan`;
        path = `/used-bikes/bike-by-brand/${browseSlug(brand.brandName)}/${brand.id}`;
        filters = { brand_filter: [String(brand.id)] };
    }
    else if (slug.includes('year') && year) {
        label = `${year.year} Model Used Bikes for Sale in Pakistan`;
        path = `/used-bikes/bike-by-year/${year.year}/${year.id}`;
        filters = { years_filter: [String(year.id)] };
    }
    else if (slug === 'bike-by-cc' && /^\d+$/.test(id) && Number(id) > 0 && Number(id) <= 10000) {
        label = `Used ${Number(id)}cc Bikes for Sale in Pakistan`;
        path = `/used-bikes/bike-by-cc/${Number(id)}/1`;
        filters = { cc: [String(Number(id))] };
    }
    else if ((slug.includes('used-bikes-in-') || slug.includes('brand-and-city')) && city) {
        const b = brands.find(b => String(b.id) === id);
        if (!b)
            return null;
        label = `Used ${String(b.brandName).replace(/_/g, ' ')} Bikes for Sale in ${city.city_name}`;
        path = `/used-bikes/${browseSlug(b.brandName)}-used-bikes-in-${browseSlug(city.city_name)}-city/${b.id}/${city.id}`;
        filters = { brand_filter: [String(b.id)], city_filter: [String(city.id)] };
    }
    return path ? { label, path, filters } : null;
}
export function matchingBrowseUrl(filters: Record<string, any>, pages: any[]) {
    const clean = (input: Record<string, any>) => Object.fromEntries(Object.entries(input).filter(([k, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length) && !(k === 'sort_by' && v === 'createdAt') && !(k === 'sort_order' && v === 'desc')).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]).sort(([a], [b]) => String(a).localeCompare(String(b))));
    for (const page of pages)
        if (page.published && JSON.stringify(clean(filters)) === JSON.stringify(clean(page.rules)))
            return `/used-bikes/${page.slug}`;
    let cityId: string | undefined;
    const candidate = { ...filters };
    if (candidate.city_filter?.length === 1) {
        cityId = String(candidate.city_filter[0]);
        delete candidate.city_filter;
    }
    for (const page of pages) {
        if (!page.published)
            continue;
        if (page.rules.city_filter?.length)
            continue;
        const rules = { ...page.rules };
        if (rules.min_price === 1 && candidate.min_price === undefined && candidate.max_price)
            delete rules.min_price;
        if (JSON.stringify(clean(candidate)) === JSON.stringify(clean(rules))) {
            const city = cityId && CityArr.find(c => String(c.id) === cityId);
            if (cityId && !city)
                return null;
            return `/used-bikes/${page.slug}${city ? '/' + browseSlug(city.city_name) : ''}`;
        }
    }
    return null;
}
