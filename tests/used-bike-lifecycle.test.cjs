const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, dependencies = {}, globals = {}) {
  const module = { exports: {} };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true
  } }).outputText, { module, exports: module.exports, Date, URL, require: name => dependencies[name] ?? require(name), ...globals });
  return module.exports;
}
const policy = load('src/ebikeWeb/utils/usedBikeAvailability.ts');
const now = Date.UTC(2026, 11, 25, 12), day = 86400000;
test('availability uses confirmed/posting dates with exact boundaries, ignoring edits and legacy expiry', () => {
  const ad = { createdAt: now - 500 * day, updatedAt: now, expiresAt: now + day };
  assert.equal(policy.usedBikeAvailability(ad, now), 'unconfirmed');
  assert.equal(policy.usedBikeAvailability({ ...ad, lastConfirmedAt: now - 90 * day }, now), 'active');
  assert.equal(policy.usedBikeAvailability({ ...ad, lastConfirmedAt: now - 90 * day - 1 }, now), 'unconfirmed');
  assert.equal(policy.usedBikeAvailability({ ...ad, lastConfirmedAt: now + 1 }, now), 'unconfirmed');
  assert.equal(policy.usedBikeAvailability({ ...ad, lastConfirmedAt: 'bad' }, now), 'unconfirmed');
  assert.equal(policy.usedBikeAvailability({ createdAt: now - day, expiresAt: now - day }, now), 'active');
  assert.equal(policy.usedBikeAvailability({}, now), 'unconfirmed');
  assert.equal(policy.usedBikeAvailability({ lastConfirmedAt: now, is_sold: true }, now), 'sold');
});
test('former older-ads page redirects to the combined listing', () => {
  const page = load('src/app/used-bikes/older-ads/page.tsx', {
    'next/navigation': { permanentRedirect: url => { throw new Error('REDIRECT:' + url); } }
  });
  assert.throws(() => page.default(), /REDIRECT:\/used-bikes/);
});
test('main and filtered listing requests include both ages with the public safety flags', async () => {
  const payloads = [];
  const data = load('src/app/used-bikes/listing-data.ts', {
    react: { cache: fn => fn }, 'next/cache': { unstable_cache: fn => fn }, globalconfig: { ebikeApi: 'https://api.test/' },
    '@/ebikeWeb/utils/usedBikeFilters': { hasUsedBikeFilters: filters => Object.keys(filters).length > 0 }
  }, { fetch: async (_url, request) => { payloads.push(JSON.parse(request.body)); return { ok: true, json: async () => ({ data: [], total: 0, pages: 0 }) }; } });
  await data.getPublicUsedBikeListing(1);
  await data.getPublicUsedBikeListing(3, { city_filter: ['1'], brand_filter: ['7'], max_price: 50000, sort_by: 'price', sort_order: 'asc' });
  for (const payload of payloads) {
    assert.equal(payload.availability, 'all');
    for (const key of ['approved_only', 'exclude_sold', 'require_image', 'include_facets']) assert.equal(payload[key], true);
  }
  const filtered = payloads[1];
  assert.equal(filtered.page, 3); assert.equal(filtered.city_filter[0], '1'); assert.equal(filtered.brand_filter[0], '7');
  assert.equal(filtered.max_price, 50000); assert.equal(filtered.sort_by, 'price'); assert.equal(filtered.sort_order, 'asc');
});
