import { t } from "../lib/i18n.jsx";
import { getPrefs } from "../lib/prefs.jsx";
import styles from "../ui/dashboard/dashboard.module.css";

export default function DashboardLoading() {
  const lang = getPrefs().lang;
  return (
    <div className={styles.notice} role="status" aria-busy="true">
      <div className={styles.skeleton} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <h1>{t(lang, "common.loading")}</h1>
      <p>{t(lang, "dashboard.loadingBody")}</p>
    </div>
  );
}
