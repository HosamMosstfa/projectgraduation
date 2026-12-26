import Image from "next/image";
import Link from "next/link";
import { deleteUser } from "@/app/lib/actions.jsx";
import { fetchUsers } from "@/app/lib/data.jsx";
import { formatDate, t } from "@/app/lib/i18n.jsx";
import { getPrefs } from "@/app/lib/prefs.jsx";
import Pagination from "@/app/ui/dashboard/pagination/pagination.jsx";
import Search from "@/app/ui/dashboard/search/search.jsx";
import DeleteButton from "@/app/ui/dashboard/deleteButton.jsx";
import FilterBar from "@/app/ui/dashboard/filterBar.jsx";
import styles from "@/app/ui/dashboard/users/users.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }) {
  const prefs = getPrefs();
  const lang = prefs.lang;
  const query = searchParams?.q || "";
  const page = searchParams?.page || 1;
  const { count, users, totalPages, page: currentPage, pageSize } =
    await fetchUsers(query, page, {
      role: searchParams?.role,
      status: searchParams?.status,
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
        <Search lang={lang} placeholder={t(lang, "users.searchPlaceholder")} />
        <div className={styles.topActions}>
          <a className={styles.exportButton} href="/api/export/users">
            {t(lang, "common.exportCsv")}
          </a>
          <Link className={styles.addButton} href="/dashboard/users/add">
            {t(lang, "common.addNewUser")}
          </Link>
        </div>
      </div>
      <FilterBar
        filters={[
          {
            name: "role",
            label: t(lang, "users.filterRole"),
            options: [
              { value: "", label: t(lang, "common.all") },
              { value: "admin", label: t(lang, "common.administrator") },
              { value: "client", label: t(lang, "common.client") },
            ],
          },
          {
            name: "status",
            label: t(lang, "users.filterStatus"),
            options: [
              { value: "", label: t(lang, "common.all") },
              { value: "active", label: t(lang, "common.active") },
              { value: "passive", label: t(lang, "common.passive") },
            ],
          },
          {
            name: "sort",
            label: t(lang, "common.sort"),
            options: [
              { value: "", label: t(lang, "common.newest") },
              { value: "oldest", label: t(lang, "common.oldest") },
              { value: "name", label: t(lang, "common.nameAsc") },
            ],
          },
        ]}
      />

      {users.length ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t(lang, "common.username")}</th>
                <th scope="col">{t(lang, "common.email")}</th>
                <th scope="col">{t(lang, "common.created")}</th>
                <th scope="col">{t(lang, "common.role")}</th>
                <th scope="col">{t(lang, "common.status")}</th>
                <th scope="col">{t(lang, "common.action")}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.user}>
                      <Image
                        src={user.img || "/noavatar.png"}
                        alt=""
                        width={40}
                        height={40}
                        className={styles.userImage}
                      />
                      <strong className="ltr">{user.username}</strong>
                    </div>
                  </td>
                  <td className="ltr">{user.email}</td>
                  <td>{formatDate(lang, user.createdAt)}</td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        user.isAdmin ? styles.admin : styles.client
                      }`}
                    >
                      {user.isAdmin ? t(lang, "common.admin") : t(lang, "common.client")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        user.isActive === false ? styles.passive : styles.active
                      }`}
                    >
                      {user.isActive === false
                        ? t(lang, "common.passive")
                        : t(lang, "common.active")}
                    </span>
                  </td>
                  <td>
                    <div className={styles.buttons}>
                      <Link
                        className={`${styles.button} ${styles.view}`}
                        href={`/dashboard/users/${user.id}`}
                      >
                        {t(lang, "common.edit")}
                      </Link>
                      <DeleteButton
                        lang={lang}
                        action={deleteUser}
                        id={user.id}
                        name={user.username}
                        kind="user"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>
          {query
            ? t(lang, "users.emptySearch", { query })
            : t(lang, "users.empty")}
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
