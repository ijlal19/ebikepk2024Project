import React from 'react';
import { CityArr } from '@/ebikeWeb/constants/globalData';
import { formatAttributeRows } from '@/ebikeWeb/utils/usedBikeAttributes';
export default function UsedBikeAttributesDetails({ad}:{ad:any}) {
 const rows=formatAttributeRows(ad,CityArr);
 if(!rows.length)return null;
 return <section aria-label="Bike specifications"><h2>Bike specifications</h2><dl style={{display:'grid',gridTemplateColumns:'minmax(140px,1fr) 1fr',gap:'8px',lineHeight:1.6}}>{rows.map(([label,value])=><React.Fragment key={label}><dt>{label}</dt><dd style={{margin:0,overflowWrap:'anywhere'}}>{value}</dd></React.Fragment>)}</dl></section>;
}
