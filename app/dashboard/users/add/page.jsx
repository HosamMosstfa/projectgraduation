import Link from "next/link";
import { addUser } from "@/app/lib/actions.jsx";
import { t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import PasswordField from "@/app/ui/login/passwordField.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import styles from "@/app/ui/dashboard/users/addUser/addUser.module.css";

export const metadata = { title: "Add user" };

export default function AddUserPage({ searchParams }) {
  const lang = getPrefs().lang;
  return (
    <div className={styles.container}>
      <div className={styles.head}>
        <div>
          <h2>{t(lang, "users.addTitle")}</h2>
          <p>{t(lang, "users.addLead")}</p>
        </div>
        <Link className={styles.back} href="/dashboard/users">
          {t(lang, "users.backToUsers")}
        </Link>
      </div>
      {searchParams?.error ? (
        <p className={styles.error} role="alert">
          {searchParams.error}
        </p>
      ) : null}
      <form action={addUser} className={styles.form}>
        <label>
          {t(lang, "common.username")}
          <input
            type="text"
            name="username"
            required
            minLength={3}
            maxLength={30}
            autoComplete="off"
            dir="ltr"
            placeholder={t(lang, "users.usernamePlaceholder")}
          />
        </label>
        <label>
          {t(lang, "common.email")}
          <input type="email" name="email" required dir="ltr" placeholder="name@example.com" />
        </label>
        <PasswordField
          lang={lang}
          autoComplete="new-password"
          hint={t(lang, "auth.passwordHint")}
          showStrength
        />
        <label>
          {t(lang, "common.phone")}
          <input type="tel" name="phone" autoComplete="off" dir="ltr" placeholder={t(lang, "common.optional")} />
        </label>
        <label>
          {t(lang, "common.role")}
          <select name="isAdmin" defaultValue="false">
            <option value="false">{t(lang, "common.client")}</option>
            <option value="true">{t(lang, "common.administrator")}</option>
          </select>
        </label>
        <label>
          {t(lang, "common.status")}
          <select name="isActive" defaultValue="true">
            <option value="true">{t(lang, "common.active")}</option>
            <option value="false">{t(lang, "common.passive")}</option>
          </select>
        </label>
        <label className={styles.wide}>
          {t(lang, "common.address")}
          <textarea name="address" rows="3" placeholder={t(lang, "common.optional")} />
        </label>
        <SubmitButton lang={lang} label={t(lang, "users.createUser")} />
      </form>
    </div>
  );
}
