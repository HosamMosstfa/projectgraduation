import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProduct } from "@/app/lib/actions.jsx";
import { fetchProduct } from "@/app/lib/data.jsx";
import { formatNumber, t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import {
  ageGroups,
  cleanDescription,
  legacyCategory,
  planDays,
  planOptionLabel,
  planTimes,
} from "@/app/ui/dashboard/planOptions.jsx";
import styles from "@/app/ui/dashboard/products/singleProduct/singleProduct.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit reservation plan" };

export default async function EditReservationPage({ params, searchParams }) {
  const lang = getPrefs().lang;
  const product = await fetchProduct(params.id).catch(() => null);
  if (!product) notFound();

  const category = legacyCategory(product);
  const dayKnown = planDays.some((day) => day.value === product.day);
  const timeKnown = planTimes.some((time) => time.value === product.time);

  return (
    <div className={styles.container}>
      <div className={styles.infoContainer}>
        <div className={styles.imgContainer}>
          <Image src={product.img || "/noproduct.jpg"} alt="" fill />
        </div>
        <strong>{product.title}</strong>
        <span>
          {category
            ? planOptionLabel(lang, "ageGroups", category)
            : t(lang, "plans.planFallback")}{" "}
          · ${formatNumber(lang, product.price)}
        </span>
        <Link className={styles.back} href="/dashboard/products">
          {t(lang, "plans.backToPlans")}
        </Link>
      </div>

      <div className={styles.formContainer}>
        {searchParams?.error ? (
          <p className={styles.error} role="alert">
            {searchParams.error}
          </p>
        ) : null}
        <form action={updateProduct} className={styles.form}>
          <input type="hidden" name="id" value={product.id} />
          <label>
            {t(lang, "plans.title")}
            <input
              type="text"
              name="title"
              required
              maxLength={120}
              defaultValue={product.title}
            />
          </label>
          <div className={styles.row}>
            <label>
              {t(lang, "plans.ageGroup")}
              <select name="cat" required defaultValue={category}>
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
              {t(lang, "plans.priceLabel")}
              <input
                type="number"
                name="price"
                required
                min="0"
                max="100000"
                step="1"
                dir="ltr"
                defaultValue={product.price}
              />
            </label>
          </div>
          <div className={styles.row}>
            <label>
              {t(lang, "plans.days")}
              <select name="day" required defaultValue={product.day}>
                {!dayKnown && product.day ? (
                  <option value={product.day}>{product.day}</option>
                ) : null}
                {planDays.map((day) => (
                  <option key={day.value} value={day.value}>
                    {planOptionLabel(lang, "days", day.value)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t(lang, "plans.time")}
              <select name="time" required defaultValue={product.time || ""}>
                {!timeKnown && product.time ? (
                  <option value={product.time}>{product.time}</option>
                ) : null}
                {planTimes.map((time) => (
                  <option key={time.value} value={time.value}>
                    {planOptionLabel(lang, "times", time.value)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            {t(lang, "plans.contactPhone")}
            <input type="tel" name="phone" dir="ltr" defaultValue={product.phone || ""} />
          </label>
          <label>
            {t(lang, "plans.description")}
            <textarea
              name="desc"
              rows="4"
              required
              defaultValue={cleanDescription(product)}
            />
          </label>
          <SubmitButton lang={lang} label={t(lang, "common.saveChanges")} />
        </form>
      </div>
    </div>
  );
}
