'use client';
import styles from './index.module.scss';
import { useEffect, useId, useState } from 'react';
import {Dialog,DialogTitle,DialogContent,DialogActions,IconButton} from '@mui/material';
import BookmarkBorderRounded from '@mui/icons-material/BookmarkBorderRounded';
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { marketplaceClient } from '@/ebikeWeb/utils/marketplaceClient';
import { usedBikeFilterUrl } from '@/ebikeWeb/utils/usedBikeFilters';
export function SaveSearch({filters}:{filters:Record<string,any>}) {
 const [open,setOpen]=useState(false);const [name,setName]=useState('');const [message,setMessage]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const id=useId();
 async function save(event:React.FormEvent){
  event.preventDefault();setBusy(true);setError('');
  try{await marketplaceClient('classified/saved-searches','POST',{name:name.trim(),filters});setMessage('Search saved. You can find your alerts in My Ads.');setOpen(false);}
  catch(e){const text=e instanceof Error?e.message:'';setError(/log in|session/i.test(text)?'Please sign in to save this search.':'We couldn’t save your search. Please try again.');}
  finally{setBusy(false);}
 }
 return <div className={styles.saveSearch}>
  <button type="button" className={styles.saveTrigger} onClick={()=>{setOpen(true);setError('')}}><BookmarkBorderRounded/>Save search</button>
  {message&&<p role="status" className={styles.success}>{message}</p>}
  <Dialog open={open} onClose={()=>{if(!busy)setOpen(false)}} maxWidth="xs" fullWidth PaperProps={{className:styles.saveDialog}} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
   <form onSubmit={save}>
    <DialogTitle id={`${id}-icon`} component="div" className={styles.dialogTitle}><span className={styles.bell}><NotificationsNoneRounded/></span><IconButton aria-label="Close save search" onClick={()=>setOpen(false)} disabled={busy}><CloseRounded/></IconButton></DialogTitle>
    <DialogContent className={styles.dialogBody}><h2 id={`${id}-title`}>Find it first. Save your search.</h2><p id={`${id}-description`}>Keep this search handy and see new matching bikes in My Ads.</p>
     <label htmlFor={`${id}-name`}>Search name</label><input autoFocus id={`${id}-name`} required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. My next bike in Karachi"/>
     <div className={styles.alertNote}><NotificationsNoneRounded/><span>You can pause or manage alerts anytime from My Ads.</span></div>
     {error&&<p role="alert" className={styles.dialogError}>{error}</p>}
    </DialogContent>
    <DialogActions className={styles.dialogActions}><button type="button" onClick={()=>setOpen(false)} disabled={busy}>Cancel</button><button type="submit" className={styles.primary} disabled={busy||!name.trim()}>{busy?'Saving…':'Save and enable alerts'}</button></DialogActions>
   </form>
  </Dialog>
 </div>;
}
export function SavedSearches() {
    const [rows, setRows] = useState<any[]>([]);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    async function load() { setRows(await marketplaceClient('classified/saved-searches')); }
    useEffect(() => { load().catch(e => setMessage(e.message)); }, []);
    async function action(id: number, method: string, body?: any) { setBusy(true); try {
        await marketplaceClient(`classified/saved-searches/${id}`, method, body);
        await load();
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to update search.');
    }
    finally {
        setBusy(false);
    } }
    return <section className={styles.actions} style={{ padding: 16, margin: '20px 0', border: '1px solid #ddd' }}><h2>Saved searches and new-ad alerts</h2>{message && <p role="status">{message}</p>}{!rows.length && <p>Save a search from the used-bike results page to see new matching ads here.</p>}{rows.map(row => <article key={row.id} style={{ borderBottom: '1px solid #ddd', padding: 12 }}><h3>{row.name}</h3><p>{row.enabled ? `${row.newAds} new matching ads since you last checked` : 'Alerts paused'}</p><a href={usedBikeFilterUrl(row.filters)}>View matching bikes</a><button disabled={busy} onClick={() => action(row.id, 'PUT', { markSeen: true })}>Mark checked</button><button disabled={busy} onClick={() => action(row.id, 'PUT', { enabled: !row.enabled })}>{row.enabled ? 'Pause alerts' : 'Enable alerts'}</button><button disabled={busy} onClick={() => action(row.id, 'DELETE')}>Delete saved search</button></article>)}</section>;
}
export function RenewAd({ ad, admin = false, onRenew }: {
    ad: any;
    admin?: boolean;
    onRenew?: () => void;
}) {
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    return <div className={styles.actions}><span>{ad.is_sold ? 'Sold' : ad.expiresAt && new Date(ad.expiresAt).getTime() <= Date.now() ? 'Expired' : ad.expiresAt ? 'Active until ' + new Date(ad.expiresAt).toLocaleDateString('en-PK') : 'Availability not recently confirmed'}</span> {!ad.is_sold && <button type="button" disabled={busy} onClick={async () => { setBusy(true); try {
        await marketplaceClient(`classified/${ad.id}/renew`, 'POST', {}, admin);
        setMessage('Availability confirmed for 60 days.');
        onRenew?.();
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to renew.');
    }
    finally {
        setBusy(false);
    } }}>Confirm still available / renew</button>}{message && <p role="status">{message}</p>}</div>;
}
export function ReportAd({ id }: {
    id: number;
}) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    return <section className={styles.actions} style={{ margin: '16px 0' }}><button type="button" onClick={() => setOpen(!open)}>Report this ad</button>{open && <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try {
        await marketplaceClient(`classified/${id}/report`, 'POST', { reason });
        setMessage('Report submitted for review.');
        setOpen(false);
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to report.');
    }
    finally {
        setBusy(false);
    } }}><label>Describe the issue<textarea required minLength={10} maxLength={500} value={reason} onChange={e => setReason(e.target.value)}/></label><button disabled={busy}>Submit report</button></form>}{message && <p role="status">{message}</p>}</section>;
}
