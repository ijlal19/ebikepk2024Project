'use client'
import UsedBikeListingCard from '@/ebikeWeb/sharedComponents/usedBikeListingCard';
import {Drawer,IconButton} from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import {SaveSearch} from '@/ebikeWeb/sharedComponents/marketplaceActions';
import { usedBikeFilterUrl } from '@/ebikeWeb/utils/usedBikeFilters';
import { getBrandFromId, getCustomBikeAd, getFavouriteBikeById, getnewBikeData } from "@/ebikeWeb/functions/globalFuntions";
import { getFavouriteAds, GetFavouriteObject, isLoginUser, priceWithCommas } from '@/genericFunctions/geneFunc';
import { Pagination, PaginationItem } from '@mui/material';
import { CityArr, BrandArr } from "@/ebikeWeb/constants/globalData";
import BrowseUsedBike from '../../sharedComponents/BrowseUsedBike';
import { Apps, FormatListBulleted } from '@mui/icons-material';
import Loader from '@/ebikeWeb/sharedComponents/loader/loader';
import FilterListIcon from '@mui/icons-material/FilterList';
import Filters from '@/ebikeWeb/sharedComponents/filters';
import SearchIcon from '@mui/icons-material/Search';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import styles from './index.module.scss';
import "../../../app/globals.scss"
const MechaniLeft = dynamic(() => import('@/ebikeWeb/sharedComponents/Letf-side-section/Mechanic-left'));
import { Side_brands } from "@/ebikeWeb/sharedComponents/Letf-side-section/brand-section";
import AdSense from "@/ebikeWeb/sharedComponents/googleAdsense/adsense";
import { useSearchParams } from "next/navigation";

let SelectedADD = []
let GetScroll = 0
const qualityUsedBikeRequest = {
    availability: 'all',
    approved_only: true,
    exclude_sold: true,
    require_image: true,
    summary_only: true,
    include_facets: true,
    sort_by: 'updatedAt',
    sort_order: 'desc'
}
function getBikePriceValue(bike) {
    const price = Number(bike?.price);
    return Number.isFinite(price) ? price : 0;
}

function hasBikeImage(bike) {
    return Array.isArray(bike?.images) && bike.images.some(Boolean);
}

function sortUsedBikeAds(bikes) {
    if (!Array.isArray(bikes)) return [];

    return bikes.filter((bike) => {
        const price = getBikePriceValue(bike);
        return bike?.price !== undefined && bike?.price !== null && price >= 0 && hasBikeImage(bike) && !bike?.is_sold;
    });
}

const usedBikeSeoSections = [
    {
        heading: 'Why buy a used bike from ebike.pk?',
        body: 'Buying a used bike in Pakistan is often the practical choice for daily travel, office commutes, student rides and delivery work. On ebike.pk, buyers can browse second hand motorcycles with price, city, model year, engine capacity, seller details and real ad information in one place.'
    },
    {
        heading: 'Compare used bike prices before you call',
        body: 'Used motorcycle prices change by brand, condition, registration city, mileage, model year and market demand. Our used bike listings help you compare Honda, Yamaha, Suzuki, United, Road Prince, Super Power and other popular bikes so you can shortlist the right option before contacting a seller.'
    },
    {
        heading: 'Find used bikes in major cities of Pakistan',
        body: 'Riders can search used bikes for sale in Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta and other cities. City based listings make it easier to inspect the bike, verify documents and negotiate with a nearby seller.'
    },
    {
        heading: 'Sell your used bike online with confidence',
        body: 'If you want to sell a motorcycle, ebike.pk helps you reach buyers who are already looking for used bikes in Pakistan. Add clear photos, correct price, bike condition, registration details and contact information to make your ad easier to trust and faster to discover.'
    }
]

const usedBikeSeoLinks = [
    { label: 'Post a used bike ad', href: '/used-bikes/sell-used-bike' },
    { label: 'New bike prices', href: '/new-bike-price' },
    { label: 'Bike dealers', href: '/dealers' },
    { label: 'Bike blog', href: '/blog' }
]

