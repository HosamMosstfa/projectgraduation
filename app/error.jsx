"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { t } from "./lib/i18n.jsx";
import Logo from "./ui/logo.jsx";
import styles from "./ui/account.module.css";

export default function ErrorPage({ error, reset }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    console.error(error);
    setLang(document.documentElement.lang === "ar" ? "ar" : "en");
  }, [error]);

  return (
    <main className={styles.page}>
      <header className={styles.nav}>
        <Link href="/" aria-label="SMARTPOOL home">
          <Logo />
        </Link>
      </header>
      <section className={styles.card} style={{ marginTop: 40 }}>
        <span className={styles.role}>SMARTPOOL</span>
        <h1>{t(lang, "errorPage.title")}</h1>
        <p>{t(lang, "errorPage.body")}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className={styles.primary}
            style={{ border: 0, cursor: "pointer" }}
            onClick={() => reset()}
          >
            {t(lang, "errorPage.retry")}
          </button>
          <Link className={styles.primary} href="/">
            {t(lang, "notFound.cta")}
          </Link>
        </div>
      </section>
    </main>
  );
}
