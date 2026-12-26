import { Product, Subscription, User } from "./models.jsx";
import { connectToDB } from "./utils.jsx";

export const ITEM_PER_PAGE = 7;

const escapeRegExp = (value) =>
  String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pageNumber = (page) => {
  const parsed = Number.parseInt(page, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const pageSizeOf = (size) =>
  [7, 10, 15, 25].includes(Number(size)) ? Number(size) : ITEM_PER_PAGE;

// Only local images (or the one configured remote host) may reach
// next/image; anything else would crash the page at render time.
const safeImg = (img) => {
  if (!img || typeof img !== "string") return null;
  if (img.startsWith("/") && !img.startsWith("//")) return img;
  try {
    const url = new URL(img);
    return url.hostname === "images.pexels.com" ? img : null;
  } catch {
    return null;
  }
};

const withId = (doc) => ({ ...doc, id: String(doc._id), img: safeImg(doc.img) });

const USER_SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { username: 1 },
};
const PLAN_SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { title: 1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
};

// Shared list helper: count first, clamp the requested page into
// range (a stale ?page=99 shows the last page, not an empty table),
// then fetch that page. Password hashes never leave this layer.
async function fetchPage(model, filter, { page, pageSize, sort, select }) {
  const size = pageSizeOf(pageSize);
  const count = await model.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(count / size));
  const currentPage = Math.min(pageNumber(page), totalPages);
  let query = model.find(filter).sort(sort).limit(size).skip(size * (currentPage - 1));
  if (select) query = query.select(select);
  const docs = await query.lean();
  return { count, totalPages, page: currentPage, pageSize: size, docs: docs.map(withId) };
}

export async function fetchUsers(query, page, options = {}) {
  await connectToDB();
  const pattern = new RegExp(escapeRegExp(query), "i");
  const filter = {};
  if (query) filter.$or = [{ username: pattern }, { email: pattern }];
  if (options.role === "admin") filter.isAdmin = true;
  if (options.role === "client") filter.isAdmin = { $ne: true };
  if (options.status === "active") filter.isActive = { $ne: false };
  if (options.status === "passive") filter.isActive = false;
  const result = await fetchPage(User, filter, {
    page,
    pageSize: options.pageSize,
    sort: USER_SORTS[options.sort] || USER_SORTS.newest,
    select: "-password",
  });
  return { ...result, users: result.docs };
}

const isObjectId = (id) => /^[a-f0-9]{24}$/i.test(String(id || ""));

export async function fetchUser(id) {
  if (!isObjectId(id)) return null;
  await connectToDB();
  const user = await User.findById(id).select("-password").lean();
  return user ? withId(user) : null;
}

export async function fetchProducts(query, page, options = {}) {
  await connectToDB();
  const pattern = new RegExp(escapeRegExp(query), "i");
  const filter = {};
  if (query) filter.$or = [{ title: pattern }, { desc: pattern }, { cat: pattern }];
  if (options.cat) filter.cat = options.cat;
  const result = await fetchPage(Product, filter, {
    page,
    pageSize: options.pageSize,
    sort: PLAN_SORTS[options.sort] || PLAN_SORTS.newest,
  });
  return { ...result, products: result.docs };
}

export async function fetchProduct(id) {
  if (!isObjectId(id)) return null;
  await connectToDB();
  const product = await Product.findById(id).lean();
  return product ? withId(product) : null;
}

// Creations per day for the last 7 days, for the overview chart.
async function dailySeries(model) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 6);
  const rows = await model.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
  ]);
  const byDay = new Map(rows.map((row) => [row._id, row.count]));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    return { date: key, count: byDay.get(key) || 0 };
  });
}

export async function fetchOverview() {
  await connectToDB();
  const [users, admins, activeUsers, reservations, recentUsers, recentReservations, userSeries, planSeries, activeSubscriptions, recentSubscriptions] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isAdmin: true }),
      User.countDocuments({ isActive: { $ne: false } }),
      Product.countDocuments(),
      User.find().select("-password").sort({ createdAt: -1 }).limit(5).lean(),
      Product.find().sort({ createdAt: -1 }).limit(5).lean(),
      dailySeries(User),
      dailySeries(Product),
      Subscription.countDocuments({ status: "active", endsAt: { $gt: new Date() } }),
      Subscription.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "username")
        .lean(),
    ]);
  return {
    users,
    admins,
    clients: users - admins,
    activeUsers,
    reservations,
    activeSubscriptions,
    recentSubscriptions: recentSubscriptions.map((sub) => ({
      ...withId(sub),
      username: sub.user?.username || null,
      userId: sub.user?._id ? String(sub.user._id) : null,
      planId: sub.plan ? String(sub.plan) : null,
    })),
    recentUsers: recentUsers.map(withId),
    recentReservations: recentReservations.map(withId),
    activity: userSeries.map((day, index) => ({
      date: day.date,
      users: day.count,
      plans: planSeries[index]?.count || 0,
    })),
  };
}

// Plans shown on a client's account page.
export async function fetchPlans() {
  await connectToDB();
  const plans = await Product.find().sort({ price: 1, createdAt: -1 }).limit(100).lean();
  return plans.map(withId);
}

export async function fetchAccount(username) {
  await connectToDB();
  const user = await User.findOne({
    username: { $regex: new RegExp(`^${escapeRegExp(username)}$`, "i") },
  })
    .select("-password")
    .lean();
  return user ? withId(user) : null;
}

// A signed-in client's own subscription: the current one (latest
// active row, even if its period already ended) plus past history.
export async function fetchMySubscription(userId) {
  if (!isObjectId(userId)) return { current: null, history: [] };
  await connectToDB();
  const rows = await Subscription.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();
  const mapped = rows.map((sub) => ({
    ...withId(sub),
    planId: sub.plan ? String(sub.plan) : null,
    startedAt: sub.startedAt?.toISOString?.() || sub.startedAt,
    endsAt: sub.endsAt?.toISOString?.() || sub.endsAt,
    cancelledAt: sub.cancelledAt?.toISOString?.() || sub.cancelledAt || null,
    createdAt: sub.createdAt?.toISOString?.() || sub.createdAt,
  }));
  const current = mapped.find((sub) => sub.status === "active") || null;
  const history = mapped.filter((sub) => sub !== current);
  return { current, history };
}

// Full lists for CSV export (admin route checks the session first).
export async function fetchAllUsers() {
  await connectToDB();
  const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
  return users.map(withId);
}

export async function fetchAllPlans() {
  await connectToDB();
  const plans = await Product.find().sort({ createdAt: -1 }).lean();
  return plans.map(withId);
}
