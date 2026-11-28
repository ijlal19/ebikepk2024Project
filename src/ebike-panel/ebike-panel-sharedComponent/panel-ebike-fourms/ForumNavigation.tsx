"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./navigation.module.scss";
export default function ForumNavigation({ count }: {
    count: number;
}) {
    const path = usePathname();
    return <div className={styles.overview}>
        <div className={styles.context}><span>COMMUNITY MANAGEMENT</span><span className={styles.count}>{count} results</span></div>
        <nav aria-label="Forum management" className={styles.navigation}>
            {[['all-main-category', 'Main categories'], ['all-sub-category', 'Subcategories'], ['all-threads', 'Threads'], ['all-threads-comments', 'Comments']].map(([route, label]) => <Link key={route} href={`/ebike-panel/dashboard/${route}`} aria-current={path.endsWith(`/${route}`) ? 'page' : undefined}>{label}</Link>)}
        </nav>
    </div>;
}
