'use client';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import PhotoLibraryOutlined from '@mui/icons-material/PhotoLibraryOutlined';
import {BrandArr,CityArr,YearArr} from '@/ebikeWeb/constants/globalData';
import {buildUsedBikePath} from '@/ebikeWeb/utils/usedBikeUrl';
import {powerTypeLabel} from '@/ebikeWeb/utils/usedBikeAttributes';
import {cloudinaryLoader,formatUsedBikeListTitle,priceWithCommas} from '@/genericFunctions/geneFunc';
import watermark from '../used-bike-watermark.module.scss';
import {formatUsedBikeLastUpdate} from '@/ebikeWeb/utils/usedBikeDate';
import styles from './index.module.scss';
import {usedBikeAvailability} from '@/ebikeWeb/utils/usedBikeAvailability';
const placeholder='https://res.cloudinary.com/dtroqldun/image/upload/c_scale,f_auto,h_200,q_auto,w_auto,dpr_auto/v1549082792/ebike-graphics/placeholders/used_bike_default_pic.png';
type Props={ad:any;grid?:boolean;priority?:boolean;favourite?:boolean;onFavourite?:()=>void;onOpen?:()=>void};
export default function UsedBikeListingCard({ad,grid=false,priority=false,favourite,onFavourite,onOpen}:Props){
 const href=buildUsedBikePath(ad);
 const city=ad.city?.city_name||CityArr.find(c=>String(c.id)===String(ad.cityId))?.city_name;
 const brand=(ad.bike_brand?.brandName||BrandArr.find(b=>String(b.id)===String(ad.brandId))?.brandName||'').replace(/_/g,' ');
 const year=ad.year?.year||YearArr.find(y=>String(y.id)===String(ad.yearId))?.year;
 const price=Number(ad.price);const hasPrice=ad.price!=null&&Number.isFinite(price)&&price>0;
 const details=[year,brand,powerTypeLabel(ad),ad.powerType!=='electric'&&ad.cc?`${ad.cc} cc`:null,ad.mileageKm!=null?`${Number(ad.mileageKm).toLocaleString('en-PK')} km`:null].filter(Boolean);
 const title=formatUsedBikeListTitle(ad.title||'Used bike for sale');
 return <article className={`${styles.card} ${grid?styles.grid:''}`}>
  <a href={href} onClick={onOpen} className={`${styles.image} ${watermark.image}`} aria-label={title}>
   <img src={cloudinaryLoader(ad.images?.[0],400,'auto')||placeholder} alt={title} width={360} height={240} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} decoding="async" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=placeholder;}}/>
   {(ad.isFeatured||ad.is_featured)&&<span className={styles.featured}>Featured</span>}
   {ad.images?.length>1&&<span className={styles.photos}><PhotoLibraryOutlined/>{ad.images.length}</span>}
  </a>
  <div className={styles.body}>
   {city&&<p className={styles.location}><LocationOnOutlined/>{city}{ad.area?` · ${ad.area}`:''}</p>}
   <h2><a href={href} onClick={onOpen}>{title}</a></h2>
   <ul className={styles.specs} aria-label="Bike specifications">{details.map((detail,i)=><li key={i}>{detail}</li>)}</ul>
   {usedBikeAvailability(ad)==='unconfirmed'&&<p className={styles.unconfirmed}>Older ad · Availability unconfirmed</p>}
   <p className={styles.lastUpdate}>Last update: {formatUsedBikeLastUpdate(ad.updatedAt)}</p>
   {ad.sellerName&&<p className={styles.seller}>{ad.sellerName}</p>}
  </div>
  <div className={styles.purchase}>
   <div className={styles.price}><strong>{hasPrice?`PKR ${priceWithCommas(price)}`:'Call for price'}</strong>{hasPrice&&<span>Asking price</span>}</div>
   <div className={styles.actions}>
    {onFavourite&&<button type="button" aria-label={favourite?`Remove ${title} from saved bikes`:`Save ${title}`} aria-pressed={favourite} className={`${styles.save} ${favourite?styles.saved:''}`} onClick={onFavourite}>{favourite?<FavoriteRounded/>:<FavoriteBorderRounded/>}</button>}
    <a href={`${href}#seller-contact`} onClick={onOpen} className={styles.contact}>Contact seller<ArrowForwardRounded/></a>
   </div>
  </div>
 </article>;
}