export default function AllUsedBike({
    _allUsedBike,
    initialFilters = {},
    urlSlugs = {},
    listingPath = "/used-bikes",
    pageHeading = 'Find Used Bikes & Motorcycles in Pakistan',
    pageSubheading = 'Used Honda, Suzuki, Yamaha & More',
    seoHeading = 'Used Bikes for Sale in Pakistan on ebike.pk',
    seoIntro = 'ebike.pk is built for motorcycle buyers and sellers in Pakistan who want a simple way to find used bikes, compare prices and check available options by city, brand, year and CC. Whether you are looking for a 70cc daily ride, a 100cc commuter, a 125cc motorcycle or a 150cc bike, this page helps you discover used bike ads with active listings first with useful details before you make a decision.',
    seoSections = usedBikeSeoSections,
    seoLinks = usedBikeSeoLinks,
    faqs = [],
    hideSidebar = false,
    hidePriceTable = false
}) {

    const [AllFavouriteBike, setAllFavouriteBike] = useState([]);
    const [isGridSelected, setIsGridSelected] = useState(false);
    const hasInitialResponse = _allUsedBike && typeof _allUsedBike === 'object' && Array.isArray(_allUsedBike?.data);
    const hasInitialUsedBikes = hasInitialResponse && _allUsedBike.data.length > 0;
    const [initialLoading, setInitialLoading] = useState(!hasInitialResponse);
    const [FavouriteData, setFavouriteData] = useState([]);
    const [showfilter, setshowfilter] = useState(false);
    const [IsLogin, setIsLogin] = useState('not_login');
    const [allBikesArr, setAllBikesArr] = useState(hasInitialUsedBikes ? sortUsedBikeAds(_allUsedBike.data) : []);
    const [isFilterFailed, setIsFilterFailed] = useState(!!_allUsedBike?.isFilterFailed);
    const [listingFacets,setListingFacets]=useState(_allUsedBike?.facets||null);
    const [SearchValue, setSearchValue] = useState(initialFilters.search || '');
    const [activeFilters, setActiveFilters] = useState({
        city_filter: [],
        brand_filter: [],
        years_filter: [],
        cc: [],
        ...initialFilters
    });
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(_allUsedBike?.currentPage || 1);
    const [totalPage, setTotalPage] = useState(_allUsedBike?.pages || null);
    const [priceTableData, setPriceTableData] = useState([]);
    const [priceTableBrandName, setPriceTableBrandName] = useState('');
    const searchParams = useSearchParams();

    useEffect(() => {

        let _isLoginUser = isLoginUser()
        if (_isLoginUser?.login) {
            setIsLogin(_isLoginUser.info)
            fetchFavouriteAds(_isLoginUser?.info?.id)
        }
        else {
            setIsLogin("not_login")
        }

        if (!hidePriceTable) {
            fetchRandomBikePriceTable()
        }

        if (!hasInitialResponse) {
            fetchBikeInfo(1, false);
        }

    }, [])

    // useEffect(() => {
    //     let q = searchParams.get("query") || "";
    //     setSearchValue(q?.replaceAll(",", " "));
    //     setTimeout(()=> {
    //         handleSearch(1, q?.replaceAll(",", " "))
    //     },500)
    // }, [searchParams]);

    const fetchFavouriteAds = async (uid) => {
        setIsLoading(true)
        const res = await getFavouriteAds(uid)
        if (res) {
            setFavouriteData(res)
            SelectedADD = res?.data?.favouriteArr?.usedBikeIds?.length > 0 ? res.data.favouriteArr.usedBikeIds : []
        }

        if (res?.data?.favouriteArr?.usedBikeIds) {
            const obj = {
                ids: res?.data?.favouriteArr?.usedBikeIds.length > 0 ? res?.data?.favouriteArr?.usedBikeIds : []
            }
            const getFavBike = await getFavouriteBikeById(obj)

            if (getFavBike && getFavBike?.data?.length > 0) {
                setAllFavouriteBike(getFavBike?.data)
            } else {
                setAllFavouriteBike([])
            }
        }

        setIsLoading(false)
    }

    const getPaginationHref = (page) => {
        const params = new URLSearchParams(searchParams?.toString() || '');

        if (page > 1) {
            params.set('page', page);
        }
        else {
            params.delete('page');
        }

        const queryString = params.toString();
        return queryString ? `${listingPath}?${queryString}` : listingPath;
    }

    async function fetchBikeInfo(_pageNo, fromPagination) {
        setIsLoading(true)
        let res = null;

        let obj = {
            adslimit: 12,
            page: _pageNo,
            ...qualityUsedBikeRequest
        }


        if (_allUsedBike && _pageNo == 1 && !fromPagination) {
            res = _allUsedBike
        }
        else if (res == null || fromPagination) {
            res = await getCustomBikeAd(obj);
        }

        setListingFacets(res?.facets||null);
        setInitialLoading(false)
        setIsFilterFailed(!!res?.isFilterFailed)
        if (res?.data?.length > 0) {
            setCurrentPage(res?.currentPage)
            setAllBikesArr(sortUsedBikeAds(res?.data))
            setTotalPage(res?.pages)
        }
        else {
            setCurrentPage(1)
            setAllBikesArr([])
            setTotalPage(0)
        }

        // if (fromPagination) {
        setIsLoading(false)
        setTimeout(() => {
            window.scrollTo({
                top: GetScroll ? GetScroll : 0,
                behavior: 'smooth'
            });
        }, 500);
    }

    async function fetchRandomBikePriceTable() {
        const randomBrandIds = [1, 2, 3];
        const randomBrandId = randomBrandIds[Math.floor(Math.random() * randomBrandIds.length)];
        const selectedBrand = getBrandFromId(randomBrandId, BrandArr);
        const brandName = selectedBrand?.[0]?.brandName;

        if (!brandName) {
            setPriceTableData([]);
            setPriceTableBrandName('');
            return;
        }

        setPriceTableBrandName(brandName);
        const res = await getnewBikeData({ brand: brandName });
        setPriceTableData(Array.isArray(res) ? res : []);
    }

    function goToDetailPage() {
        // Detail navigation is provided by the surrounding crawlable link.
    }

    const AddFavourite = async (id) => {
        if (!IsLogin || IsLogin == "not_login") {
            alert('Please Login To Add Favourite')
            return
        }
        else {
            const index = SelectedADD.length > 0 ? SelectedADD.indexOf(id) : -1;
            if (index !== -1) {
                SelectedADD.splice(index, 1);
            }
            else {
                SelectedADD.push(id)
            }
            const res = await GetFavouriteObject(IsLogin?.id, 'usedBikeIds', SelectedADD, id)
            if (res) {
                fetchFavouriteAds(IsLogin?.id)
            }
        }
    }

    const listingCard = (ad,index,grid=false) => <UsedBikeListingCard key={ad.id} ad={ad} grid={grid} priority={index===0} favourite={!!FavouriteData?.data?.favouriteArr?.usedBikeIds?.includes(ad.id)} onFavourite={()=>AddFavourite(ad.id)} onOpen={goToDetailPage}/>;
    const handleSearch = async (_page, query) => {
        window.location.assign(usedBikeFilterUrl({ ...initialFilters, search: query || SearchValue }, 1, directorySlugs));
    };

    const total = Number(_allUsedBike?.total ?? allBikesArr.length);
    const rangeStart = allBikesArr.length ? (currentPage-1)*12+1 : 0;
    const rangeEnd = Math.min(total,rangeStart+allBikesArr.length-1);
    const sortValue = initialFilters.sort_by==='price' ? (initialFilters.sort_order==='asc'?'price_low':'price_high') : initialFilters.sort_by==='mileageKm'?'mileage':'newest';
    const sortResults = (value) => {
        const next = {...initialFilters};
        const sorts={newest:['updatedAt','desc'],price_low:['price','asc'],price_high:['price','desc'],mileage:['mileageKm','asc']};
        [next.sort_by,next.sort_order]=sorts[value];
        window.location.assign(usedBikeFilterUrl(next,1,directorySlugs));
    };
    const removeFilter = (key,value) => {
        const next={...initialFilters};
        if(Array.isArray(next[key]))next[key]=next[key].filter(item=>String(item)!==String(value));else delete next[key];
        if(key==='city_filter'&&!next.city_filter?.length)delete next.area;
        if(key==='brand_filter'&&!next.brand_filter?.length){delete next.modelId;delete next.modelName;}
        if(key==='budget'){delete next.min_price;delete next.max_price;}
        return usedBikeFilterUrl(next,1,directorySlugs);
    };
    const chips=[];
    for(const [key,arr,field] of [['city_filter',CityArr,'city_name'],['brand_filter',BrandArr,'brandName']])for(const value of initialFilters[key]||[]){
        const item=arr.find(row=>String(row.id)===String(value));
        if(item)chips.push({key,value,label:String(item[field]).replace(/_/g,' ')});
    }
    if(initialFilters.min_price||initialFilters.max_price)chips.push({key:'budget',label:initialFilters.max_price?(Number(initialFilters.min_price)>1?`PKR ${priceWithCommas(initialFilters.min_price)}–${priceWithCommas(initialFilters.max_price)}`:`Up to PKR ${priceWithCommas(initialFilters.max_price)}`):`From PKR ${priceWithCommas(initialFilters.min_price)}`});
    const chipLabels={modelName:'Model',area:'Area',powerType:'Power',vehicleType:'Type',bodyType:'Body',condition:'Condition',posted_days:'Last update'};
    for(const [key,label] of Object.entries(chipLabels))if(initialFilters[key])chips.push({key,label:key==='posted_days'?`${initialFilters[key]} days`:`${label}: ${String(initialFilters[key]).replace(/_/g,' ')}`});
    const countText=total?`${rangeStart.toLocaleString()}–${rangeEnd.toLocaleString()} of ${total.toLocaleString()} bikes`:'No bikes found';
    const directorySlugs={city:{...urlSlugs.city},brand:{...urlSlugs.brand}};
    for(const [alias,key] of [['city','city_filter'],['brand','brand_filter']])for(const option of listingFacets?.[key]?.options||[])if(option.slug)directorySlugs[alias][String(option.value)]=option.slug;
    const filterProps={urlSlugs:directorySlugs,facets:listingFacets,initialFilters:activeFilters,SearchValue,updateSelectedFilters:setActiveFilters};

    if(initialLoading)return <main className={styles.main}><div className={styles.loading}><Loader isLoading/></div></main>;
    return <main className={styles.main}>
        <header className={styles.hero}>
            <div className={styles.heroInner}>
                <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><a href="/">Home</a><ChevronRightRounded/><a href="/used-bikes">Used bikes</a>{listingPath!=='/used-bikes'&&<><ChevronRightRounded/><span>Browse listings</span></>}</nav>
                <div className={styles.heroRow}><div><p className={styles.eyebrow}>YOUR NEXT RIDE STARTS HERE</p><h1>{pageHeading}</h1><p className={styles.subtitle}>{pageSubheading}</p></div><SaveSearch filters={initialFilters}/></div>
            </div>
        </header>
        <div className={`${styles.layout} ${!hideSidebar?styles.withSidebar:''}`}>
            <aside className={styles.filterAside} aria-label="Refine your search"><Filters {...filterProps}/></aside>
            <section className={styles.results} aria-label="Used bike results">
                <div className={styles.toolbar}>
                    <div className={styles.resultCount}><h2>{isFilterFailed&&allBikesArr.length?'Similar bikes':'Bike listings'}</h2><p>{isFilterFailed&&allBikesArr.length?'No exact matches. Related suggestions below.':countText}</p></div>
                    <div className={styles.toolbarControls}>
                        <button type="button" className={styles.mobileFilterButton} onClick={()=>setshowfilter(true)}><FilterListIcon/>Filters{chips.length>0&&<span>{chips.length}</span>}</button>
                        <label className={styles.sort}><span>Sort by</span><select aria-label="Sort results" value={sortValue} onChange={e=>sortResults(e.target.value)}><option value="newest">Recently updated</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="mileage">Lowest mileage</option></select></label>
                        <div className={styles.viewToggle} aria-label="Display options"><button type="button" aria-label="List view" aria-pressed={!isGridSelected} onClick={()=>setIsGridSelected(false)}><FormatListBulleted/></button><button type="button" aria-label="Grid view" aria-pressed={isGridSelected} onClick={()=>setIsGridSelected(true)}><Apps/></button></div>
                    </div>
                </div>
                <p className={styles.availabilityNote}>Active ads appear first. Older ads follow with an “Availability unconfirmed” badge; check the current price and availability with the seller.</p>
                <form className={styles.searchForm} method="get" action="/used-bikes" onSubmit={e=>{e.preventDefault();handleSearch(1)}}>
                    {Object.entries(initialFilters).filter(([key])=>key!=='search').map(([key,value])=><input key={key} type="hidden" name={key} value={Array.isArray(value)?value.join(','):String(value)}/>)}
                    <SearchIcon/><input aria-label="Search used bike listings" name="search" type="search" maxLength={200} value={SearchValue} onChange={e=>setSearchValue(e.target.value)} placeholder="Search by bike name or model…"/><button type="submit">Search</button>
                </form>
                {chips.length>0&&<div className={styles.chips} aria-label="Applied filters">{chips.map((chip,i)=><a key={chip.key+String(chip.value??i)} href={removeFilter(chip.key,chip.value)} aria-label={`Remove ${chip.label} filter`}>{chip.label}<CloseRounded/></a>)}<a href="/used-bikes" className={styles.clearFilters}>Clear all</a></div>}
                {AllFavouriteBike.length>0&&<details className={styles.savedBikes}><summary>My saved bikes ({AllFavouriteBike.length})</summary><div className={styles.gridList}>{AllFavouriteBike.slice(0,3).map((ad,i)=>listingCard(ad,i,true))}</div></details>}
                {allBikesArr.length>0?<div className={isGridSelected?styles.gridList:styles.list}>
                    {allBikesArr.map((ad,i)=><React.Fragment key={ad.id}>{listingCard(ad,i,isGridSelected)}{!isGridSelected&&(i+1)%6===0&&<div className={styles.adSlot}><span>Advertisement</span><AdSense lazy client="ca-pub-5167970563180610" slot="9214599249" style={{margin:0}} adStyle={{minHeight:100}}/></div>}</React.Fragment>)}
                </div>:<div className={styles.empty}><SearchIcon/><h3>No bikes match this search</h3><p>Try a different city, widen your budget or remove a few filters.</p><a href="/used-bikes">Browse all used bikes</a></div>}
                {allBikesArr.length>0&&Number(totalPage)>1&&<nav className={styles.pagination} aria-label="Listing pages"><Pagination count={totalPage} page={currentPage} renderItem={item=>item.page?<PaginationItem {...item} component="a" href={getPaginationHref(item.page)}/>:<PaginationItem {...item}/>}/><p>Page {currentPage} of {totalPage}</p></nav>}
            </section>
            {!hideSidebar&&<aside className={styles.sidebar}><div className={styles.adSlot}><span>Advertisement</span><AdSense lazy client="ca-pub-5167970563180610" slot="9214599249" adStyle={{minHeight:250}}/></div><MechaniLeft/><Side_brands/></aside>}
        </div>
        <Drawer anchor="left" open={showfilter} onClose={()=>setshowfilter(false)} PaperProps={{className:styles.filterDrawer,role:'dialog','aria-label':'Filter bikes'}}><div className={styles.drawerHeader}><strong>Refine your search</strong><IconButton aria-label="Close filters" onClick={()=>setshowfilter(false)}><CloseRounded/></IconButton></div><Filters {...filterProps}/></Drawer>
        <section className={styles.seo} aria-labelledby="used-bike-seo-heading">
            <h2 id="used-bike-seo-heading">{seoHeading}</h2><p>{seoIntro}</p>
            <div className={styles.seoColumns}>{seoSections.map(section=><div key={section.heading}><h3>{section.heading}</h3><p>{section.body}</p></div>)}</div>
            <div className={styles.relatedLinks} aria-label="Useful used bike links">{seoLinks.map(link=><a href={link.href} key={link.href}>{link.label}<ChevronRightRounded/></a>)}</div>
            {faqs.length>0&&<div className={styles.faq}><h2>Frequently asked questions</h2>{faqs.map(faq=><details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>}
        </section>
        {!hidePriceTable&&priceTableData.length>0&&<section className={styles.seo}><h2>{priceTableBrandName} bike prices in Pakistan</h2><table><thead><tr><th>Bike</th><th>Price</th></tr></thead><tbody>{priceTableData.map(ad=><tr key={ad.id}><td>{ad.title}</td><td>PKR {priceWithCommas(ad.price)}</td></tr>)}</tbody></table></section>}
        <div className={styles.bottomAd}><span>Advertisement</span><AdSense lazy client="ca-pub-5167970563180610" slot="9214599249" adStyle={{minHeight:100}}/></div>
        <BrowseUsedBike/>
        {isLoading&&<div className={styles.loading}><Loader isLoading={isLoading}/></div>}
    </main>;
}
