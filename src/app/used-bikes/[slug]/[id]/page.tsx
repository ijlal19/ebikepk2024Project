import {collectionMetadata,renderCollection,resolveBrowse,Search} from '../../collection-page';
import {getPublicUsedBikeListing} from '../../listing-data';
import { formatAttributeRows, powerTypeLabel } from '@/ebikeWeb/utils/usedBikeAttributes';
import * as React from 'react';
import UsedBikeCompDetail from "@/ebikeWeb/pageLayouts/used-bike/index"
import { Metadata } from 'next'
import { getCityFromId, getBrandFromId, getYearFromId } from "@/ebikeWeb/functions/globalFuntions"
import { notFound, permanentRedirect } from 'next/navigation';
import Gconfig from 'globalconfig';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import { BrandArr, CityArr, YearArr } from "@/ebikeWeb/constants/globalData"
import { resolveClassifiedShareImage, SITE_URL, slugify, stripHtml, trimText } from '@/app/metadata-utils';

type Props = {
    params: { slug: string, id: string }; searchParams?: Search
}

export const dynamic = "force-dynamic";

const getBikeDetail = React.cache(async (id: string) => {
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
    let response = await fetch(`${Gconfig.ebikeApi}classified/public-ad/${Number(id)}`, { cache: 'no-store' });
    let legacyBackend = false;
    if (response.status === 404) {
        const error = await response.json().catch(() => null);
        // The older Express backend uses this envelope for an unregistered route.
        // An actual missing/unapproved ad has a different response and stays 404.
        if (error?.error !== 'Not Found' || error?.message) notFound();
        legacyBackend = true;
        response = await fetch(`${Gconfig.ebikeApi}classified/get-classified-by-id-with-random-adds/${Number(id)}`, { cache: 'no-store' });
        if (response.status === 404) notFound();
    }
    if (!response.ok) throw new Error(`Failed to fetch used bike: ${response.status}`);
    const data = await response.json();
    if (legacyBackend && data?.add === null) notFound();
    // Do not turn an API outage/error payload into an indexable empty page.
    if (!data?.add) throw new Error('Used bike API returned no ad');
    if (String(data.add.id) !== String(Number(id))) throw new Error('Used bike API returned a different ID');
    if (legacyBackend && data.add.isApproved !== true) notFound();
    // Do not forward the legacy endpoint's unrelated ads/account relations.
    return { add: data.add, legacyBackend };
});

async function resolveBike(params: Props['params']) {
    const data = await getBikeDetail(params.id);
    const path = buildUsedBikePath(data.add);
    const requestedPath = `/used-bikes/${encodeURIComponent(params.slug)}/${encodeURIComponent(params.id)}`;
    if (requestedPath !== path) permanentRedirect(path);
    return data;
}

function getDetailSeo(product: any, params: Props["params"]) {
    const add = product?.add;
    const city = getCityFromId(add?.cityId, CityArr);
    const brand = getBrandFromId(add?.brandId, BrandArr);
    const year = getYearFromId(add?.yearId, YearArr);
    const cityName = add?.city?.city_name || (city && city?.length > 0 ? city[0].city_name : "");
    const brandName = add?.bike_brand?.brandName?.replaceAll("_", " ") || (brand && brand?.length > 0 ? brand[0].brandName?.replaceAll("_", " ") : "");
    const yearName = add?.year?.year || (year && year?.length > 0 ? year[0].year : "");
    const adTitle = add?.title || "Used Bike";
    const adId = add?.id || params.id;
    const title = `Used ${adTitle} Bike for sale in ${cityName || "Pakistan"} - ${adId} | ebike`;
    const fallbackDescription = [
        add?.title,
        brandName ? `${brandName} motorcycle` : "used motorcycle",
        yearName ? `${yearName} model` : "",
        add?.cc ? `${add.cc}cc` : "",
        cityName ? `available in ${cityName}` : "available in Pakistan",
        add?.price ? `for PKR ${add.price}` : ""
    ].filter(Boolean).join(", ");
    const description = trimText(add?.description || fallbackDescription, 165);
    const image = resolveClassifiedShareImage(add?.images);
    const url = `${SITE_URL}${buildUsedBikePath(add)}`;

    return {
        add,
        cityName,
        brandName,
        yearName,
        title,
        description,
        image,
        url,
    };
}

function buildUsedBikeDetailBreadcrumbItems(product: any, params: Props["params"]) {
    const { add, cityName, brandName, url, title } = getDetailSeo(product, params);
    const items = [
        {
            name: "Home",
            item: SITE_URL
        },
        {
            name: "Used Bikes",
            item: `${SITE_URL}/used-bikes`
        }
    ];

    if (cityName && add?.cityId) {
        items.push({
            name: `Bikes in ${cityName}`,
            item: `${SITE_URL}/used-bikes/bike-by-city/${slugify(cityName)}/${add.cityId}`
        });
    }

    if (brandName && cityName && add?.brandId && add?.cityId) {
        items.push({
            name: `${brandName} Bikes in ${cityName}`,
            item: `${SITE_URL}/used-bikes/${slugify(brandName)}-used-bikes-in-${slugify(cityName)}-city/${add.brandId}/${add.cityId}`
        });
    }

    items.push({
        name: add?.title || title,
        item: url
    });

    return items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.item
    }));
}

