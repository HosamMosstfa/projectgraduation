"use client";

import { useFormStatus } from "react-dom";
import { t } from "../lib/i18n.jsx";
import styles from "./submitButton.module.css";

// Submit button with a real pending state, shared by every form.
export default function SubmitButton({ lang = "en", label, pendingLabel, className }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={className || styles.submit}
    >
      {pending ? (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          {pendingLabel || t(lang, "common.saving")}
        </>
      ) : (
        label
      )}
    </button>
  );
}
