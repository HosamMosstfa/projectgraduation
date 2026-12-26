"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatNumber, t } from "@/app/lib/i18n.jsx";
import styles from "./pagination.module.css";

export default function Pagination({ lang = "en", count, page = 1, totalPages = 1, pageSize = 7 }) {
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const goTo = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(nextPage));
    params.delete("error");
    params.delete("toast");
    replace(`${pathname}?${params}`);
  };

  if (count <= pageSize) {
    return (
      <div className={styles.container}>
        <span className={styles.info}>
          {t(lang, count === 1 ? "common.result" : "common.results", {
            count: formatNumber(lang, count),
          })}
        </span>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <button
        className={styles.button}
        type="button"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
      >
        {t(lang, "common.previous")}
      </button>
      <span className={styles.info} aria-live="polite">
        {t(lang, "common.pageOf", {
          page: formatNumber(lang, page),
          pages: formatNumber(lang, totalPages),
          count: formatNumber(lang, count),
        })}
      </span>
      <button
        className={styles.button}
        type="button"
        disabled={page >= totalPages}
        onClick={() => goTo(page + 1)}
      >
        {t(lang, "common.next")}
      </button>
    </div>
  );
}
