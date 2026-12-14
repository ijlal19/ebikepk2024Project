import { buildNewBikePath } from '@/ebikeWeb/utils/newBikeUrl';
import type { MetadataRoute } from "next";
import Gconfig from "globalconfig";
import { BrandArr, CityArr, YearArr } from "@/ebikeWeb/constants/globalData";
import { filterVisibleBlogs } from "@/ebikeWeb/utils/blogVisibility";
import { buildBlogUrl, SITE_URL } from "./metadata-utils";

export const revalidate = 3600;
const USED_BIKE_SITEMAP_LIMIT = 500;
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
  const response = await fetch(`${Gconfig.ebikeApi}${endpoint}`, {
    ...init,
    next: { revalidate },
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {})
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}: ${response.status}`);
  }

  return response.json();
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
    const brandName = slugify(brand.brandName);
    if (!brandName || !brand.id) {
      return [];
    }

    const lastModified = toLastModified(brand.updatedAt || brand.createdAt);

    return [
      {
        url: `${SITE_URL}/new-bikes/${brandName}`,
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

function buildBikeFilterRoutes(brands: Brand[], years: Year[], cities: City[]): MetadataRoute.Sitemap {
  const now = new Date();
  const currentYear = now.getFullYear();
  const recentYears = years
    .filter((year) => {
      const numericYear = Number(year?.year);
      return Number.isInteger(numericYear) && numericYear >= currentYear - 10 && numericYear <= currentYear;
    })
    .sort((a, b) => Number(b.year) - Number(a.year));
  const priorityCities = cities.slice(0, 25);

  return brands.flatMap((brand) => {
    const brandName = slugify(brand.brandName);
    if (!brandName) {
      return [];
    }

    return recentYears.flatMap((year) => {
      const yearSlug = slugify(year.year);
      if (!yearSlug) {
        return [];
      }

      return priorityCities.flatMap((city) => {
        const cityName = slugify(city.city_name);
        if (!cityName) {
          return [];
        }

        return [
          {
            url: `${SITE_URL}/bikes/${brandName}/${yearSlug}/${cityName}`,
            lastModified: toLastModified(brand.updatedAt || year.updatedAt || city.updatedAt || brand.createdAt || year.createdAt || city.createdAt),
            changeFrequency: "weekly",
            priority: 0.65
          }
        ];
      });
    });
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

function buildUsedBikeRoutes(bikes: UsedBike[]): MetadataRoute.Sitemap {
  return bikes.flatMap((bike) => {
    const title = slugify(bike?.title);

    if (!title || !bike?.id || bike?.isApproved === false || bike?.is_sold === true) {
      return [];
    }

    return [
      {
        url: `${SITE_URL}/used-bikes/${title}/${bike.id}`,
        lastModified: toLastModified(bike.updatedAt || bike.createdAt),
        changeFrequency: "daily",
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
  const brandRoutes = buildBrandRoutes(BrandArr as Brand[]);
  const bikeFilterRoutes = buildBikeFilterRoutes(BrandArr as Brand[], YearArr as Year[], CityArr as City[]);

  try {
    // Include newly added brands as well as the bundled legacy brand list.
    const currentBrands = await fetchJson<Brand[]>('brand/get-brand').catch(() => BrandArr as Brand[]);
    const brands = (Array.isArray(currentBrands) ? currentBrands : BrandArr as Brand[]).filter((brand) => brand?.brandName);
    const [blogs, dealers, mechanics, usedBikes, newBikeGroups] = await Promise.all([
      fetchJson<Blog[]>("blog/get-all-blog"),
      fetchJson<Dealer[]>("dealers/get-dealer"),
      fetchJson<Mechanic[]>("mechanic/get-mechanic"),
      fetchJson<UsedBike[]>(`classified/get-adds-with-offset/0/${USED_BIKE_SITEMAP_LIMIT}`),
      Promise.all(
        brands.map((brand) =>
          fetchJson<NewBike[]>("new-bikes/get-new-bikes-by-brand/", {
            method: "POST",
            body: JSON.stringify({ brand: brand.brandName })
          }).catch(() => [])
        )
      )
    ]);

    return cleanSitemapRoutes([
      ...staticRoutes,
      ...brandRoutes,
      ...bikeFilterRoutes,
      ...buildNewBikeRoutes(newBikeGroups.flat()),
      ...buildUsedBikeRoutes(Array.isArray(usedBikes) ? usedBikes : []),
      ...buildBlogRoutes(filterVisibleBlogs(Array.isArray(blogs) ? blogs : [])),
      ...buildDealerRoutes(Array.isArray(dealers) ? dealers : []),
      ...buildMechanicRoutes(Array.isArray(mechanics) ? mechanics : [])
    ]);
  } catch {
    return cleanSitemapRoutes([
      ...staticRoutes,
      ...brandRoutes,
      ...bikeFilterRoutes
    ]);
  }
}
