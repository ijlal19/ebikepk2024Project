const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const ts=require('typescript');const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
function load(file,deps={},globals={}){const module={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;vm.runInNewContext(code,{module,exports:module.exports,require:n=>Object.hasOwn(deps,n)?deps[n]:require(n),URLSearchParams,Date,React, ...globals});return module.exports;}
const specs=require('../src/ebikeWeb/utils/usedBikeSpecs.json');const attributes=load('src/ebikeWeb/utils/usedBikeAttributes.ts',{'./usedBikeSpecs.json':specs});const filters=load('src/ebikeWeb/utils/usedBikeFilters.ts',{'./usedBikeAttributes':attributes});
const urls=load('src/ebikeWeb/utils/usedBikeUrl.ts');
test('optional fields remain null and unknown power is never inferred from title',()=>{
 const out=attributes.serializeUsedBikeAttributes({});for(const value of Object.values(out))assert.equal(value,null);
 assert.equal(attributes.powerTypeLabel({title:'Electric bike'}),'');
 assert.equal(attributes.serializeUsedBikeAttributes({modelName:'  CG   125  ',mileageKm:'0'}).modelName,'CG 125');
});
test('electric fields accept explicit units; invalid measurements and enum values are rejected',()=>{
 const result=attributes.serializeUsedBikeAttributes({powerType:'electric',motorPowerW:'1500',batteryCapacityAh:'24',batteryVoltageV:'72',rangeKm:'80'});assert.equal(result.motorPowerW,1500);assert.equal(result.rangeKm,80);
 for(const value of [{mileageKm:-1},{motorPowerW:'1kW'},{powerType:'diesel'},{rangeKm:true},{batteryCapacityAh:'1.111'}])assert.throws(()=>attributes.serializeUsedBikeAttributes(value));
 assert.equal(attributes.serializeUsedBikeAttributes({powerType:'petrol',motorPowerW:1500}).motorPowerW,null);
});
test('specifications render in HTML using only supplied values, including zero mileage',()=>{
 const Details=load('src/ebikeWeb/sharedComponents/usedBikeAttributes/details.tsx',{'./details.module.scss':{},'@/ebikeWeb/utils/usedBikeAttributes':attributes,'@/ebikeWeb/constants/globalData':{CityArr:[{id:1,city_name:'Karachi'}]}}).default;
 const html=renderToStaticMarkup(React.createElement(Details,{ad:{powerType:'electric',motorPowerW:1500,mileageKm:0,registrationCityId:1,rangeKm:70}}));
 assert.match(html,/<table/);assert.match(html,/<th scope="row"[^>]*>/);assert.ok(!html.includes('<dl'));
 for(const value of ['Electric','1500 W','0 km','Karachi','70 km'])assert.ok(html.includes(value),html);
 assert.equal(renderToStaticMarkup(React.createElement(Details,{ad:{}})),'');
});
test('filter URL round-trip retains all filters and page while stripping tracking/default sort',()=>{
 const parsed=filters.parseUsedBikeFilters({powerType:'electric',city_filter:['1','2'],brand_filter:'7',modelName:'GT30',min_price:'10000',min_mileage:'0',max_motor_power:'3000',posted_days:'7',sort_by:'price',sort_order:'asc',utm_source:'test'});
 const url=filters.usedBikeFilterUrl(parsed,2);assert.ok(url.includes('page=2'));assert.ok(url.includes('powerType=electric'));assert.ok(!url.includes('utm_source'));
 assert.equal(filters.usedBikeFilterUrl({sort_by:'createdAt',sort_order:'desc'}),'/used-bikes');
 for(const value of [{powerType:'unknown'},{area:'DHA'},{modelName:'CG 125'},{max_range:'-1'},{min_price:'2',max_price:'1'},{min_price:'10000000'},{city_filter:'bad'},{modelName:'x'.repeat(101),brand_filter:'7'}])assert.throws(()=>filters.parseUsedBikeFilters(value));
});
function page(){return load('src/app/used-bikes/page.tsx',{
 './filter-routing':{resolveFilterRouting:async params=>filters.resolveDirectoryFilters(params)},
 './browse-data':{getBrowsePages:async()=>[]},'@/ebikeWeb/utils/usedBikeBrowse':{matchingBrowseUrl:()=>null},
 '@/ebikeWeb/utils/usedBikeFilters':filters,'@/ebikeWeb/utils/usedBikeUrl':urls,
 '@/ebikeWeb/utils/usedBikeSorting':{},'@/genericFunctions/geneFunc':{cloudinaryLoader:u=>u},
 './listing-data':{getPublicUsedBikeListing:async()=>({total:2,pages:1,currentPage:1,data:[{id:2,title:'Cheaper',price:10000,images:['https://example.com/2.jpg']},{id:1,title:'Dearer',price:50000,images:['https://example.com/1.jpg']}]})},
 '@/app/metadata-utils':{SITE_URL:'https://www.ebike.pk',resolveClassifiedShareImage:()=>'',slugify:s=>s},
 './UsedBikesPageContent':()=>null,
 });}
test('primary and paginated URLs remain indexable with self canonical',async()=>{
 const route=page();for(const page of ['1','2']){const m=await route.generateMetadata({searchParams:page==='1'?{}:{page}});assert.equal(m.robots.index,true);assert.equal(m.robots.googleBot.index,true);assert.equal(m.alternates.canonical,'https://www.ebike.pk/used-bikes'+(page==='2'?'?page=2':''));}
});
test('faceted URLs render SSR data but are noindex/follow with matching canonical and schema',async()=>{
 const route=page();const params={powerType:'electric',city_filter:'1',min_price:'10000',sort_by:'price',sort_order:'asc'};
 const m=await route.generateMetadata({searchParams:params});assert.equal(m.robots.index,false);assert.equal(m.robots.googleBot.index,false);assert.equal(m.robots.follow,true);assert.ok(m.alternates.canonical.includes('powerType=electric'));
 const result=await route.default({searchParams:params});const content=result.props.children.find(child=>child?.props?.allUsedBike);assert.equal(content.props.allUsedBike.data[0].id,2);assert.equal(content.props.initialFilters.powerType,'electric');
 const graph=content.props.jsonLd['@graph'];assert.equal(graph[0].url,m.alternates.canonical);
});
test('malformed filter URLs fail closed before backend requests',async()=>{
 await assert.rejects(page().generateMetadata({searchParams:{powerType:'not-real'}}),e=>e.digest==='NEXT_NOT_FOUND');
});
test('user extras are optional, while admin backfill fields start expanded',()=>{
 const Fields=load('src/ebikeWeb/sharedComponents/usedBikeAttributes/fields.tsx',{
  globalconfig:{ebikeApi:'https://api.example/'},
  '@/ebikeWeb/utils/usePakistanCities':{usePakistanCities:()=>[{id:1,city_name:'Karachi'}]},
  '@/ebikeWeb/constants/globalData':{CityArr:[]},
  '@/ebikeWeb/utils/cityOptions':{},
  '@/ebikeWeb/utils/usedBikeAttributes':attributes,'./index.module.scss':{},
 }).default;
 const user=renderToStaticMarkup(React.createElement(Fields,{value:{powerType:'electric'},onChange:()=>{}}));
 assert.ok(!/\srequired[=\s>]/.test(user));assert.ok(user.includes('Motor power'));assert.ok(!user.includes('Engine CC'));
 const admin=renderToStaticMarkup(React.createElement(Fields,{admin:true,value:{modelName:'Known model',mileageKm:0},onChange:()=>{}}));
 assert.match(admin,/<details[^>]*open/);assert.ok(admin.includes('Known model'));assert.ok(admin.includes('value="0"'));
});
