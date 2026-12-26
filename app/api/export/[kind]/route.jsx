import { auth } from "../../../auth.jsx";
import { fetchAllPlans, fetchAllUsers } from "../../../lib/data.jsx";

// CSV export for administrators only. The session is checked here
// on the server; middleware does not cover /api routes.
export const dynamic = "force-dynamic";

const csvCell = (value) => {
  let text = String(value ?? "");
  // Neutralize spreadsheet formula injection from user-entered text.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const toCsv = (headers, rows) =>
  [headers.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\n");

export async function GET(_request, { params }) {
  const session = await auth().catch(() => null);
  if (!session?.user?.isAdmin) {
    return new Response("Forbidden", { status: 403 });
  }

  let csv;
  let filename;
  if (params.kind === "users") {
    const users = await fetchAllUsers();
    csv = toCsv(
      ["username", "email", "phone", "address", "role", "status", "createdAt"],
      users.map((user) => [
        user.username,
        user.email,
        user.phone || "",
        user.address || "",
        user.isAdmin ? "admin" : "client",
        user.isActive === false ? "passive" : "active",
        user.createdAt ? new Date(user.createdAt).toISOString() : "",
      ])
    );
    filename = "smartpool-users.csv";
  } else if (params.kind === "plans") {
    const plans = await fetchAllPlans();
    csv = toCsv(
      ["title", "ageGroup", "days", "time", "price", "phone", "description", "createdAt"],
      plans.map((plan) => [
        plan.title,
        plan.cat || "",
        plan.day || "",
        plan.time || "",
        plan.price,
        plan.phone || "",
        plan.desc || "",
        plan.createdAt ? new Date(plan.createdAt).toISOString() : "",
      ])
    );
    filename = "smartpool-reservation-plans.csv";
  } else {
    return new Response("Not found", { status: 404 });
  }

  return new Response(`\ufeff${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
