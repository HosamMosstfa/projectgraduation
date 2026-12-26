"use client";

// Live pill for the deep-learning service, read from its /health
// endpoint. Used on the landing page and in settings.
import { useEffect, useState } from "react";
import { t } from "../lib/i18n.jsx";
import styles from "./serviceStatus.module.css";

const base = (
  process.env.NEXT_PUBLIC_DETECTION_API_URL || "http://127.0.0.1:5000"
).replace(/\/$/, "");

export default function ServiceStatus({ lang = "en" }) {
  const [state, setState] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    const probe = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      try {
        const response = await fetch(`${base}/health`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const payload = response.ok ? await response.json() : null;
        if (!cancelled) setState(payload?.live ? "online" : "offline");
      } catch {
        if (!cancelled) setState("offline");
      } finally {
        clearTimeout(timeout);
        if (!cancelled) timer = setTimeout(probe, 15000);
      }
    };
    probe();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const label =
    state === "online"
      ? t(lang, "landing.serviceOnline")
      : state === "checking"
        ? t(lang, "landing.serviceChecking")
        : t(lang, "landing.serviceOffline");

  return (
    <span className={`${styles.pill} ${styles[state]}`} role="status">
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </span>
  );
}
