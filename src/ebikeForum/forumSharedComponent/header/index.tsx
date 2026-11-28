"use client";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import { isLoginUser } from "@/genericFunctions/geneFunc";
import Create_thread_popup from "../thread_popup";
import styles from "./index.module.scss";
function ForumHeader() {
    const [user, setUser] = useState<any>(null);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    useEffect(() => { const session = isLoginUser(); if (session?.login)
        setUser(session.info); }, []);
    useEffect(() => { setSearch(params.get("q") || ""); }, [params]);
    const sort = params.get("sort") || "";
    const tabs = [{ label: "All forums", sort: "" }, { label: "Latest", sort: "new" }, { label: "Most viewed", sort: "top" }];
    return (<header className={styles.banner_box}>
            <div className={styles.hero}>
                <div className={styles.hero_copy}>
                    <Link href="/forum" className={styles.eyebrow}>EBIKE COMMUNITY</Link>
                    <h1>Every ride starts with a conversation.</h1>
                    <p>Ask questions, share your experience, and connect with riders across Pakistan.</p>
                </div>
                <button className={styles.create_btn} onClick={() => {
            if (!user?.id) {
                alert("You must be logged in to post a thread.");
                return;
            }
            setOpen(true);
        }}><AddIcon /> Start a discussion</button>
            </div>
            <div className={styles.toolbar}>
                <nav aria-label="Forum navigation" className={styles.tabs}>
                    {tabs.map(tab => {
            const query = new URLSearchParams(params.toString());
            if (tab.sort)
                query.set("sort", tab.sort);
            else
                query.delete("sort");
            const base = pathname.startsWith("/forum") ? pathname : "/forum";
            return <Link key={tab.label} href={`${base}${query.size ? `?${query}` : ""}`} aria-current={sort === tab.sort ? "page" : undefined} className={sort === tab.sort ? styles.active : ""}>{tab.label}</Link>;
        })}
                </nav>
                <form role="search" className={styles.search} onSubmit={event => {
            event.preventDefault();
            const query = new URLSearchParams(params.toString());
            if (search.trim())
                query.set("q", search.trim());
            else
                query.delete("q");
            const base = pathname.startsWith("/forum") ? pathname : "/forum";
            router.push(`${base}${query.size ? `?${query}` : ""}`);
        }}>
                    <input aria-label="Search forums" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search conversations…"/>
                    <button aria-label="Search" type="submit"><SearchIcon /></button>
                </form>
            </div>
            <Create_thread_popup open={open} setOpen={setOpen} IsLogin={user} onThreadCreated={() => { window.location.reload(); }}/>
        </header>);
}
export default function Header() { return <Suspense fallback={null}><ForumHeader /></Suspense>; }
