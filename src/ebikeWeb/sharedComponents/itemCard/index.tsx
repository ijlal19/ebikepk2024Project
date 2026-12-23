'use client'
import {formatUsedBikeLastUpdate} from '@/ebikeWeb/utils/usedBikeDate';
import { powerTypeLabel } from '@/ebikeWeb/utils/usedBikeAttributes';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import { buildNewBikePath } from '@/ebikeWeb/utils/newBikeUrl';
import { getFavouriteAds, GetFavouriteObject, isLoginUser, priceWithCommas, cloudinaryLoader, formatUsedBikeListTitle } from '@/genericFunctions/geneFunc';
import { useParams, usePathname } from 'next/navigation';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Box, Button, Grid, Link } from '@mui/material';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CardMedia from '@mui/material/CardMedia';
import { useEffect, useState } from 'react';
import styles from './index.module.scss';
import watermarkStyles from '@/ebikeWeb/sharedComponents/used-bike-watermark.module.scss';
import Card from '@mui/material/Card';

let SelectedADD: any = []
const usedBikePlaceholderImage = 'https://res.cloudinary.com/dtroqldun/image/upload/c_scale,f_auto,h_200,q_auto,w_auto,dpr_auto/v1549082792/ebike-graphics/placeholders/used_bike_default_pic.png';

