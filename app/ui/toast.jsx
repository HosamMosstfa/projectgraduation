"use client";

// One toast + confirmation system for the whole project.
// - useToast().success/error/info(message)
// - useConfirm()({ title, body, confirmLabel, danger }) -> Promise<boolean>
// - Redirects carry ?toast=<code> and ToastFromQuery turns them into
//   a toast, then cleans the URL so a refresh does not repeat it.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MdCheckCircle, MdClose, MdError, MdInfo, MdWarning } from "react-icons/md";
import { t } from "../lib/i18n.jsx";
import styles from "./toast.module.css";

const ToastContext = createContext(null);

const ICONS = {
  success: <MdCheckCircle aria-hidden="true" />,
  error: <MdError aria-hidden="true" />,
  info: <MdInfo aria-hidden="true" />,
  warning: <MdWarning aria-hidden="true" />,
};

export function ToastProvider({ lang = "en", children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const idRef = useRef(0);
  const confirmResolve = useRef(null);
  const cancelRef = useRef(null);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (type, message) => {
      if (!message) return;
      const id = ++idRef.current;
      setToasts((current) => [...current.slice(-2), { id, type, message }]);
      setTimeout(() => dismiss(id), type === "error" ? 7000 : 4500);
    },
    [dismiss]
  );

  const toast = {
    success: (message) => push("success", message),
    error: (message) => push("error", message),
    info: (message) => push("info", message),
    warning: (message) => push("warning", message),
  };

  const confirm = useCallback((options) => {
    setConfirmState(options);
    return new Promise((resolve) => {
      confirmResolve.current = resolve;
    });
  }, []);

  const settleConfirm = useCallback((answer) => {
    setConfirmState(null);
    confirmResolve.current?.(answer);
    confirmResolve.current = null;
  }, []);

  useEffect(() => {
    if (!confirmState) return;
    cancelRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") settleConfirm(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmState, settleConfirm]);

  return (
    <ToastContext.Provider value={{ toast, confirm, lang }}>
      {children}
      <div className={styles.viewport} aria-live="polite" aria-atomic="false">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`${styles.toast} ${styles[item.type]}`}
            role={item.type === "error" ? "alert" : "status"}
          >
            <span className={styles.icon}>{ICONS[item.type]}</span>
            <p>{item.message}</p>
            <button
              type="button"
              className={styles.close}
              aria-label={t(lang, "common.close")}
              onClick={() => dismiss(item.id)}
            >
              <MdClose aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {confirmState ? (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) settleConfirm(false);
          }}
        >
          <div
            className={styles.dialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="sp-confirm-title"
            aria-describedby="sp-confirm-body"
          >
            <span
              className={`${styles.dialogIcon} ${
                confirmState.danger ? styles.dialogDanger : ""
              }`}
              aria-hidden="true"
            >
              <MdWarning />
            </span>
            <h2 id="sp-confirm-title">{confirmState.title}</h2>
            <p id="sp-confirm-body">{confirmState.body}</p>
            <div className={styles.dialogActions}>
              <button
                type="button"
                ref={cancelRef}
                className={styles.cancel}
                onClick={() => settleConfirm(false)}
              >
                {confirmState.cancelLabel || t(lang, "common.cancel")}
              </button>
              <button
                type="button"
                className={
                  confirmState.danger ? styles.danger : styles.primary
                }
                onClick={() => settleConfirm(true)}
              >
                {confirmState.confirmLabel || t(lang, "common.confirm")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context.toast;
}

export function useConfirm() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useConfirm must be used inside ToastProvider");
  return context.confirm;
}

const TOAST_CODES = {
  "user-created": "toast.userCreated",
  "user-updated": "toast.userUpdated",
  "plan-created": "toast.planCreated",
  "plan-updated": "toast.planUpdated",
  "profile-updated": "toast.profileUpdated",
  registered: "toast.registered",
  "logged-out": "toast.loggedOut",
};

function ToastFromQueryInner({ lang }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const handled = useRef("");

  useEffect(() => {
    const code = searchParams.get("toast");
    const welcome = searchParams.get("welcome");
    const key = `${pathname}?${searchParams.toString()}`;
    if ((!code && !welcome) || handled.current === key) return;
    handled.current = key;
    if (welcome) {
      toast.success(t(lang, "toast.welcomeBack", { name: welcome }));
    } else if (TOAST_CODES[code]) {
      toast.success(t(lang, TOAST_CODES[code]));
    }
    const params = new URLSearchParams(searchParams);
    params.delete("toast");
    params.delete("welcome");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [lang, pathname, router, searchParams, toast]);

  return null;
}

import { Suspense } from "react";
export function ToastFromQuery({ lang }) {
  return (
    <Suspense>
      <ToastFromQueryInner lang={lang} />
    </Suspense>
  );
}
