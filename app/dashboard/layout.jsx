import { getPrefs } from "../lib/prefs.jsx";
import Navbar from "../ui/dashboard/navbar/navbar.jsx";
import Sidebar from "../ui/dashboard/sidebar/sidebar.jsx";
import MobileNav from "../ui/dashboard/mobileNav.jsx";
import Footer from "../ui/dashboard/footer/footer.jsx";
import styles from "../ui/dashboard/dashboard.module.css";

export default function DashboardLayout({ children }) {
  const prefs = getPrefs();
  return (
    <div className={styles.container}>
      <div className={styles.menu}>
        <Sidebar />
      </div>
      <div className={styles.content}>
        <Navbar lang={prefs.lang} prefs={prefs} />
        <MobileNav lang={prefs.lang} />
        {children}
        <Footer />
      </div>
    </div>
  );
}
