import {browseSlug} from '@/ebikeWeb/utils/usedBikeBrowse';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import { buildNewBikePath, buildNewBikeBrandPath } from '@/ebikeWeb/utils/newBikeUrl';
import type { MetadataRoute } from "next";
import Gconfig from "globalconfig";
import { BrandArr, CityArr, YearArr } from "@/ebikeWeb/constants/globalData";
import { filterVisibleBlogs } from "@/ebikeWeb/utils/blogVisibility";
import { buildBlogUrl, SITE_URL } from "./metadata-utils";

export const revalidate = 3600;
const SITEMAP_GENERATED_AT = new Date();

type Brand = {
  id?: number | string;
  brandName?: string;
  updatedAt?: string;
  createdAt?: string;
};

type City = {
  id?: number | string;
  city_name?: string;
  updatedAt?: string;
  createdAt?: string;
};

type Year = {
  id?: number | string;
  year?: string | number;
  updatedAt?: string;
  createdAt?: string;
};

type NewBike = {
  brandId?: number | string;
  bikeUrl?: string;
  title?: string;
  id?: number | string;
  updatedAt?: string;
  createdAt?: string;
  bike_brand?: {
    brandName?: string;
  };
  model?: {
    modelName?: string;
  };
};

type UsedBike = {
  id?: number | string;
  title?: string;
  updatedAt?: string;
  createdAt?: string;
  isApproved?: boolean;
  is_sold?: boolean;
};

type Blog = {
  id?: number | string;
  blogTitle?: string;
  slug?: string;
  isHidden?: boolean;
  updatedAt?: string;
  createdAt?: string;
  blog_category?: {
    name?: string;
  };
};

type Dealer = {
  id?: number | string;
  shop_name?: string;
  updatedAt?: string;
  createdAt?: string;
  is_approved?: boolean;
};

type Mechanic = {
  id?: number | string;
  shop_name?: string;
  updatedAt?: string;
  createdAt?: string;
  is_approved?: boolean;
};

function slugify(value?: string | number | null) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toLastModified(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed > SITEMAP_GENERATED_AT ? SITEMAP_GENERATED_AT : parsed;
}

function cleanSitemapRoutes(routes: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const seen = new Set<string>();

  return routes.filter((route) => {
    if (!route.url.startsWith(`${SITE_URL}/`) || seen.has(route.url)) {
      return false;
    }

    seen.add(route.url);
    return true;
  });
}

async function fetchJson<T>(endpoint: string, init?: RequestInit): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    let response: Response;
    try {
      response = await fetch(`${Gconfig.ebikeApi}${endpoint}`, {
        ...init, next: { revalidate },
        headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      });
    } catch (error) {
      if (attempt === 2) throw error;
      continue;
    }
    if (response.ok) return response.json();
    if (attempt === 2 || (response.status !== 429 && response.status < 500)) {
      throw new Error(`Failed to fetch ${endpoint}: ${response.status}`);
    }
  }
  throw new Error(`Failed to fetch ${endpoint}`);
}

async function loadNewBikeGroups(brands: Brand[]): Promise<NewBike[][]> {
  const groups: NewBike[][] = new Array(brands.length);
  let cursor = 0;
  // Avoid opening a request for every brand at once against the shared API.
  await Promise.all(Array.from({ length: Math.min(4, brands.length) }, async () => {
    while (cursor < brands.length) {
      const index = cursor++;
      const bikes = await fetchJson<NewBike[]>('new-bikes/get-new-bikes-by-brand/', {
        method: 'POST', body: JSON.stringify({ brand: brands[index].brandName }),
      });
      if (!Array.isArray(bikes)) throw new Error('Invalid sitemap model catalog');
      groups[index] = bikes;
    }
  }));
  return groups;
}

