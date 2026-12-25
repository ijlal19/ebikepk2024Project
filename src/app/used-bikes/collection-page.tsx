import {resolveFilterRouting} from './filter-routing';
import { parseUsedBikeFilters, usedBikeFilterUrl } from '@/ebikeWeb/utils/usedBikeFilters';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { CityArr } from '@/ebikeWeb/constants/globalData';
import { SITE_URL, resolveClassifiedShareImage } from '@/app/metadata-utils';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import { browseSlug, collectionPageNumber, collectionUrl } from '@/ebikeWeb/utils/usedBikeBrowse';
import UsedBikesPageContent from './UsedBikesPageContent';
import { browseRequest, getBrowsePages, getBrowseCities } from './browse-data';
import { getPublicUsedBikeListing } from './listing-data';
export type Collection = {
    label: string;
    path: string;
    filters: Record<string, any>;
    intro?: string;
    title?: string;
    indexable?: boolean;
    minAds?: number;
    listing?: any;
    stats?: any;
    relatedSlugs?: string[];
};
export type Search = Record<string, string | string[] | undefined>;
export async function resolveBrowse(slug: string, citySlug?: string, search: Search = {}) {
    let page;
    try {
        page = collectionPageNumber(search.page);
    }
    catch {
        notFound();
    }
    const cities = citySlug ? await getBrowseCities() : CityArr;
    const city = citySlug ? cities.find((c: any) => browseSlug(c.city_name) === browseSlug(citySlug)) : null;
    if (citySlug && !city)
        notFound();
    const query = new URLSearchParams({ page: String(page), include_facets: 'true' });
    if (city)
        query.set('cityId', String(city.id));
    const result = await browseRequest(`browse-pages/${encodeURIComponent(browseSlug(slug))}?${query}`);
    if (!result)
        notFound();
    if (result.redirectSlug)
        permanentRedirect(`/used-bikes/${result.redirectSlug}${city ? '/' + browseSlug(city.city_name) : ''}${page > 1 ? '?page=' + page : ''}`);
    const path = `/used-bikes/${result.page.slug}${city ? '/' + browseSlug(city.city_name) : ''}`;
    const requested = `/used-bikes/${slug}${citySlug ? '/' + citySlug : ''}`;
    if (requested !== path || search.page === '1')
        permanentRedirect(collectionUrl(path, page));
    const label = city ? result.page.heading.replace(/in Pakistan$/i, `in ${city.city_name}`) : result.page.heading;
    return { label, title: city ? result.page.title.replace(/in Pakistan$/i, `in ${city.city_name}`) : result.page.title, path, filters: result.page.rules, intro: result.page.intro, indexable: result.indexable, minAds: result.page.minAds, listing: result.listing, stats: result.stats, relatedSlugs: result.page.relatedSlugs } as Collection;
}
export async function loadCollection(definition: Collection, search: Search = {}) {
    let page;
    try {
        page = collectionPageNumber(search.page);
    }
    catch {
        notFound();
    }
    let custom: Record<string, any>;
    let urlSlugs = {};
    try {
        const resolved = await resolveFilterRouting(search);
        custom = resolved.filters;urlSlugs=resolved.slugs;
    }
    catch {
        notFound();
    }
    if (Object.keys(custom).length)
        permanentRedirect(usedBikeFilterUrl({ ...definition.filters, ...custom }, page, urlSlugs));
    const listing = definition.listing ?? await getPublicUsedBikeListing(page, definition.filters);
    if (page > 1 && page > Number(listing.pages || 0))
        notFound();
    const url = collectionUrl(definition.path, page);
    const extra = Object.keys(search).some(k => k !== 'page' && !k.startsWith('utm_') && !['gclid', 'fbclid'].includes(k));
    const index = definition.indexable !== false && Number(listing.total) >= (definition.minAds ?? 3) && !extra;
    return { ...definition, page, listing, url, index };
}
export async function collectionMetadata(definition: Collection, search: Search = {}): Promise<Metadata> {
    const c = await loadCollection(definition, search);
    const title = `${c.title || c.label}${c.page > 1 ? ' - Page ' + c.page : ''} | ebike.pk`;
    return { title, description: c.intro || `Compare bike ads with active listings first, seller asking prices, photos, mileage and locations for ${c.label.toLowerCase()} on ebike.pk.`, alternates: { canonical: SITE_URL + c.url }, robots: { index: c.index, follow: true, googleBot: { index: c.index, follow: true, 'max-image-preview': 'large' } }, openGraph: { title, url: SITE_URL + c.url, type: 'website' } };
}
export async function renderCollection(definition: Collection, search: Search = {}) {
    const c = await loadCollection(definition, search);
    if (search.page === '1')
        permanentRedirect(definition.path);
    const pages = await getBrowsePages();
    const related = Array.isArray(pages) ? pages.filter(p => p.slug !== c.path.split('/')[2] && p.indexable && (!c.relatedSlugs?.length || c.relatedSlugs.includes(p.slug))).slice(0, 12) : [];
    const availableCities = await getBrowseCities();
    const current = Array.isArray(pages) ? pages.find(p => '/used-bikes/' + p.slug === c.path) : null;
    const cityLinks = (current?.cities || []).filter((entry: any) => entry.total >= current.minAds).flatMap((entry: any) => { const city = availableCities.find((c: any) => String(c.id) === String(entry.cityId)); return city ? [{ label: `${current.heading.replace(/in Pakistan$/i, 'in ' + city.city_name)} (${entry.total})`, href: c.path + '/' + browseSlug(city.city_name) }] : []; });
    const links = [...cityLinks, { label: 'All used bikes in Pakistan', href: '/used-bikes' }, ...related.map(p => ({ label: `${p.heading} (${p.stats.total})`, href: `/used-bikes/${p.slug}` }))];
    // City extensions are curated by available city inventory in the API, never sitemap permutations.
    const count = Number(c.listing.total || 0);
    const priceStats = c.stats?.minPrice > 0 ? ` Listed seller asking prices range from PKR ${Number(c.stats.minPrice).toLocaleString('en-PK')} to PKR ${Number(c.stats.maxPrice).toLocaleString('en-PK')}.` : '';
    const intro = `${count} ${count === 1 ? 'ad' : 'ads'} match this selection.${priceStats} ${c.intro || 'Compare photos, condition, mileage and registration details where supplied. Contact the seller to confirm availability and inspect the bike before buying.'}`;
    const canonical = SITE_URL + c.url;
    const graph = { '@context': 'https://schema.org', '@graph': [
            { '@type': 'CollectionPage', '@id': canonical + '#page', name: c.label, url: canonical, description: intro, mainEntity: { '@id': canonical + '#list' } },
            { '@type': 'BreadcrumbList', itemListElement: [{ name: 'Home', item: SITE_URL }, { name: 'Used Bikes', item: SITE_URL + '/used-bikes' }, { name: c.label, item: SITE_URL + c.path }].map((v, i) => ({ '@type': 'ListItem', position: i + 1, ...v })) },
            { '@type': 'ItemList', '@id': canonical + '#list', numberOfItems: c.listing.data.length, itemListElement: c.listing.data.map((ad: any, i: number) => ({ '@type': 'ListItem', position: (c.page - 1) * 12 + i + 1, url: SITE_URL + buildUsedBikePath(ad), name: ad.title, image: resolveClassifiedShareImage(ad.images) })) }
        ] };
    return <UsedBikesPageContent allUsedBike={c.listing} initialFilters={c.filters} listingPath={c.path} jsonLd={graph} listingHeading={c.label} listingSubheading={`${count} ads · Compare seller asking prices`} seoHeading={c.label} seoIntro={intro} seoSections={[
            { heading: 'Check the bike before buying', body: c.filters.powerType === 'electric' ? 'Ask about battery age, usable range, charger and warranty. Test a full charge where possible and inspect wiring, brakes and ownership documents.' : 'Inspect the engine, frame, tyres and brakes. Compare mileage and condition, verify ownership documents and allow for repair and transfer costs.' },
            { heading: 'About these listings', body: 'Specifications and condition are supplied by sellers. Missing details remain unknown. Availability and asking prices can change; confirm both with the seller.' }
        ]} seoLinks={links} faqs={[]} hideSidebar hidePriceTable/>;
}
