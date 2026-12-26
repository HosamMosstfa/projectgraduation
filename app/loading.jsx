import { t } from "./lib/i18n.jsx";
import { getPrefs } from "./lib/prefs.jsx";
import Logo from "./ui/logo.jsx";

export default function Loading() {
  const lang = getPrefs().lang;
  return (
    <main
      role="status"
      aria-busy="true"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        gap: 16,
        alignContent: "center",
      }}
    >
      <Logo size={54} withText={false} />
      <p style={{ color: "var(--text-soft)", fontWeight: 700 }}>
        {t(lang, "common.loading")}
      </p>
    </main>
  );
}
