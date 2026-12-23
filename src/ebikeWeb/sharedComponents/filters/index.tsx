'use client';
import React,{useEffect,useId,useState} from 'react';
import SearchRounded from '@mui/icons-material/SearchRounded';
import TuneRounded from '@mui/icons-material/TuneRounded';
import Gconfig from 'globalconfig';
import {BrandArr,CityArr,YearArr} from '@/ebikeWeb/constants/globalData';
import {parseUsedBikeFilters,usedBikeFilterUrl} from '@/ebikeWeb/utils/usedBikeFilters';
import {specs} from '@/ebikeWeb/utils/usedBikeAttributes';
import styles from './index.module.scss';
const rangePresets:Record<string,number[]>={
 price:[0,10000,25000,50000,75000,100000,125000,150000,175000,200000,250000,300000,350000,400000,500000,600000,750000,1000000,1500000,2000000,3000000,5000000,7500000,9999999],
 mileage:[0,1000,5000,10000,20000,30000,50000,75000,100000,150000,200000,300000,500000,1000000,2000000],
 motor_power:[0,250,500,750,1000,1500,2000,3000,4000,5000,8000,10000,15000,20000,50000,100000,2000000],
 range:[0,25,40,50,60,75,100,125,150,200,250,300,500,1000,2000],
};

