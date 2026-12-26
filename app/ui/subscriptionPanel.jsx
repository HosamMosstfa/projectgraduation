"use client";

// The client's own subscription card: status, dates, days left,
// sessions, renew / change / cancel — with confirmation + toast.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MdCalendarMonth, MdPool, MdRefresh } from "react-icons/md";
import { cancelSubscription, renewSubscription } from "../lib/actions.jsx";
import { formatDate, formatNumber, t } from "../lib/i18n.jsx";
import {
  daysRemaining,
  periodProgress,
  subscriptionStatus,
} from "../lib/subscription.jsx";
import { planOptionLabel } from "./dashboard/planOptions.jsx";
import { useConfirm, useToast } from "./toast.jsx";
import styles from "./account.module.css";

export default function SubscriptionPanel({ lang, subscription, plan }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState("");

  const status = subscriptionStatus(subscription);
  const price = subscription
    ? `$${formatNumber(lang, subscription.price)}`
    : "";

  const run = (kind, action, successMessage) => {
    setBusy(kind);
    startTransition(async () => {
      const result = await action().catch(() => null);
      setBusy("");
      if (result?.ok) {
        toast.success(successMessage);
        router.refresh();
      } else {
        toast.error(result?.error || t(lang, "toast.genericError"));
      }
    });
  };

  const onRenew = async () => {
    const ok = await confirm({
      title: t(lang, "confirm.renewTitle", { plan: subscription.planTitle }),
      body: t(lang, "confirm.renewBody", { price }),
      confirmLabel: t(lang, "confirm.renewConfirm"),
    });
    if (ok) run("renew", renewSubscription, t(lang, "toast.subscriptionRenewed"));
  };

  const onCancel = async () => {
    const ok = await confirm({
      title: t(lang, "confirm.cancelSubTitle"),
      body: t(lang, "confirm.cancelSubBody", { plan: subscription.planTitle }),
      confirmLabel: t(lang, "confirm.cancelSubConfirm"),
      danger: true,
    });
    if (ok) run("cancel", cancelSubscription, t(lang, "toast.subscriptionCancelled"));
  };

  if (!subscription) {
    return (
      <div className={`${styles.card} ${styles.subCard}`}>
        <span className={styles.subIcon} aria-hidden="true">
          <MdPool />
        </span>
        <h2>{t(lang, "account.mySubscription")}</h2>
        <p className={styles.subNoneTitle}>{t(lang, "account.subNoneTitle")}</p>
        <p>{t(lang, "account.subNoneBody")}</p>
        <a className={styles.primary} href="#plans">
          {t(lang, "account.browsePlans")}
        </a>
      </div>
    );
  }

  const left = daysRemaining(subscription);
  const leftLabel =
    status !== "active"
      ? null
      : left === 0
        ? t(lang, "account.endsToday")
        : left === 1
          ? t(lang, "account.dayLeft")
          : t(lang, "account.daysLeft", { count: formatNumber(lang, left) });

  return (
    <div className={`${styles.card} ${styles.subCard}`}>
      <div className={styles.subHead}>
        <h2>{t(lang, "account.mySubscription")}</h2>
        <span className={`${styles.subBadge} ${styles[`sub_${status}`]}`}>
          {t(
            lang,
            status === "active"
              ? "account.subActive"
              : status === "expired"
                ? "account.subExpired"
                : "account.subCancelled"
          )}
        </span>
      </div>
      <p className={styles.subPlan}>{subscription.planTitle}</p>
      {plan ? (
        <p className={styles.subSessions}>
          <MdCalendarMonth aria-hidden="true" />{" "}
          <strong>{t(lang, "account.yourSessions")}:</strong>{" "}
          {t(lang, "account.sessionsBody", {
            days: planOptionLabel(lang, "days", plan.day),
            time: plan.time ? planOptionLabel(lang, "times", plan.time) : "",
          })}
        </p>
      ) : null}
      <dl className={styles.details}>
        <div>
          <dt>{t(lang, "account.startedOn")}</dt>
          <dd>{formatDate(lang, subscription.startedAt)}</dd>
        </div>
        <div>
          <dt>{t(lang, "account.endsOn")}</dt>
          <dd>
            {formatDate(lang, subscription.endsAt)}
            {leftLabel ? ` · ${leftLabel}` : ""}
          </dd>
        </div>
        <div>
          <dt>{t(lang, "plans.price")}</dt>
          <dd>
            {price} {t(lang, "account.perMonth")}
          </dd>
        </div>
      </dl>
      {status === "active" ? (
        <div
          className={styles.progress}
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={periodProgress(subscription)}
          aria-label={t(lang, "account.mySubscription")}
        >
          <span style={{ width: `${periodProgress(subscription)}%` }} />
        </div>
      ) : (
        <p className={styles.subExpiredNote}>
          {t(lang, "account.expiredOn", {
            date: formatDate(lang, subscription.endsAt),
          })}
        </p>
      )}
      <div className={styles.subActions}>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={onRenew}
          disabled={pending}
        >
          <MdRefresh aria-hidden="true" />{" "}
          {busy === "renew" ? t(lang, "account.renewing") : t(lang, "account.renew")}
        </button>
        <a className={styles.ghostBtn} href="#plans">
          {t(lang, "account.changePlan")}
        </a>
        {status === "active" ? (
          <button
            type="button"
            className={styles.dangerBtn}
            onClick={onCancel}
            disabled={pending}
          >
            {busy === "cancel"
              ? t(lang, "account.cancelling")
              : t(lang, "account.cancelSub")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
