"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./menuLink.module.css";

export default function MenuLink({ item }) {
  const pathname = usePathname() || "";
  const active =
    item.path === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === item.path || pathname.startsWith(`${item.path}/`);

  return (
    <li>
      <Link
        href={item.path}
        className={`${styles.container} ${active ? styles.active : ""}`}
        aria-current={active ? "page" : undefined}
      >
        {item.icon}
        {item.title}
      </Link>
    </li>
  );
}
