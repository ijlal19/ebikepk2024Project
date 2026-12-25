"use client"
import { WriteModal, MoreReviewModal } from '@/ebikeWeb/sharedComponents/Review-popup';
import { Box, Button, Grid, Link, Typography, useMediaQuery } from '@mui/material';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { getdealerData, getnewBikeData, getnewBikedetailsData, getBikesBySpecificFilter, getMechanicByBrandId, getAllBlog } from '@/ebikeWeb/functions/globalFuntions';
import SwiperCarousels from '@/ebikeWeb/sharedComponents/swiperSlider';
import Loader from '@/ebikeWeb/sharedComponents/loader/loader';
import { cloudinaryLoader, priceWithCommas } from '@/genericFunctions/geneFunc';
import { isLoginUser } from "@/genericFunctions/geneFunc";
import { useParams, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import StarIcon from '@mui/icons-material/Star';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import styles from './index.module.scss';
import { Navigation, Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import FeatureSection from '@/ebikeWeb/pageLayouts/home/featureSection/index'
import ReviewSection from "@/ebikeWeb/sharedComponents/reviewSection/index"
import { CityArr, BrandArr, YearArr } from "@/ebikeWeb/constants/globalData";
import { getAllbikesDetail, getAllFeaturedBike, getBrandFromId, getCityFromId } from "@/ebikeWeb/functions/globalFuntions";
import { initialDealers, initialMechanics } from "./dummy_data"
import { List_Card } from '@/ebikeWeb/sharedComponents/NewSectionM/card';
import { Side_brands } from '@/ebikeWeb/sharedComponents/Letf-side-section/brand-section';
import AdSense from '@/ebikeWeb/sharedComponents/googleAdsense/adsense';

type NewBikeDetailsCompProps = {
  _responsedetails: any;
};


export default function NewBikeBrand({ _responsedetails }: NewBikeDetailsCompProps) {

  const [AllnewBikeDetailsArr, setAllnewBikeDetailsArr]: any = useState(_responsedetails || []);
  const [AllnewBikeCardArr, setAllnewBikeCardArr]: any = useState(_responsedetails?.[0]?.bikes || []);
  const [customer, setCustomer] = useState<any>('not_login');
  const [moreReviewArray, setmoreReviewArray] = useState();
  const [allDealerArr, setAllDelaerArr]: any = useState([]);
  const [writePopup, setWritePopup] = useState(false);
  const isMobile = useMediaQuery('(max-width:768px)');
  const [isLoading, setIsLoading] = useState(!_responsedetails?.[0]?.bike);
  const [morePopup, setMorePopup] = useState(false);
  const [similarBrandUsedBike, setSimilarBrandUsedBike] = useState([]);
  const [similarCCUsedBike, setSimilarCCUsedBike] = useState([]);
  const [relatedBlogs, setRelatedBlogs] = useState<any[]>([]);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null)
  const [allMechanicArr, setAllMechanicArr]: any = useState([]);
  const [isElectricBike, setIsElectricBike]: any = useState(Boolean(_responsedetails?.[0]?.bike?.focus_keyword?.toLowerCase().includes('electric-bike')));
  const router = useRouter()
  const params = useParams()

  const detailsId = params.slug3

  const currentBike = AllnewBikeDetailsArr?.[0]?.bike;
  const bikeFaqs = Array.isArray(currentBike?.new_bike_faqs) ? currentBike.new_bike_faqs : [];
  const bikeYoutubeUrls = Array.isArray(currentBike?.youtubeUrls) ? currentBike.youtubeUrls.filter((url: any) => typeof url === 'string' && url.trim()) : [];
  const bikeYoutubeEmbeds = bikeYoutubeUrls
    .map((url: string) => ({ url, embedUrl: embebedYoutubeVideoId(url) }))
    .filter((video: any) => video.embedUrl);

  useEffect(() => {
    fetchNewBikeInfo()
    let _isLoginUser = isLoginUser()
    if (_isLoginUser?.login) {
      setCustomer(_isLoginUser.info)
    }
    else {
      setCustomer("not_login")
    }
  }, [])

  async function fetchNewBikeInfo() {

    console.log('_responsedetails', _responsedetails)

    let responsedetails: any = null
    if (_responsedetails?.length > 0) {
      responsedetails = _responsedetails
    }
    else {
      responsedetails = await getnewBikedetailsData(detailsId)
    }

    if (responsedetails.length > 0) {

      if (responsedetails[0]?.bike?.description) {
        responsedetails[0].bike.description = responsedetails[0].bike.description.toString().replace('<p data-f-id="pbf" style="text-align: center; font-size: 14px; margin-top: 30px; opacity: 0.65; font-family: sans-serif;">Powered by <a href="https://www.froala.com/wysiwyg-editor?pb=1" title="Froala Editor">Froala Editor</a></p>', '');
      }

      if (responsedetails[0]?.bike?.focus_keyword?.toLowerCase().includes('electric-bike')) {
        setIsElectricBike(true)
      } else {
        setIsElectricBike(false)
      }

      if (responsedetails[0]?.bike?.images) {
        let imgArr = responsedetails[0]?.bike?.images
        let totalRequiredImageCount = 4 - imgArr?.length
        if (totalRequiredImageCount > 0) {
          [...Array(totalRequiredImageCount)].map((val: any) => {
            if (responsedetails[0]?.bike?.images?.length > 0) {
              imgArr.push(responsedetails[0]?.bike?.images[0])
            }
          })
        }
        responsedetails[0].bike.images = imgArr
      }

      if (responsedetails[0]?.bike?.brandId) {
        let brand = getBrandFromId(responsedetails[0]?.bike?.brandId, BrandArr)
        responsedetails[0].bike.brandName = brand?.length > 0 ? brand[0].brandName : "Similar Brand"
      }

      let CC = 0
      let displacment = responsedetails[0]?.bike?.displacement
      // debugger
      // Number(responsedetails[0]?.bike?.displacement.split(',')[0]) ? Number(responsedetails[0]?.bike?.displacement.split(',')[0]) : 0
      if (responsedetails[0]?.bike?.displacement?.indexOf(',') > -1) {
        CC = displacment.split(',')[1] ? displacment?.split(',')[1] : 0;
        // responsedetails[0].bike.displacement = responsedetails[0]?.bike?.displacement?.split(',')[0]
      }

      responsedetails[0].bike.bikeCC = CC

      setmoreReviewArray(responsedetails[0]?.bike?.newbike_comments)

      setAllnewBikeDetailsArr(responsedetails)
      setAllnewBikeCardArr(responsedetails[0].bikes)
      setIsLoading(false)

      fetchSimilarBrandUsedBike(responsedetails[0]?.bike?.brandId)
      fetchSimilarBrandDealerInfo(responsedetails[0]?.bike?.brandId)
      fetchSimilarBrandMechanicInfo(responsedetails[0]?.bike?.brandId)
      fetchRelatedBlogs(responsedetails[0]?.bike?.blogIds)

      // console.log('CCCCCC', CC)
      if (Number(CC) > 0) {
        fetchSimilarCCUsedBike(CC)
      } else {
        setSimilarCCUsedBike([])
      }

      setTimeout(() => {
        window.scrollTo(0, 0)
      }, 1000);
    }

  }

  function getRelatedBlogIds(blogIds: any) {
    if (!blogIds) {
      return [];
    }

    if (Array.isArray(blogIds)) {
      return blogIds.map((id: any) => Number(id)).filter((id: number) => Number.isInteger(id) && id > 0);
    }

    return blogIds
      .toString()
      .split(',')
      .map((id: string) => Number(id.trim()))
      .filter((id: number) => Number.isInteger(id) && id > 0);
  }

  function getBlogDetailUrl(blog: any) {
    const title = blog?.blogUrl || blog?.blogTitle || '';
    const lowerTitle = title.toString().toLowerCase().replaceAll(' ', '-').replace(/[^\w-]+/g, '');
    const category = blog?.blog_category?.name?.toLowerCase() || 'news';

    return `/blog/${category}/${lowerTitle}/${blog?.id}`;
  }

  function stripHtml(value: string) {
    return value ? value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  }

  async function fetchRelatedBlogs(blogIds: any) {
    const ids = getRelatedBlogIds(blogIds);

    if (ids.length === 0) {
      setRelatedBlogs([]);
      return;
    }

    const blogs = await getAllBlog();

    if (!Array.isArray(blogs)) {
      setRelatedBlogs([]);
      return;
    }

    setRelatedBlogs(blogs.filter((blog: any) => ids.includes(Number(blog?.id))));
  }

  async function fetchSimilarBrandUsedBike(brandId: any) {
    let res = await getBikesBySpecificFilter('brand', brandId, 0)
    setSimilarBrandUsedBike(res)
    console.log('res ===========================>', res)
  }

  async function fetchSimilarCCUsedBike(cc: any) {
    let res = await getBikesBySpecificFilter('cc', cc, 0)
    setSimilarCCUsedBike(res)
    console.log('res ===========================> fetchSimilarCCUsedBike', res)
  }

  async function fetchSimilarBrandMechanicInfo(brandId: any) {
    let arr = []
    arr.push(brandId)
    let mechanicDataRes = await getMechanicByBrandId(arr)
    if (mechanicDataRes.length > 0) {
      if (mechanicDataRes.length > 4) {
        setAllMechanicArr(mechanicDataRes?.slice(0, 4))
      }
      else {
        setAllMechanicArr(mechanicDataRes)
      }
    }
    else {
      setAllMechanicArr(initialMechanics)
    }
  }

  async function fetchSimilarBrandDealerInfo(brandId: any) {
    let DealerDataRes = await getdealerData(brandId)
    if (DealerDataRes?.dealers?.length > 0) {
      setAllDelaerArr(DealerDataRes.dealers)
    }
    else {
      setAllDelaerArr(initialDealers)
    }
  }

  const writeopen = () => {
    if (!customer || customer == "not_login" || customer?.id == undefined) {
      alert('You must be logged in to submit a review.')
      return
    }
    else {
      setWritePopup(true)
    }
  }

  const writeclose = () => {
    setWritePopup(false)
  }
  const moreOpen = () => {
    setMorePopup(true)
  }
  const moreClose = () => {
    setMorePopup(false)
  }

  const writepopupData = {
    Open: writePopup,
    uid: customer?.id,
    bikeId: detailsId,
    close: () => setWritePopup(false)
  }

  const morepopupData = {
    OpenMore: morePopup,
    data: moreReviewArray ? moreReviewArray : null
  }

  function embebedYoutubeVideoId(videoURL: string) {
    let videoId = "";

    // youtu.be short url
    if (videoURL.includes("youtu.be/")) {
      videoId = videoURL.split("youtu.be/")[1].split("?")[0];
    }

    // youtube watch url
    else if (videoURL.includes("watch?v=")) {
      videoId = videoURL.split("watch?v=")[1].split("&")[0];
    }

    // already embed url
    else if (videoURL.includes("youtube.com/embed/")) {
      videoId = videoURL.split("embed/")[1].split("?")[0];
    }

    return videoId
      ? `https://www.youtube.com/embed/${videoId}`
      : "";
  }

  return (
    <>
      {
        !isLoading ?
          <>
            <Box className={styles.newbike_detail_main}>
              {
                AllnewBikeDetailsArr.map((e: any, i: any) => {
                  return (
                    <>
                      <Grid key={i} container className={styles.bikre_review_grid}>

                        <Grid item xs={isMobile ? 12 : 8.9} className={styles.bike_image_box}>

                          <Box>

                            <Typography component="h1" className={styles.title}>{e?.bike?.title}</Typography>

                            <Swiper
                              onSwiper={setThumbsSwiper}
                              direction="horizontal"
                              spaceBetween={10}
                              slidesPerView={4}
                              freeMode={true}
                              watchSlidesProgress={true}
                              modules={[Thumbs]}
                              className="w-20 h-[400px] thumbSwiper"
                            >
                              {e?.bike?.images?.map((img: any, index: any) => (
                                <SwiperSlide key={index}>
                                  <img src={cloudinaryLoader(img, 160, 'auto')} alt={`thumb-${index}`} className="cursor-pointer object-cover" />
                                </SwiperSlide>
                              ))}
                            </Swiper>

                            <Swiper
                              modules={[Navigation, Autoplay, Thumbs]}
                              className={styles.swiper}
                              loop={true}
                              slidesPerView={1}
                              thumbs={{ swiper: thumbsSwiper }}
                              simulateTouch={true}
                            >
                              {e?.bike?.images && e?.bike?.images?.length > 0 && e?.bike?.images?.map((item: any, index: any) => (
                                <SwiperSlide key={index}>
                                  <Box className={styles.bike_image}>
                                    <img src={cloudinaryLoader(item, 1000, 'auto')} alt={e?.bike?.title} className={styles.image} />
                                  </Box>
                                </SwiperSlide>
                              ))}
                            </Swiper>

                          </Box>

                          {/* BIKE REVIEW BOX */}
                          <Box className={styles.bike_review_box} sx={{ display: isMobile ? 'none' : 'flex' }}>
                            {
                              e?.bike?.price ?
                                <Box className={styles.price_box}>
                                  <Box className={styles.price}>
                                    Rs: {priceWithCommas(e?.bike?.price)}
                                  </Box>
                                </Box>
                                : ""
                            }
                            <Button className={styles.view_detail_btn} disableRipple onClick={() => { writeopen() }}> Write Your Review</Button>
                            <WriteModal props={writepopupData} closeFunction={writeclose} />
                          </Box>

                          {/* BIKE INFORMATION BOX */}
                          <Box className={styles.bike_information_grid1}>
                            {e?.bike?.description && <section className={styles.overviewCard} aria-label="Bike overview">
                              <div className={styles.overviewHeader}>
                                <ArticleOutlinedIcon />
                                <h2>Bike Overview</h2>
                              </div>
                            <Typography
                              component="div"
                              className={styles.desc}
                              dangerouslySetInnerHTML={{ __html: e?.bike?.description }}
                            />
                            </section>}

                            <Box className={styles.information_table}>
                              <Grid container>
                                <Grid item xs={isMobile ? 12 : 6}>
                                  <table className={styles.table}>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Headlight" : "Frame"}</td>
                                      <td className={styles.column}>{e?.bike?.frame ? e.bike.frame : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Battery Type" : "Displacement"} </td>
                                      <td className={styles.column}>{e?.bike?.displacement ? e.bike?.displacement?.split(',')[0] : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Type" : "Dimension"} </td>
                                      <td className={styles.column}>{e?.bike?.dimention ? e.bike.dimention : "-"}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Charge Time" : "Tyre Front"} </td>
                                      <td className={styles.column}>{e?.bike?.tyreFront ? e.bike.tyreFront : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Wheel" : "Clutch"}</td>
                                      <td className={styles.column}>{e?.bike?.clutch ? e.bike.clutch : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Tyre Size" : "Dry Weight"} </td>
                                      <td className={styles.column}>{e?.bike?.dryWeight ? e.bike.dryWeight : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Speed" : "Starting"} </td>
                                      <td className={styles.column}>{e?.bike?.starting ? e.bike.starting : '-'}</td>
                                    </tr>
                                    {isElectricBike ? <tr className={styles.tr} >
                                      <td className={styles.column}>{isElectricBike ? "Battery" : "Motor"} </td>
                                      <td className={styles.column}>{e?.bike?.boreAndStroke ? e.bike.boreAndStroke : '-'}</td>
                                    </tr> : ""}
                                  </table>
                                </Grid>

                                <Grid item xs={isMobile ? 12 : 6}>

                                  <table className={styles.table}>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Speed" : "Starting"}</td>
                                      <td className={styles.column}>{e?.bike?.starting ? e.bike.starting : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Seat Length" : "Engine"}</td>
                                      <td className={styles.column}>{e?.bike?.engine ? e.bike.engine.slice(0, 15) : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Range Per Charge" : "Petrol Capacity"} </td>
                                      <td className={styles.column}>{e?.bike?.petrolCapacity ? e.bike.petrolCapacity : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Brake (Front/Rear)" : "Tyre Rear"} </td>
                                      <td className={styles.column}>{e?.bike?.tyreBack ? e.bike.tyreBack : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Frame" : "Compression Ratio"} </td>
                                      <td className={styles.column}>{e?.bike?.compressionRatio ? e.bike.compressionRatio : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}>{isElectricBike ? "Motor" : "Ground Clearance"}</td>
                                      <td className={styles.column}>{e?.bike?.groundClearance ? e.bike.groundClearance : '-'}</td>
                                    </tr>
                                    <tr className={styles.tr}>
                                      <td className={styles.column}> {isElectricBike ? "Shock Absorption" : "Transmission"} </td>
                                      <td className={styles.column}>{e?.bike?.transmission ? e.bike.transmission : '-'}</td>
                                    </tr>
                                  </table>
                                </Grid>
                              </Grid>
                            </Box>
                          </Box>
                          {/* BIKE YOUTUBE VIDEO */}
                          {
                            e?.bike?.videoUrl ?
                              < Box className={styles.bike_video_box}>
                                <Box className={styles.bike_video}>
                                  <iframe
                                    src={embebedYoutubeVideoId(e?.bike?.videoUrl)}
                                    title="YouTube video player"
                                    className={styles.bike_video}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  ></iframe>
                                </Box>
                              </Box> : ""
                          }

                        </Grid>

                        <Grid item xs={isMobile ? 0 : 3} className={styles.all_adds_review_box} sx={{ display: isMobile ? 'none' : 'flex' }}>

                          <Box className={styles.bike_review_box} sx={{ display: isMobile ? 'none' : 'flex' }}>

                            {
                              e?.bike?.price ?
                                <Box className={styles.price_box}>
                                  <Box className={styles.price}>
                                    Rs: {priceWithCommas(e?.bike?.price)}
                                  </Box>
                                </Box>
                                : ""
                            }
                            <MoreReviewModal props={morepopupData} closeFunctionmore={moreClose} />
                            <Button className={styles.view_detail_btn} disableRipple onClick={() => { writeopen() }}> Write Your Review</Button>
                            <WriteModal props={writepopupData} closeFunction={writeclose} />
                          </Box>

                          {e?.bike?.videoUrl ? (
                            <Box className={styles.sidebarAdBox}>
                              <AdSense
                                client="ca-pub-5167970563180610"
                                slot="9214599249"
                              />
                            </Box>
                          ) : null}

                          <Box className={styles.dealers_box} sx={{ display: isMobile ? 'none' : 'flex' }}>
                            {
                              allDealerArr.length > 0 ?
                                <> <Typography className={styles.heading}>Related Dealers</Typography>
                                  <Box className={styles.Dealers_card}>
                                    {
                                      allDealerArr?.map((e: any, i: any) => {
                                        return (
                                          <Box className={styles.card_main} key={i}>
                                            <img src={cloudinaryLoader(e?.bike_brand?.logoUrl, 400, 'auto')} alt='' className={styles.card_image} />
                                            <Box className={styles.card_text}>
                                              <Typography className={styles.card_title}>{e?.shop_name}</Typography>
                                              <Typography className={styles.card_location}>{e?.city?.city_name}</Typography>
                                            </Box>
                                          </Box>
                                        )
                                      })
                                    }

                                    <Button className={styles.view_detail_btn}
                                      onClick={() => {
                                        allDealerArr?.length > 0 ?
                                          router.push(`/dealers?brand=${allDealerArr[0]?.brand_id}`)
                                          :
                                          router.push(`/dealers`)
                                      }}>
                                      <Link href={allDealerArr.length > 0 ? `/dealers?brand=${allDealerArr[0]?.brand_id}` : '/dealers'} className={styles.Link_tag}>
                                        More Dealers <KeyboardArrowRightIcon />
                                      </Link>
                                    </Button>

                                  </Box> </> : ''
                            }
                          </Box>

                          <Box className={styles.sidebarAdBox}>
                            <AdSense
                              client="ca-pub-5167970563180610"
                              slot="9214599249"
                            />
                          </Box>

                          <Box className={styles.dealers_box} sx={{ display: isMobile ? 'none' : 'flex' }}>
                            {
                              allMechanicArr.length > 0 ?
                                <> <Typography className={styles.heading}>Related Mechanics </Typography>
                                  <Box className={styles.Dealers_card}>
                                    {
                                      allMechanicArr?.map((e: any, i: any) => {
                                        return (
                                          <Box className={styles.card_main} key={i}>
                                            <img src={cloudinaryLoader(e?.bike_brand?.logoUrl, 400, 'auto')} alt='' className={styles.card_image} />
                                            <Box className={styles.card_text}>
                                              <Typography className={styles.card_title}>{e?.shop_name}</Typography>
                                              <Typography className={styles.card_location}>{e?.city?.city_name}</Typography>
                                            </Box>
                                          </Box>
                                        )
                                      })
                                    }
                                    <Button className={styles.view_detail_btn}
                                      onClick={() => {
                                        allMechanicArr?.length > 0 ?
                                          router.push(`/mechanics?brand=${allMechanicArr[0]?.brand_id}`)
                                          :
                                          router.push(`/mechanics`)
                                      }}>
                                      <Link href={allMechanicArr.length > 0 ? `/mechanics?brand=${allMechanicArr[0]?.brand_id}` : '/mechanics'} className={styles.Link_tag}>
                                        More Mechanics <KeyboardArrowRightIcon />
                                      </Link>
                                    </Button>
                                    {/* <Button className={styles.view_detail_btn} onClick={() => { router.push('/dealers') }}><Link href="/mechanics" className={styles.Link_tag}>More Mechanics <KeyboardArrowRightIcon /></Link></Button> */}
                                  </Box> </> : ''
                            }
                          </Box>

                          {e?.bike?.videoUrl &&
                            <Side_brands />}
                          {/* <List_Card /> */}
                        </Grid>
                      </Grid >
                    </>)
                })}
            </Box>

            <div className={styles.reviewTopAd}>
              <AdSense
                client="ca-pub-5167970563180610"
                slot="9214599249"
              />
            </div>

            {(bikeFaqs.length > 0 || relatedBlogs.length > 0 || bikeYoutubeEmbeds.length > 0) ? (
              <Box className={styles.extraContentSection}>
                {bikeFaqs.length > 0 ? (
                  <Box className={styles.extraCard}>
                    <Typography className={styles.extraSectionTitle}>FAQs</Typography>
                    <Box className={styles.faqCardList}>
                      {bikeFaqs.map((faq: any, index: number) => (
                        <Box key={faq?.id || index} className={styles.faqCard}>
                          <Typography className={styles.faqQuestion}>{faq?.question}</Typography>
                          <Typography className={styles.faqAnswer}>{faq?.answer}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ) : null}

                {relatedBlogs.length > 0 ? (
                  <Box className={styles.extraCard}>
                    <Typography className={styles.extraSectionTitle}>Related Blogs</Typography>
                    <Box className={styles.relatedBlogGrid}>
                      {relatedBlogs.map((blog: any) => {
                        const blogExcerpt = stripHtml(blog?.blogtext || blog?.bloghtml || '');

                        return (
                          <Box key={blog?.id} className={styles.relatedBlogCard} onClick={() => router.push(getBlogDetailUrl(blog))}>
                            {blog?.featuredImage ? (
                              <img src={cloudinaryLoader(blog.featuredImage, 600, 'auto')} alt={blog?.blogTitle || 'Related blog'} className={styles.relatedBlogImage} />
                            ) : null}
                            <Box className={styles.relatedBlogBody}>
                              <Typography className={styles.relatedBlogTitle}>{blog?.blogTitle}</Typography>
                              <Typography className={styles.relatedBlogText}>
                                {blogExcerpt.slice(0, 130)}
                                {blogExcerpt.length > 130 ? '...' : ''}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                ) : null}

                {bikeYoutubeEmbeds.length > 0 ? (
                  <Box className={styles.extraCard}>
                    <Typography className={styles.extraSectionTitle}>YouTube Videos</Typography>
                    <Box className={styles.youtubeGrid}>
                      {bikeYoutubeEmbeds.map((video: any, index: number) => (
                        <Box key={`${video.url}-${index}`} className={styles.youtubeCard}>
                          <iframe
                            src={video.embedUrl}
                            title={`YouTube video ${index + 1}`}
                            className={styles.youtubeFrame}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          ></iframe>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ) : null}
              </Box>
            ) : null}

            <div className={styles.review_section_newbikes}>
              <ReviewSection orignal_review={AllnewBikeDetailsArr[0]?.bike?.newbike_comments?.length > 0 ? AllnewBikeDetailsArr[0]?.bike?.newbike_comments : []} />
            </div>

            <div className={styles.feature_section_newbikes}>
              <FeatureSection />
            </div>

            {AllnewBikeCardArr && AllnewBikeCardArr.length > 0 ?
              <>
                <Box className={styles.other_card}>
                  <Typography className={styles.other_card_title}> {AllnewBikeDetailsArr?.length > 0 ? AllnewBikeDetailsArr[0]?.bike?.brandName : "Similar Brand"} New Bikes </Typography>
                  <SwiperCarousels sliderName='bikesSectionSwiper1' sliderData={AllnewBikeCardArr} from='newBikeComp' currentpage='new_bike' onBtnClick={() => { }} />
                </Box>
              </>
              : ""
            }

            <div style={{ marginTop: "20px" }}>
              {similarBrandUsedBike && similarBrandUsedBike.length > 0 ?
                <>
                  <Box className={styles.other_card}>
                    <Typography className={styles.other_card_title}> {AllnewBikeDetailsArr?.length > 0 ? AllnewBikeDetailsArr[0]?.bike?.brandName : "Similar Brand"} Used Bikes </Typography>
                    <SwiperCarousels sliderName='bikeSectionSwiperUsedBikde' sliderData={similarBrandUsedBike} from='newBikeComp' currentpage="used_bike" onBtnClick={() => { }} />
                  </Box>
                </>
                : ""
              }
            </div>

            <div style={{ marginTop: "20px" }}>
              {similarCCUsedBike && similarCCUsedBike.length > 0 ?
                <>
                  <Box className={styles.other_card}>
                    <Typography className={styles.other_card_title}> {AllnewBikeDetailsArr?.length > 0 ? AllnewBikeDetailsArr[0]?.bike?.brandName : "Similar Brand"} {AllnewBikeDetailsArr[0]?.bike?.bikeCC} CC Used Bikes </Typography>
                    <SwiperCarousels sliderName='bikeSectionSwiperUsedBikde' sliderData={similarCCUsedBike} from='newBikeComp' currentpage="used_bike" onBtnClick={() => { }} />
                  </Box>
                </>
                : ""
              }
            </div>

          </> :
          <div className={styles.load_main}>
            <div className={styles.load_div}>
              <Loader isLoading={isLoading} />
            </div>
          </div>
      }
    </>
  );
}
