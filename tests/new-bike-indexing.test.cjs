// Run: node --test tests/new-bike-indexing.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');

function load(file, dependencies = {}, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, {
    exports: module.exports, module,
    require: name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name),
    URL, ...globals,
  }, { filename: file });
  return module.exports;
}
const { BrandArr } = load('src/ebikeWeb/constants/globalData.ts');
const { buildNewBikePath, buildNewBikeBrandPath, findNewBikeBrand } = load('src/ebikeWeb/utils/newBikeUrl.ts', {
  '@/ebikeWeb/constants/globalData': { BrandArr },
});
const bike = { id: 224, brandId: 7, bikeUrl: 'yamaha-yb-125-zDx', title: 'Yamaha YB 125Z Dx' };
const correctPath = '/new-bikes/yamaha/yamaha-yb-125-zDx/224';
const params = { slug: 'yamaha', slug2: bike.bikeUrl, slug3: '224' };
test('brand collection links to model pages without claiming products are in stock for sale', async () => {
  const bikes = [bike, { ...bike, id: 225, price: 0 }];
  const route = load('src/app/new-bikes/[slug]/page.tsx', {
    '@/ebikeWeb/utils/newBikeUrl': { buildNewBikePath, buildNewBikeBrandPath, findNewBikeBrand },
    '../brand-data': { getCatalogBrands: async () => [{ id: 7, brandName: 'yamaha' }], getCatalogBrandBikes: async () => bikes },
    '@/ebikeWeb/pageLayouts/all-new-bikes/index': () => null,
    '@/ebikeWeb/functions/globalFuntions': { getnewBikeData: async () => bikes },
    '@/app/metadata-utils': {
      SITE_URL: 'https://www.ebike.pk', DEFAULT_SHARE_IMAGE: 'https://example.com/share.jpg',
      formatTitleText: s => s, stripHtml: s => s, trimText: s => s, toSecureUrl: s => s,
    },
    '@/genericFunctions/geneFunc': { cloudinaryLoader: s => s },
  });
  const result = await route.default({ params: { slug: 'yamaha' } });
  const script = result.props.children.find(child => child?.type === 'script');
  const json = script.props.dangerouslySetInnerHTML.__html;
  const graph = JSON.parse(json)['@graph'];
  assert.equal(graph[0]['@type'], 'CollectionPage');
  assert.equal(graph[1]['@type'], 'BreadcrumbList');
  const items = graph.find(node => node['@type'] === 'ItemList').itemListElement;
  assert.equal(items.length, 2);
  assert.equal(items[0].item.url, `https://www.ebike.pk${correctPath}`);
  for (const item of items) assert.equal(item.item['@type'], 'WebPage');
  assert.ok(!/"(?:Product|Motorcycle|Vehicle|Offer|AggregateOffer)"/.test(json));
  assert.ok(!/"(?:offers|availability|aggregateRating)":/.test(json));
});
function page(fetcher = async () => ({ ok: true, status: 200, json: async () => ({ success: true, bike, bikes: [] }) })) {
  return load('src/app/new-bikes/[slug]/[slug2]/[slug3]/page.tsx', {
    globalconfig: { ebikeApi: 'https://api.example/' },
    '@/ebikeWeb/pageLayouts/new-bike-detail/index': () => null,
    '@/app/metadata-utils': { SITE_URL: 'https://www.ebike.pk' },
    '@/ebikeWeb/utils/newBikeUrl': { buildNewBikePath },
  }, { fetch: fetcher });
}
const isRedirect = error => error.digest === `NEXT_REDIRECT;replace;${correctPath};308;`;
const isNotFound = error => error.digest === 'NEXT_NOT_FOUND';

