import { getPrefs } from "../lib/prefs.jsx";
import LoginForm from "../ui/login/loginForm/loginForm.jsx";
import { PreferencesBar } from "../ui/preferences.jsx";
import styles from "../ui/login/login.module.css";

export const metadata = { title: "Login" };

export default function LoginPage() {
  const prefs = getPrefs();
  return (
    <main className={styles.container}>
      <div className={styles.topBar}>
        <PreferencesBar initial={prefs} lang={prefs.lang} />
      </div>
      <LoginForm lang={prefs.lang} />
    </main>
  );
}
