import { getPrefs } from "../lib/prefs.jsx";
import RegisterForm from "../ui/login/registerForm/registerForm.jsx";
import { PreferencesBar } from "../ui/preferences.jsx";
import styles from "../ui/login/login.module.css";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  const prefs = getPrefs();
  return (
    <main className={styles.container}>
      <div className={styles.topBar}>
        <PreferencesBar initial={prefs} lang={prefs.lang} />
      </div>
      <RegisterForm lang={prefs.lang} />
    </main>
  );
}
