import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateUser } from "@/app/lib/actions.jsx";
import { fetchUser } from "@/app/lib/data.jsx";
import { formatDate, t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import PasswordField from "@/app/ui/login/passwordField.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import styles from "@/app/ui/dashboard/users/singleUser/singleUser.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params, searchParams }) {
  const lang = getPrefs().lang;
  const user = await fetchUser(params.id).catch(() => null);
  if (!user) notFound();

  return (
    <div className={styles.container}>
      <div className={styles.infoContainer}>
        <div className={styles.imgContainer}>
          <Image src={user.img || "/noavatar.png"} alt="" fill />
        </div>
        <strong className="ltr">{user.username}</strong>
        <span>
          {user.isAdmin ? t(lang, "common.administrator") : t(lang, "common.client")} ·{" "}
          {user.isActive === false ? t(lang, "common.passive") : t(lang, "common.active")}
        </span>
        <span>
          {t(lang, "common.memberSince")} {formatDate(lang, user.createdAt)}
        </span>
        <Link className={styles.back} href="/dashboard/users">
          {t(lang, "users.backToUsers")}
        </Link>
      </div>

      <div className={styles.formContainer}>
        {searchParams?.error ? (
          <p className={styles.error} role="alert">
            {searchParams.error}
          </p>
        ) : null}
        <form action={updateUser} className={styles.form}>
          <input type="hidden" name="id" value={user.id} />
          <label>
            {t(lang, "common.username")}
            <input
              type="text"
              name="username"
              required
              minLength={3}
              maxLength={30}
              dir="ltr"
              defaultValue={user.username}
            />
          </label>
          <label>
            {t(lang, "common.email")}
            <input type="email" name="email" required dir="ltr" defaultValue={user.email} />
          </label>
          <PasswordField
            lang={lang}
            label={t(lang, "account.newPassword")}
            autoComplete="new-password"
            hint={t(lang, "account.newPasswordHint")}
            required={false}
            showStrength
          />
          <label>
            {t(lang, "common.phone")}
            <input type="tel" name="phone" dir="ltr" defaultValue={user.phone || ""} />
          </label>
          <label>
            {t(lang, "common.address")}
            <textarea name="address" rows="3" defaultValue={user.address || ""} />
          </label>
          <div className={styles.row}>
            <label>
              {t(lang, "common.role")}
              <select name="isAdmin" defaultValue={String(!!user.isAdmin)}>
                <option value="false">{t(lang, "common.client")}</option>
                <option value="true">{t(lang, "common.administrator")}</option>
              </select>
            </label>
            <label>
              {t(lang, "common.status")}
              <select name="isActive" defaultValue={String(user.isActive !== false)}>
                <option value="true">{t(lang, "common.active")}</option>
                <option value="false">{t(lang, "common.passive")}</option>
              </select>
            </label>
          </div>
          <SubmitButton lang={lang} label={t(lang, "common.saveChanges")} />
        </form>
      </div>
    </div>
  );
}
