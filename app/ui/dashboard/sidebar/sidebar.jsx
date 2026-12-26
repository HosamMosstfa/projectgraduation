import Image from "next/image";
import Link from "next/link";
import {
  MdCalendarMonth,
  MdDashboard,
  MdHome,
  MdSettings,
  MdSupervisedUserCircle,
  MdVideocam,
} from "react-icons/md";
import { auth } from "@/app/auth.jsx";
import { t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import Logo from "@/app/ui/logo.jsx";
import LogoutButton from "@/app/ui/logoutButton.jsx";
import MenuLink from "./menuLink/menuLink.jsx";
import styles from "./sidebar.module.css";

export default async function Sidebar() {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const session = await auth().catch(() => null);
  const user = session?.user || {};

  const menuItems = [
    { title: t(lang, "common.dashboard"), path: "/dashboard", icon: <MdDashboard /> },
    { title: t(lang, "common.users"), path: "/dashboard/users", icon: <MdSupervisedUserCircle /> },
    { title: t(lang, "common.liveCamera"), path: "/dashboard/camera", icon: <MdVideocam /> },
    { title: t(lang, "common.reservations"), path: "/dashboard/products", icon: <MdCalendarMonth /> },
    { title: t(lang, "common.settings"), path: "/dashboard/settings", icon: <MdSettings /> },
  ];

  return (
    <div className={styles.container}>
      <Link href="/" aria-label="SMARTPOOL home" className={styles.logo}>
        <Logo size={38} />
      </Link>
      <div className={styles.user}>
        <Image
          className={styles.userImage}
          src={user.img || "/noavatar.png"}
          alt=""
          width={50}
          height={50}
        />
        <div className={styles.userDetail}>
          <span className={`${styles.username} ltr`}>{user.username || "Admin"}</span>
          <span className={styles.userTitle}>
            {user.isAdmin ? t(lang, "common.administrator") : t(lang, "common.client")}
          </span>
        </div>
      </div>

      <p className={styles.cat}>{t(lang, "nav.pages")}</p>
      <ul className={styles.list}>
        {menuItems.map((item) => (
          <MenuLink item={item} key={item.path} />
        ))}
      </ul>

      <div className={styles.bottom}>
        <Link className={styles.homeLink} href="/">
          <MdHome aria-hidden="true" /> {t(lang, "common.landingPage")}
        </Link>
        <LogoutButton lang={lang} className={styles.logout} withIcon />
      </div>
    </div>
  );
}
