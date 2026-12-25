"use client"
import {usedBikeAvailability} from '@/ebikeWeb/utils/usedBikeAvailability';
import {formatUsedBikeLastUpdate} from '@/ebikeWeb/utils/usedBikeDate';
import {ReportAd} from "@/ebikeWeb/sharedComponents/marketplaceActions";
import UsedBikeAttributesDetails from '@/ebikeWeb/sharedComponents/usedBikeAttributes/details';
import React, { useState, useEffect, useRef } from 'react'
import { getSinglebikesDetail, getBrandFromId, getCityFromId, getYearFromId, incrementClassifiedViews } from "@/ebikeWeb/functions/globalFuntions";
import SwiperCarousels from '@/ebikeWeb/sharedComponents/swiperSlider/index';
import { CityArr, BrandArr, YearArr } from "@/ebikeWeb/constants/globalData";
import { numericOnly, formatUsedBikePrice, cloudinaryLoader } from "@/genericFunctions/geneFunc";
import BrowseUsedBike from '@/ebikeWeb/sharedComponents/BrowseUsedBike';
import Loader from '@/ebikeWeb/sharedComponents/loader/loader';
import AdSense from '@/ebikeWeb/sharedComponents/googleAdsense/adsense';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Navigation, FreeMode } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import PhoneIcon from '@mui/icons-material/Phone';
import ChatIcon from '@mui/icons-material/Chat';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import styles from "./index.module.scss";
import watermarkStyles from '@/ebikeWeb/sharedComponents/used-bike-watermark.module.scss';
import 'swiper/swiper-bundle.css';
import Data from './data'

const placeholder = 'https://res.cloudinary.com/dtroqldun/image/upload/c_scale,f_auto,h_200,q_auto,w_auto,dpr_auto/v1549082792/ebike-graphics/placeholders/used_bike_default_pic.png';
const USED_BIKE_VIEW_DEDUP_MS = 10000;
const usedBikeViewLastHitAt: Record<string, number> = {};

function normalizeAd(ad: any) {
  if (!ad) return {};
  const digits = String(ad.mobileNumber || '').replace(/\D/g, '').replace(/^0092/, '92');
  const mobileNumber = /^92\d{10}$/.test(digits) ? `0${digits.slice(2)}` : /^3\d{9}$/.test(digits) ? `0${digits}` : digits;
  return { ...ad, mobileNumber };
}

const getNumericViewCount = (value: any) => {
  const count = Number(value);
  return Number.isFinite(count) ? count : 0;
}

const getUpdatedViewsCount = (incrementResponse: any) => {
  const candidates = [
    incrementResponse?.views_count,
    incrementResponse?.data?.views_count,
    incrementResponse?.add?.views_count,
    incrementResponse?.data?.add?.views_count,
    incrementResponse?.classified?.views_count,
    incrementResponse?.data?.classified?.views_count,
  ];

  const count = candidates.find((value) => value !== undefined && value !== null);
  return count !== undefined ? getNumericViewCount(count) : null;
}

