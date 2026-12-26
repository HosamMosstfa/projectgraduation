import Link from "next/link";
import { addProduct } from "@/app/lib/actions.jsx";
import { t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import {
  ageGroups,
  planDays,
  planOptionLabel,
  planPrices,
  planTimes,
} from "@/app/ui/dashboard/planOptions.jsx";
import styles from "@/app/ui/dashboard/products/addProduct/addProduct.module.css";

export const metadata = { title: "Add reservation plan" };

export default function AddReservationPage({ searchParams }) {
  const lang = getPrefs().lang;
  return (
    <div className={styles.container}>
      <div className={styles.head}>
        <div>
          <h2>{t(lang, "plans.addTitle")}</h2>
          <p>{t(lang, "plans.addLead")}</p>
        </div>
        <Link className={styles.back} href="/dashboard/products">
          {t(lang, "plans.backToPlans")}
        </Link>
      </div>
      {searchParams?.error ? (
        <p className={styles.error} role="alert">
          {searchParams.error}
        </p>
      ) : null}
      <form action={addProduct} className={styles.form}>
        <label>
          {t(lang, "plans.title")}
          <input
            type="text"
            name="title"
            required
            maxLength={120}
            placeholder={t(lang, "plans.titlePlaceholder")}
          />
        </label>
        <label>
          {t(lang, "plans.ageGroup")}
          <select name="cat" required defaultValue="">
            <option value="" disabled>
              {t(lang, "plans.chooseAge")}
            </option>
            {ageGroups.map((group) => (
              <option key={group.value} value={group.value}>
                {planOptionLabel(lang, "ageGroups", group.value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "plans.price")}
          <select name="price" required defaultValue="">
            <option value="" disabled>
              {t(lang, "plans.choosePrice")}
            </option>
            {planPrices.map((price) => (
              <option key={price} value={price}>
                ${price}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "plans.days")}
          <select name="day" required defaultValue="">
            <option value="" disabled>
              {t(lang, "plans.chooseDays")}
            </option>
            {planDays.map((day) => (
              <option key={day.value} value={day.value}>
                {planOptionLabel(lang, "days", day.value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "plans.time")}
          <select name="time" required defaultValue="">
            <option value="" disabled>
              {t(lang, "plans.chooseTime")}
            </option>
            {planTimes.map((time) => (
              <option key={time.value} value={time.value}>
                {planOptionLabel(lang, "times", time.value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "plans.contactPhone")}
          <input type="tel" name="phone" dir="ltr" placeholder={t(lang, "common.optional")} />
        </label>
        <label className={styles.wide}>
          {t(lang, "plans.description")}
          <textarea
            name="desc"
            rows="4"
            required
            placeholder={t(lang, "plans.descPlaceholder")}
          />
        </label>
        <SubmitButton lang={lang} label={t(lang, "plans.createPlan")} />
      </form>
    </div>
  );
}