export async function generateMetadata({ params,searchParams={} }: Props): Promise<Metadata> {
    if(!/^\d+$/.test(params.id))return collectionMetadata(await resolveBrowse(params.slug,params.id,searchParams),searchParams);
    const product = await resolveBike(params)
    const { add, cityName, brandName, title, description, image, url } = getDetailSeo(product, params);

    return {
      title,
      description,
      keywords: [
        add?.title,
        brandName ? `${brandName} used bike` : "",
        cityName ? `used bikes in ${cityName}` : "used bikes in Pakistan",
        "second hand motorcycle",
        "used motorcycle for sale Pakistan"
      ].filter(Boolean) as string[],
      alternates: {
        canonical: url
      },
      robots: {
        index: add?.isApproved===true&&Array.isArray(add?.images)&&add.images.some(Boolean)&&!add?.is_sold&&(!add?.expiresAt||new Date(add.expiresAt).getTime()>Date.now()),
        follow: true,
        googleBot: {
          index: add?.isApproved===true&&Array.isArray(add?.images)&&add.images.some(Boolean)&&!add?.is_sold&&(!add?.expiresAt||new Date(add.expiresAt).getTime()>Date.now()),
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
      category: "automotive",
      openGraph: {
        title,
        description,
        url,
        siteName: "ebike.pk",
        type: "article",
        images: [
          {
            url: image,
            width: 1200,
            height: 630,
            alt: product?.add?.title || "Used Bike Ad"
          }
        ],
        locale: "en_PK",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image]
      }
    }
  }

function buildUsedBikeDetailJsonLd(product: any, params: Props["params"]) {
    const { add, cityName, brandName, yearName, title, description, image, url } = getDetailSeo(product, params);
    const price = Number(add?.price);

    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${url}#webpage`,
                url,
                name: add?.title || "Used Bike",
                description: stripHtml(description),
                inLanguage: "en-PK",
                isPartOf: {
                    "@id": `${SITE_URL}/#website`
                },
                primaryImageOfPage: {
                    "@type": "ImageObject",
                    url: image
                },
                about: {
                    "@type": "Motorcycle",
                    ...(powerTypeLabel(add) ? { fuelType: powerTypeLabel(add) } : {}),
                    name: add?.title || "Used bike classified ad",
                    description: [
                        brandName ? `${brandName} used motorcycle` : "Used motorcycle",
                        yearName ? `${yearName} model` : "",
                        add?.cc ? `${add.cc}cc` : "",
                        cityName ? `available in ${cityName}` : "available in Pakistan",
                        Number.isFinite(price) && price > 0 ? `asking price PKR ${price}` : ""
                    ].filter(Boolean).join(", "),
                    image,
                    additionalProperty: [
                        ...formatAttributeRows(add, CityArr).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
                        add?.id ? { "@type": "PropertyValue", name: "Classified ad ID", value: String(add.id) } : null,
                        yearName ? { "@type": "PropertyValue", name: "Model year", value: String(yearName) } : null,
                        add?.cc ? { "@type": "PropertyValue", name: "Engine capacity", value: `${add.cc}cc` } : null,
                        cityName ? { "@type": "PropertyValue", name: "City", value: cityName } : null,
                        brandName ? { "@type": "PropertyValue", name: "Brand", value: brandName } : null,
                        add?.sellerName ? { "@type": "PropertyValue", name: "Seller", value: add.sellerName } : null
                    ].filter(Boolean)
                }
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${url}#breadcrumb`,
                itemListElement: buildUsedBikeDetailBreadcrumbItems(product, params)
            }
        ]
    };
}


export default async function UsedBike({ params,searchParams={} }: Props) {
    if(!/^\d+$/.test(params.id))return renderCollection(await resolveBrowse(params.slug,params.id,searchParams),searchParams);
    const bikeDetail = await resolveBike(params)
    const ad=bikeDetail.add;
    // An older backend does not implement the new quality/exclusion filters.
    // Related ads are optional; their failure must not hide a valid primary ad.
    const related = bikeDetail.legacyBackend ? { data: [] } : await getPublicUsedBikeListing(1,{exclude_id:ad.id,...(ad.modelId?{modelId:ad.modelId}:ad.brandId?{brand_filter:[String(ad.brandId)]}:{}),...(ad.powerType?{powerType:ad.powerType}:{}),...(ad.vehicleType?{vehicleType:ad.vehicleType}:{})}).catch(() => ({ data: [] }));
    return (  
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildUsedBikeDetailJsonLd(bikeDetail, params)).replace(/</g, '\\u003c') }}
        />
        <UsedBikeCompDetail _bikeDetail={{ add: bikeDetail.add }} _relatedAds={related.data} />
      </>
    )
}
