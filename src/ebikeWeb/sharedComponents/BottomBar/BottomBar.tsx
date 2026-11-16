"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AddRounded, HomeOutlined, HomeRounded, PersonOutlineRounded,
  TwoWheelerOutlined, ViewAgendaOutlined,
} from "@mui/icons-material";
import { isLoginUser } from "@/genericFunctions/geneFunc";
import styles from "./bottomBar.module.scss";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  requiresLogin?: boolean;
  sell?: boolean;
};

export default function BottomBar({ onLogin }: { onLogin: () => void }) {
  const pathname = usePathname();
  const sellPath = "/used-bikes/sell-used-bike";
  const items: NavItem[] = [
    {
      label: "Home", href: "/",
      icon: pathname === "/" || pathname === "/home" ? <HomeRounded /> : <HomeOutlined />,
    },
    { label: "Used Bikes", href: "/used-bikes", icon: <TwoWheelerOutlined /> },
    { label: "Sell", href: sellPath, icon: <AddRounded />, requiresLogin: true, sell: true },
    { label: "My Ads", href: "/my-ads", icon: <ViewAgendaOutlined />, requiresLogin: true },
    { label: "Account", href: "/profile", icon: <PersonOutlineRounded />, requiresLogin: true },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/home";
    if (href === "/used-bikes" && pathname === sellPath) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className={styles.bottomBar} aria-label="Mobile navigation">
      <div className={styles.inner}>
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.item} ${item.sell ? styles.sell : ""} ${active ? styles.active : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                if (item.requiresLogin && !isLoginUser()?.login) {
                  event.preventDefault();
                  onLogin();
                }
              }}
            >
              <span className={styles.icon}>{item.icon}</span>
              <span className={styles.label}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
