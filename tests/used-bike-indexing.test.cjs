const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, dependencies = {}, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, { exports: module.exports, module,
    require: name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name),
    URL, ...globals,
  }, { filename: file });
  return module.exports;
}
const specs = require('../src/ebikeWeb/utils/usedBikeSpecs.json');
const attributes = load('src/ebikeWeb/utils/usedBikeAttributes.ts', { './usedBikeSpecs.json': specs });
const attributeDetails = load('src/ebikeWeb/sharedComponents/usedBikeAttributes/details.tsx', { '@/ebikeWeb/constants/globalData': { CityArr: [] }, '@/ebikeWeb/utils/usedBikeAttributes': attributes, './details.module.scss': {} }).default;
const urls = load('src/ebikeWeb/utils/usedBikeUrl.ts');
const ad = { id: 9707, title: ' RX115 Restored ', price: '500000', mobileNumber: 3001234567,
  cityId: 1, brandId: 7, yearId: 1, cc: 115, createdAt: '2026-12-18T06:00:00Z',
  description: 'Original documents and restored engine.', images: ['https://example.com/bike.jpg'] };
const expected = '/used-bikes/rx115-restored/9707';
const lookup = { getCityFromId: () => [{ city_name: 'Karachi' }],
  getBrandFromId: () => [{ brandName: 'yamaha' }], getYearFromId: () => [{ year: '2020' }] };
const metadata = { SITE_URL: 'https://www.ebike.pk', slugify: urls.usedBikeSlug,
  resolveClassifiedShareImage: () => 'https://example.com/bike.jpg', stripHtml: s => s,
  trimText: s => s };