function buildStaticRoutes(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    // { url: `${SITE_URL}/home`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/used-bikes`, changeFrequency: "daily", priority: 0.98 },
    { url: `${SITE_URL}/used-bikes/sell-used-bike`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/new-bikes`, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE_URL}/new-bike-price`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/blog`, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/blog/news`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/bike-videos`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/dealers`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/mechanics`, changeFrequency: "weekly", priority: 0.8 },
    // { url: `${SITE_URL}/forum`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    // { url: `${SITE_URL}/threads`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    // { url: `${SITE_URL}/certified-bikes`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contact-us`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/mtmis-punjab`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/mtmis-sindh`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/mtmis-kpk`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/mtmis-islamabad`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/page/about-us/14`, changeFrequency: "monthly", priority: 0.4 },
    // { url: `${SITE_URL}/page/delete-my-data`, lastModified: now, changeFrequency: "yearly", priority: 0.2 }
  ];
}

function buildBrandRoutes(brands: Brand[]): MetadataRoute.Sitemap {
  return brands.flatMap((brand) => {
    const brandPath = buildNewBikeBrandPath(brand.brandName);
    if (!brandPath || !brand.id) {
      return [];
    }

    const lastModified = toLastModified(brand.updatedAt || brand.createdAt);

    return [
      {
        url: `${SITE_URL}${brandPath}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.8
      },
      {
        url: `${SITE_URL}/new-bike-price/${brand.id}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.75
      }
    ];
  });
}

function buildNewBikeRoutes(bikes: NewBike[]): MetadataRoute.Sitemap {
  return bikes.flatMap((bike) => {
    const path = buildNewBikePath(bike);

    if (!path) {
      return [];
    }

    return [
      {
        url: `${SITE_URL}${path}`,
        lastModified: toLastModified(bike.updatedAt || bike.createdAt),
        changeFrequency: "weekly",
        priority: 0.7
      }
    ];
  });
}

function buildBlogRoutes(blogs: Blog[]): MetadataRoute.Sitemap {
  return blogs.flatMap((blog) => {
    if (!blog?.id || !blog?.blogTitle || !blog?.blog_category?.name) {
      return [];
    }

    return [
      {
        url: buildBlogUrl(blog),
        lastModified: toLastModified(blog.updatedAt || blog.createdAt),
        changeFrequency: "weekly",
        priority: 0.7
      }
    ];
  });
}

function buildDealerRoutes(dealers: Dealer[]): MetadataRoute.Sitemap {
  return dealers.flatMap((dealer) => {
    if (!dealer?.id || !dealer?.shop_name || dealer?.is_approved === false) {
      return [];
    }

    return [
      {
        url: `${SITE_URL}/dealers/${slugify(dealer.shop_name)}/${dealer.id}`,
        lastModified: toLastModified(dealer.updatedAt || dealer.createdAt),
        changeFrequency: "weekly",
        priority: 0.65
      }
    ];
  });
}

function buildMechanicRoutes(mechanics: Mechanic[]): MetadataRoute.Sitemap {
  return mechanics.flatMap((mechanic) => {
    if (!mechanic?.id || !mechanic?.shop_name || mechanic?.is_approved === false) {
      return [];
    }

    return [
      {
        url: `${SITE_URL}/mechanics/${slugify(mechanic.shop_name)}/${mechanic.id}`,
        lastModified: toLastModified(mechanic.updatedAt || mechanic.createdAt),
        changeFrequency: "weekly",
        priority: 0.65
      }
    ];
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = buildStaticRoutes();
  let bikeFilterRoutes: MetadataRoute.Sitemap = [];

  try {
    // Include newly added brands as well as the bundled legacy brand list.
    const currentBrands = await fetchJson<Brand[]>('brand/get-brand');
    if (!Array.isArray(currentBrands)) throw new Error('Invalid sitemap brand catalog');
    const brands = currentBrands.filter((brand) => brand?.brandName);
    const [blogs, dealers, mechanics, browsePages, facets, currentCities, newBikeGroups] = await Promise.all([
      fetchJson<Blog[]>("blog/get-all-blog"),
      fetchJson<Dealer[]>("dealers/get-dealer"),
      fetchJson<Mechanic[]>("mechanic/get-mechanic"),
      fetchJson<any[]>('classified/browse-pages'),
      fetchJson<Record<string,any[]>>('classified/browse-facets'),
      fetchJson<City[]>('city/get-city'),
      loadNewBikeGroups(brands)
    ]);

    for(const [key,entries]of Object.entries(facets))for(const entry of entries){
      if(Number(entry.total)<3)continue;
      const city=currentCities.find(c=>String(c.id)===String(entry.cityId));
      const brand=brands.find(b=>String(b.id)===String(entry.brandId));
      const year=YearArr.find(y=>String(y.id)===String(entry.yearId));
      const path=key==='cityId'&&city?`/used-bikes/bike-by-city/${browseSlug(city.city_name)}/${city.id}`:key==='brandId'&&brand?`/used-bikes/bike-by-brand/${browseSlug(brand.brandName)}/${brand.id}`:key==='yearId'&&year?`/used-bikes/bike-by-year/${year.year}/${year.id}`:key==='cc'&&entry.cc?`/used-bikes/bike-by-cc/${entry.cc}/1`:'';
      if(path)bikeFilterRoutes.push({url:SITE_URL+path,changeFrequency:'daily'});
    }
    const collectionRoutes:MetadataRoute.Sitemap=browsePages.filter(p=>p.indexable).flatMap(p=>[
      {url:`${SITE_URL}/used-bikes/${p.slug}`,lastModified:toLastModified(p.updatedAt),changeFrequency:'daily' as const},
      ...(p.cities||[]).filter((c:any)=>c.total>=p.minAds).flatMap((c:any)=>{const city=currentCities.find(city=>String(city.id)===String(c.cityId));return city?[{url:`${SITE_URL}/used-bikes/${p.slug}/${browseSlug(city.city_name)}`,changeFrequency:'daily' as const}]:[];})
    ]);
    return cleanSitemapRoutes([
      ...staticRoutes,
      ...buildBrandRoutes(brands.filter((_, index) => newBikeGroups[index].length > 0)),
      ...bikeFilterRoutes,
      ...buildNewBikeRoutes(newBikeGroups.flat()),
      ...collectionRoutes,
      ...buildBlogRoutes(filterVisibleBlogs(Array.isArray(blogs) ? blogs : [])),
      ...Array.from(new Set(filterVisibleBlogs(Array.isArray(blogs) ? blogs : []).map(blog => slugify(blog.blog_category?.name)).filter(Boolean)))
        .map(category => ({ url: `${SITE_URL}/blog/${category}`, changeFrequency: 'weekly' as const })),
      ...buildDealerRoutes(Array.isArray(dealers) ? dealers : []),
      ...buildMechanicRoutes(Array.isArray(mechanics) ? mechanics : [])
    ]);
  } catch (error) {
    // A temporary API failure must not replace the full sitemap with a small,
    // successful response containing empty or noncanonical brand pages.
    throw error;
  }
}
