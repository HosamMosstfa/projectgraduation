"use client";

// Customization controls used across the whole project.
// Compact variant: language + theme switches for headers.
// Full variant: the settings panel (language, theme, density,
// accent, motion, page size). Every change applies instantly,
// is stored in cookies for the next server render, mirrored to
// localStorage, and saved to the account when signed in.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MdDarkMode,
  MdLanguage,
  MdLightMode,
  MdSettings,
  MdSettingsBrightness,
} from "react-icons/md";
import { dirOf, t } from "../lib/i18n.jsx";
import { savePreferences } from "../lib/actions.jsx";
import { useToast } from "./toast.jsx";
import styles from "./preferences.module.css";

const COOKIES = {
  lang: "sp_lang",
  theme: "sp_theme",
  density: "sp_density",
  accent: "sp_accent",
  motion: "sp_motion",
  pageSize: "sp_page_size",
};

function resolveTheme(choice) {
  if (choice === "light" || choice === "dark") return choice;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function applyPrefs(prefs) {
  const root = document.documentElement;
  root.lang = prefs.lang;
  root.dir = dirOf(prefs.lang);
  root.dataset.theme = resolveTheme(prefs.theme);
  root.dataset.themeChoice = prefs.theme;
  root.dataset.density = prefs.density;
  root.dataset.accent = prefs.accent;
  root.dataset.motion = prefs.motion;
  for (const [key, name] of Object.entries(COOKIES)) {
    document.cookie = `${name}=${prefs[key]}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }
  try {
    localStorage.setItem("sp-prefs", JSON.stringify(prefs));
  } catch { /* storage unavailable */ }
}

export function usePreferences(initial) {
  const [prefs, setPrefs] = useState(initial);
  const router = useRouter();
  const saveTimer = useRef(null);

  // Keep "system" theme in sync with the operating system.
  useEffect(() => {
    if (prefs.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      document.documentElement.dataset.theme = media.matches
        ? "light"
        : "dark";
    };
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, [prefs.theme]);

  const update = (patch, { refresh = false } = {}) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyPrefs(next);
    if (refresh) router.refresh();
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      savePreferences(next).catch(() => {});
    }, 500);
    return next;
  };

  return { prefs, update };
}

export function PreferencesBar({ initial, lang, settingsHref }) {
  const { prefs, update } = usePreferences(initial);
  const nextTheme =
    prefs.theme === "system" ? "light" : prefs.theme === "light" ? "dark" : "system";
  const ThemeIcon =
    prefs.theme === "light"
      ? MdLightMode
      : prefs.theme === "dark"
        ? MdDarkMode
        : MdSettingsBrightness;

  return (
    <div className={styles.bar} role="group" aria-label={t(lang, "prefs.title")}>
      <button
        type="button"
        className={styles.barButton}
        onClick={() =>
          update({ lang: prefs.lang === "ar" ? "en" : "ar" }, { refresh: true })
        }
        aria-label={t(lang, "prefs.language")}
        title={t(lang, "prefs.language")}
      >
        <MdLanguage aria-hidden="true" />
        <span>{prefs.lang === "ar" ? "EN" : "عربي"}</span>
      </button>
      <button
        type="button"
        className={styles.barButton}
        onClick={() => update({ theme: nextTheme })}
        aria-label={`${t(lang, "prefs.theme")}: ${t(lang, `prefs.${prefs.theme}`)}`}
        title={`${t(lang, "prefs.theme")}: ${t(lang, `prefs.${prefs.theme}`)}`}
      >
        <ThemeIcon aria-hidden="true" />
      </button>
      {settingsHref ? (
        <Link
          className={styles.barButton}
          href={settingsHref}
          aria-label={t(lang, "prefs.openSettings")}
          title={t(lang, "prefs.openSettings")}
        >
          <MdSettings aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

function OptionGroup({ label, value, options, onChange }) {
  return (
    <fieldset className={styles.group}>
      <legend>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            className={`${styles.option} ${
              String(value) === String(option.value) ? styles.optionActive : ""
            }`}
            aria-pressed={String(value) === String(option.value)}
            onClick={() => onChange(option.value)}
          >
            {option.swatch ? (
              <span
                className={styles.swatch}
                style={{ background: option.swatch }}
                aria-hidden="true"
              />
            ) : null}
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function PreferencesPanel({ initial, lang }) {
  const { prefs, update } = usePreferences(initial);
  const toast = useToast();
  const toastTimer = useRef(null);

  const change = (patch, refresh = false) => {
    update(patch, { refresh });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(
      () => toast.success(t(patch.lang || lang, "prefs.saved")),
      600
    );
  };

  return (
    <div className={styles.panel}>
      <OptionGroup
        label={t(lang, "prefs.language")}
        value={prefs.lang}
        options={[
          { value: "en", label: "English" },
          { value: "ar", label: "العربية" },
        ]}
        onChange={(langValue) => change({ lang: langValue }, true)}
      />
      <OptionGroup
        label={t(lang, "prefs.theme")}
        value={prefs.theme}
        options={[
          { value: "system", label: t(lang, "prefs.system") },
          { value: "light", label: t(lang, "prefs.light") },
          { value: "dark", label: t(lang, "prefs.dark") },
        ]}
        onChange={(theme) => change({ theme })}
      />
      <OptionGroup
        label={t(lang, "prefs.density")}
        value={prefs.density}
        options={[
          { value: "comfortable", label: t(lang, "prefs.comfortable") },
          { value: "compact", label: t(lang, "prefs.compact") },
        ]}
        onChange={(density) => change({ density })}
      />
      <OptionGroup
        label={t(lang, "prefs.accent")}
        value={prefs.accent}
        options={[
          { value: "lagoon", label: t(lang, "prefs.lagoon"), swatch: "linear-gradient(135deg,#18b7c4,#2dd4bf)" },
          { value: "violet", label: t(lang, "prefs.violet"), swatch: "linear-gradient(135deg,#8b7cf6,#38bdf8)" },
          { value: "sunset", label: t(lang, "prefs.sunset"), swatch: "linear-gradient(135deg,#f59e0b,#fb7185)" },
        ]}
        onChange={(accent) => change({ accent })}
      />
      <OptionGroup
        label={t(lang, "prefs.motion")}
        value={prefs.motion}
        options={[
          { value: "full", label: t(lang, "prefs.motionFull") },
          { value: "reduce", label: t(lang, "prefs.motionReduced") },
        ]}
        onChange={(motion) => change({ motion })}
      />
      <OptionGroup
        label={t(lang, "prefs.pageSize")}
        value={prefs.pageSize}
        options={[7, 10, 15, 25].map((size) => ({ value: size, label: String(size) }))}
        onChange={(pageSize) => change({ pageSize }, true)}
      />
      <p className={styles.hint}>{t(lang, "prefs.savedHint")}</p>
    </div>
  );
}
