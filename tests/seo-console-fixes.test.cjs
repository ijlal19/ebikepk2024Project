const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, deps = {}, globals = {}) {
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: name => Object.hasOwn(deps, name) ? deps[name] : require(name),
    URL, Date, React, ...globals });
  return module.exports;
}
const constants = load('src/ebikeWeb/constants/globalData.ts');
const urls = load('src/ebikeWeb/utils/newBikeUrl.ts', { '@/ebikeWeb/constants/globalData': constants });
const meta = { SITE_URL: 'https://www.ebike.pk', formatTitleText: (s = '') => s.trim().replace(/_/g, ' '),
  slugify: s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  stripHtml: s => s, trimText: s => s };
const brands = [{ id: 24, brandName: 'hi_speed' }, { id: 38, brandName: 'sport ' }, { id: 32, brandName: 'china' }];
const bike = { id: 10, title: 'Hi Speed 70', price: 100000, bikeUrl: 'hi-speed-70', bike_brand: { brandName: 'hi_speed' } };
function brandPage(bikes = [bike]) {
  return load('src/app/new-bikes/[slug]/page.tsx', {
    '../brand-data': { getCatalogBrands: async () => brands, getCatalogBrandBikes: async () => bikes },
    '@/ebikeWeb/utils/newBikeUrl': urls, '@/app/metadata-utils': meta,
    '@/ebikeWeb/pageLayouts/all-new-bikes/index': () => null,
    '@/genericFunctions/geneFunc': {},
  });
}
test('brand aliases resolve to the existing underscore URL and unknown brands return 404', async () => {
  for (const slug of ['hi-speed', 'HI_SPEED']) {
    await assert.rejects(brandPage().generateMetadata({ params: { slug } }), e => e.digest === 'NEXT_REDIRECT;replace;/new-bikes/hi_speed;308;');
  }
  assert.equal((await brandPage().generateMetadata({ params: { slug: 'hi_speed' } })).alternates.canonical, meta.SITE_URL + '/new-bikes/hi_speed');
  await assert.rejects(brandPage().default({ params: { slug: 'not-a-brand' } }), e => e.digest === 'NEXT_NOT_FOUND');
});
test('empty valid brands return useful HTML and noindex rather than an indexable loader', async () => {
  const route = brandPage([]);
  const metadata = await route.generateMetadata({ params: { slug: 'sport' } });
  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.robots.follow, true);
  const html = renderToStaticMarkup(await route.default({ params: { slug: 'sport' } }));
  assert.match(html, /<h1/);
  assert.match(html, /No models are currently listed/);
});
function prices(bikes = [bike]) {
  return load('src/app/new-bike-price/[brand]/page.tsx', {
    '@/app/new-bikes/brand-data': { getCatalogBrands: async () => brands, getCatalogBrandBikes: async () => bikes },
    '@/ebikeWeb/utils/newBikeUrl': urls, '@/app/metadata-utils': meta,
    '@/ebikeWeb/pageLayouts/new-bikes-price/index.module.scss': {},
  });
}
test('prices and links render without client effects with current metadata and canonical', async () => {
  const route = prices();
  const metadata = await route.generateMetadata({ params: { brand: '24' } });
  assert.equal(metadata.alternates.canonical, meta.SITE_URL + '/new-bike-price/24');
  assert.equal(metadata.robots.index, true);
  assert.ok(!metadata.title.includes('2025'));
  const html = renderToStaticMarkup(await route.default({ params: { brand: '24' } }));
  assert.match(html, /<h1/);
  assert.match(html, /100,000/);
  assert.match(html, /Hi Speed 70/);
  assert.match(html, /href="\/new-bikes\/hi_speed\/hi-speed-70\/10"/);
});
test('empty price lists are noindex; missing IDs are 404 and zero-padded IDs redirect', async () => {
  assert.equal((await prices([]).generateMetadata({ params: { brand: '32' } })).robots.index, false);
  for (const brand of ['bad', '999', '0']) await assert.rejects(prices().default({ params: { brand } }), e => e.digest === 'NEXT_NOT_FOUND');
  await assert.rejects(prices().default({ params: { brand: '024' } }), e => e.digest === 'NEXT_REDIRECT;replace;/new-bike-price/24;308;');
});
test('catalog failures propagate instead of becoming empty, successful pages', async () => {
  for (const response of [{ ok: false, status: 503 }, { ok: true, json: async () => ({ error: 'Unavailable' }) }]) {
    const catalog = load('src/app/new-bikes/brand-data.ts', { react: { cache: fn => fn }, globalconfig: { ebikeApi: 'https://api.example/' } }, { fetch: async () => response });
    await assert.rejects(catalog.getCatalogBrands());
    await assert.rejects(catalog.getCatalogBrandBikes('hi_speed'));
  }
});
test('sitemap includes only populated brands using the same canonical paths as the pages', async () => {
  const route = load('src/app/sitemap.ts', {
    '@/ebikeWeb/utils/usedBikeBrowse': { browseSlug: s => s },
    '@/ebikeWeb/utils/usedBikeUrl': {}, '@/ebikeWeb/utils/newBikeUrl': urls,
    globalconfig: { ebikeApi: 'https://api.example/' },
    '@/ebikeWeb/constants/globalData': { ...constants, BrandArr: [] },
    '@/ebikeWeb/utils/blogVisibility': { filterVisibleBlogs: blogs => blogs }, './metadata-utils': meta,
  }, { fetch: async (url, options) => ({ ok: true, json: async () => {
    if (url.endsWith('brand/get-brand')) return brands;
    if (url.includes('new-bikes/get-new-bikes-by-brand')) return JSON.parse(options.body).brand === 'hi_speed' ? [bike] : [];
    if (url.endsWith('classified/browse-facets')) return {};
    return [];
  } }) });
  const sitemap = await route.default();
  const paths = sitemap.map(row => row.url);
  assert.ok(paths.includes(meta.SITE_URL + '/new-bikes/hi_speed'));
  assert.ok(paths.includes(meta.SITE_URL + '/new-bike-price/24'));
  assert.ok(!paths.includes(meta.SITE_URL + '/new-bikes/hi-speed'));
  for (const path of ['/new-bikes/sport', '/new-bike-price/38', '/new-bike-price/32']) assert.ok(!paths.includes(meta.SITE_URL + path));
});
test('dealer metadata declares the profile canonical and forwards server data to the visible page', async () => {
  const business = { id: 191, shop_name: 'Mahar Autos', city: { city_name: 'Mirpur Mathelo' } };
  const route = load('src/app/dealers/[dealername]/[dealerid]/page.tsx', {
    react: { ...React, cache: fn => fn }, globalconfig: { ebikeApi: 'https://api.example/' },
    '@/ebikeWeb/pageLayouts/dealer-details/index': () => null, '@/app/metadata-utils': meta,
  }, { fetch: async () => ({ ok: true, json: async () => business }) });
  const params = { dealername: 'mahar-autos', dealerid: '191' };
  const metadata = await route.generateMetadata({ params });
  assert.equal(metadata.alternates.canonical, meta.SITE_URL + '/dealers/mahar-autos/191');
  const page = await route.default({ params });
  assert.equal(page.props.initialBusiness.shop_name, 'Mahar Autos');
  await assert.rejects(route.default({ params: { ...params, dealername: 'old-name' } }), e => e.digest === 'NEXT_REDIRECT;replace;/dealers/mahar-autos/191;308;');
});
test('video metadata supplies a specific title and canonical', () => {
  const page = load('src/app/bike-videos/page.tsx', {
    '@/ebikeWeb/pageLayouts/bike-videos': () => null, '@/app/metadata-utils': meta,
  });
  assert.equal(page.metadata.alternates.canonical, meta.SITE_URL + '/bike-videos');
  assert.match(page.metadata.title, /Bike Reviews/);
});
test('dealer profile heading, address and contact render before client effects', () => {
  const empty = () => null;
  const utils = load('src/ebikeWeb/sharedComponents/business-directory/utils.ts');
  // Icons are irrelevant to the profile's server-rendered content.
  const source = fs.readFileSync('src/ebikeWeb/sharedComponents/business-directory/BusinessDetail.tsx', 'utf8');
  const iconNames = source.match(/import \{ ([^}]+) \} from '@mui\/icons-material'/)[1].split(',').map(s => s.trim());
  const deps = { 'next/navigation': { useParams: () => ({ dealerid: '191' }) },
    '@mui/icons-material': Object.fromEntries(iconNames.map(name => [name, empty])),
    '@/ebikeWeb/functions/globalFuntions': {},
    '@/constants/mechanicType': { getMechanicTypeLabel: () => 'Dealer', matchesMechanicType: () => true },
    '@/ebikeWeb/sharedComponents/loader/loader': empty,
    './BusinessCard': { default: empty, BusinessLogo: empty, __esModule: true }, './utils': utils, './index.module.scss': {},
  };
  const Component = load('src/ebikeWeb/sharedComponents/business-directory/BusinessDetail.tsx', deps).default;
  const html = renderToStaticMarkup(React.createElement(Component, { kind: 'dealer', initialBusiness: {
    id: 191, shop_name: 'Mahar Autos', address: 'Main Road', phone: '03001234567', city: { city_name: 'Mirpur Mathelo' },
  } }));
  assert.match(html, /<h1[^>]*>Mahar Autos<\/h1>/);
  assert.match(html, /Main Road/);
  assert.match(html, /tel:03001234567/);
});
