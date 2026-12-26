import { auth } from "../../auth.jsx";
import { connectToDB } from "../../lib/utils.jsx";
import { t } from "../../lib/i18n.jsx";
import { getPrefs } from "../../lib/prefs.jsx";
import { PreferencesPanel } from "../../ui/preferences.jsx";
import ServiceStatus from "../../ui/serviceStatus.jsx";
import styles from "../../ui/dashboard/settings.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const session = await auth().catch(() => null);
  let dbConnected = false;
  try {
    await connectToDB();
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  const shortcuts = [
    ["Ctrl + K", t(lang, "settings.shortcutPalette")],
    ["g then s", t(lang, "settings.shortcutSettings")],
    ["g then c", t(lang, "settings.shortcutCamera")],
    ["g then h", t(lang, "settings.shortcutHome")],
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h2>{t(lang, "settings.title")}</h2>
        <p>{t(lang, "settings.lead")}</p>
      </div>

      <section className={styles.card}>
        <h3>{t(lang, "settings.appearance")}</h3>
        <p className={styles.hint}>{t(lang, "settings.appearanceHint")}</p>
        <PreferencesPanel initial={prefs} lang={lang} />
      </section>

      <div className={styles.twoCol}>
        <section className={styles.card}>
          <h3>{t(lang, "settings.system")}</h3>
          <p className={styles.hint}>{t(lang, "settings.systemHint")}</p>
          <dl className={styles.rows}>
            <div>
              <dt>{t(lang, "settings.detectionService")}</dt>
              <dd>
                <ServiceStatus lang={lang} />
              </dd>
            </div>
            <div>
              <dt>{t(lang, "settings.database")}</dt>
              <dd>
                <span className={dbConnected ? styles.ok : styles.bad}>
                  {dbConnected
                    ? t(lang, "settings.connected")
                    : t(lang, "settings.notConnected")}
                </span>
              </dd>
            </div>
            <div>
              <dt>{t(lang, "settings.signedInAs")}</dt>
              <dd className="ltr">{session?.user?.username || "—"}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.card}>
          <h3>{t(lang, "settings.shortcuts")}</h3>
          <dl className={styles.rows}>
            {shortcuts.map(([keys, label]) => (
              <div key={keys}>
                <dt>{label}</dt>
                <dd>
                  <kbd className="ltr">{keys}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