function getUsedBikeSlug(value: any) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function UsedBike({_bikeDetail,_relatedAds}:any) {

  const [similarBikeArr, setSimilarBikeArr]: any = useState(_relatedAds||[]);
  const [bikeDetail, setBikeDetail]: any = useState(() => normalizeAd(_bikeDetail?.add));
  const galleryRef = useRef<any>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [showPhoneNo, setShowPhoneNo] = useState(false);
  const [isLoading, setIsLoading] = useState(!_bikeDetail?.add);

  useEffect(() => {
    fetchBikeInfo()
  }, [])

  async function fetchBikeInfo() {
    let path = location.pathname

    if (path.indexOf('/') > -1) {
      let pathArr = path.split('/')
      let adsId = pathArr[pathArr.length - 1]

      if (numericOnly(adsId)) {
        if (!_bikeDetail?.add) setIsLoading(true)
        const adId = String(adsId)
        const now = Date.now()
        const mapLastHit = usedBikeViewLastHitAt[adId] || 0
        const storageKey = `used-bike-view-hit-${adId}`
        const storageLastHit = Number(sessionStorage.getItem(storageKey) || 0)
        const lastHitAt = Math.max(mapLastHit, storageLastHit)
        let shouldIncrementView = false

        if (now - lastHitAt > USED_BIKE_VIEW_DEDUP_MS) {
          usedBikeViewLastHitAt[adId] = now
          sessionStorage.setItem(storageKey, String(now))
          shouldIncrementView = true
        }



        let res = null 
        if(_bikeDetail){
          res = _bikeDetail
        }
        else {
          res = await getSinglebikesDetail(adsId);
        }

        let didIncrementView = false
        let updatedViewsCount = null
        if (shouldIncrementView) {
          const incrementResponse = await incrementClassifiedViews(adId)
          didIncrementView = !!incrementResponse
          updatedViewsCount = getUpdatedViewsCount(incrementResponse)
        }

        setIsLoading(false)

        setShowPhoneNo(false)
        setTimeout(() => {
          window.scrollTo(0, 0)
        }, 800);

        if (res) {
          if (res.add) {
            const addDetail = normalizeAd(res.add)
            if (didIncrementView) {
              addDetail.views_count = updatedViewsCount ?? getNumericViewCount(addDetail.views_count) + 1
            }
            setBikeDetail(addDetail)

            // Recommendations arrive in the server-rendered HTML.
            // Keep the page useful when an older caller does not supply them.
            if (_relatedAds) setSimilarBikeArr(_relatedAds);


          }
        }
      }
      else {
        setBikeDetail(Data.add)
        setSimilarBikeArr(Data.bikes)
      }
    }
  }


function embebedVideoUrl(videoURL: string) {
  if (!videoURL) return "";

  const url = videoURL.trim();

  // YouTube Shorts
  if (url.includes('youtube.com/shorts/')) {
    return url.replace('youtube.com/shorts/', 'youtube.com/embed/');
  }

  // YouTube short link
  if (url.includes('youtu.be/')) {
    const videoID = url.split('youtu.be/')[1]?.split('?')[0];
    return `https://www.youtube.com/embed/${videoID}`;
  }

  // YouTube watch link
  if (url.includes('youtube.com/watch?v=')) {
    const videoID = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoID}`;
  }

  // TikTok full video
  if (url.includes('tiktok.com') && url.match(/video\/(\d+)/)) {
    const match = url.match(/video\/(\d+)/);
    return `https://www.tiktok.com/embed/v2/${match![1]}`;
  }

  // TikTok short share link (vt.tiktok.com)
  if (url.includes('vt.tiktok.com')) {
    // fallback: embed the share link directly
    return url;
  }

  return "";
}


  let bikeBrand = getBrandFromId(bikeDetail?.brandId, BrandArr)
  let bikeCity = getCityFromId(bikeDetail?.cityId, CityArr)
  let bikeYear = getYearFromId(bikeDetail?.yearId, YearArr)
  const brandName = String(bikeDetail?.bike_brand?.brandName || bikeBrand?.[0]?.brandName || '').replaceAll('_', ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase())
  const cityName = bikeDetail?.city?.city_name || (bikeCity && bikeCity?.length > 0 ? bikeCity[0].city_name : '')
  const cityHref = cityName && bikeDetail?.cityId ? `/used-bikes/bike-by-city/${getUsedBikeSlug(cityName)}/${bikeDetail.cityId}` : ''
  const brandCityHref = brandName && cityName && bikeDetail?.brandId && bikeDetail?.cityId
    ? `/used-bikes/${getUsedBikeSlug(brandName)}-used-bikes-in-${getUsedBikeSlug(cityName)}-city/${bikeDetail.brandId}/${bikeDetail.cityId}`
    : ''
  const yearName = bikeDetail?.year?.year || (bikeYear?.length > 0 ? bikeYear[0].year : '')
  const priceText = formatUsedBikePrice(bikeDetail?.price)

  const availability = usedBikeAvailability(bikeDetail);
  const photos: string[] = Array.isArray(bikeDetail?.images) ? bikeDetail.images.filter(Boolean) : [];
  const phone = bikeDetail?.mobileNumber || '';
  const whatsappPhone = phone.replace(/\D/g, '').replace(/^0/, '92');
  const overview: Array<[string, string]> = [
    ['Model year', String(yearName || 'Not provided')],
    ['Brand', brandName || 'Not provided'],
    ...(bikeDetail.powerType === 'electric' ? [] : [['Engine capacity', bikeDetail.cc ? `${bikeDetail.cc} cc` : 'Not provided'] as [string, string]]),
    ['Location', cityName || 'Not provided'],
    ['Last update', formatUsedBikeLastUpdate(bikeDetail.updatedAt)],
    ['Ad ID', String(bikeDetail.id || '')],
  ];
  const video = embebedVideoUrl(bikeDetail?.videoUrl);

  if (isLoading) return <div className={styles.load_main}><Loader isLoading={isLoading}/></div>;
  return <div className={styles.main_body}>
    <div className={styles.pageShell}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <a href="/">Home</a><KeyboardArrowRightIcon/>
        <a href="/used-bikes">Used bikes</a>
        {cityHref && <><KeyboardArrowRightIcon/><a href={cityHref}>Bikes in {cityName}</a></>}
        {brandCityHref && <><KeyboardArrowRightIcon/><a href={brandCityHref}>{brandName} bikes in {cityName}</a></>}
        <KeyboardArrowRightIcon/><span>{bikeDetail.title}</span>
      </nav>
      {availability === 'unconfirmed' && <div className={styles.old_ad_warning} role="status"><strong>Availability unconfirmed</strong><span>This is an older ad. Check the current asking price and availability with the seller before visiting or paying.</span></div>}
      <main className={styles.main_container}>
        <article className={styles.container_one}>
          <header className={styles.listingHeader}>
            <div className={styles.headerTop}><span className={styles.eyebrow}>USED BIKE CLASSIFIED</span><span className={`${styles.status} ${availability === 'sold' ? styles.sold : availability === 'unconfirmed' ? styles.unconfirmed : ''}`}>{availability === 'sold' ? 'Sold' : availability === 'unconfirmed' ? 'Availability unconfirmed' : 'Active listing'}</span></div>
            <h1 className={styles.title}>{bikeDetail.title}</h1>
            <div className={styles.listingMeta}>{cityName && <a href={cityHref}>{cityName}</a>}<span>Ad #{bikeDetail.id}</span><span className={styles.view_count}><VisibilityOutlinedIcon/>{bikeDetail.views_count || 0} views</span></div>
            <p className={styles.mobilePrice}>{priceText}</p>
          </header>

          <section className={styles.galleryCard} aria-label="Bike photos">
            <Swiper spaceBetween={12} slidesPerView={1} modules={[Navigation, FreeMode]} navigation={photos.length > 1} loop={false}
              onSwiper={swiper => { galleryRef.current = swiper; }} onSlideChange={swiper => setActiveImage(swiper.realIndex)} className={styles.photoSwiper}>
              {(photos.length ? photos : [placeholder]).map((imgUrl, index) => <SwiperSlide key={`${imgUrl}-${index}`}>
                <div className={`${styles.galleryImage} ${watermarkStyles.image} ${watermarkStyles.gallery}`}>
                  <img src={cloudinaryLoader(imgUrl, 1000, 'auto')} alt={`${bikeDetail.title || 'Used bike'} — photo ${index + 1}`} className={styles.slider_img} width={900} height={600} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'}/>
                </div>
              </SwiperSlide>)}
            </Swiper>
            <div className={styles.galleryFooter}><span>Seller photos</span><span>{photos.length ? `${activeImage + 1} / ${photos.length} photos` : 'No photos provided'}</span></div>
            {photos.length > 1 && <div className={styles.thumbnails} aria-label="Choose a bike photo">{photos.map((photo, index) => <button type="button" key={`${photo}-${index}`} aria-label={`Show photo ${index + 1}`} aria-pressed={activeImage === index} onClick={() => galleryRef.current?.slideTo(index)}><img src={cloudinaryLoader(photo, 160, 'auto')} alt="" width={80} height={60} loading="lazy"/></button>)}</div>}
          </section>

          <UsedBikeAttributesDetails ad={bikeDetail} overview={overview}/>
          <section className={styles.contentCard} aria-labelledby="seller-description-heading"><h2 id="seller-description-heading">Seller description</h2><div className={styles.seller_comments_desc} dangerouslySetInnerHTML={{ __html: bikeDetail.description || '' }}/></section>
          {video && <section className={styles.contentCard} aria-labelledby="bike-video-heading"><h2 id="bike-video-heading">Bike video</h2><iframe src={video} className={styles.bike_video} allow="autoplay; encrypted-media" title="Seller's bike video" allowFullScreen loading="lazy"/></section>}
          <div className={styles.seo_text_box}><p>{bikeDetail.title || 'This used bike'} is listed {cityName ? `in ${cityName}` : 'in Pakistan'}{brandName ? ` under ${brandName} used bikes` : ''}. Compare {yearName ? `${yearName} model details, ` : ''}photos, the {priceText} asking price and similar listings. Confirm the current price, availability and ownership documents with the seller before buying.</p></div>
        </article>

        <aside className={styles.sidebar} aria-label="Seller and contact details">
          <section id="seller-contact" className={styles.container_two}>
            <p className={styles.askingLabel}>Asking price</p><h2 className={styles.price_text}>{priceText}</h2>
            <div className={styles.sellerProfile}><span className={styles.avatar} aria-hidden="true">{String(bikeDetail.sellerName || 'S').trim().charAt(0).toUpperCase()}</span><div><p className={styles.profileLabel}>Listed by</p><p className={styles.sellerName}>{bikeDetail.sellerName || 'Seller'}</p></div></div>
            {availability === 'sold' ? <p className={styles.contactNotice} role="status">This bike has been sold. <a href="/used-bikes">Browse more bikes</a>.</p> : <>
              {availability === 'unconfirmed' && <p className={styles.contactNotice}>Ask the seller to confirm availability and the latest price.</p>}
              {phone ? <>
                {showPhoneNo ? <a href={`tel:${phone}`} className={styles.callButton}><PhoneIcon/>{phone}</a> : <button type="button" className={styles.callButton} onClick={() => setShowPhoneNo(true)} aria-expanded={showPhoneNo}><PhoneIcon/>Show phone number</button>}
                <a href={`https://wa.me/${whatsappPhone}`} target="_blank" rel="noopener noreferrer" className={styles.whatsappButton}><WhatsAppIcon/>Chat on WhatsApp</a>
                <a href={`sms:${phone}`} className={styles.smsLink}><ChatIcon/>Send an SMS</a>
              </> : <p className={styles.contactNotice}>The seller has not provided a phone number.</p>}
            </>}
            <div className={styles.reportAction}><ReportAd id={bikeDetail.id}/></div>
          </section>
          <section className={styles.safetyCard}><span className={styles.eyebrow}>BUY WITH CONFIDENCE</span><h2>Before you make a deal</h2><ol><li>Meet the seller in a safe, public place and inspect the bike.</li><li>Verify ownership documents and clearance with the relevant provincial authority.</li><li>Confirm the price and availability before making any payment.</li></ol><p>ebike.pk connects buyers and sellers. Bike condition and documents must be checked independently.</p></section>
          <div className={styles.sidebarAdWrapper}><span>Advertisement</span><AdSense client="ca-pub-5167970563180610" slot="9214599249" format={null} responsive={false} adStyle={{ display: 'inline-block', width: '250px', height: '250px' }}/></div>
        </aside>
      </main>
      {similarBikeArr.length > 0 && <section className={styles.similarBikeDiv} aria-labelledby="similar-bikes-heading"><div className={styles.similarAdWrapper}><AdSense client="ca-pub-5167970563180610" slot="9214599249"/></div><h2 id="similar-bikes-heading">Explore similar bikes</h2><p>Compare seller asking prices, photos and condition.</p><SwiperCarousels sliderName="bikeSectionSwiperUsedBikde" sliderData={similarBikeArr} from="usedBikeComp" currentpage="used_bike" onBtnClick={() => {}}/></section>}
    </div>
    <BrowseUsedBike/>
    {phone && availability !== 'sold' && <nav className={styles.contact_box} aria-label="Quick seller contact"><a href={`tel:${phone}`}><PhoneIcon/>Call seller</a><a href={`https://wa.me/${whatsappPhone}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>WhatsApp</a><a href={`sms:${phone}`}><ChatIcon/>SMS</a></nav>}
  </div>;
}
