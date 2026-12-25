'use client';
import styles from './index.module.scss';
import { useEffect, useId, useState } from 'react';
import {Dialog,DialogTitle,DialogContent,DialogActions,IconButton} from '@mui/material';
import BookmarkBorderRounded from '@mui/icons-material/BookmarkBorderRounded';
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { marketplaceClient } from '@/ebikeWeb/utils/marketplaceClient';
import { usedBikeFilterUrl } from '@/ebikeWeb/utils/usedBikeFilters';
import { usedBikeAvailability, usedBikeAvailabilityUntil } from '@/ebikeWeb/utils/usedBikeAvailability';
import { formatUsedBikeLastUpdate } from '@/ebikeWeb/utils/usedBikeDate';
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
    onRenew?: (changes: any) => void;
}) {
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function updateAvailability(available: boolean) {
        const question = available
            ? 'Have you called the seller and confirmed that this bike is still available? This starts a new 90-day availability period.'
            : 'Has the seller confirmed that this bike is sold? It will be removed from active listings.';
        if (!window.confirm(question)) return;
        setBusy(true);
        setMessage('');
        setError('');
        try {
            const changes = await marketplaceClient(`admin/used-bike-listings/${ad.id}/availability`, 'POST', { available }, true);
            onRenew?.(changes);
            setMessage(available ? 'Availability confirmed for 90 days.' : 'Ad marked as sold.');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unable to update availability. Please retry.');
        } finally {
            setBusy(false);
        }
    }
    const availability = usedBikeAvailability(ad);
    const until = usedBikeAvailabilityUntil(ad);
    return <div className={styles.actions} aria-busy={busy}>
        <p><strong>Status:</strong> {availability === 'sold' ? 'Sold' : availability === 'active' ? `Active until ${formatUsedBikeLastUpdate(until)}` : 'Availability confirmation overdue'}</p>
        {admin ? <>
            <p><strong>Last availability confirmation:</strong> {formatUsedBikeLastUpdate(ad.lastConfirmedAt)}</p>
            <p>Call the seller before confirming availability or marking this bike as sold. These actions save immediately.</p>
            <button type="button" disabled={busy} onClick={() => updateAvailability(true)}>{busy ? 'Saving…' : ad.is_sold ? 'Confirm available again (90 days)' : 'Confirm availability (90 days)'}</button>
            <button type="button" disabled={busy || Boolean(ad.is_sold)} onClick={() => updateAvailability(false)}>Mark as sold</button>
        </> : !ad.is_sold && <p>Our team confirms availability by contacting the seller.</p>}
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
    </div>;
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
