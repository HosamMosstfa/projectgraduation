import Link from "next/link";
import {
  MdCalendarMonth,
  MdGroups,
  MdPersonAdd,
  MdPool,
  MdSettings,
  MdShield,
  MdVideocam,
} from "react-icons/md";
import { auth } from "../auth.jsx";
import { fetchOverview } from "../lib/data.jsx";
import { formatDate, formatNumber, localeOf, t } from "../lib/i18n.jsx";
import { getPrefs } from "../lib/prefs.jsx";
import { planOptionLabel } from "../ui/dashboard/planOptions.jsx";
import ServiceStatus from "../ui/serviceStatus.jsx";
import styles from "../ui/dashboard/dashboard.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const lang = getPrefs().lang;
  const session = await auth().catch(() => null);
  let data = null;
  let error = null;
  try {
    data = await fetchOverview();
  } catch (caught) {
    error = caught?.message || t(lang, "dashboard.dbTitle");
  }

  if (error) {
    return (
      <div className={styles.notice}>
        <h1>{t(lang, "common.dashboard")}</h1>
        <p>{t(lang, "dashboard.dbTitle")}</p>
        <p>{error}</p>
        <p>
          {t(lang, "dashboard.dbHintA")} <code className="ltr">.env.local</code>{" "}
          {t(lang, "dashboard.dbHintB")} <code className="ltr">MONGODB_URI=...</code>
          {t(lang, "dashboard.dbHintC")}
        </p>
      </div>
    );
  }

  const cards = [
    {
      label: t(lang, "dashboard.totalUsers"),
      value: data.users,
      hint: t(lang, "dashboard.activeHint", { count: formatNumber(lang, data.activeUsers) }),
      href: "/dashboard/users",
      icon: <MdGroups />,
    },
    {
      label: t(lang, "dashboard.administrators"),
      value: data.admins,
      hint: t(lang, "dashboard.clientsHint", { count: formatNumber(lang, data.clients) }),
      href: "/dashboard/users?role=admin",
      icon: <MdShield />,
    },
    {
      label: t(lang, "dashboard.reservationPlans"),
      value: data.reservations,
      hint: t(lang, "dashboard.publishedHint"),
      href: "/dashboard/products",
      icon: <MdCalendarMonth />,
    },
    {
      label: t(lang, "dashboard.activeSubscriptions"),
      value: data.activeSubscriptions,
      hint: t(lang, "dashboard.subscriptionsHint"),
      href: "/dashboard/users?role=client",
      icon: <MdPool />,
    },
  ];

  const maxActivity = Math.max(
    1,
    ...data.activity.flatMap((day) => [day.users, day.plans])
  );
  const dayLabel = (date) =>
    new Intl.DateTimeFormat(localeOf(lang), { weekday: "short" }).format(
      new Date(`${date}T12:00:00`)
    );

  return (
    <>
      <div className={styles.greeting}>
        <h2>
          {t(lang, "dashboard.greeting", {
            name: session?.user?.username || t(lang, "common.admin"),
          })}
        </h2>
        <p>{t(lang, "dashboard.overviewLead")}</p>
      </div>

      <div className={styles.wrapper}>
        <div className={styles.main}>
          <div className={styles.cards}>
            {cards.map((card) => (
              <Link className={styles.stat} key={card.label} href={card.href}>
                <span className={styles.statIcon} aria-hidden="true">
                  {card.icon}
                </span>
                <span>{card.label}</span>
                <strong>{formatNumber(lang, card.value)}</strong>
                <small>{card.hint}</small>
              </Link>
            ))}
          </div>

          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>{t(lang, "dashboard.activityTitle")}</h2>
            </div>
            <div className={styles.chart} role="img" aria-label={t(lang, "dashboard.activityTitle")}>
              {data.activity.map((day) => (
                <div className={styles.chartDay} key={day.date}>
                  <div className={styles.chartBars}>
                    <span
                      className={`${styles.chartBar} ${styles.chartBarUsers}`}
                      style={{ height: `${Math.max(4, (day.users / maxActivity) * 118)}px` }}
                      title={`${t(lang, "dashboard.activityUsers")}: ${day.users}`}
                    />
                    <span
                      className={`${styles.chartBar} ${styles.chartBarPlans}`}
                      style={{ height: `${Math.max(4, (day.plans / maxActivity) * 118)}px` }}
                      title={`${t(lang, "dashboard.activityPlans")}: ${day.plans}`}
                    />
                  </div>
                  <small>{dayLabel(day.date)}</small>
                </div>
              ))}
            </div>
            <div className={styles.chartLegend}>
              <span>
                <span className={`${styles.legendDot} ${styles.chartBarUsers}`} />
                {t(lang, "dashboard.activityUsers")}
              </span>
              <span>
                <span className={`${styles.legendDot} ${styles.chartBarPlans}`} />
                {t(lang, "dashboard.activityPlans")}
              </span>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>{t(lang, "dashboard.latestPlans")}</h2>
              <Link href="/dashboard/products">{t(lang, "common.viewAll")}</Link>
            </div>
            {data.recentReservations.length ? (
              <ul>
                {data.recentReservations.map((plan) => (
                  <li key={plan.id}>
                    <Link href={`/dashboard/products/${plan.id}`}>{plan.title}</Link>
                    <span>
                      {[
                        plan.cat ? planOptionLabel(lang, "ageGroups", plan.cat) : null,
                        plan.day ? planOptionLabel(lang, "days", plan.day) : null,
                        plan.time ? planOptionLabel(lang, "times", plan.time) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}{" "}
                      · ${formatNumber(lang, plan.price)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {t(lang, "dashboard.noPlansYet")}{" "}
                <Link href="/dashboard/products/add">
                  {t(lang, "dashboard.addFirstPlan")}
                </Link>{" "}
                {t(lang, "dashboard.noPlansTail")}
              </p>
            )}
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>{t(lang, "dashboard.latestSubscriptions")}</h2>
            </div>
            {data.recentSubscriptions.length ? (
              <ul>
                {data.recentSubscriptions.map((sub) => (
                  <li key={sub.id}>
                    {sub.userId ? (
                      <Link href={`/dashboard/users/${sub.userId}`} className="ltr">
                        {sub.username}
                      </Link>
                    ) : (
                      <span>{sub.planTitle}</span>
                    )}
                    <span>
                      {sub.planTitle} · ${formatNumber(lang, sub.price)} ·{" "}
                      {t(
                        lang,
                        sub.status === "active"
                          ? "account.subActive"
                          : sub.status === "cancelled"
                            ? "account.subCancelled"
                            : "account.subChanged"
                      )}{" "}
                      · {formatDate(lang, sub.startedAt)} —{" "}
                      {formatDate(lang, sub.endsAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t(lang, "dashboard.noSubscriptionsYet")}</p>
            )}
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>{t(lang, "dashboard.latestUsers")}</h2>
              <Link href="/dashboard/users">{t(lang, "common.viewAll")}</Link>
            </div>
            {data.recentUsers.length ? (
              <ul>
                {data.recentUsers.map((user) => (
                  <li key={user.id}>
                    <Link href={`/dashboard/users/${user.id}`} className="ltr">
                      {user.username}
                    </Link>
                    <span>
                      {user.isAdmin ? t(lang, "common.admin") : t(lang, "common.client")} ·{" "}
                      {user.isActive === false
                        ? t(lang, "common.passive")
                        : t(lang, "common.active")}{" "}
                      · {formatDate(lang, user.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t(lang, "dashboard.noUsersYet")}</p>
            )}
          </section>
        </div>

        <aside className={styles.side}>
          <div className={styles.panel}>
            <h2>{t(lang, "dashboard.liveMonitoring")}</h2>
            <p>{t(lang, "dashboard.liveMonitoringBody")}</p>
            <p style={{ marginTop: 14 }}>
              <ServiceStatus lang={lang} />
            </p>
            <Link className={styles.primary} href="/dashboard/camera">
              <MdVideocam aria-hidden="true" /> {t(lang, "dashboard.openLiveCamera")}
            </Link>
          </div>
          <div className={styles.panel}>
            <h2>{t(lang, "dashboard.quickActions")}</h2>
            <div className={styles.quick}>
              <Link href="/dashboard/users/add">
                <MdPersonAdd aria-hidden="true" /> {t(lang, "dashboard.addUser")}
              </Link>
              <Link href="/dashboard/products/add">
                <MdCalendarMonth aria-hidden="true" /> {t(lang, "dashboard.addPlan")}
              </Link>
              <Link href="/dashboard/settings">
                <MdSettings aria-hidden="true" /> {t(lang, "common.settings")}
              </Link>
              <Link href="/">{t(lang, "dashboard.viewLanding")}</Link>
              <Link href="/account">{t(lang, "dashboard.viewAccount")}</Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
