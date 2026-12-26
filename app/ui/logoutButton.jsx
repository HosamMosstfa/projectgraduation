"use client";

// Sign-out with a confirmation popup, shared by the landing page,
// account page and dashboard sidebar.
import { useTransition } from "react";
import { MdLogout } from "react-icons/md";
import { logout } from "../lib/actions.jsx";
import { t } from "../lib/i18n.jsx";
import { useConfirm } from "./toast.jsx";

export default function LogoutButton({ lang = "en", className, withIcon = false }) {
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();

  const onClick = async () => {
    const approved = await confirm({
      title: t(lang, "confirm.logoutTitle"),
      body: t(lang, "confirm.logoutBody"),
      confirmLabel: t(lang, "common.logout"),
    });
    if (!approved) return;
    startTransition(async () => {
      await logout();
    });
  };

  return (
    <button type="button" className={className} onClick={onClick} disabled={pending}>
      {withIcon ? <MdLogout aria-hidden="true" /> : null}
      {t(lang, "common.logout")}
    </button>
  );
}