function route(fetcher = async () => ({ ok: true, status: 200, json: async () => ({ add: ad }) }), extraDependencies = {}) {
  return load('src/app/used-bikes/[slug]/[id]/page.tsx', {
    '../../collection-page':{resolveBrowse:()=>{require('next/navigation').notFound();}},'../../listing-data':{getPublicUsedBikeListing:async()=>({data:[]})},
    react: { ...React, cache: fn => fn }, globalconfig: { ebikeApi: 'https://api.example/' },
    '@/ebikeWeb/utils/usedBikeAvailability': load('src/ebikeWeb/utils/usedBikeAvailability.ts'),
    '@/ebikeWeb/utils/usedBikeUrl': urls,
    '@/ebikeWeb/utils/usedBikeAttributes': attributes,
    '@/ebikeWeb/pageLayouts/used-bike/index': () => null,
    '@/ebikeWeb/functions/globalFuntions': lookup,
    '@/ebikeWeb/constants/globalData': {}, '@/app/metadata-utils': metadata,
    ...extraDependencies,
  }, { fetch: fetcher });
}
const params = { slug: 'rx115-restored', id: '9707' };
test('one safe path for whitespace, punctuation, ampersands and numeric IDs', () => {
  assert.equal(urls.buildUsedBikePath(ad), expected);
  assert.equal(urls.buildUsedBikePath({ title: ' Honda / CG & 125? ', id: '09707' }), '/used-bikes/honda-cg-and-125/9707');
  assert.equal(urls.buildUsedBikePath({ title: '', id: 42 }), '/used-bikes/used-bike/42');
  for (const id of [undefined, 0, -1, 'abc', '1/2']) assert.equal(urls.buildUsedBikePath({ id }), '/used-bikes');
});
test('legacy slugs, casing and leading-zero IDs redirect directly with 308 in page and metadata', async () => {
  for (const wrong of [{ slug: '-rx115-restored-' }, { slug: 'RX115-Restored' }, { id: '09707' }]) {
    const r = route();
    for (const fn of [r.default, r.generateMetadata]) await assert.rejects(fn({ params: { ...params, ...wrong } }),
      e => e.digest === `NEXT_REDIRECT;replace;${expected};308;`);
  }
});
test('canonical, Open Graph and schema agree on the canonical ad URL', async () => {
  const r = route();
  const m = await r.generateMetadata({ params });
  assert.equal(m.alternates.canonical, `https://www.ebike.pk${expected}`);
  assert.equal(m.openGraph.url, m.alternates.canonical);
  const page = await r.default({ params });
  const html = renderToStaticMarkup(page);
  assert.ok(html.includes(`https://www.ebike.pk${expected}#webpage`));
});
test('classified schema describes the ad without triggering product or merchant rich results', async () => {
  const electricAd = { ...ad, powerType: 'electric', motorPowerW: 1500 };
  const r = route(async () => ({ ok: true, status: 200, json: async () => ({ add: electricAd }) }));
  const page = await r.default({ params });
  const script = page.props.children.find(child => child?.type === 'script');
  const json = script.props.dangerouslySetInnerHTML.__html;
  const graph = JSON.parse(json)['@graph'];
  assert.equal(graph[0]['@type'], 'WebPage');
  assert.equal(graph[1]['@type'], 'BreadcrumbList');
  assert.equal(graph[0].about['@type'], 'Thing');
  assert.equal(graph[0].about.identifier, String(ad.id));
  assert.match(graph[0].about.description, /asking price PKR 500000/);
  assert.match(graph[0].about.description, /1500 W/);
  assert.ok(!/"(?:Product|Motorcycle|Vehicle|Offer|AggregateOffer)"/.test(json));
  assert.ok(!/"(?:offers|availability|aggregateRating|additionalProperty|fuelType)":/.test(json));
});
test('invalid IDs and API 404s are not found; API failures never become redirects or empty pages', async () => {
  await assert.rejects(route().default({ params: { ...params, id: 'bad' } }), e => e.digest === 'NEXT_NOT_FOUND');
  await assert.rejects(route(async () => ({ status: 404, json: async () => ({message:'Ad not found.'}) })).default({ params }), e => e.digest === 'NEXT_NOT_FOUND');
  await assert.rejects(route(async () => ({ status: 503, ok: false })).default({ params }), /Failed to fetch used bike: 503/);
  await assert.rejects(route(async () => ({ status: 200, ok: true, json: async () => ({}) })).default({ params }), /returned no ad/);
  await assert.rejects(route(async () => ({ status: 200, ok: true, json: async () => ({ add: { ...ad, id: 12 } }) })).default({ params }), /different ID/);
});
test('older backend missing the public-ad route still serves an approved ad with its canonical', async () => {
  const requests=[];
  const fetcher=async url=>{
    requests.push(url);
    return url.includes('/public-ad/')
      ? {status:404,ok:false,json:async()=>({error:'Not Found'})}
      : {status:200,ok:true,json:async()=>({add:{...ad,isApproved:true},bikes:[{user:{private:'must not reach page'}}]})};
  };
  const r=route(fetcher,{'../../listing-data':{getPublicUsedBikeListing:async()=>{throw new Error('Old backend must not receive new related-ad filters')}}});
  const metadata=await r.generateMetadata({params});
  assert.equal(metadata.alternates.canonical,'https://www.ebike.pk'+expected);
  assert.equal(metadata.robots.index,true);
  const result=await r.default({params});
  const detail=result.props.children.find(child=>child?.props?._bikeDetail);
  assert.equal(detail.props._bikeDetail.add.id,ad.id);
  assert.deepEqual(Object.keys(detail.props._bikeDetail),['add']);
  assert.equal(detail.props._relatedAds.length,0);
  assert.equal(requests.filter(url=>url.includes('/public-ad/')).length,2);
  assert.equal(requests.filter(url=>url.includes('/get-classified-by-id-with-random-adds/')).length,2);
});
test('a real public-ad 404, denied access or server error never falls back to the legacy endpoint',async()=>{
  for(const [status,body]of [[404,{message:'Ad not found.'}],[404,{error:'unknown'}],[403,{message:'Denied'}],[500,{error:'Not Found'}]]){
    let requests=0;
    const r=route(async()=>{requests++;return {status,ok:false,json:async()=>body}});
    await assert.rejects(r.default({params}));
    assert.equal(requests,1);
  }
});
test('legacy compatibility never exposes an unapproved, missing or mismatched ad',async()=>{
  for(const legacyAd of [{...ad,isApproved:false},{...ad},{...ad,id:12,isApproved:true},null]){
    const r=route(async url=>url.includes('/public-ad/')
      ? {status:404,ok:false,json:async()=>({error:'Not Found'})}
      : {status:200,ok:true,json:async()=>({add:legacyAd})});
    await assert.rejects(r.default({params}));
  }
});
test('a recommendations outage does not turn a valid ad into an error page',async()=>{
  const r=route(undefined,{'../../listing-data':{getPublicUsedBikeListing:async()=>{throw new Error('Recommendations unavailable')}}});
  const result=await r.default({params});
  const detail=result.props.children.find(child=>child?.props?._bikeDetail);
  assert.equal(detail.props._bikeDetail.add.id,ad.id);
  assert.equal(detail.props._relatedAds.length,0);
});
test('ad title, price, description and location render without JavaScript or client effects', () => {
  const child = ({ children }) => React.createElement('div', null, children);
  const empty = () => null;
  const dependencies = {
    '@/ebikeWeb/sharedComponents/marketplaceActions':{ReportAd:empty},
    '@/ebikeWeb/utils/usedBikeAvailability': load('src/ebikeWeb/utils/usedBikeAvailability.ts'),
    '@/ebikeWeb/utils/usedBikeDate': load('src/ebikeWeb/utils/usedBikeDate.ts', {}),
    react: React, '@/ebikeWeb/functions/globalFuntions': lookup,
    '@/ebikeWeb/sharedComponents/usedBikeAttributes/details': attributeDetails,
    '@/ebikeWeb/constants/globalData': {},
    '@/genericFunctions/geneFunc': { formatUsedBikePrice: p => `PKR ${p}`, cloudinaryLoader: u => u },
    '@/ebikeWeb/sharedComponents/swiperSlider/index': empty,
    '@/ebikeWeb/sharedComponents/BrowseUsedBike': empty,
    '@/ebikeWeb/sharedComponents/loader/loader': empty,
    '@/ebikeWeb/sharedComponents/googleAdsense/adsense': empty,
    'swiper/modules': {}, 'swiper/react': { Swiper: child, SwiperSlide: child },
    'swiper/swiper-bundle.css': {}, '@mui/material': {}, 'next/navigation': {},
    './index.module.scss': {}, '@/ebikeWeb/sharedComponents/used-bike-watermark.module.scss': {}, './data': {},
  };
  for (const name of ['WhatsApp','Phone','Chat','KeyboardArrowRight','VisibilityOutlined']) dependencies[`@mui/icons-material/${name}`] = empty;
  const Component = load('src/ebikeWeb/pageLayouts/used-bike/index.tsx', dependencies).default;
  const html = renderToStaticMarkup(React.createElement(Component, { _bikeDetail: { add: ad } }));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  for (const text of ['RX115 Restored', 'PKR 500000', ad.description, 'Karachi', '2020', '115']) assert.ok(html.includes(text), text);
  assert.ok(html.includes('tel:03001234567'));
  assert.ok(html.includes('Last update'));
  assert.ok(!html.includes('Posted On'));
  assert.ok(!html.includes('was posted'));
});

test('old unconfirmed ads keep their canonical URL and remain indexable with complete approved content', async () => {
  const old = { ...ad, isApproved: true, is_sold: false, createdAt: '2020-01-01', updatedAt: '2026-12-25', lastConfirmedAt: '2020-01-01', expiresAt: '2020-03-01' };
  const r = route(async () => ({ ok: true, status: 200, json: async () => ({ add: old }) }));
  const meta = await r.generateMetadata({ params });
  assert.equal(meta.robots.index, true); assert.equal(meta.robots.googleBot.index, true);
  assert.equal(meta.alternates.canonical, 'https://www.ebike.pk' + expected);
});
test('sold and photo-less ad details still use noindex regardless of confirmation recency', async () => {
  for (const changes of [{ is_sold: true }, { images: [] }, { images: ['   '] }]) {
    const record = { ...ad, isApproved: true, lastConfirmedAt: '2026-12-25', ...changes };
    const meta = await route(async () => ({ ok: true, status: 200, json: async () => ({ add: record }) })).generateMetadata({ params });
    assert.equal(meta.robots.index, false); assert.equal(meta.robots.follow, true);
  }
});
