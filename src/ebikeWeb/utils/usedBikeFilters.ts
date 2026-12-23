import { specs } from './usedBikeAttributes';
export const arrayFilterKeys=['city_filter','brand_filter','years_filter','cc'];
export const scalarFilterKeys=[...Object.keys(specs.enums),'modelName','modelId','area','registrationCityId','min_price','max_price','min_year','max_year','min_mileage','max_mileage','min_motor_power','max_motor_power','min_range','max_range','posted_days','sort_by','sort_order','search'];
export function parseUsedBikeFilters(params:Record<string,string|string[]|undefined>={}) {
 const result:Record<string,any>={};
 for(const key of arrayFilterKeys) {
  const raw=params[key];if(!raw)continue;
  const arr=(Array.isArray(raw)?raw:[raw]).flatMap(v=>v.split(',')).filter(Boolean);
  if(arr.length>25||arr.some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<1||Number(v)>2147483647))throw new Error(`Invalid ${key}`);
  if(arr.length)result[key]=[...new Set(arr)];
 }
 for(const key of scalarFilterKeys) {
  const raw=params[key];if(raw===undefined||raw==='')continue;
  if(Array.isArray(raw)||raw.length>200)throw new Error(`Invalid ${key}`);
  const text=(specs.text as any)[key];
  if(text&&raw.trim().length>text.maxLength)throw new Error(`Invalid ${key}`);
  const enums=(specs.enums as any)[key];
  if(enums&&!Object.hasOwn(enums.options,raw))throw new Error(`Invalid ${key}`);
  if(/^(?:min_|max_)/.test(key)||(key==='registrationCityId'||key==='modelId')) {
   if(!/^\d+$/.test(raw)||!Number.isSafeInteger(Number(raw)))throw new Error(`Invalid ${key}`);
  }
  const bounds:Record<string,[number,number]>={min_price:[0,9999999],max_price:[0,9999999],min_year:[1900,new Date().getFullYear()+1],max_year:[1900,new Date().getFullYear()+1],min_mileage:[0,2000000],max_mileage:[0,2000000],min_motor_power:[0,2000000],max_motor_power:[0,2000000],min_range:[0,2000],max_range:[0,2000],modelId:[1,2147483647],registrationCityId:[1,2147483647]};
  if(bounds[key]&&(Number(raw)<bounds[key][0]||Number(raw)>bounds[key][1]))throw new Error(`Invalid ${key}`);
  if(key==='posted_days'&&!['1','7','30'].includes(raw))throw new Error('Invalid posting period');
  if(key==='sort_by'&&!['createdAt','updatedAt','price','mileageKm'].includes(raw))throw new Error('Invalid sorting');
  if(key==='sort_order'&&!['asc','desc'].includes(raw))throw new Error('Invalid sorting');
  result[key]=raw.trim();
 }
 if(result.modelName&&!result.brand_filter?.length)throw new Error('Select a brand before model');
 if(result.area&&!result.city_filter?.length)throw new Error('Select a city before area');
 for(const suffix of ['price','year','mileage','motor_power','range'])if(result[`min_${suffix}`]!==undefined&&result[`max_${suffix}`]!==undefined&&Number(result[`min_${suffix}`])>Number(result[`max_${suffix}`]))throw new Error('Minimum cannot exceed maximum');
 return result;
}
export function hasUsedBikeFilters(filters:Record<string,any>={}) {
 return Object.entries(filters).some(([key,value])=>key==='sort_by'?!['createdAt','updatedAt'].includes(value):key==='sort_order'?value!=='desc':Array.isArray(value)?value.length>0:value!==''&&value!==null&&value!==undefined);
}
export function usedBikeFilterUrl(filters:Record<string,any>,page=1,slugs:FilterSlugs={}) {
 const params=new URLSearchParams();
 for(const key of [...arrayFilterKeys,...scalarFilterKeys]) {
  const value=filters[key];if((key==='sort_by'&&['createdAt','updatedAt'].includes(value))||(key==='sort_order'&&value==='desc'))continue;
  if(value===undefined||value===null||value==='')continue;
  if(Array.isArray(value)){if(value.length){const alias=key==='city_filter'?'city':key==='brand_filter'?'brand':null;const names=alias?value.map(id=>slugs[alias]?.[String(id)]):[];if(alias&&names.every(Boolean))params.set(alias,names.join(','));else params.set(key,value.join(','));}}else params.set(key,String(value));
 }
 if(page>1)params.set('page',String(page));
 return `/used-bikes${params.size?'?'+params.toString():''}`;
}
export function legacyUsedBikeFilters(params:Record<string,any>={}) {
 const slug=String(params.slug||'');const id=String(params.id||'');const id1=String(params.id1||'');
 if(!/^\d+$/.test(id1))return {};
 if(slug.includes('used-bike')&&slug.includes('city'))return {brand_filter:[id],city_filter:[id1]};
 if(slug.includes('city'))return {city_filter:[id1]};
 if(slug.includes('brand'))return {brand_filter:[id1]};
 if(slug.includes('year'))return {years_filter:[id1]};
 if(slug.includes('cc'))return {cc:[id]};
 return {};
}

export type FilterSlugs = {city?:Record<string,string>;brand?:Record<string,string>};
export function resolveDirectoryFilters(params:Record<string,string|string[]|undefined>,cities:any[]=[],brands:any[]=[]) {
 const input={...params};const slugs:FilterSlugs={city:{},brand:{}};
 for(const [alias,key,rows] of [['city','city_filter',cities],['brand','brand_filter',brands]] as const) {
  for(const row of rows)if(row.slug)slugs[alias]![String(row.id)]=row.slug;
  const raw=params[alias];if(raw===undefined)continue;
  const values=(Array.isArray(raw)?raw:[raw]).flatMap(v=>v.split(','));
  if(!values.length||values.length>25||values.some(v=>!(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(v)))throw new Error('Invalid '+alias);
  const ids=values.map(value=>{const row=rows.find(row=>row.slug===value);if(!row)throw new Error('Unknown '+alias);return String(row.id)});
  if(params[key]){const previous=parseUsedBikeFilters({[key]:params[key]})[key];if(previous.length!==new Set(ids).size||previous.some((id:string)=>!ids.includes(id)))throw new Error('Conflicting '+alias);}
  input[key]=ids;
 }
 const filters=parseUsedBikeFilters(input);
 const selected:FilterSlugs={city:{},brand:{}};
 for(const [alias,key] of [['city','city_filter'],['brand','brand_filter']] as const)for(const id of filters[key]||[])if(slugs[alias]?.[id])selected[alias]![id]=slugs[alias]![id];
 return {filters,slugs:selected};
}
