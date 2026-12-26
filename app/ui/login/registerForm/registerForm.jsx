"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useFormState } from "react-dom";
import { registerUser } from "@/app/lib/actions.jsx";
import { t } from "@/app/lib/i18n.jsx";
import Logo from "@/app/ui/logo.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import { useToast } from "@/app/ui/toast.jsx";
import PasswordField from "../passwordField.jsx";
import styles from "../loginForm/loginForm.module.css";

export default function RegisterForm({ lang = "en" }) {
  const [state, action] = useFormState(registerUser, undefined);
  const toast = useToast();
  const lastError = useRef("");

  useEffect(() => {
    if (state && state !== lastError.current) {
      lastError.current = state;
      toast.error(state);
    }
  }, [state, toast]);

  return (
    <form action={action} className={styles.form}>
      <Link href="/" aria-label="SMARTPOOL home" className={styles.logo}>
        <Logo size={42} />
      </Link>
      <h1>{t(lang, "auth.registerTitle")}</h1>
      <p>{t(lang, "auth.registerLead")}</p>
      <label>
        {t(lang, "common.username")}
        <input
          name="username"
          required
          minLength={3}
          maxLength={30}
          autoComplete="username"
          autoFocus
          dir="ltr"
        />
        <small className={styles.hint}>{t(lang, "auth.usernameHint")}</small>
      </label>
      <label>
        {t(lang, "common.email")}
        <input name="email" type="email" required autoComplete="email" dir="ltr" />
      </label>
      <label>
        {t(lang, "common.phone")}{" "}
        <span className={styles.optional}>({t(lang, "common.optional")})</span>
        <input name="phone" type="tel" autoComplete="tel" dir="ltr" />
      </label>
      <PasswordField
        lang={lang}
        autoComplete="new-password"
        hint={t(lang, "auth.passwordHint")}
        showStrength
      />
      {state ? (
        <p role="alert" className={styles.error}>
          {state}
        </p>
      ) : null}
      <SubmitButton
        lang={lang}
        label={t(lang, "common.createAccount")}
        pendingLabel={t(lang, "auth.creating")}
        className={styles.submit}
      />
      <p className={styles.switch}>
        {t(lang, "auth.alreadyHave")} <Link href="/login">{t(lang, "common.login")}</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/">{t(lang, "common.backToHome")}</Link>
      </p>
    </form>
  );
}
