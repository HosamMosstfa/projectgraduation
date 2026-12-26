import Link from "next/link";
import { MdEdit, MdHealthAndSafety } from "react-icons/md";
import { auth } from "../auth.jsx";
import { updateProfile } from "../lib/actions.jsx";
import { fetchAccount, fetchMySubscription, fetchPlans } from "../lib/data.jsx";
import { formatDate, t } from "../lib/i18n.jsx";
import { getPrefs } from "../lib/prefs.jsx";
import { subscriptionStatus } from "../lib/subscription.jsx";
import Logo from "../ui/logo.jsx";
import LogoutButton from "../ui/logoutButton.jsx";
import PasswordField from "../ui/login/passwordField.jsx";
import PlanExplorer from "../ui/planExplorer.jsx";
import { PreferencesBar, PreferencesPanel } from "../ui/preferences.jsx";
import SubmitButton from "../ui/submitButton.jsx";
import SubscriptionPanel from "../ui/subscriptionPanel.jsx";
import styles from "../ui/account.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "My account" };

// Where a signed-in client lands after login: their subscription,
// their details (with an obvious edit path), the plans they can
// subscribe to, their history, and safety notes worth returning for.
export default async function AccountPage({ searchParams }) {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const session = await auth().catch(() => null);
  const username = session?.user?.username;
  const userId = session?.user?.id;
  const isAdmin = !!session?.user?.isAdmin;

  let account = null;
  let plans = [];
  let subscription = { current: null, history: [] };
  let loadError = null;
  try {
    [account, plans, subscription] = await Promise.all([
      username ? fetchAccount(username) : null,
      fetchPlans(),
      userId ? fetchMySubscription(userId) : { current: null, history: [] },
    ]);
  } catch (error) {
    loadError = error?.message || t(lang, "account.detailsFailed");
  }

  const current = subscription.current;
  const currentStatus = subscriptionStatus(current);
  const currentPlan = current
    ? plans.find((plan) => plan.id === current.planId) || null
    : null;
  const missingFields = account
    ? [
        account.phone ? null : t(lang, "common.phone"),
        account.address ? null : t(lang, "common.address"),
      ].filter(Boolean)
    : [];

  return (
    <main className={styles.page}>
      <a className="sp-skip" href="#main">
        {t(lang, "common.skipToContent")}
      </a>
      <header className={styles.nav}>
        <Link href="/" aria-label="SMARTPOOL home">
          <Logo />
        </Link>
        <div className={styles.navLinks}>
          <PreferencesBar
            initial={prefs}
            lang={lang}
            settingsHref={isAdmin ? "/dashboard/settings" : undefined}
          />
          <Link href="/">{t(lang, "common.home")}</Link>
          {isAdmin ? <Link href="/dashboard">{t(lang, "common.dashboard")}</Link> : null}
          <LogoutButton lang={lang} className={styles.logout} />
        </div>
      </header>

      {searchParams?.notice === "admin-only" ? (
        <p className={styles.notice} role="status">
          {t(lang, "account.noticeAdminOnly")}
        </p>
      ) : null}
      {searchParams?.error ? (
        <p className={styles.error} role="alert">
          {searchParams.error}
        </p>
      ) : null}

      <section className={styles.hero} id="main">
        <div className={styles.card}>
          <span className={styles.role}>
            {isAdmin ? t(lang, "common.administrator") : t(lang, "common.clientAccount")}
          </span>
          <h1>
            {username
              ? t(lang, "account.welcomeName", { name: username })
              : t(lang, "account.welcome")}
          </h1>
          <p>{isAdmin ? t(lang, "account.adminLead") : t(lang, "account.clientLead")}</p>
          <div className={styles.heroActions}>
            {isAdmin ? (
              <Link className={styles.primary} href="/dashboard">
                {t(lang, "common.openDashboard")}
              </Link>
            ) : (
              <a className={styles.primary} href="#plans">
                {currentStatus === "active"
                  ? t(lang, "account.changePlan")
                  : t(lang, "account.browsePlans")}
              </a>
            )}
            <a className={styles.ghostBtn} href="#edit-details">
              <MdEdit aria-hidden="true" /> {t(lang, "account.editButton")}
            </a>
          </div>
        </div>

        <div id="my-subscription">
          <SubscriptionPanel lang={lang} subscription={current} plan={currentPlan} />
        </div>
      </section>

      <section className={styles.twoCol}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2>{t(lang, "account.yourDetails")}</h2>
            <a className={styles.editLink} href="#edit-details">
              <MdEdit aria-hidden="true" /> {t(lang, "common.edit")}
            </a>
          </div>
          {loadError ? (
            <p>{loadError}</p>
          ) : account ? (
            <>
              <dl className={styles.details}>
                <div>
                  <dt>{t(lang, "common.username")}</dt>
                  <dd className="ltr">{account.username}</dd>
                </div>
                <div>
                  <dt>{t(lang, "common.email")}</dt>
                  <dd className="ltr">{account.email}</dd>
                </div>
                <div>
                  <dt>{t(lang, "common.phone")}</dt>
                  <dd className="ltr">{account.phone || t(lang, "common.notAdded")}</dd>
                </div>
                <div>
                  <dt>{t(lang, "common.address")}</dt>
                  <dd>{account.address || t(lang, "common.notAdded")}</dd>
                </div>
                <div>
                  <dt>{t(lang, "common.status")}</dt>
                  <dd>
                    {account.isActive === false
                      ? t(lang, "common.passive")
                      : t(lang, "common.active")}
                  </dd>
                </div>
                <div>
                  <dt>{t(lang, "common.memberSince")}</dt>
                  <dd>{formatDate(lang, account.createdAt)}</dd>
                </div>
              </dl>
              <p className={styles.profileNote}>
                {missingFields.length
                  ? t(lang, "account.profileMissing", {
                      fields: missingFields.join(lang === "ar" ? " و" : " and "),
                    })
                  : t(lang, "account.profileComplete")}
              </p>
            </>
          ) : (
            <p>{t(lang, "account.detailsFailed")}</p>
          )}
        </div>

        <div className={styles.card} id="edit-details">
          <h2>{t(lang, "account.editDetails")}</h2>
          <p className={styles.cardLead}>{t(lang, "account.editHint")}</p>
          <form action={updateProfile} className={styles.form}>
            <label>
              {t(lang, "common.email")}
              <input
                type="email"
                name="email"
                autoComplete="email"
                dir="ltr"
                required
                defaultValue={account?.email || ""}
              />
            </label>
            <label>
              {t(lang, "common.phone")}
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                dir="ltr"
                defaultValue={account?.phone || ""}
              />
            </label>
            <label>
              {t(lang, "common.address")}
              <textarea
                name="address"
                rows="2"
                autoComplete="street-address"
                defaultValue={account?.address || ""}
              />
            </label>
            <PasswordField
              lang={lang}
              label={t(lang, "account.newPassword")}
              autoComplete="new-password"
              hint={t(lang, "account.newPasswordHint")}
              required={false}
              showStrength
            />
            <SubmitButton lang={lang} label={t(lang, "common.saveChanges")} />
          </form>
        </div>
      </section>

      <section className={styles.section} id="plans">
        <h2>{t(lang, "account.plansTitle")}</h2>
        <p className={styles.sectionLead}>{t(lang, "account.plansLead")}</p>
        {plans.length ? (
          <PlanExplorer
            lang={lang}
            plans={plans}
            currentPlanId={currentStatus === "active" ? current?.planId : null}
            currentPlanTitle={currentStatus === "active" ? current?.planTitle : null}
          />
        ) : (
          <p className={styles.empty}>{t(lang, "account.plansEmpty")}</p>
        )}
      </section>

      <section className={styles.twoCol}>
        <div className={styles.card}>
          <h2>{t(lang, "account.historyTitle")}</h2>
          {subscription.history.length ? (
            <ul className={styles.history}>
              {subscription.history.map((sub) => (
                <li key={sub.id}>
                  <div>
                    <strong>{sub.planTitle}</strong>
                    <span>
                      {formatDate(lang, sub.startedAt)} — {formatDate(lang, sub.endsAt)}
                    </span>
                  </div>
                  <span className={`${styles.subBadge} ${styles[`sub_${subscriptionStatus(sub)}`]}`}>
                    {t(
                      lang,
                      sub.status === "cancelled"
                        ? "account.subCancelled"
                        : sub.status === "changed"
                          ? "account.subChanged"
                          : "account.subExpired"
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t(lang, "account.historyEmpty")}</p>
          )}
        </div>

        <div className={styles.card}>
          <h2>
            <MdHealthAndSafety aria-hidden="true" /> {t(lang, "account.safetyTitle")}
          </h2>
          <p className={styles.cardLead}>{t(lang, "account.safetyLead")}</p>
          <ul className={styles.tips}>
            {t(lang, "account.safetyTips").map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          <div className={styles.prefsBlock}>
            <h3>{t(lang, "prefs.title")}</h3>
            <PreferencesPanel initial={prefs} lang={lang} />
          </div>
        </div>
      </section>
    </main>
  );
}
