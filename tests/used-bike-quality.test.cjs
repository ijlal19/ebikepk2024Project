const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function load(file,deps={},globals={}) {
 const module={exports:{}};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 vm.runInNewContext(code,{module,exports:module.exports,require:n=>deps[n]||require(n),...globals});return module.exports;
}
const {validateUsedBikePrice}=load('src/ebikeWeb/utils/usedBikePrice.ts');
test('full PKR price rejects invalid or truncated inputs',()=>{
 for(const value of [null,undefined,true,'',-1,0,'1.5','300abc','1e5',Infinity,10000000,'1,50,000'])assert.equal(validateUsedBikePrice(value).valid,false,String(value));
 for(const value of ['150000','150,000',150000])assert.equal(validateUsedBikePrice(value).value,150000);
});
test('unusually low or high prices require explicit confirmation without changing value',()=>{
 for(const value of [300,135,9999,5000001,9999999]){
  assert.equal(validateUsedBikePrice(value).requiresConfirmation,true);
  const accepted=validateUsedBikePrice(value,true);assert.equal(accepted.valid,true);assert.equal(accepted.value,value);
 }
 for(const value of [10000,5000000])assert.equal(validateUsedBikePrice(value).valid,true);
});
test('cancelled confirmation prevents submission; accepted value stays unchanged',()=>{
 let prompts=0;
 const cancelled=load('src/ebikeWeb/utils/usedBikePrice.ts',{}, {window:{confirm:()=>{prompts++;return false},alert:()=>assert.fail('unexpected alert')}});
 assert.equal(cancelled.confirmUsedBikePrice('300'),null);assert.equal(prompts,1);
 const accepted=load('src/ebikeWeb/utils/usedBikePrice.ts',{}, {window:{confirm:()=>true,alert:()=>assert.fail('unexpected alert')}});
 assert.equal(accepted.confirmUsedBikePrice('300').price,300);assert.equal(accepted.confirmUsedBikePrice('300').price_confirmed,true);
});
const attrs=load('src/ebikeWeb/utils/usedBikeAttributes.ts',{'./usedBikeSpecs.json':require('../src/ebikeWeb/utils/usedBikeSpecs.json')});
const filters=load('src/ebikeWeb/utils/usedBikeFilters.ts',{'./usedBikeAttributes':attrs});
function listing(fetcher) {
 let config;const exports=load('src/app/used-bikes/listing-data.ts',{
  react:{cache:fn=>fn},
  'next/cache':{unstable_cache:(fn,keys,opts)=>{config={keys,opts};return fn}},
  globalconfig:{ebikeApi:'https://api.example/'},
  '@/ebikeWeb/utils/usedBikeFilters': filters,
 },{fetch:fetcher});return {...exports,config};
}
test('anonymous listing cache separates page keys and expires in 60 seconds',async()=>{
 const requests=[];const r=listing(async(url,opts)=>{requests.push(JSON.parse(opts.body));return {ok:true,json:async()=>({total:13,data:[{id:1}]})}});
 await r.getPublicUsedBikeListing(1);await r.getPublicUsedBikeListing(2);
 assert.equal(r.config.opts.revalidate,60);
 assert.equal(requests[0].page,1);assert.equal(requests[1].page,2);
 for(const req of requests){for(const flag of ['approved_only','exclude_sold','require_image','summary_only'])assert.equal(req[flag],true);assert.ok(!('uid' in req));}
});
test('backend failures are thrown so a successful empty listing cannot be cached',async()=>{
 await assert.rejects(listing(async()=>({ok:false,status:503})).getPublicUsedBikeListing(1),/503/);
 await assert.rejects(listing(async()=>({ok:true,json:async()=>({total:0,data:[],success:false})})).getPublicUsedBikeListing(1),/Invalid/);
});
