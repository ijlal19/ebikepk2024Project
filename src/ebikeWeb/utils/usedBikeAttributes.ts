import specs from './usedBikeSpecs.json';
export { specs };
export const attributeKeys = [...Object.keys(specs.enums), ...Object.keys(specs.text), ...Object.keys(specs.numbers)];
export const electricKeys = ['batteryType','motorPowerW','batteryCapacityAh','batteryVoltageV','batteryCapacityKwh','rangeKm','batteryAgeMonths','chargingHours','chargerIncluded','batteryWarranty'];
export function readUsedBikeAttributes(ad: any = {}) {
  return Object.fromEntries(attributeKeys.map(key => [key, ad?.[key] ?? '']));
}
export function serializeUsedBikeAttributes(values: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const key of attributeKeys) {
    const raw=values[key];
    if (raw===undefined || raw===null || raw==='') {out[key]=null;continue;}
    const enums=(specs.enums as any)[key];const text=(specs.text as any)[key];const number=(specs.numbers as any)[key];
    if(enums) {
      if(!Object.prototype.hasOwnProperty.call(enums.options,raw))throw new Error(`Invalid ${enums.label}.`);
      out[key]=raw;
    } else if(text) {
      if(typeof raw!=='string')throw new Error(`Invalid ${text.label}.`);
      out[key]=raw.trim().replace(/\s+/g,' ')||null;
      if((out[key]?.length||0)>text.maxLength)throw new Error(`${text.label} is too long.`);
    } else {
      const value=Number(raw);const str=typeof raw==='number'||typeof raw==='string'?String(raw).trim():'';
      if(!/^\d+(?:\.\d+)?$/.test(str)||!Number.isFinite(value)||value<(number.min??0)||value>number.max||(number.integer&&!Number.isInteger(value))||(number.decimals&&(str.split('.')[1]||'').length>number.decimals))throw new Error(`Invalid ${number.label}.`);
      out[key]=value;
    }
  }
  if(out.powerType==='petrol')for(const key of electricKeys)out[key]=null;
  if(out.registrationStatus==='unregistered')out.registrationCityId=null;
  return out;
}
export function powerTypeLabel(ad: any) {
  return (specs.enums.powerType.options as Record<string,string>)[ad?.powerType] || '';
}
export function formatAttributeRows(ad:any,cities:any[] = []) {
  const rows: Array<[string,string]> = [];
  for(const key of attributeKeys) {
    if(ad?.[key]===null||ad?.[key]===undefined||ad?.[key]==='')continue;
    if(electricKeys.includes(key)&&!['electric','hybrid'].includes(ad.powerType))continue;
    if(key==='modelId')continue;
    if(key==='registrationCityId') {
      if(ad.registrationStatus==='unregistered')continue;
      const name=cities.find(city=>String(city.id)===String(ad[key]))?.city_name;
      if(name)rows.push(['Registration city',name]);continue;
    }
    const rule=(specs.enums as any)[key]||(specs.text as any)[key]||(specs.numbers as any)[key];
    const value=rule.options ? rule.options[ad[key]] : `${ad[key]}${rule.unit?' '+rule.unit:''}`;
    if(value)rows.push([rule.label,value]);
  }
  return rows;
}
