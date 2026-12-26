import Link from "next/link";
import { t } from "./lib/i18n.jsx";
import { getPrefs } from "./lib/prefs.jsx";
import Logo from "./ui/logo.jsx";
import { PreferencesBar } from "./ui/preferences.jsx";
import styles from "./ui/account.module.css";

export const metadata = { title: "404" };

export default function NotFound() {
  const prefs = getPrefs();
  const lang = prefs.lang;
  return (
    <main className={styles.page}>
      <header className={styles.nav}>
        <Link href="/" aria-label="SMARTPOOL home">
          <Logo />
        </Link>
        <PreferencesBar initial={prefs} lang={lang} />
      </header>
      <section className={styles.card} style={{ marginTop: 40 }}>
        <span className={styles.role}>404</span>
        <h1>{t(lang, "notFound.title")}</h1>
        <p>{t(lang, "notFound.body")}</p>
        <Link className={styles.primary} href="/">
          {t(lang, "notFound.cta")}
        </Link>
      </section>
    </main>
  );
}