export default function NewUsedBikesCard(props: any) {
    const [isUsedBikePage, setIsUsedBikePage] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [IsLogin, setIsLogin] = useState<any>('not_login');
    const [FavouriteData, setFavouriteData] = useState<any>([]);
    const [isFeatureTagShow, setIsFeaturedTagShow] = useState(false)

    useEffect(() => {
        if (window.location.pathname.indexOf('used-bikes') !== -1) {
            setIsFeaturedTagShow(true)
            setIsUsedBikePage(true)
            let _isLoginUser = isLoginUser()
            if (_isLoginUser?.login) {
                setIsLogin(_isLoginUser.info)
                fetchFavouriteAds(_isLoginUser?.info?.id)
            }
            else {
                setIsLogin("not_login")
            }
        }
        else {
            setIsFeaturedTagShow(false)
            setIsUsedBikePage(false)
        }
    }, [])

    const fetchFavouriteAds = async (uid: any) => {
        setIsLoading(true)
        const res = await getFavouriteAds(uid)
        if (res) {
            setFavouriteData(res)
            SelectedADD = res?.data?.favouriteArr?.usedBikeIds?.length > 0 ? res.data.favouriteArr.usedBikeIds : []
        }

        setIsLoading(false)
    }

    let imgUrl = ''

    if (props?.data?.img_url) {
        imgUrl = props.data.img_url
    }
    else if (props?.data?.images && props.data?.images?.length > 0) {
        imgUrl = props.data?.images[0]
    }

    function getBikeUrl(bike: any) {

        if (props.currentpage === 'new_bike') {
            return buildNewBikePath(bike) || '/new-bikes';
        }
        else if (props.currentpage === 'trending_bike') {
            return buildNewBikePath(bike) || bike?.url || '/new-bikes';
        }
        else if (props.currentpage === 'featured_bike') {
            return buildUsedBikePath(bike);
        }

        else if (props.currentpage === 'used_bike') {
            return buildUsedBikePath(bike);
        }

        else {
            return '#';
        }

    }

    const isUsedBikeImage = props.currentpage === 'used_bike' || props.currentpage === 'featured_bike' || props.from === 'usedBikeComp' || props.from === 'myAdsComp';

    let bike = props.data
    const hasLocation = !!bike?.location
    const bikePrice = Number(bike?.price)
    const priceLabel = Number.isFinite(bikePrice) && bikePrice > 0 ? `PKR: ${priceWithCommas(bikePrice)}` : 'Call for price'
    const imageAlt = `${bike?.title || 'Used bike for sale'}${bike?.location ? ` in ${bike.location}` : ''}`
    const isFeaturedBike = bike?.isFeatured || bike?.is_featured;

    const AddFavourite = async (id: any) => {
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
                // window.location.reload()
            }
        }
    }

    return (
        <>
                <Card className={styles.itemCard}>
                    {(powerTypeLabel(props.data) || props.data?.modelName) && <p style={{margin:'6px 10px',fontSize:13}}>{powerTypeLabel(props.data)}{props.data?.modelName ? ` · ${props.data.modelName}` : ''}</p>}
                    {(props.currentpage === 'featured_bike' || (props.currentpage === 'used_bike' && isFeaturedBike)) ?
                        (isFeatureTagShow ?
                            <span className={styles.featured_tag}>FEATURED</span> : "")
                        : ""}
                    {
                        props.from == "usedBikeComp" ?
                            <div className={`${styles.card_img_wrapper} ${watermarkStyles.image}`}>
                                <CardMedia
                                    component="img"
                                    alt={imageAlt}
                                    height="230"
                                    loading={props.imagePriority === true ? "eager" : "lazy"}
                                    fetchPriority={props.imagePriority === true ? "high" : "auto"}
                                    decoding="async"
                                    image={
                                        imgUrl
                                            ? cloudinaryLoader(imgUrl, 400, "auto")
                                            : 'https://res.cloudinary.com/dtroqldun/image/upload/c_scale,f_auto,h_200,q_auto,w_auto,dpr_auto/v1549082792/ebike-graphics/placeholders/used_bike_default_pic.png'
                                    }
                                    className={`${styles.card_img} ${props.from == "newBikeComp" ? styles.card_img_dynamic_height : ""}`}
                                    onError={(event: any) => {
                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src = usedBikePlaceholderImage;
                                    }}
                                />
                                {
                                    isUsedBikePage ?
                                        <div className={styles.overlay_text}>
                                            <Box className={styles.icon_box} onClick={() => AddFavourite(props.data?.id)}>
                                                <FavoriteIcon className={styles.icon} sx={{ color: FavouriteData?.data?.favouriteArr?.usedBikeIds?.includes(props.data?.id) ? '#1976d2' : 'white' }} />
                                            </Box>
                                            {
                                                props.data.is_sold ?
                                                    <div className={styles.soldout}>Sold Out</div> : ""
                                            }
                                        </div> :
                                        ""
                                }

                            </div>
                            :
                            <div className={isUsedBikeImage ? watermarkStyles.image : undefined}>
                            <CardMedia
                                component="img"
                                alt={imageAlt}
                                height="230"
                                image={imgUrl ? cloudinaryLoader(imgUrl , 400 , 'auto') : 'https://res.cloudinary.com/dtroqldun/image/upload/c_scale,f_auto,h_200,q_auto,w_auto,dpr_auto/v1549082792/ebike-graphics/placeholders/used_bike_default_pic.png'}
                                className={`${styles.card_img} ${props.from == "newBikeComp" ? styles.card_img_dynamic_height : ""}`}
                                onError={(event: any) => {
                                    event.currentTarget.onerror = null;
                                    event.currentTarget.src = usedBikePlaceholderImage;
                                }}
                            />
                            </div>
                    }
                    <CardContent className={styles.card_info}>

                        <Typography className={styles.card_title}>
                            {props.currentpage === 'used_bike' || props.currentpage === 'featured_bike' ? formatUsedBikeListTitle(bike.title) : bike.title}
                        </Typography>
                        {props.currentpage === 'featured_bike' ?
                            (isFeatureTagShow ?
                                <Typography className={styles.card_price} sx={{ color: '#1976d2' }}>
                                    {priceLabel}
                                </Typography>
                                : "")
                            : <Typography className={styles.card_price} sx={{ color: 'black' }}>
                                {priceLabel}
                            </Typography>}

                        {isUsedBikeImage&&<Typography className={styles.card_location}>Last update: {formatUsedBikeLastUpdate(bike?.updatedAt)}</Typography>}
                        {props.from == "usedBikeComp" ?

                            <Typography className={styles.card_location}>
                                {hasLocation ? bike.location : ''}{hasLocation ? ' | ' : ''}<span style={{ display: 'inline-flex', alignItems: 'center', columnGap: '2px' }}>{bike?.views_count ?? 0} <VisibilityOutlinedIcon sx={{ fontSize: '14px' }} /></span>
                            </Typography>

                            : ""}

                        {props.from != "myAdsComp" ?

                            <Link href={getBikeUrl(bike)} sx={{ textDecoration: 'none' }}>
                                <Button className={styles.view_detail_btn}>
                                    View Detail
                                </Button>
                            </Link>

                            : ""}

                        {props.from == "myAdsComp" && bike.is_sold == false ?
                            <Button className={styles.view_detail_btn} onClick={() => { props.onBtnClick(bike) }}>
                                Mark as Sold</Button>
                            : ""}

                    </CardContent>
                </Card>
        </>
    )
}
