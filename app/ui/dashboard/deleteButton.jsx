"use client";

// Delete with a real confirmation popup, then a toast. The server
// action returns { ok, error } so failures are explained, not hidden.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/app/lib/i18n.jsx";
import { useConfirm, useToast } from "@/app/ui/toast.jsx";
import styles from "./dashboard.module.css";

export default function DeleteButton({
  lang = "en",
  action,
  id,
  name = "",
  kind = "user",
}) {
  const confirm = useConfirm();
  const toast = useToast();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const onClick = async () => {
    const approved = await confirm({
      title: t(lang, kind === "plan" ? "confirm.deletePlanTitle" : "confirm.deleteUserTitle"),
      body: t(lang, kind === "plan" ? "confirm.deletePlanBody" : "confirm.deleteUserBody", {
        name,
      }),
      confirmLabel: t(lang, "confirm.deleteConfirm"),
      danger: true,
    });
    if (!approved) return;
    setPending(true);
    try {
      const formData = new FormData();
      formData.set("id", id);
      const result = await action(formData);
      if (result?.ok) {
        toast.success(t(lang, kind === "plan" ? "toast.planDeleted" : "toast.userDeleted"));
        router.refresh();
      } else {
        toast.error(result?.error || t(lang, "toast.genericError"));
      }
    } catch {
      toast.error(t(lang, "toast.genericError"));
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      className={`${styles.smallButton} ${styles.deleteButton}`}
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? t(lang, "confirm.deleting") : t(lang, "common.delete")}
    </button>
  );
}