type FacetOption={value:string;label:string;count:number};
const displayName=(text:string)=>text.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
export default function Filters(props:any){
 const id=useId();
 const [value,setValue]=useState<Record<string,any>>(()=>({...props.initialFilters,...(props.SearchValue?{search:props.SearchValue}:{})}));
 const [queries,setQueries]=useState<Record<string,string>>({});
 const [fetched,setFetched]=useState<any>(null);
 const [error,setError]=useState('');const [optionsError,setOptionsError]=useState(false);const [retry,setRetry]=useState(0);
 const facets=props.facets||fetched;
 const requestKey=JSON.stringify(props.initialFilters||{});
 useEffect(()=>{if(props.initialFilters)setValue(props.initialFilters)},[props.initialFilters]);
 // Main listing/category responses include facets for the first render. Legacy
 // callers fetch the same metadata, never the current page's ad attributes.
 useEffect(()=>{
  if(props.facets)return;
  const abort=new AbortController();setFetched(null);setOptionsError(false);
  fetch(`${Gconfig.ebikeApi}classified/filter-options`,{method:'POST',headers:{'Content-Type':'application/json'},body:requestKey,signal:abort.signal})
   .then(async response=>{if(!response.ok)throw new Error('Options unavailable');const data=await response.json();if(data.facets?.version!==1)throw new Error('Invalid options');if(!abort.signal.aborted)setFetched(data.facets)})
   .catch(()=>{if(!abort.signal.aborted)setOptionsError(true)});
  return()=>abort.abort();
 },[props.facets,requestKey,retry]);
 const selected=(key:string):string[]=>{const item=value[key];return Array.isArray(item)?item.map(String):item!==undefined&&item!==null&&item!==''?[String(item)]:[]};
 const rows=(key:string):FacetOption[]=>(facets?.[key]?.options||[]).filter((option:FacetOption)=>option.count>0);
 const available=(key:string)=>selected(key).length>0||(facets?.[key]?.count||0)>0||rows(key).length>0;
 const apply=(next:Record<string,any>)=>{
  try{const params=Object.fromEntries(Object.entries(next).map(([key,item])=>[key,Array.isArray(item)?item.map(String):String(item??'')]));const filters=parseUsedBikeFilters(params);setError('');const directory={city:{...props.urlSlugs?.city},brand:{...props.urlSlugs?.brand}};for(const [alias,key] of [['city','city_filter'],['brand','brand_filter']])for(const option of facets?.[key]?.options||[])if(option.slug)(directory as any)[alias][String(option.value)]=option.slug;window.location.assign(usedBikeFilterUrl(filters,1,directory));}
  catch(e){setError(e instanceof Error?e.message:'Please check filters.')}
 };
 const change=(key:string,next:any)=>{
  const out={...value,[key]:next};
  if(key==='brand_filter'){out.modelName='';out.modelId='';}if(key==='city_filter')out.area='';
  if(key==='modelId')out.modelName='';if(key==='modelName')out.modelId='';
  if(key==='min_year'||key==='max_year')delete out.years_filter;
  if(key==='registrationStatus'&&next==='unregistered')out.registrationCityId='';
  if(key==='powerType'&&next==='electric')out.cc=[];
  if(key==='powerType'&&next==='petrol')for(const k of ['batteryType','min_motor_power','max_motor_power','min_range','max_range'])out[k]='';
  setValue(out);props.updateSelectedFilters?.(out);apply(out);
 };
 const fallbackLabel=(key:string,item:string)=>{
  if(key==='city_filter'||key==='registrationCityId')return CityArr.find(c=>String(c.id)===item)?.city_name||`City ${item}`;
  if(key==='brand_filter')return displayName(BrandArr.find(b=>String(b.id)===item)?.brandName||item);
  if(key==='years_filter')return String(YearArr.find(y=>String(y.id)===item)?.year||item);
  return (specs.enums as any)[key]?.options?.[item]||item;
 };
 const choices=(key:string,labels?:Record<string,string>):FacetOption[]=>{
  const options=rows(key).map(option=>({...option,value:String(option.value),label:labels?.[option.value]||((key==='brand_filter')?displayName(option.label):option.label)}));
  for(const item of selected(key))if(!options.some(option=>option.value===item))options.unshift({value:item,label:labels?.[item]||fallbackLabel(key,item),count:0});
  return options;
 };
 const select=(key:string,label:string,labels?:Record<string,string>)=>{
  if(!available(key))return null;
  const options=choices(key,labels);
  return <div className={styles.field} key={key}><label htmlFor={`${id}-${key}`}>{label}</label><select id={`${id}-${key}`} name={key} value={value[key]||''} onChange={e=>change(key,e.target.value)}><option value="">Any</option>{options.map(option=><option key={option.value} value={option.value}>{option.label} ({option.count})</option>)}</select></div>;
 };
 const range=(keys:[string,string],labels:[string,string])=>{
  if(!keys.some(available))return null;
  const presets=rangePresets[keys[0].replace(/^min_/,'')];
  return <div className={styles.range}>{keys.map((key,index)=>{
   const metadata=facets?.[key];const opposite=value[keys[1-index]];const current=String(value[key]??'');
   const options=presets.filter(n=>metadata?.count>0&&(index===0?n<=Number(metadata.max):n>=Number(metadata.min))&&(opposite===undefined||opposite===''||(index===0?n<=Number(opposite):n>=Number(opposite))));
   return <div className={styles.field} key={key}><label htmlFor={`${id}-${key}`}>{labels[index]}</label><select id={`${id}-${key}`} name={key} value={current} onChange={e=>change(key,e.target.value)}><option value="">{index===0?'No minimum':'No maximum'}</option>{current&&!options.includes(Number(current))&&<option value={current}>{Number(current).toLocaleString('en-PK')}</option>}{options.map(n=><option key={n} value={n}>{n.toLocaleString('en-PK')}</option>)}</select></div>;
  })}</div>;
 };
 const multiple=(key:string,label:string)=>{
  if(!available(key))return null;
  const picked=selected(key);const citySelected=key==='city_filter'&&picked.length>0;const query=(queries[key]||'').toLowerCase();
  const options=choices(key).filter(option=>!citySelected||picked.includes(option.value)).sort((a,b)=>Number(picked.includes(b.value))-Number(picked.includes(a.value)));
  const matches=options.filter(option=>citySelected||option.label.toLowerCase().includes(query));
  return <details className={styles.group} open><summary>{label}{picked.length>0&&<span className={styles.count}>{picked.length}</span>}</summary>
   {!citySelected&&<div className={styles.optionSearch}><SearchRounded/><input aria-label={`Search ${label.toLowerCase()}`} type="search" value={queries[key]||''} placeholder={`Search ${label.toLowerCase()}`} onChange={e=>setQueries({...queries,[key]:e.target.value})}/></div>}
   <div className={styles.options}>{options.map(option=><label key={option.value} className={styles.checkbox} hidden={!citySelected&&!option.label.toLowerCase().includes(query)}><input name={key} type="checkbox" value={option.value} checked={picked.includes(option.value)} onChange={e=>change(key,e.target.checked?(key==='city_filter'?[option.value]:[...picked,option.value]):picked.filter(item=>item!==option.value))}/><span>{option.label}</span><small className={styles.optionCount}>{option.count}</small></label>)}{matches.length===0&&<p className={styles.noMatches}>No matches found</p>}</div>
  </details>;
 };
 const yearAvailable=available('year')||selected('min_year').length>0||selected('max_year').length>0||selected('years_filter').length>0;
 const yearSelect=(key:string,label:string)=>{
  const options=choices('year').filter(option=>key==='min_year'&&value.max_year?Number(option.value)<=Number(value.max_year):key==='max_year'&&value.min_year?Number(option.value)>=Number(value.min_year):true);
  const current=String(value[key]||'');
  return <div className={styles.field}><label htmlFor={`${id}-${key}`}>{label}</label><select id={`${id}-${key}`} name={key} value={current} onChange={e=>change(key,e.target.value)}><option value="">Any</option>{current&&!options.some(o=>o.value===current)&&<option value={current}>{current}</option>}{options.map(o=><option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}</select></div>;
 };
 const extraKeys=['min_year','max_year','years_filter','min_mileage','max_mileage','bodyType','color','assembly','sellerType','startType','condition','registrationStatus','registrationCityId','cc','posted_days'];
 const showExtra=yearAvailable||extraKeys.some(available);const hasExtra=extraKeys.some(key=>selected(key).length>0);
 const electricKeys=['batteryType','min_motor_power','max_motor_power','min_range','max_range'];
 const showElectric=electricKeys.some(available);
 const budget=['min_price','max_price'].some(available);
 return <form method="get" action="/used-bikes" className={styles.filter_box} aria-label="Filter used bikes" onSubmit={event=>{event.preventDefault();apply(value)}}>
  <div className={styles.heading}><h2><TuneRounded/>Filters</h2><a href="/used-bikes">Reset all</a></div>
  {error&&<p role="alert" className={styles.error}>{error}</p>}
  {optionsError&&<div role="alert" className={styles.noMatches}>Filter options couldn’t load. <button type="button" onClick={()=>setRetry(n=>n+1)}>Try again</button></div>}
  {!facets&&!optionsError&&<p role="status" className={styles.noMatches}>Loading available filters…</p>}
  <input type="hidden" name="sort_by" value={value.sort_by||''}/><input type="hidden" name="sort_order" value={value.sort_order||''}/><input type="hidden" name="search" value={value.search||props.SearchValue||''}/>
  <div className={styles.content}>
   {multiple('city_filter','City')}
   {(value.city_filter?.length===1||selected('area').length>0)&&available('area')&&<div className={styles.section}>{select('area','Area / locality')}</div>}
   {multiple('brand_filter','Brand')}
   {(value.brand_filter?.length===1||selected('modelId').length>0||selected('modelName').length>0)&&(available('modelId')||available('modelName'))&&<div className={styles.section}>{select('modelId','Model')}{select('modelName','Other bike model')}</div>}
   {budget&&<section className={styles.section} aria-label="Price range"><h3>Budget <span>PKR</span></h3>{range(['min_price','max_price'],['Minimum price (PKR)','Maximum price (PKR)'])}</section>}
   {(available('powerType')||available('vehicleType'))&&<section className={styles.section} aria-label="Power type">
    {available('powerType')&&<><h3>Power type</h3><div className={styles.segmented}>{[{value:'',label:'Any',count:0},...choices('powerType',specs.enums.powerType.options)].map(option=><label key={option.value}><input type="radio" name="powerType" value={option.value} checked={(value.powerType||'')===option.value} onChange={()=>change('powerType',option.value)}/><span>{option.label}{option.value?` (${option.count})`:''}</span></label>)}</div></>}{select('vehicleType','Vehicle type',specs.enums.vehicleType.options)}
   </section>}
   {showExtra&&<details className={styles.group} open={hasExtra||undefined}><summary>More filters</summary><div className={styles.advanced}>
    {value.years_filter?.map((year:string)=><input key={year} type="hidden" name="years_filter" value={year}/>)}
    {yearAvailable&&<><h3>Model year</h3>{selected('years_filter').length>0&&<p>{choices('years_filter').filter(o=>selected('years_filter').includes(o.value)).map(o=>o.label).join(', ')} <button type="button" onClick={()=>change('years_filter',[])}>Clear selected year</button></p>}<div className={styles.twoFields}>{yearSelect('min_year','From')}{yearSelect('max_year','To')}</div></>}
    {['min_mileage','max_mileage'].some(available)&&<><h3>Kilometres driven</h3>{range(['min_mileage','max_mileage'],['Minimum kilometres driven','Maximum kilometres driven'])}</>}
    {select('bodyType','Body type',specs.enums.bodyType.options)}{select('condition','Condition (seller reported)',specs.enums.condition.options)}{select('color','Colour',specs.enums.color.options)}{select('assembly','Assembly',specs.enums.assembly.options)}{select('sellerType','Seller type',specs.enums.sellerType.options)}{select('startType','Starting',specs.enums.startType.options)}
    {select('registrationStatus','Registration',specs.enums.registrationStatus.options)}{select('registrationCityId','Registration city')}
    {(value.powerType!=='electric'||selected('cc').length>0)&&available('cc')&&<div className={styles.field}><label htmlFor={`${id}-cc`}>Engine CC</label><select id={`${id}-cc`} name="cc" value={value.cc?.join(',')||''} onChange={e=>change('cc',e.target.value?e.target.value.split(','):[])}><option value="">Any</option>{value.cc?.length>1&&<option value={value.cc.join(',')}>{value.cc.join(', ')} cc</option>}{choices('cc').map(option=><option key={option.value} value={option.value}>{option.value} cc ({option.count})</option>)}</select></div>}
    {select('posted_days','Last update',{'1':'24 hours','7':'7 days','30':'30 days'})}
   </div></details>}
   {showElectric&&<details className={styles.group} open><summary>Electric specifications</summary><div className={styles.advanced}>{select('batteryType','Battery type',specs.enums.batteryType.options)}{['min_motor_power','max_motor_power'].some(available)&&<><h3>Motor power (W)</h3>{range(['min_motor_power','max_motor_power'],['Minimum motor power (W)','Maximum motor power (W)'])}</>}{['min_range','max_range'].some(available)&&<><h3>Range per charge (km)</h3>{range(['min_range','max_range'],['Minimum range per charge (km)','Maximum range per charge (km)'])}</>}</div></details>}
   {facets&&!showExtra&&!budget&&!showElectric&&!['city_filter','brand_filter','powerType','vehicleType','area','modelId','modelName'].some(available)&&<p className={styles.noMatches}>No filters available for these results.</p>}
  </div>
  <div className={styles.footer}><button type="submit">Show results<ArrowIcon/></button><p>Filters apply automatically.</p></div>
 </form>;
}
function ArrowIcon(){return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}
