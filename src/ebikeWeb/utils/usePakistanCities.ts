'use client';
import {useEffect,useState} from 'react';
import Gconfig from 'globalconfig';
import {CityArr} from '@/ebikeWeb/constants/globalData';
import {getSortedCityOptions} from './cityOptions';
let request:Promise<any[]>|undefined;
export function usePakistanCities() {
 const [cities,setCities]=useState<any[]>(()=>getSortedCityOptions(CityArr));
 useEffect(()=>{
  let active=true;
  if(!request)request=fetch(`${Gconfig.ebikeApi}city/get-city`).then(r=>{if(!r.ok)throw new Error('City lookup failed');return r.json()}).then(rows=>{
   if(!Array.isArray(rows))throw new Error('Invalid cities');return getSortedCityOptions(rows);
  }).catch(()=>{request=undefined;return getSortedCityOptions(CityArr)});
  request.then(rows=>{if(active&&rows.length)setCities(rows)});
  return()=>{active=false};
 },[]);
 return cities;
}
