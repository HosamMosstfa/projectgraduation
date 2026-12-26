"use client";

// Filter + sort selects that live in the URL, so a filtered list
// can be bookmarked, refreshed and shared like any other route.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import styles from "./filterBar.module.css";

export default function FilterBar({ filters }) {
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const setParam = (name, value) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    params.delete("error");
    params.delete("toast");
    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    replace(`${pathname}?${params}`);
  };

  return (
    <div className={styles.bar}>
      {filters.map((filter) => (
        <label key={filter.name} className={styles.field}>
          {filter.label}
          <select
            value={searchParams.get(filter.name) || ""}
            onChange={(event) => setParam(filter.name, event.target.value)}
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
