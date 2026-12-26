"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdHome, MdVideocam } from "react-icons/md";
import { t } from "@/app/lib/i18n.jsx";
import { PreferencesBar } from "@/app/ui/preferences.jsx";
import styles from "./navbar.module.css";

const TITLE_KEYS = [
  [/^\/dashboard\/users\/add$/, "users.addTitle"],
  [/^\/dashboard\/users\/.+$/, "users.editTitle"],
  [/^\/dashboard\/users$/, "common.users"],
  [/^\/dashboard\/products\/add$/, "plans.addTitle"],
  [/^\/dashboard\/products\/.+$/, "plans.editTitle"],
  [/^\/dashboard\/products$/, "common.reservations"],
  [/^\/dashboard\/camera$/, "common.liveCamera"],
  [/^\/dashboard\/settings$/, "common.settings"],
  [/^\/dashboard$/, "common.dashboard"],
];

export default function Navbar({ lang = "en", prefs }) {
  const pathname = usePathname() || "/dashboard";
  const titleKey =
    TITLE_KEYS.find(([pattern]) => pattern.test(pathname))?.[1] ||
    "common.dashboard";

  return (
    <div className={styles.container}>
      <div>
        <p className={styles.crumb}>{t(lang, "nav.adminCrumb")}</p>
        <h1 className={styles.title}>{t(lang, titleKey)}</h1>
      </div>
      <div className={styles.menu}>
        {prefs ? <PreferencesBar initial={prefs} lang={lang} /> : null}
        <Link className={styles.action} href="/">
          <MdHome aria-hidden="true" /> {t(lang, "common.landingPage")}
        </Link>
        <Link className={styles.action} href="/dashboard/camera">
          <MdVideocam aria-hidden="true" /> {t(lang, "common.liveCamera")}
        </Link>
      </div>
    </div>
  );
}
