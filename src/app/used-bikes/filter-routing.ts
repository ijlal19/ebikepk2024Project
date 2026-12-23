import {resolveDirectoryFilters} from '@/ebikeWeb/utils/usedBikeFilters';
import {getBrowseCities,getBrowseBrands} from './browse-data';
export async function resolveFilterRouting(params:Record<string,string|string[]|undefined>={}) {
 const [cities,brands]=await Promise.all([params.city||params.city_filter?getBrowseCities():[],params.brand||params.brand_filter?getBrowseBrands():[]]);
 return resolveDirectoryFilters(params,cities,brands);
}