test('saved mixed-case slug is preserved; title does not replace it', () => {
  assert.equal(buildNewBikePath(bike), correctPath);
});
test('brand casing and underscores are preserved', () => {
  for (const brandName of ['Honda', 'Evee', 'hi_speed']) {
    assert.equal(buildNewBikePath({ ...bike, bike_brand: { brandName } }), `/new-bikes/${brandName}/yamaha-yb-125-zDx/224`);
  }
});
test('related bike without brand relation resolves brandId', () => {
  assert.equal(buildNewBikePath({ ...bike, bike_brand: undefined }), correctPath);
});
test('saved slashes are encoded as part of a single slug, never replaced by the title', async () => {
  assert.equal(buildNewBikePath({ ...bike, bikeUrl: 'ktm-85-sx-17/14' }), '/new-bikes/yamaha/ktm-85-sx-17%2F14/224');
  const route = page(async () => ({ ok: true, status: 200, json: async () => ({ bike: { ...bike, bikeUrl: 'ktm-85-sx-17/14' } }) }));
  const metadata = await route.generateMetadata({ params: { ...params, slug2: 'ktm-85-sx-17/14' } });
  assert.equal(metadata.alternates.canonical, 'https://www.ebike.pk/new-bikes/yamaha/ktm-85-sx-17%2F14/224');
});
test('legacy cards preserve their supplied URL slug instead of rebuilding from title', () => {
  assert.equal(buildNewBikePath({ url: correctPath, title: 'A different title' }), correctPath);
});
test('invalid brand links and missing IDs are not generated', () => {
  assert.equal(buildNewBikePath({ id: 224, bikeUrl: 'bike' }), null);
  assert.equal(buildNewBikePath({ url: '/new-bikes/undefined/bike/224' }), null);
  assert.equal(buildNewBikePath({ ...bike, id: undefined }), null);
  assert.equal(buildNewBikePath({ ...bike, id: 0 }), null);
});
test('correct URL renders and declares self canonical', async () => {
  const route = page();
  const metadata = await route.generateMetadata({ params });
  assert.equal(metadata.alternates.canonical, `https://www.ebike.pk${correctPath}`);
  assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  const result = await route.default({ params });
  assert.equal(result.props._responsedetails[0].bike.id, 224);
});
test('wrong brand, wrong slug and noncanonical ID redirect directly with 308', async () => {
  for (const wrong of [{ slug: 'undefined' }, { slug: 'Yamaha' }, { slug2: 'old-slug' }, { slug3: '0224' }]) {
    const route = page();
    await assert.rejects(route.default({ params: { ...params, ...wrong } }), isRedirect);
    await assert.rejects(route.generateMetadata({ params: { ...params, ...wrong } }), isRedirect);
  }
});
test('query parameters never enter the canonical', async () => {
  const metadata = await page().generateMetadata({ params, searchParams: { utm_source: 'test' } });
  assert.equal(metadata.alternates.canonical, `https://www.ebike.pk${correctPath}`);
});
test('invalid and missing IDs return not found', async () => {
  await assert.rejects(page().default({ params: { ...params, slug3: 'invalid' } }), isNotFound);
  const route = page(async () => ({ ok: true, status: 200, json: async () => ({}) }));
  await assert.rejects(route.default({ params }), isNotFound);
});
test('API outages fail instead of returning not found or redirecting', async () => {
  const route = page(async () => ({ ok: false, status: 503 }));
  await assert.rejects(route.default({ params }), /Failed to fetch new bike: 503/);
  const networkError = page(async () => { throw new Error('network unavailable'); });
  await assert.rejects(networkError.default({ params }), /network unavailable/);
});
test('API error payloads and mismatched IDs do not become canonical redirects', async () => {
  const error = page(async () => ({ ok: true, status: 200, json: async () => ({ success: false }) }));
  await assert.rejects(error.default({ params }), /API returned an error/);
  const wrongId = page(async () => ({ ok: true, status: 200, json: async () => ({ bike: { ...bike, id: 1 } }) }));
  await assert.rejects(wrongId.default({ params }), /different ID/);
});
test('new brands absent from bundled data resolve through current brand API', async () => {
  const route = page(async url => ({ ok: true, status: 200, json: async () => url.endsWith('brand/get-brand')
    ? [{ id: 999999, brandName: 'New_Brand' }]
    : { bike: { ...bike, brandId: 999999 } },
  }));
  const metadata = await route.generateMetadata({ params: { ...params, slug: 'New_Brand' } });
  assert.equal(metadata.alternates.canonical, 'https://www.ebike.pk/new-bikes/New_Brand/yamaha-yb-125-zDx/224');
});
