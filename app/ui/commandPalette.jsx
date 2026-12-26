"use client";

// Ctrl/⌘+K quick navigation for the whole project. The route list
// follows the visitor's role, so clients never see admin pages.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MdSearch } from "react-icons/md";
import { t } from "../lib/i18n.jsx";
import styles from "./commandPalette.module.css";

export default function CommandPalette({ lang, role }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  const routes = useMemo(() => {
    const base = [
      { label: t(lang, "common.home"), href: "/" },
      { label: t(lang, "nav.how"), href: "/#how" },
      { label: t(lang, "nav.features"), href: "/#features" },
      { label: t(lang, "nav.faq"), href: "/#faq" },
    ];
    if (role === "admin") {
      base.push(
        { label: t(lang, "common.dashboard"), href: "/dashboard" },
        { label: t(lang, "common.liveCamera"), href: "/dashboard/camera" },
        { label: t(lang, "common.users"), href: "/dashboard/users" },
        { label: t(lang, "common.addNewUser"), href: "/dashboard/users/add" },
        { label: t(lang, "common.reservations"), href: "/dashboard/products" },
        { label: t(lang, "common.addNewPlan"), href: "/dashboard/products/add" },
        { label: t(lang, "common.settings"), href: "/dashboard/settings" },
        { label: t(lang, "common.myAccount"), href: "/account" }
      );
    } else if (role === "client") {
      base.push({ label: t(lang, "common.myAccount"), href: "/account" });
    } else {
      base.push(
        { label: t(lang, "common.login"), href: "/login" },
        { label: t(lang, "common.createAccount"), href: "/register" }
      );
    }
    return base;
  }, [lang, role]);

  const matches = routes.filter((route) =>
    route.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    let gPressedAt = 0;
    const onKey = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const key = event.key.toLowerCase();
        if (key === "g") {
          gPressedAt = Date.now();
        } else if (Date.now() - gPressedAt < 900) {
          if (key === "h") router.push("/");
          if (key === "s" && role === "admin") router.push("/dashboard/settings");
          if (key === "c" && role === "admin") router.push("/dashboard/camera");
          gPressedAt = 0;
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
        setQuery("");
        setIndex(0);
      }
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [role, router]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const go = (href) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className={styles.palette} role="dialog" aria-modal="true" aria-label={t(lang, "nav.quickNav")}>
        <div className={styles.searchRow}>
          <MdSearch aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIndex((value) => Math.min(value + 1, matches.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setIndex((value) => Math.max(value - 1, 0));
              } else if (event.key === "Enter" && matches[index]) {
                go(matches[index].href);
              }
            }}
            placeholder={t(lang, "nav.quickNavPlaceholder")}
            aria-label={t(lang, "nav.quickNav")}
          />
          <kbd>esc</kbd>
        </div>
        <ul className={styles.list}>
          {matches.length ? (
            matches.map((route, routeIndex) => (
              <li key={route.href + route.label}>
                <button
                  type="button"
                  className={routeIndex === index ? styles.active : undefined}
                  onMouseEnter={() => setIndex(routeIndex)}
                  onClick={() => go(route.href)}
                >
                  <span>{route.label}</span>
                  <small className="ltr">{route.href}</small>
                </button>
              </li>
            ))
          ) : (
            <li className={styles.empty}>{t(lang, "nav.noMatches")}</li>
          )}
        </ul>
        <p className={styles.hint}>{t(lang, "nav.quickNavHint")} · Ctrl+K</p>
      </div>
    </div>
  );
}
