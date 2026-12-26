"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/app/lib/i18n.jsx";
import styles from "./dashboard.module.css";

export default function MobileNav({ lang = "en" }) {
  const pathname = usePathname() || "";
  const links = [
    { title: t(lang, "common.dashboard"), path: "/dashboard" },
    { title: t(lang, "common.users"), path: "/dashboard/users" },
    { title: t(lang, "common.camera"), path: "/dashboard/camera" },
    { title: t(lang, "common.reservations"), path: "/dashboard/products" },
    { title: t(lang, "common.settings"), path: "/dashboard/settings" },
    { title: t(lang, "common.home"), path: "/" },
  ];
  return (
    <nav className={styles.mobileNav} aria-label={t(lang, "nav.dashboardNav")}>
      {links.map((link) => {
        const active =
          link.path === "/dashboard"
            ? pathname === "/dashboard"
            : link.path === "/"
              ? pathname === "/"
              : pathname === link.path || pathname.startsWith(`${link.path}/`);
        return (
          <Link
            key={link.path}
            href={link.path}
            className={active ? styles.mobileActive : undefined}
            aria-current={active ? "page" : undefined}
          >
            {link.title}
          </Link>
        );
      })}
    </nav>
  );
}
