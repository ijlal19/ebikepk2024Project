'use client';
import { useEffect, useState } from 'react';
import { BrandArr } from '@/ebikeWeb/constants/globalData';
import { marketplaceClient } from '@/ebikeWeb/utils/marketplaceClient';
import { buildUsedBikePath } from '@/ebikeWeb/utils/usedBikeUrl';
import styles from './index.module.scss';
import { usedBikeAvailability } from '@/ebikeWeb/utils/usedBikeAvailability';
const blankPage = { slug: '', title: '', heading: '', intro: '', rules: {}, relatedSlugs: [], published: false, indexable: false, minAds: 3 };
const blankModel = { brandId: '', name: '', slug: '', aliases: [] };
export default function MarketplacePanel() {
    const [data, setData] = useState<any>({ pages: [], catalogue: [], reports: [], quality: [] });
    const [page, setPage] = useState<any>(blankPage);
    const [model, setModel] = useState<any>(blankModel);
    const [rules, setRules] = useState('{}');
    const [related, setRelated] = useState('');
    const [aliases, setAliases] = useState('');
    const [candidates, setCandidates] = useState<any[]>([]);
    const [chosen, setChosen] = useState<number[]>([]);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const request = (path: string, method = 'GET', body?: any) => marketplaceClient('admin/' + path, method, body, true);
    async function reload() { setData(await request('used-bike-marketplace')); }
    async function run(action: () => Promise<any>, success = 'Saved.') { setBusy(true); setMessage(''); try {
        await action();
        await reload();
        setMessage(success);
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to save.');
    }
    finally {
        setBusy(false);
    } }
    useEffect(() => { reload().catch(e => setMessage(e.message)); }, []);
    const field = (key: string, label: string) => <label>{label}<input value={page[key] ?? ''} required maxLength={key === 'slug' ? 100 : 180} onChange={e => setPage({ ...page, [key]: e.target.value })}/></label>;
    return <main className={styles.main}><h1>Used bike categories and models</h1><p>Publish useful pages with verified inventory. Unknown ad details remain blank. Indexing also requires the minimum active-ad count.</p>
 {message && <p role="status">{message}</p>}
 <section><h2>Category pages</h2><button onClick={() => { setPage(blankPage); setRules('{}'); setRelated(''); }}>New category page</button><div className={styles.scroll}><table><thead><tr><th>Page</th><th>Published</th><th>Index enabled</th><th /></tr></thead><tbody>{data.pages.map((p: any) => <tr key={p.id}><td><a href={'/used-bikes/' + p.slug} target="_blank" rel="noreferrer">{p.heading}</a></td><td>{p.published ? 'Yes' : 'Draft'}</td><td>{p.indexable ? 'Yes' : 'No'}</td><td><button onClick={() => { setPage(p); setRules(JSON.stringify(p.rules, null, 2)); setRelated(p.relatedSlugs.join(', ')); }}>Edit</button></td></tr>)}</tbody></table></div></section>
 <form onSubmit={e => { e.preventDefault(); run(async () => { const parsed = JSON.parse(rules); await request('used-bike-pages' + (page.id ? '/' + page.id : ''), page.id ? 'PUT' : 'POST', { ...page, rules: parsed, minAds: Number(page.minAds), relatedSlugs: related.split(',').map(s => s.trim()).filter(Boolean) }); }); }}>
 <h2>{page.id ? 'Edit category' : 'New category'}</h2><div className={styles.grid}>{field('slug', 'URL slug')}{field('title', 'SEO title')}{field('heading', 'Page heading')}<label>Minimum active ads<input type="number" min="1" max="100" value={page.minAds} onChange={e => setPage({ ...page, minAds: e.target.value })}/></label></div>
 <label>Helpful page introduction<textarea required maxLength={4000} value={page.intro} onChange={e => setPage({ ...page, intro: e.target.value })}/></label>
 <label>Selection rules (JSON)<textarea required value={rules} onChange={e => setRules(e.target.value)}/></label><p>Examples: {'{"min_price":1,"max_price":50000}'} or {'{"modelId":1}'} or {'{"powerType":"electric","vehicleType":"scooter"}'}. Model IDs are shown below.</p>
 <label>Related category slugs, separated by commas<input value={related} onChange={e => setRelated(e.target.value)}/></label>
 <label className={styles.check}><input type="checkbox" checked={page.published} onChange={e => setPage({ ...page, published: e.target.checked })}/>Published</label>
 <label className={styles.check}><input type="checkbox" checked={page.indexable} onChange={e => setPage({ ...page, indexable: e.target.checked })}/>Allow indexing when enough active ads exist</label>
 <p>Changing an existing slug creates a permanent redirect from the old URL.</p><button disabled={busy}>Save category</button></form>
 <section><h2>Model catalogue</h2><button onClick={() => { setModel(blankModel); setAliases(''); setCandidates([]); }}>New model</button><div className={styles.scroll}><table><thead><tr><th>ID</th><th>Brand / model</th><th>Aliases</th><th /></tr></thead><tbody>{data.catalogue.map((m: any) => <tr key={m.id}><td>{m.id}</td><td>{BrandArr.find(b => String(b.id) === String(m.brandId))?.brandName} {m.name}</td><td>{m.aliases.join(', ')}</td><td><button onClick={() => { setModel(m); setAliases(m.aliases.join(', ')); setCandidates([]); setChosen([]); }}>Edit / backfill</button></td></tr>)}</tbody></table></div></section>
 <form onSubmit={e => { e.preventDefault(); run(() => request('used-bike-models' + (model.id ? '/' + model.id : ''), model.id ? 'PUT' : 'POST', { ...model, brandId: Number(model.brandId), aliases: aliases.split(',').map(s => s.trim()).filter(Boolean) })); }}><h2>{model.id ? 'Edit model' : 'New model'}</h2>
 <label>Brand<select required disabled={!!model.id} value={model.brandId} onChange={e => setModel({ ...model, brandId: e.target.value })}><option value="">Select brand</option>{BrandArr.map(b => <option key={b.id} value={b.id}>{b.brandName}</option>)}</select></label>
 {['name', 'slug'].map(key => <label key={key}>{key === 'name' ? 'Model name' : 'Catalogue slug'}<input required maxLength={100} value={model[key]} onChange={e => setModel({ ...model, [key]: e.target.value })}/></label>)}
 <label>Aliases, separated by commas<input value={aliases} onChange={e => setAliases(e.target.value)}/></label><button disabled={busy}>Save model</button>
 {model.id && <button type="button" disabled={busy} onClick={() => run(async () => { setCandidates(await request(`used-bike-models/${model.id}/candidates`)); setChosen([]); }, 'Candidates loaded. Inspect each ad before assigning.')}>Find backfill candidates</button>}
 </form>
 {model.id && candidates.length > 0 && <section><h2>Verify before backfill</h2>{candidates.map(ad => <label key={ad.id} className={styles.check}><input type="checkbox" checked={chosen.includes(ad.id)} onChange={e => setChosen(e.target.checked ? [...chosen, ad.id] : chosen.filter(id => id !== ad.id))}/><a href={buildUsedBikePath(ad)} target="_blank" rel="noreferrer">#{ad.id}: {ad.title}</a> — current model: {ad.modelName}</label>)}<button disabled={busy || !chosen.length} onClick={() => run(async () => { await request(`used-bike-models/${model.id}/backfill`, 'POST', { ids: chosen }); setCandidates([]); setChosen([]); }, 'Verified ads assigned.')}>Assign selected ads to {model.name}</button></section>}
 <section><h2>Ad quality review</h2><p>Latest 100 ads with a missing model/power type, suspicious price, missing photos or unconfirmed availability. Confirm details before editing.</p><div className={styles.scroll}><table><thead><tr><th>Ad</th><th>Review reasons</th></tr></thead><tbody>{(data.quality || []).map((ad: any) => <tr key={ad.id}><td><a href={`/ebike-panel/dashboard/edit-classified-ads/${ad.id}`}>{ad.title}</a></td><td>{[!ad.images?.length ? 'Photos missing' : null, ad.price == null || Number(ad.price) < 10000 ? 'Price review' : null, !ad.powerType ? 'Power unknown' : null, !ad.modelId ? 'Model not mapped' : null, usedBikeAvailability(ad) === 'unconfirmed' ? 'Availability unconfirmed' : null].filter(Boolean).join(', ')}</td></tr>)}</tbody></table></div></section>
 <section><h2>Open ad reports</h2>{!data.reports.length && <p>No open reports.</p>}{data.reports.map((r: any) => <article key={r.id}><p>Ad #{r.adId}: {r.reason}</p>{['resolved', 'dismissed'].map(status => <button disabled={busy} key={status} onClick={() => run(() => request(`used-bike-reports/${r.id}`, 'PUT', { status }))}>{status}</button>)}</article>)}</section>
 </main>;
}
