import Link from "next/link";
import Image from "next/image";
import {
  MdCalendarMonth,
  MdDashboard,
  MdGroups,
  MdLock,
  MdMonitorHeart,
  MdVideocam,
} from "react-icons/md";
import { auth } from "./auth.jsx";
import { t } from "./lib/i18n.jsx";
import { getPrefs } from "./lib/prefs.jsx";
import Logo from "./ui/logo.jsx";
import LogoutButton from "./ui/logoutButton.jsx";
import { PreferencesBar } from "./ui/preferences.jsx";
import Reveal from "./ui/reveal.jsx";
import ServiceStatus from "./ui/serviceStatus.jsx";
import styles from "./ui/landing.module.css";

const FEATURE_ICONS = {
  camera: <MdVideocam />,
  calendar: <MdCalendarMonth />,
  users: <MdGroups />,
  dashboard: <MdDashboard />,
  heart: <MdMonitorHeart />,
  lock: <MdLock />,
};

export const dynamic = "force-dynamic";

export default async function Homepage() {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const session = await auth().catch(() => null);
  const user = session?.user;
  const roleHome = user?.isAdmin ? "/dashboard" : "/account";
  const roleLabel = user?.isAdmin
    ? t(lang, "common.openDashboard")
    : t(lang, "common.myAccount");
  const classes = t(lang, "landing.classes");
  const features = t(lang, "landing.features");
  const steps = t(lang, "landing.steps");
  const faqs = t(lang, "landing.faqs");

  return (
    <main className={styles.page}>
      <a className="sp-skip" href="#main">
        {t(lang, "common.skipToContent")}
      </a>
      <div className={styles.water} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className={styles.nav}>
        <Link href="/" aria-label="SMARTPOOL home">
          <Logo />
        </Link>
        <nav aria-label={t(lang, "nav.main")}>
          <a className={styles.anchor} href="#problem">
            {t(lang, "nav.why")}
          </a>
          <a className={styles.anchor} href="#how">
            {t(lang, "nav.how")}
          </a>
          <a className={styles.anchor} href="#features">
            {t(lang, "nav.features")}
          </a>
          <a className={styles.anchor} href="#faq">
            {t(lang, "nav.faq")}
          </a>
          <PreferencesBar
            initial={prefs}
            lang={lang}
            settingsHref={user?.isAdmin ? "/dashboard/settings" : undefined}
          />
          {user ? (
            <>
              <span className={styles.signedIn}>
                <span className="ltr">{user.username}</span> ·{" "}
                {user.isAdmin ? t(lang, "common.admin") : t(lang, "common.client")}
              </span>
              <Link className={styles.cta} href={roleHome}>
                {roleLabel}
              </Link>
              <LogoutButton lang={lang} className={styles.logout} />
            </>
          ) : (
            <>
              <Link href="/login">{t(lang, "common.login")}</Link>
              <Link className={styles.cta} href="/register">
                {t(lang, "common.createAccount")}
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className={styles.hero} id="main">
        <Reveal>
          <p className={styles.badge}>{t(lang, "landing.badge")}</p>
          <h1>
            {t(lang, "landing.heroTitleA")}
            <br />
            {t(lang, "landing.heroTitleB")}
          </h1>
          <p className={styles.lead}>{t(lang, "landing.lead")}</p>
          <div className={styles.actions}>
            {user ? (
              <Link className={styles.primary} href={roleHome}>
                {roleLabel}
              </Link>
            ) : (
              <Link className={styles.primary} href="/register">
                {t(lang, "landing.heroPrimary")}
              </Link>
            )}
            <a className={styles.secondary} href="#how">
              {t(lang, "landing.heroSecondary")}
            </a>
          </div>
          <div className={styles.statusRow}>
            <ServiceStatus lang={lang} />
          </div>
          <ul className={styles.heroStats}>
            <li>
              <strong>3</strong>
              <span>{t(lang, "landing.statClasses")}</span>
            </li>
            <li>
              <strong>{t(lang, "camera.live")}</strong>
              <span>{t(lang, "landing.statLive")}</span>
            </li>
            <li>
              <strong className="ltr">24/7</strong>
              <span>{t(lang, "landing.statWatch")}</span>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={120}>
          <figure className={styles.shot}>
            <Image
              src="/detection-drowning.jpg"
              alt={t(lang, "camera.alt")}
              width={620}
              height={425}
              priority
              sizes="(max-width: 900px) 100vw, 55vw"
            />
            <span className={styles.scanLine} aria-hidden="true" />
            <figcaption>
              <span className={styles.liveDot} /> {t(lang, "landing.galleryCaption")}
            </figcaption>
          </figure>
          <ul className={styles.legend} aria-label={t(lang, "landing.statClasses")}>
            {classes.map((item) => (
              <li key={item.name}>
                <span className={`${styles.dot} ${styles[item.tone]}`} />
                <span className="ltr">{item.name}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section id="problem" className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.problemKicker")}</p>
          <h2>{t(lang, "landing.problemTitle")}</h2>
          <p className={styles.sectionLead}>{t(lang, "landing.problemLead")}</p>
        </Reveal>
        <div className={styles.grid}>
          {classes.map((item, index) => (
            <Reveal key={item.name} delay={index * 90}>
              <article className={styles.card}>
                <span className={`${styles.chip} ${styles[item.tone]} ltr`}>
                  {item.name}
                </span>
                <h3>{item.label}</h3>
                <p>{item.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>


      <section id="test" className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.galleryKicker")}</p>
          <h2>{t(lang, "landing.galleryTitle")}</h2>
          <p className={styles.sectionLead}>{t(lang, "landing.galleryLead")}</p>
        </Reveal>
        <div className={styles.gallery}>
          <Reveal>
            <figure className={styles.testFrame}>
              <Image
                src="/detection-drowning.jpg"
                alt={t(lang, "camera.alt")}
                width={620}
                height={425}
                sizes="(max-width: 1080px) 100vw, 60vw"
              />
              <span className={styles.scanLine} aria-hidden="true" />
              <figcaption>
                <span className={styles.liveDot} />{" "}
                {t(lang, "landing.galleryCaption")}
              </figcaption>
            </figure>
          </Reveal>
          <div className={styles.classStack}>
            {classes.map((item, index) => (
              <Reveal key={item.name} delay={index * 90}>
                <article className={styles.classCard}>
                  <span className={`${styles.chip} ${styles[item.tone]} ltr`}>
                    {item.name}
                  </span>
                  <h3>{item.label}</h3>
                  <p>{item.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
        <p className={styles.galleryNote}>{t(lang, "landing.galleryNote")}</p>
      </section>

      <section id="how" className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.howKicker")}</p>
          <h2>{t(lang, "landing.howTitle")}</h2>
        </Reveal>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <p>{step.desc}</p>
            </li>
          ))}
        </ol>
        <Reveal>
          <div className={styles.lanes} aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className={styles.lane}>
                <span style={{ animationDelay: `${index * 0.7}s` }} />
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="features" className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.featuresKicker")}</p>
          <h2>{t(lang, "landing.featuresTitle")}</h2>
          <p className={styles.sectionLead}>{t(lang, "landing.featuresLead")}</p>
        </Reveal>
        <div className={styles.grid}>
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 90}>
              <article className={styles.card}>
                <span className={styles.icon} aria-hidden="true">
                  {FEATURE_ICONS[feature.icon]}
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <Reveal>
          <div className={styles.split}>
            <div className={styles.splitCard}>
              <h2>{t(lang, "landing.splitPlansTitle")}</h2>
              <p>{t(lang, "landing.splitPlansBody")}</p>
              <Link className={styles.secondary} href={user ? roleHome : "/register"}>
                {user ? roleLabel : t(lang, "landing.splitPlansCta")}
              </Link>
            </div>
            <div className={styles.splitCard}>
              <h2>{t(lang, "landing.splitAccountsTitle")}</h2>
              <p>{t(lang, "landing.splitAccountsBody")}</p>
              <Link className={styles.secondary} href={user ? roleHome : "/login"}>
                {user ? roleLabel : t(lang, "landing.splitAccountsCta")}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.runKicker")}</p>
          <h2>{t(lang, "landing.runTitle")}</h2>
          <div className={styles.terminals}>
            <div>
              <span>{t(lang, "landing.runService")}</span>
              <code className="ltr">
                cd deeplearningcodes{"\n"}python camera_yolov8_flask.py
              </code>
            </div>
            <div>
              <span>{t(lang, "landing.runDashboard")}</span>
              <code className="ltr">
                cd projectgraduation{"\n"}npm install{"\n"}npm run dev
              </code>
            </div>
          </div>
          <p className={styles.sectionLead}>
            {t(lang, "landing.runNoteA")} <strong className="ltr">localhost:3000</strong>{" "}
            {t(lang, "landing.runNoteB")}{" "}
            <strong>{t(lang, "common.liveCamera")}</strong>.
          </p>
        </Reveal>
      </section>

      <section id="faq" className={styles.section}>
        <Reveal>
          <p className={styles.kicker}>{t(lang, "landing.faqKicker")}</p>
          <h2>{t(lang, "landing.faqTitle")}</h2>
        </Reveal>
        <div className={styles.faq}>
          {faqs.map((faq) => (
            <Reveal key={faq.q}>
              <details>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={styles.finalCta}>
        <Reveal>
          <Logo size={54} withText={false} />
          <h2>{t(lang, "landing.finalTitle")}</h2>
          <p>
            {user ? t(lang, "landing.finalSignedIn") : t(lang, "landing.finalGuest")}
          </p>
          <div className={styles.actions}>
            {user ? (
              <Link className={styles.primary} href={roleHome}>
                {roleLabel}
              </Link>
            ) : (
              <>
                <Link className={styles.primary} href="/register">
                  {t(lang, "landing.heroPrimary")}
                </Link>
                <Link className={styles.secondary} href="/login">
                  {t(lang, "common.login")}
                </Link>
              </>
            )}
          </div>
        </Reveal>
      </section>

      <footer className={styles.footer}>
        <div>
          <Logo size={34} />
          <p>{t(lang, "landing.footerLine")}</p>
        </div>
        <nav aria-label={t(lang, "nav.footer")}>
          <a href="#how">{t(lang, "nav.how")}</a>
          <a href="#features">{t(lang, "nav.features")}</a>
          {user ? (
            <Link href={roleHome}>{roleLabel}</Link>
          ) : (
            <>
              <Link href="/login">{t(lang, "common.login")}</Link>
              <Link href="/register">{t(lang, "common.register")}</Link>
            </>
          )}
        </nav>
      </footer>
    </main>
  );
}
