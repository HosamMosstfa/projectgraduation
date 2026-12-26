"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormState } from "react-dom";
import { authenticate } from "@/app/lib/actions.jsx";
import { t } from "@/app/lib/i18n.jsx";
import Logo from "@/app/ui/logo.jsx";
import SubmitButton from "@/app/ui/submitButton.jsx";
import { useToast } from "@/app/ui/toast.jsx";
import PasswordField from "../passwordField.jsx";
import styles from "./loginForm.module.css";

function LoginFormInner({ lang }) {
  const [state, action] = useFormState(authenticate, undefined);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const toast = useToast();
  const lastError = useRef("");
  const [username, setUsername] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sp-username");
      if (saved) {
        setUsername(saved);
        setRemember(true);
      }
    } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    if (state && state !== lastError.current) {
      lastError.current = state;
      toast.error(state);
    }
  }, [state, toast]);

  const onSubmit = () => {
    try {
      if (remember && username.trim()) {
        localStorage.setItem("sp-username", username.trim());
      } else {
        localStorage.removeItem("sp-username");
      }
    } catch { /* storage unavailable */ }
  };

  return (
    <form action={action} className={styles.form} onSubmit={onSubmit}>
      <Link href="/" aria-label="SMARTPOOL home" className={styles.logo}>
        <Logo size={42} />
      </Link>
      <h1>{t(lang, "auth.welcomeBack")}</h1>
      <p>{t(lang, "auth.loginLead")}</p>
      {searchParams.get("registered") ? (
        <p className={styles.ok} role="status">
          {t(lang, "toast.registered")}
        </p>
      ) : null}
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <label>
        {t(lang, "common.username")}
        <input
          name="username"
          required
          minLength={3}
          autoComplete="username"
          autoFocus
          dir="ltr"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      <PasswordField lang={lang} />
      <label className={styles.remember}>
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
        />
        {t(lang, "auth.rememberMe")}
      </label>
      {state ? (
        <p role="alert" className={styles.error}>
          {state}
        </p>
      ) : null}
      <SubmitButton
        lang={lang}
        label={t(lang, "common.login")}
        pendingLabel={t(lang, "auth.signingIn")}
        className={styles.submit}
      />
      <p className={styles.switch}>
        {t(lang, "auth.newHere")} <Link href="/register">{t(lang, "common.createAccount")}</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/">{t(lang, "common.backToHome")}</Link>
      </p>
    </form>
  );
}

export default function LoginForm({ lang = "en" }) {
  return (
    <Suspense>
      <LoginFormInner lang={lang} />
    </Suspense>
  );
}
