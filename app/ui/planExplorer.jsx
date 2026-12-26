"use client";

// Reservation plans on the account page, with a real subscribe
// action on every card: confirm, subscribe/change on the server,
// toast, and the page refreshes with the new subscription state.
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MdCheckCircle } from "react-icons/md";
import { subscribeToPlan } from "../lib/actions.jsx";
import { formatNumber, t } from "../lib/i18n.jsx";
import { ageGroups, planOptionLabel } from "./dashboard/planOptions.jsx";
import { useConfirm, useToast } from "./toast.jsx";
import styles from "./account.module.css";

export default function PlanExplorer({ lang, plans, currentPlanId, currentPlanTitle }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [age, setAge] = useState("");
  const [sort, setSort] = useState("price-asc");
  const [busyId, setBusyId] = useState("");
  const [, startTransition] = useTransition();

  const visible = useMemo(() => {
    const filtered = age ? plans.filter((plan) => plan.cat === age) : [...plans];
    if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
    if (sort === "name") filtered.sort((a, b) => a.title.localeCompare(b.title));
    return filtered;
  }, [age, plans, sort]);

  const onSubscribe = async (plan) => {
    const changing = !!currentPlanId;
    const price = `$${formatNumber(lang, plan.price)}`;
    const ok = await confirm({
      title: t(lang, changing ? "confirm.changePlanTitle" : "confirm.subscribeTitle", {
        plan: plan.title,
      }),
      body: t(lang, changing ? "confirm.changePlanBody" : "confirm.subscribeBody", {
        plan: plan.title,
        current: currentPlanTitle || "",
        price,
      }),
      confirmLabel: t(lang, changing ? "confirm.changePlanConfirm" : "confirm.subscribeConfirm"),
    });
    if (!ok) return;
    setBusyId(plan.id);
    startTransition(async () => {
      const result = await subscribeToPlan(plan.id).catch(() => null);
      setBusyId("");
      if (result?.ok) {
        toast.success(
          t(lang, changing ? "toast.planChanged" : "toast.subscribed", {
            plan: plan.title,
          })
        );
        router.refresh();
        document
          .getElementById("my-subscription")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        toast.error(result?.error || t(lang, "toast.genericError"));
      }
    });
  };

  return (
    <>
      <div className={styles.planTools}>
        <label>
          {t(lang, "account.filterAge")}
          <select value={age} onChange={(event) => setAge(event.target.value)}>
            <option value="">{t(lang, "account.allAges")}</option>
            {ageGroups.map((group) => (
              <option key={group.value} value={group.value}>
                {planOptionLabel(lang, "ageGroups", group.value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "common.sort")}
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="price-asc">{t(lang, "common.priceAsc")}</option>
            <option value="price-desc">{t(lang, "common.priceDesc")}</option>
            <option value="name">{t(lang, "common.nameAsc")}</option>
          </select>
        </label>
        <span className={styles.planCount} aria-live="polite">
          {t(lang, "account.plansCount", { count: formatNumber(lang, visible.length) })}
        </span>
      </div>
      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((plan) => {
            const isCurrent = currentPlanId === plan.id;
            return (
              <article
                className={`${styles.plan} ${isCurrent ? styles.planCurrent : ""}`}
                key={plan.id}
              >
                {isCurrent ? (
                  <span className={styles.currentBadge}>
                    <MdCheckCircle aria-hidden="true" />{" "}
                    {t(lang, "account.currentPlanBadge")}
                  </span>
                ) : null}
                <h3>{plan.title}</h3>
                <p>{plan.desc}</p>
                <div className={styles.meta}>
                  {plan.cat ? (
                    <span>{planOptionLabel(lang, "ageGroups", plan.cat)}</span>
                  ) : null}
                  <span>{planOptionLabel(lang, "days", plan.day)}</span>
                  {plan.time ? (
                    <span>{planOptionLabel(lang, "times", plan.time)}</span>
                  ) : null}
                </div>
                <span className={styles.price}>
                  ${formatNumber(lang, plan.price)}
                  <small> {t(lang, "account.perMonth")}</small>
                </span>
                {isCurrent ? (
                  <a className={styles.ghostBtn} href="#my-subscription">
                    {t(lang, "account.mySubscription")}
                  </a>
                ) : (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => onSubscribe(plan)}
                    disabled={busyId === plan.id}
                  >
                    {busyId === plan.id
                      ? t(lang, "account.subscribing")
                      : t(
                          lang,
                          currentPlanId
                            ? "account.changeToThis"
                            : "account.subscribe"
                        )}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t(lang, "account.plansEmpty")}</p>
      )}
    </>
  );
}
