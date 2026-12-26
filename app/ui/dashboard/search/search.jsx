"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MdClose, MdSearch } from "react-icons/md";
import { useDebouncedCallback } from "use-debounce";
import { t } from "@/app/lib/i18n.jsx";
import styles from "./search.module.css";

export default function Search({ lang = "en", placeholder }) {
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();
  const query = searchParams.get("q") || "";
  const [value, setValue] = useState(query);

  useEffect(() => setValue(query), [query]);

  const apply = useDebouncedCallback((next) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    params.delete("error");
    params.delete("toast");
    if (next.trim()) {
      params.set("q", next.trim());
    } else {
      params.delete("q");
    }
    replace(`${pathname}?${params}`);
  }, 300);

  return (
    <div className={styles.container}>
      <MdSearch aria-hidden="true" />
      <input
        type="search"
        placeholder={placeholder}
        className={styles.input}
        value={value}
        aria-label={placeholder}
        onChange={(event) => {
          setValue(event.target.value);
          apply(event.target.value);
        }}
      />
      {value ? (
        <button
          type="button"
          className={styles.clear}
          aria-label={t(lang, "common.clearSearch")}
          onClick={() => {
            setValue("");
            apply("");
          }}
        >
          <MdClose aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
