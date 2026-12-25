const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, deps = {}, globals = {}, fallback) {
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
  } }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, require: n => Object.hasOwn(deps, n) ? deps[n] : fallback ? fallback(n) : require(n),
    React, URL, Date, ...globals });
  return module.exports;
}
const meta = load('src/app/metadata-utils.ts', { '@/genericFunctions/geneFunc': { cloudinaryLoader: u => u } });
const article = { id: 1333, blogTitle: 'Kawasaki First Look', slug: '/kawasaki-first-look',
  blog_category: { name: 'News' }, bloghtml: '<p>Article content available on the first render.</p>' };
test('saved article slugs cannot create double slashes or unescaped path segments', () => {
  assert.equal(meta.buildBlogPath(article), '/blog/news/kawasaki-first-look/1333');
  assert.equal(meta.buildBlogPath({ ...article, slug: '/bike/a?b/' }), '/blog/news/bike%2Fa%3Fb/1333');
});
function blogRoute() {
  return load('src/app/blog/[category]/[tilte]/[id]/page.tsx', {
    '../../../blog-data': { getPublicBlog: async () => article }, '@/app/metadata-utils': meta,
    '../../../blog-utils': { buildBlogBreadcrumbItems: () => [] },
    '@/ebikeWeb/pageLayouts/blog-details/index': () => null,
  });
}
test('article aliases redirect to one canonical and server data reaches the rendered page', async () => {
  const route = blogRoute(), params = { category: 'news', tilte: 'kawasaki-first-look', id: '1333' };
  const metadata = await route.generateMetadata({ params });
  assert.equal(metadata.alternates.canonical, meta.SITE_URL + '/blog/news/kawasaki-first-look/1333');
  const page = await route.default({ params });
  assert.equal(page.props.children[1].props.initialBlog.id, article.id);
  await assert.rejects(route.default({ params: { ...params, category: 'blog' } }), e => e.digest === 'NEXT_REDIRECT;replace;/blog/news/kawasaki-first-look/1333;308;');
});
test('missing/hidden articles are 404; API failures remain errors instead of successful placeholders', async () => {
  for (const [response, expected] of [
    [{ status: 404 }, 'NEXT_NOT_FOUND'],
    [{ ok: true, json: async () => ({ ...article, isHidden: true }) }, 'NEXT_NOT_FOUND'],
    [{ ok: true, json: async () => ({}) }, 'NEXT_NOT_FOUND'],
    [{ ok: false, status: 503 }, 'Failed to fetch blog: 503'],
    [{ ok: true, json: async () => ({ error: 'Unavailable' }) }, 'invalid article'],
  ]) {
    const data = load('src/app/blog/blog-data.ts', { react: { cache: f => f }, globalconfig: { ebikeApi: 'https://example.test/' },
      '@/ebikeWeb/utils/blogVisibility': { filterVisibleBlogs: b => b.filter(x => !x.isHidden) } }, { fetch: async () => response });
    await assert.rejects(data.getPublicBlog('1333'), e => e.digest === expected || e.message.includes(expected));
  }
});
test('category URLs contain real articles, self canonical and invalid pagination returns 404', async () => {
  const route = load('src/app/blog/[category]/page.tsx', { '../blog-data': { getBlogCatalog: async () => [article] }, '@/app/metadata-utils': meta });
  const params = { category: 'news' };
  assert.equal((await route.generateMetadata({ params })).alternates.canonical, meta.SITE_URL + '/blog/news');
  const html = renderToStaticMarkup(await route.default({ params }));
  assert.match(html, /<h1>News<\/h1>/);
  assert.match(html, /href="\/blog\/news\/kawasaki-first-look\/1333"/);
  for (const page of ['0', '2', 'bad']) await assert.rejects(route.default({ params, searchParams: { page } }), e => e.digest === 'NEXT_NOT_FOUND');
});
test('mechanics declare the canonical profile URL and receive initial server data', async () => {
  const business = { id: 816, shop_name: 'Hi Speed Service Centre' };
  const route = load('src/app/mechanics/[mechanicname]/[mechanicid]/page.tsx', {
    react: { ...React, cache: f => f }, globalconfig: { ebikeApi: 'https://example.test/' },
    '@/app/metadata-utils': meta, '@/ebikeWeb/pageLayouts/mechanic-details': () => null,
  }, { fetch: async () => ({ ok: true, json: async () => business }) });
  const params = { mechanicname: 'hi-speed-service-centre', mechanicid: '816' };
  const metadata = await route.generateMetadata({ params });
  assert.equal(metadata.alternates.canonical, meta.SITE_URL + '/mechanics/hi-speed-service-centre/816');
  assert.match(metadata.description, /Bike mechanic/);
  assert.equal((await route.default({ params })).props.initialBusiness.id, 816);
});
const empty = () => null;
const ui = ({ children, component, href }) => React.createElement(component || (href ? 'a' : 'div'), href ? { href } : {}, children);
function mockUiModule(name) {
  if (name === 'react') return React;
  if (name === 'next/navigation') return { useParams: () => ({ id: '1333', slug3: '225' }), useRouter: () => ({}) };
  if (name === '@mui/material') return new Proxy({ useMediaQuery: () => false }, { get: (target, key) => target[key] || ui });
  if (name.startsWith('@mui/icons-material/')) return empty;
  if (name === 'swiper/react') return { Swiper: ui, SwiperSlide: ui };
  if (name === 'swiper/modules' || name.endsWith('.css') || name.endsWith('.scss')) return {};
  if (name === '@/genericFunctions/geneFunc') return { cloudinaryLoader: u => u || '', priceWithCommas: x => String(x), formatUsedBikePrice: x => String(x) };
  if (name === '@/app/metadata-utils') return meta;
  if (name === '@/ebikeWeb/constants/globalData') return { CityArr: [], BrandArr: [], YearArr: [] };
  if (name.includes('functions/globalFuntions')) return {};
  if (name === './dummy_data') return { initialDealers: [], initialMechanics: [] };
  if (name === 'next-share') return new Proxy({}, { get: () => ui });
  return new Proxy({ __esModule: true, default: empty }, { get: (target, key) => target[key] || empty });
}
test('article headline and full text render without running client effects', () => {
  const Component = load('src/ebikeWeb/pageLayouts/blog-details/index.tsx', {}, {}, mockUiModule).default;
  const html = renderToStaticMarkup(React.createElement(Component, { initialBlog: article }));
  assert.match(html, /<h1[^>]*>Kawasaki First Look<\/h1>/);
  assert.match(html, /Article content available on the first render/);
});
test('new bike details render the heading, price and specifications without client effects', () => {
  const Component = load('src/ebikeWeb/pageLayouts/new-bike-detail/index.tsx', {}, {}, mockUiModule).default;
  const html = renderToStaticMarkup(React.createElement(Component, { _responsedetails: [{ bike: {
    id: 225, title: 'Honda CD 70', price: 150000, displacement: '70cc', images: [], description: 'Model specifications',
  }, bikes: [] }] }));
  assert.match(html, /<h1[^>]*>Honda CD 70<\/h1>/);
  assert.match(html, /150000/);
  assert.match(html, /70cc/);
});
test('recovered article redirects point to the exact verified destinations', async () => {
  const { default: config } = await import('../next.config.mjs');
  const redirects = await config.redirects();
  assert.ok(redirects.some(r => r.source === '/2027-kawasaki-versys-900-se-lt-first-look' && r.destination === '/blog/news/2027-kawasaki-versys-900-se-lt-first-look/1333' && r.permanent));
});
test('forum sort variants use the base canonical and do not compete in the index', async () => {
  const route = load('src/app/forum/[slug]/[slug2]/page.tsx', { '@/app/metadata-utils': meta }, {}, mockUiModule);
  const params = { slug: 'announcements-and-site-news', slug2: '2' };
  const sorted = await route.generateMetadata({ params, searchParams: { sort: 'new' } });
  assert.equal(sorted.robots.index, false);
  assert.equal(sorted.robots.follow, true);
  assert.equal(sorted.alternates.canonical, meta.SITE_URL + '/forum/announcements-and-site-news/2');
  assert.equal((await route.generateMetadata({ params })).robots.index, true);
});
test('internal search URLs are excluded from indexing with a stable canonical', () => {
  const route = load('src/app/search/page.tsx', { '@/app/metadata-utils': meta, 'next/dynamic': () => empty });
  assert.equal(route.metadata.robots.index, false);
  assert.equal(route.metadata.robots.follow, true);
  assert.equal(route.metadata.alternates.canonical, meta.SITE_URL + '/search');
});
function sitemapRoute(fetcher) {
  return load('src/app/sitemap.ts', {
    '@/ebikeWeb/utils/usedBikeBrowse': { browseSlug: s => s }, '@/ebikeWeb/utils/usedBikeUrl': {},
    '@/ebikeWeb/utils/newBikeUrl': { buildNewBikePath: () => null, buildNewBikeBrandPath: name => '/new-bikes/' + name },
    globalconfig: { ebikeApi: 'https://example.test/' },
    '@/ebikeWeb/constants/globalData': { BrandArr: [], CityArr: [], YearArr: [] },
    '@/ebikeWeb/utils/blogVisibility': { filterVisibleBlogs: rows => rows }, './metadata-utils': meta,
  }, { fetch: fetcher });
}
test('sitemap retries a transient failure and limits simultaneous model catalog reads', async () => {
  let blogCalls = 0, active = 0, maxActive = 0;
  const route = sitemapRoute(async url => {
    if (url.endsWith('blog/get-all-blog') && ++blogCalls === 1) return { ok: false, status: 503 };
    let data = [];
    if (url.endsWith('brand/get-brand')) data = Array.from({ length: 8 }, (_, id) => ({ id: id + 1, brandName: 'brand' + id }));
    if (url.endsWith('classified/browse-facets')) data = {};
    if (url.endsWith('blog/get-all-blog')) data = [article];
    if (url.includes('new-bikes/get-new-bikes-by-brand')) {
      active++; maxActive = Math.max(maxActive, active);
      await new Promise(resolve => setTimeout(resolve, 1));
      active--;
    }
    return { ok: true, json: async () => data };
  });
  const result = await route.default();
  assert.equal(blogCalls, 2);
  assert.ok(maxActive <= 4);
  assert.ok(result.some(row => row.url === meta.SITE_URL + '/blog/news'));
});
test('persistent sitemap API failures propagate after bounded retries', async () => {
  let calls = 0;
  await assert.rejects(sitemapRoute(async () => { calls++; return { ok: false, status: 503 }; }).default(), /Failed to fetch brand\/get-brand: 503/);
  assert.equal(calls, 3);
});
