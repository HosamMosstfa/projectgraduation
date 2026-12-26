import Image from "next/image";
import Link from "next/link";
import { deleteProduct } from "@/app/lib/actions.jsx";
import { fetchProducts } from "@/app/lib/data.jsx";
import { formatNumber, t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import Pagination from "@/app/ui/dashboard/pagination/pagination.jsx";
import Search from "@/app/ui/dashboard/search/search.jsx";
import DeleteButton from "@/app/ui/dashboard/deleteButton.jsx";
import FilterBar from "@/app/ui/dashboard/filterBar.jsx";
import {
  ageGroups,
  cleanDescription,
  legacyCategory,
  planOptionLabel,
} from "@/app/ui/dashboard/planOptions.jsx";
import styles from "@/app/ui/dashboard/products/products.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reservations" };

export default async function ReservationsPage({ searchParams }) {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const query = searchParams?.q || "";
  const page = searchParams?.page || 1;
  const { count, products, totalPages, page: currentPage, pageSize } =
    await fetchProducts(query, page, {
      cat: searchParams?.cat,
      sort: searchParams?.sort,
      pageSize: prefs.pageSize,
    });

  return (
    <div className={styles.container}>
      {searchParams?.error ? (
        <p className={styles.error} role="alert">
          {searchParams.error}
        </p>
      ) : null}
      <div className={styles.top}>
        <Search lang={lang} placeholder={t(lang, "plans.searchPlaceholder")} />
        <div className={styles.topActions}>
          <a className={styles.exportButton} href="/api/export/plans">
            {t(lang, "common.exportCsv")}
          </a>
          <Link className={styles.addButton} href="/dashboard/products/add">
            {t(lang, "common.addNewPlan")}
          </Link>
        </div>
      </div>
      <FilterBar
        filters={[
          {
            name: "cat",
            label: t(lang, "plans.ageGroup"),
            options: [
              { value: "", label: t(lang, "account.allAges") },
              ...ageGroups.map((group) => ({
                value: group.value,
                label: planOptionLabel(lang, "ageGroups", group.value),
              })),
            ],
          },
          {
            name: "sort",
            label: t(lang, "common.sort"),
            options: [
              { value: "", label: t(lang, "common.newest") },
              { value: "oldest", label: t(lang, "common.oldest") },
              { value: "name", label: t(lang, "common.nameAsc") },
              { value: "price-asc", label: t(lang, "common.priceAsc") },
              { value: "price-desc", label: t(lang, "common.priceDesc") },
            ],
          },
        ]}
      />

      {products.length ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t(lang, "plans.plan")}</th>
                <th scope="col">{t(lang, "plans.ageGroup")}</th>
                <th scope="col">{t(lang, "plans.days")}</th>
                <th scope="col">{t(lang, "plans.time")}</th>
                <th scope="col">{t(lang, "plans.price")}</th>
                <th scope="col">{t(lang, "common.action")}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const category = legacyCategory(product);
                return (
                  <tr key={product.id}>
                    <td>
                      <div className={styles.product}>
                        <Image
                          src={product.img || "/noproduct.jpg"}
                          alt=""
                          width={40}
                          height={40}
                          className={styles.productImage}
                        />
                        <span>
                          <strong>{product.title}</strong>
                          <small>{cleanDescription(product)}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      {category ? planOptionLabel(lang, "ageGroups", category) : "—"}
                    </td>
                    <td>{planOptionLabel(lang, "days", product.day)}</td>
                    <td>
                      {product.time
                        ? planOptionLabel(lang, "times", product.time)
                        : "—"}
                    </td>
                    <td>
                      <strong>${formatNumber(lang, product.price)}</strong>
                    </td>
                    <td>
                      <div className={styles.buttons}>
                        <Link
                          className={`${styles.button} ${styles.view}`}
                          href={`/dashboard/products/${product.id}`}
                        >
                          {t(lang, "common.edit")}
                        </Link>
                        <DeleteButton
                          lang={lang}
                          action={deleteProduct}
                          id={product.id}
                          name={product.title}
                          kind="plan"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>
          {query ? t(lang, "plans.emptySearch", { query }) : t(lang, "plans.empty")}
        </p>
      )}
      <Pagination
        lang={lang}
        count={count}
        page={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
      />
    </div>
  );
}
