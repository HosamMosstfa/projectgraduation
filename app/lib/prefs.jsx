import { cookies } from "next/headers";

// Customization lives in cookies so the server renders the right
// language, direction, theme, density and accent on first paint.
// Signed-in users also have a copy on their account (see actions),
// which is written back into cookies at login.
export const PREF_DEFAULTS = {
  lang: "en",
  theme: "system",
  density: "comfortable",
  accent: "lagoon",
  motion: "full",
  pageSize: 7,
};

const ALLOWED = {
  lang: ["en", "ar"],
  theme: ["system", "light", "dark"],
  density: ["comfortable", "compact"],
  accent: ["lagoon", "violet", "sunset"],
  motion: ["full", "reduce"],
};

export function sanitizePrefs(input = {}) {
  const prefs = { ...PREF_DEFAULTS };
  for (const [key, values] of Object.entries(ALLOWED)) {
    if (values.includes(input[key])) prefs[key] = input[key];
  }
  const pageSize = Number.parseInt(input.pageSize, 10);
  if ([7, 10, 15, 25].includes(pageSize)) prefs.pageSize = pageSize;
  return prefs;
}

export function getPrefs() {
  const store = cookies();
  return sanitizePrefs({
    lang: store.get("sp_lang")?.value,
    theme: store.get("sp_theme")?.value,
    density: store.get("sp_density")?.value,
    accent: store.get("sp_accent")?.value,
    motion: store.get("sp_motion")?.value,
    pageSize: store.get("sp_page_size")?.value,
  });
}

export function getLang() {
  return getPrefs().lang;
}

const COOKIE_NAMES = {
  lang: "sp_lang",
  theme: "sp_theme",
  density: "sp_density",
  accent: "sp_accent",
  motion: "sp_motion",
  pageSize: "sp_page_size",
};

export function writePrefsCookies(prefs) {
  const store = cookies();
  const clean = sanitizePrefs(prefs);
  for (const [key, name] of Object.entries(COOKIE_NAMES)) {
    store.set(name, String(clean[key]), {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return clean;
}
