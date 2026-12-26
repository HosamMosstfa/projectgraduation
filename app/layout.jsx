import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import { auth } from "./auth.jsx";
import { dirOf } from "./lib/i18n.jsx";
import { getPrefs } from "./lib/prefs.jsx";
import CommandPalette from "./ui/commandPalette.jsx";
import { ToastFromQuery, ToastProvider } from "./ui/toast.jsx";
import "./ui/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

export const metadata = {
  title: {
    default: "SMARTPOOL — Pool Safety Dashboard",
    template: "%s — SMARTPOOL",
  },
  description:
    "AI-based swimming pool monitoring with YOLOv8 live detection of drowning, swimming and out-of-water classes, plus users and reservations.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "SMARTPOOL — Every lane watched",
    description:
      "YOLOv8 pool monitoring with a live dashboard, users, roles and reservations. 3rd place, Google DevFest Assiut.",
    type: "website",
    images: [{ url: "/camera-detection.jpg", width: 960, height: 600 }],
  },
};

// Runs before first paint: resolves the "system" theme against the
// operating system and applies stored preferences, so there is no
// light/dark flash and no direction flip.
const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem("sp-prefs")||"null");var root=document.documentElement;var choice=(p&&p.theme)||root.dataset.themeChoice||"system";root.dataset.theme=choice==="light"||choice==="dark"?choice:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");if(p){if(p.density)root.dataset.density=p.density;if(p.accent)root.dataset.accent=p.accent;if(p.motion)root.dataset.motion=p.motion;}}catch(e){}})();`;

export default async function RootLayout({ children }) {
  const prefs = getPrefs();
  const session = await auth().catch(() => null);
  const role = session?.user
    ? session.user.isAdmin
      ? "admin"
      : "client"
    : "guest";

  return (
    <html
      lang={prefs.lang}
      dir={dirOf(prefs.lang)}
      data-theme={prefs.theme === "system" ? undefined : prefs.theme}
      data-theme-choice={prefs.theme}
      data-density={prefs.density}
      data-accent={prefs.accent}
      data-motion={prefs.motion}
      suppressHydrationWarning
    >
      <body className={`${inter.variable} ${plexArabic.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ToastProvider lang={prefs.lang}>
          {children}
          <ToastFromQuery lang={prefs.lang} />
          <CommandPalette lang={prefs.lang} role={role} />
        </ToastProvider>
      </body>
    </html>
  );
}
