'use client';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import CloudOffRounded from '@mui/icons-material/CloudOffRounded';
import styles from './error.module.scss';
export default function UsedBikeError({reset}:{reset:()=>void}){
 return <main className={styles.main}><section role="alert"><span className={styles.icon}><CloudOffRounded/></span><p className={styles.eyebrow}>LET’S TRY THAT AGAIN</p><h1>We couldn’t load these bikes.</h1><p>The listings are taking a little longer to respond. Please try again in a moment.</p><div><button onClick={()=>reset()}><RefreshRounded/>Try again</button><a href="/used-bikes">Back to used bikes</a></div></section></main>;
}
