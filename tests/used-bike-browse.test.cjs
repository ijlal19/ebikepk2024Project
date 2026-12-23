const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),React=require('react');
function load(file,deps={},globals={}){const module={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;vm.runInNewContext(code,{module,exports:module.exports,require:n=>Object.hasOwn(deps,n)?deps[n]:require(n),URLSearchParams,Date,React,...globals});return module.exports;}
const constants={CityArr:[{id:1,city_name:'Karachi'},{id:2,city_name:'Lahore'}],BrandArr:[{id:1,brandName:'honda'}],YearArr:[{id:7,year:'2020'}]};
const filters=load('src/ebikeWeb/utils/usedBikeFilters.ts',{'./usedBikeAttributes':{specs:require('../src/ebikeWeb/utils/usedBikeSpecs.json')}});
const browse=load('src/ebikeWeb/utils/usedBikeBrowse.ts',{'@/ebikeWeb/constants/globalData':constants,'./usedBikeFilters':filters});
const page={slug:'under-50000',title:'Used Bikes Under PKR 50,000 for Sale in Pakistan',heading:'Used Bikes Under PKR 50,000 for Sale in Pakistan',intro:'Compare condition and total ownership costs.',published:true,indexable:true,minAds:3,rules:{min_price:1,max_price:50000},stats:{total:15,minPrice:20000,maxPrice:50000},cities:[{cityId:1,total:12}]};
const listing={total:15,pages:2,currentPage:1,data:[{id:1,title:'Honda CD70',price:45000,images:['https://example.com/1.jpg']}]};
function collection(overrides={}){return load('src/app/used-bikes/collection-page.tsx',{
 '@/ebikeWeb/utils/usedBikeFilters':filters,
 '@/ebikeWeb/constants/globalData':constants,'@/ebikeWeb/utils/usedBikeBrowse':browse,
 '@/app/metadata-utils':{SITE_URL:'https://www.ebike.pk',resolveClassifiedShareImage:()=>''},
 '@/ebikeWeb/utils/usedBikeUrl':{buildUsedBikePath:ad=>'/used-bikes/honda-cd70/'+ad.id},
 './UsedBikesPageContent':()=>null,'./listing-data':{getPublicUsedBikeListing:async()=>listing},
 './filter-routing':{resolveFilterRouting:async params=>filters.resolveDirectoryFilters(params)},
 './browse-data':{getBrowseCities:async()=>constants.CityArr,getBrowsePages:async()=>[page],browseRequest:async()=>({page,stats:page.stats,indexable:true,listing})},...overrides,
 });}
test('budget and model filter shortcuts consolidate to clean URLs without losing a selected city',()=>{
 assert.equal(browse.matchingBrowseUrl({max_price:'50000'},[page]),'/used-bikes/under-50000');
 assert.equal(browse.matchingBrowseUrl({max_price:'50000',city_filter:['1']},[page]),'/used-bikes/under-50000/karachi');
 assert.equal(browse.matchingBrowseUrl({max_price:'50000',powerType:'electric'},[page]),null);
 assert.equal(browse.matchingBrowseUrl({max_price:'50000',city_filter:['1','2']},[page]),null);
});
test('legacy city, brand and CC routes resolve to a single validated preferred URL',()=>{
 assert.equal(browse.legacyCollection({slug:'bike-by-city',id:'wrong',id1:'1'}).path,'/used-bikes/bike-by-city/karachi/1');
 assert.equal(browse.legacyCollection({slug:'bike-by-cc',id:'070',id1:'7'}).path,'/used-bikes/bike-by-cc/70/1');
 assert.equal(browse.legacyCollection({slug:'arbitrary',id:'1',id1:'1'}),null);
 assert.equal(browse.legacyCollection({slug:'bike-by-city',id:'karachi',id1:'999'}),null);
});
test('clean collection URLs use self canonicals and page-specific titles',async()=>{
 const c=collection();const def=await c.resolveBrowse('under-50000',undefined,{page:'2'});const m=await c.collectionMetadata(def,{page:'2'});
 assert.equal(m.alternates.canonical,'https://www.ebike.pk/used-bikes/under-50000?page=2');assert.equal(m.robots.index,true);assert.match(m.title,/Page 2/);
});
test('city extension preserves its own canonical and location title',async()=>{
 const c=collection();const def=await c.resolveBrowse('under-50000','karachi');const m=await c.collectionMetadata(def);
 assert.equal(m.alternates.canonical,'https://www.ebike.pk/used-bikes/under-50000/karachi');assert.match(m.title,/in Karachi/);
});
test('thin collections and custom parameter variants are noindex in both robots directives',async()=>{
 const c=collection();const def={label:'Used bikes',path:'/used-bikes/example',filters:{},listing:{...listing,total:1},minAds:3};
 let m=await c.collectionMetadata(def);assert.equal(m.robots.index,false);assert.equal(m.robots.googleBot.index,false);
 m=await c.collectionMetadata({...def,listing},{custom:'extra'});assert.equal(m.robots.index,false);
});
test('invalid cities/pages and pagination beyond inventory return not found',async()=>{
 const c=collection();for(const fn of [()=>c.resolveBrowse('under-50000','unknown'),()=>c.resolveBrowse('under-50000',undefined,{page:'-1'}),()=>c.loadCollection({label:'Test',path:'/used-bikes/test',filters:{},listing},{page:'3'})])await assert.rejects(fn,e=>e.digest==='NEXT_NOT_FOUND');
});
test('renamed category redirects to the final slug with city and pagination preserved',async()=>{
 const c=collection({'./browse-data':{getBrowseCities:async()=>constants.CityArr,browseRequest:async()=>({redirectSlug:'new-slug'})}});
 await assert.rejects(c.resolveBrowse('old-slug','karachi',{page:'2'}),e=>e.digest==='NEXT_REDIRECT;replace;/used-bikes/new-slug/karachi?page=2;308;');
});
test('collection SSR content retains backend order and includes matching schema and city browse links',async()=>{
 const c=collection();const def=await c.resolveBrowse('under-50000');const result=await c.renderCollection(def);
 assert.equal(result.props.allUsedBike.data[0].id,1);assert.equal(result.props.listingPath,'/used-bikes/under-50000');assert.ok(result.props.seoLinks.some(l=>l.href==='/used-bikes/under-50000/karachi'));
 const graph=result.props.jsonLd['@graph'];assert.equal(graph[0].url,'https://www.ebike.pk/used-bikes/under-50000');assert.equal(graph[2].itemListElement[0].position,1);
});
test('sitemap XML escapes URLs and never emits invalid last-modified timestamps',()=>{
 const {sitemapXml}=load('src/ebikeWeb/utils/sitemapXml.ts');const xml=sitemapXml([{url:'https://example.com/?a=1&b=2',lastModified:'invalid'}]);assert.ok(xml.includes('&amp;'));assert.ok(!xml.includes('<lastmod>'));assert.ok(sitemapXml([{url:'https://example.com/a'}],true).includes('<sitemapindex'));
});

test('extra category filters move to the functional faceted search instead of being silently ignored',async()=>{const c=collection();await assert.rejects(c.loadCollection({label:'Budget bikes',path:'/used-bikes/under-50000',filters:{max_price:50000},listing},{powerType:'electric'}),e=>e.digest.includes('NEXT_REDIRECT')&&e.digest.includes('powerType=electric')&&e.digest.includes('max_price=50000'));});

test('city-specific curated selections consolidate directly without duplicate city suffixes',()=>{const local={...page,slug:'gulshan-karachi',rules:{city_filter:['1'],area:'Gulshan'}};assert.equal(browse.matchingBrowseUrl({city_filter:['1'],area:'Gulshan'},[local]),'/used-bikes/gulshan-karachi');assert.equal(browse.matchingBrowseUrl({city_filter:['2'],area:'Gulshan'},[local]),null);});
