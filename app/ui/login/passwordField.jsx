"use client";

import { useState } from "react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { t } from "../../lib/i18n.jsx";
import styles from "./loginForm/loginForm.module.css";

function strengthOf(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

export default function PasswordField({
  lang = "en",
  label,
  autoComplete = "current-password",
  hint,
  showStrength = false,
  required = true,
}) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const strength = strengthOf(value);
  const strengthLabel = ["weak", "weak", "fair", "good", "strong"][strength];

  return (
    <label>
      {label || t(lang, "common.password")}
      <span className={styles.passwordWrap}>
        <input
          name="password"
          type={visible ? "text" : "password"}
          required={required}
          minLength={required ? 8 : undefined}
          autoComplete={autoComplete}
          dir="ltr"
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          type="button"
          className={styles.eye}
          onClick={() => setVisible((current) => !current)}
          aria-label={t(
            lang,
            visible ? "common.hidePassword" : "common.showPassword"
          )}
          aria-pressed={visible}
        >
          {visible ? <MdVisibilityOff /> : <MdVisibility />}
        </button>
      </span>
      {showStrength && value ? (
        <span className={styles.strength} aria-live="polite">
          <span className={styles.strengthBar} aria-hidden="true">
            <span
              className={`${styles.strengthFill} ${styles[`strength${strength}`]}`}
              style={{ width: `${strength * 25}%` }}
            />
          </span>
          <small>
            {t(lang, "auth.strength")}: {t(lang, `auth.${strengthLabel}`)}
          </small>
        </span>
      ) : null}
      {hint ? <small className={styles.hint}>{hint}</small> : null}
    </label>
  );
}
