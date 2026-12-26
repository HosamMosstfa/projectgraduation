import { t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import styles from "./footer.module.css";

export default function Footer() {
  const lang = getPrefs().lang;
  return (
    <div className={styles.container}>
      <div className={styles.logo}>SMARTPOOL</div>
      <div className={styles.text}>{t(lang, "landing.footerLine")}</div>
    </div>
  );
}
