'use client';
import { usePakistanCities } from '@/ebikeWeb/utils/usePakistanCities';
import React, { useEffect, useId, useState } from 'react';
import Gconfig from 'globalconfig';
import { CityArr } from '@/ebikeWeb/constants/globalData';
import { getSortedCityOptions } from '@/ebikeWeb/utils/cityOptions';
import { electricKeys, specs } from '@/ebikeWeb/utils/usedBikeAttributes';
import styles from './index.module.scss';

type Props={value:Record<string,any>;onChange:(value:Record<string,any>)=>void;brandId?:string|number;cityId?:string|number;admin?:boolean};
export default function UsedBikeAttributesFields({value,onChange,brandId,cityId,admin=false}:Props) {
 const cities=usePakistanCities();
 const [catalogue,setCatalogue]=useState<any[]>([]);
 const id=useId();const [options,setOptions]=useState<{models:string[];areas:string[]}>({models:[],areas:[]});
 useEffect(()=>{
  const abort=new AbortController();setCatalogue([]);
  if(brandId)fetch(`${Gconfig.ebikeApi}classified/model-catalogue?brandId=${encodeURIComponent(brandId)}`,{signal:abort.signal}).then(r=>r.ok?r.json():[]).then(rows=>{if(Array.isArray(rows))setCatalogue(rows)}).catch(()=>{});
  return()=>abort.abort();
 },[brandId]);
 useEffect(()=>{
  const controller=new AbortController();const params=new URLSearchParams();
  if(brandId)params.set('brandId',String(brandId));if(cityId)params.set('cityId',String(cityId));
  if(!params.size){setOptions({models:[],areas:[]});return;}
  setOptions({models:[],areas:[]});
  fetch(`${Gconfig.ebikeApi}classified/attribute-options?${params}`,{signal:controller.signal})
   .then(r=>r.ok?r.json():null).then(data=>{if(data)setOptions({models:Array.isArray(data.models)?data.models:[],areas:Array.isArray(data.areas)?data.areas:[]})}).catch(()=>{});
  return()=>controller.abort();
 },[brandId,cityId]);
 const change=(key:string,next:string)=>{
  const update={...value,[key]:next};
  if(key==='modelId')update.modelName=catalogue.find(m=>String(m.id)===next)?.name||'';
  if(key==='modelName')update.modelId='';
  if(key==='powerType'&&next==='petrol')for(const field of electricKeys)update[field]='';
  if(key==='registrationStatus'&&next==='unregistered')update.registrationCityId='';
  onChange(update);
 };
 const select=(key:string)=>{
  const rule=(specs.enums as any)[key];
  return <div className={styles.field} key={key}><label htmlFor={`${id}-${key}`}>{rule.label}</label>
    <select id={`${id}-${key}`} value={value[key]??''} onChange={e=>change(key,e.target.value)}>
     <option value="">{admin?'Unknown / not provided':'Not sure / skip'}</option>
     {Object.entries(rule.options).map(([v,label])=><option value={v} key={v}>{String(label)}</option>)}
    </select></div>;
 };
 const numeric=(key:string)=>{
  const rule=(specs.numbers as any)[key];
  return <div className={styles.field} key={key}><label htmlFor={`${id}-${key}`}>{rule.label}{rule.unit?` (${rule.unit})`:''}</label>
   <input id={`${id}-${key}`} type="number" min={rule.min??0} max={rule.max} step={rule.integer?1:Math.pow(10,-rule.decimals)} inputMode={rule.integer?'numeric':'decimal'} value={value[key]??''} onChange={e=>change(key,e.target.value)} placeholder="Optional" />
  </div>;
 };
 const text=(key:'modelName'|'area')=>{
  const rule=specs.text[key];const list=key==='modelName'?options.models:options.areas;
  return <div className={styles.field}><label htmlFor={`${id}-${key}`}>{rule.label}</label>
   <input id={`${id}-${key}`} list={`${id}-${key}-options`} value={value[key]??''} maxLength={rule.maxLength} onChange={e=>change(key,e.target.value)} placeholder={key==='area'?'Enter your area if not listed':'e.g. CG 125 — optional'} />
   <datalist id={`${id}-${key}-options`}>{list.map(item=><option key={item} value={item}/>)}</datalist>
  </div>;
 };
 const ev=['electric','hybrid'].includes(value.powerType);
 return <section className={styles.section} aria-label="Additional bike details">
  <div className={styles.grid}>{select('powerType')}{select('vehicleType')}</div>
  <details open={admin||undefined} className={styles.optional}>
   <summary>{admin?'Bike details — backfill verified information':'Add more bike details (optional)'}</summary>
   <p>Leave unknown details blank. Areas are within your selected city in Pakistan; you can enter an area that is not listed.</p>
   <div className={styles.grid}>
    <div className={styles.field}><label htmlFor={`${id}-modelId`}>Catalogue model (optional)</label><select id={`${id}-modelId`} value={value.modelId??''} onChange={e=>change('modelId',e.target.value)}><option value="">Unlisted / not sure</option>{catalogue.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
    {!value.modelId&&text('modelName')}{text('area')}{numeric('mileageKm')}{select('condition')}{select('bodyType')}{select('color')}{select('assembly')}{select('sellerType')}{select('startType')}{select('documentsStatus')}{select('ownership')}{select('registrationStatus')}
    {value.registrationStatus!=='unregistered'&&<div className={styles.field}><label htmlFor={`${id}-registrationCityId`}>Registration city</label>
     <select id={`${id}-registrationCityId`} value={value.registrationCityId??''} onChange={e=>change('registrationCityId',e.target.value)}><option value="">Not provided</option>{cities.map(city=><option value={city.id} key={city.id}>{city.city_name}</option>)}</select>
    </div>}
   </div>
  </details>
  {ev&&<fieldset className={styles.optional}><legend>Electric specifications (optional)</legend>
   <p>Use the battery label for capacity and voltage. Range is your estimate; leave it blank if unknown.</p>
   <div className={styles.grid}>{select('batteryType')}{numeric('motorPowerW')}{numeric('batteryCapacityAh')}{numeric('batteryVoltageV')}{numeric('batteryCapacityKwh')}{numeric('rangeKm')}{numeric('batteryAgeMonths')}{numeric('chargingHours')}{select('chargerIncluded')}{select('batteryWarranty')}</div>
  </fieldset>}
 </section>;
}
