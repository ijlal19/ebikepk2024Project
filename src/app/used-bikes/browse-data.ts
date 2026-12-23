import { cache } from 'react';
import Gconfig from 'globalconfig';
export const browseRequest = cache(async (path: string) => {
    const response = await fetch(`${Gconfig.ebikeApi}classified/${path}`, { cache: 'no-store' });
    if (response.status === 404)
        return null;
    if (!response.ok)
        throw new Error(`Marketplace request failed (${response.status})`);
    return response.json();
});
export const getBrowsePages = () => browseRequest('browse-pages');
export const getBrowseCatalogue = () => browseRequest('model-catalogue');
export const getBrowseCities = cache(async () => {
    const response = await fetch(`${Gconfig.ebikeApi}city/get-city`, { cache: 'no-store' });
    if (!response.ok)
        throw new Error(`City request failed (${response.status})`);
    const rows = await response.json();
    if (!Array.isArray(rows))
        throw new Error('Invalid city data');
    return rows;
});
export const getBrowseBrands = cache(async () => {
    const response = await fetch(`${Gconfig.ebikeApi}brand/get-brand`, { cache: 'no-store' });
    if (!response.ok)
        throw new Error(`Brand request failed (${response.status})`);
    const rows = await response.json();
    if (!Array.isArray(rows))
        throw new Error('Invalid brand data');
    return rows;
});
