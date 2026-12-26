"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { Product, Subscription, User } from "./models.jsx";
import { SUBSCRIPTION_DAYS, subscriptionEnd } from "./subscription.jsx";
import { connectToDB } from "./utils.jsx";
import { t } from "./i18n.jsx";
import { getLang, getPrefs, sanitizePrefs, writePrefsCookies } from "./prefs.jsx";
import { auth, signIn, signOut } from "../auth.jsx";

// Every dashboard mutation checks the session on the server.
// Middleware protects pages, but a server action can be invoked
// directly, so page protection alone is not enough.
async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    throw new Error(t(getLang(), "errors.adminOnlyAction"));
  }
  return session;
}

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error(t(getLang(), "errors.adminOnlyAction"));
  }
  return session;
}

const text = (value) => String(value || "").trim();
const isDuplicate = (error) => error?.code === 11000;
const isObjectId = (id) => /^[a-f0-9]{24}$/i.test(String(id || ""));
const backWithError = (path, message) => {
  const [base, fragment] = path.split("#");
  redirect(
    `${base}?error=${encodeURIComponent(message)}${fragment ? `#${fragment}` : ""}`
  );
};
const escapeRegExp = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const usernamePattern = (username) =>
  new RegExp(`^${escapeRegExp(username)}$`, "i");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[\p{L}\p{N}._-]{3,30}$/u;

function validateAccount(lang, { username, email, password }, { passwordRequired }) {
  if (!USERNAME_PATTERN.test(username)) return t(lang, "errors.usernameRule");
  if (!EMAIL_PATTERN.test(email)) return t(lang, "errors.emailRule");
  if (passwordRequired && password.length < 8) return t(lang, "errors.passwordRule");
  if (!passwordRequired && password && password.length < 8) {
    return t(lang, "errors.newPasswordRule");
  }
  return null;
}

// Username uniqueness is case-insensitive everywhere, matching login.
async function accountExists(username, email, excludeId) {
  const filter = {
    $or: [{ username: usernamePattern(username) }, { email }],
  };
  if (excludeId) filter._id = { $ne: excludeId };
  return User.findOne(filter).select("_id").lean();
}

export async function addUser(formData) {
  await requireAdmin();
  const lang = getLang();
  const fields = {
    username: text(formData.get("username")),
    email: text(formData.get("email")).toLowerCase(),
    password: String(formData.get("password") || ""),
    phone: text(formData.get("phone")),
    address: text(formData.get("address")),
    isAdmin: formData.get("isAdmin") === "true",
    isActive: formData.get("isActive") !== "false",
  };
  const problem = validateAccount(lang, fields, { passwordRequired: true });
  if (problem) backWithError("/dashboard/users/add", problem);

  try {
    await connectToDB();
    if (await accountExists(fields.username, fields.email)) {
      backWithError("/dashboard/users/add", t(lang, "errors.duplicateAccount"));
    }
    await new User({
      ...fields,
      password: await bcrypt.hash(fields.password, 10),
    }).save();
  } catch (error) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (isDuplicate(error)) {
      backWithError("/dashboard/users/add", t(lang, "errors.duplicateAccount"));
    }
    console.error("addUser failed:", error?.message || error);
    backWithError("/dashboard/users/add", t(lang, "errors.createUserFailed"));
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users?toast=user-created");
}

export async function updateUser(formData) {
  const session = await requireAdmin();
  const lang = getLang();
  const id = text(formData.get("id"));
  const fields = {
    username: text(formData.get("username")),
    email: text(formData.get("email")).toLowerCase(),
    password: String(formData.get("password") || ""),
    phone: text(formData.get("phone")),
    address: text(formData.get("address")),
    isAdmin: formData.get("isAdmin") === "true",
    isActive: formData.get("isActive") !== "false",
  };
  const problem = validateAccount(lang, fields, { passwordRequired: false });
  if (problem) backWithError(`/dashboard/users/${id}`, problem);
  if (!isObjectId(id)) backWithError("/dashboard/users", t(lang, "errors.userGone"));

  try {
    await connectToDB();
    const existing = await User.findById(id);
    if (!existing) backWithError("/dashboard/users", t(lang, "errors.userGone"));

    // Never lock the project out of its own dashboard: the last
    // active administrator cannot be demoted or deactivated, and
    // you cannot deactivate or demote your own account while the
    // session still carries the old role.
    const losingAdmin = existing.isAdmin && (!fields.isAdmin || !fields.isActive);
    if (losingAdmin) {
      const admins = await User.countDocuments({
        isAdmin: true,
        isActive: { $ne: false },
      });
      if (admins <= 1) {
        backWithError(`/dashboard/users/${id}`, t(lang, "errors.lastAdminDemote"));
      }
    }
    if (String(session.user.id) === id && !fields.isActive) {
      backWithError(`/dashboard/users/${id}`, t(lang, "errors.selfDeactivate"));
    }
    if (String(session.user.id) === id && existing.isAdmin && !fields.isAdmin) {
      backWithError(`/dashboard/users/${id}`, t(lang, "errors.selfDemote"));
    }
    if (await accountExists(fields.username, fields.email, id)) {
      backWithError(`/dashboard/users/${id}`, t(lang, "errors.duplicateAccount"));
    }

    const update = { ...fields };
    if (update.password) {
      update.password = await bcrypt.hash(update.password, 10);
    } else {
      delete update.password;
    }
    await User.findByIdAndUpdate(id, update, { runValidators: true });
  } catch (error) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (isDuplicate(error)) {
      backWithError(`/dashboard/users/${id}`, t(lang, "errors.duplicateAccount"));
    }
    console.error("updateUser failed:", error?.message || error);
    backWithError(`/dashboard/users/${id}`, t(lang, "errors.updateUserFailed"));
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users?toast=user-updated");
}

// Deletes return a result instead of redirecting, so the client can
// show the confirmation modal first and a toast afterwards.
export async function deleteUser(formData) {
  const session = await requireAdmin();
  const lang = getLang();
  const id = text(formData.get("id"));
  if (!isObjectId(id)) return { ok: false, error: t(lang, "errors.userGone") };
  if (String(session.user.id) === id) {
    return { ok: false, error: t(lang, "errors.selfDelete") };
  }
  try {
    await connectToDB();
    const existing = await User.findById(id).select("isAdmin isActive");
    if (!existing) return { ok: false, error: t(lang, "errors.userGone") };
    if (existing.isAdmin && existing.isActive !== false) {
      const admins = await User.countDocuments({
        isAdmin: true,
        isActive: { $ne: false },
      });
      if (admins <= 1) {
        return { ok: false, error: t(lang, "errors.lastAdminDelete") };
      }
    }
    await Subscription.deleteMany({ user: id });
    await User.findByIdAndDelete(id);
  } catch (error) {
    console.error("deleteUser failed:", error?.message || error);
    return { ok: false, error: t(lang, "errors.deleteUserFailed") };
  }
  revalidatePath("/dashboard/users");
  return { ok: true };
}

function reservationFields(formData) {
  return {
    title: text(formData.get("title")),
    desc: text(formData.get("desc")),
    cat: text(formData.get("cat")),
    price: Number(formData.get("price")),
    day: text(formData.get("day")),
    time: text(formData.get("time")),
    phone: text(formData.get("phone")),
  };
}

function validateReservation(lang, fields) {
  if (fields.title.length < 2 || fields.title.length > 120) {
    return t(lang, "errors.planTitle");
  }
  if (!fields.desc) return t(lang, "errors.planDesc");
  if (!fields.cat) return t(lang, "errors.planCat");
  if (!Number.isFinite(fields.price) || fields.price < 0 || fields.price > 100000) {
    return t(lang, "errors.planPrice");
  }
  if (!fields.day) return t(lang, "errors.planDay");
  if (!fields.time) return t(lang, "errors.planTime");
  return null;
}

export async function addProduct(formData) {
  await requireAdmin();
  const lang = getLang();
  const fields = reservationFields(formData);
  const problem = validateReservation(lang, fields);
  if (problem) backWithError("/dashboard/products/add", problem);

  try {
    await connectToDB();
    await new Product(fields).save();
  } catch (error) {
    if (isDuplicate(error)) {
      backWithError("/dashboard/products/add", t(lang, "errors.planDuplicate"));
    }
    console.error("addProduct failed:", error?.message || error);
    backWithError("/dashboard/products/add", t(lang, "errors.planCreateFailed"));
  }

  revalidatePath("/dashboard/products");
  revalidatePath("/account");
  redirect("/dashboard/products?toast=plan-created");
}

export async function updateProduct(formData) {
  await requireAdmin();
  const lang = getLang();
  const id = text(formData.get("id"));
  const fields = reservationFields(formData);
  const problem = validateReservation(lang, fields);
  if (problem) backWithError(`/dashboard/products/${id}`, problem);
  if (!isObjectId(id)) backWithError("/dashboard/products", t(lang, "errors.planGone"));

  try {
    await connectToDB();
    const updated = await Product.findByIdAndUpdate(id, fields, {
      runValidators: true,
    });
    if (!updated) backWithError("/dashboard/products", t(lang, "errors.planGone"));
  } catch (error) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (isDuplicate(error)) {
      backWithError(`/dashboard/products/${id}`, t(lang, "errors.planDuplicateEdit"));
    }
    console.error("updateProduct failed:", error?.message || error);
    backWithError(`/dashboard/products/${id}`, t(lang, "errors.planUpdateFailed"));
  }

  revalidatePath("/dashboard/products");
  revalidatePath("/account");
  redirect("/dashboard/products?toast=plan-updated");
}

export async function deleteProduct(formData) {
  await requireAdmin();
  const lang = getLang();
  const id = text(formData.get("id"));
  if (!isObjectId(id)) return { ok: false, error: t(lang, "errors.planGone") };
  try {
    await connectToDB();
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return { ok: false, error: t(lang, "errors.planGone") };
  } catch (error) {
    console.error("deleteProduct failed:", error?.message || error);
    return { ok: false, error: t(lang, "errors.planDeleteFailed") };
  }
  revalidatePath("/dashboard/products");
  revalidatePath("/account");
  return { ok: true };
}

// --- Client subscriptions -------------------------------------------
// A signed-in user subscribes to a published plan, changes plan,
// renews, or cancels. Every action only ever touches the caller's
// own subscription rows; results return to the client for toasts.
async function currentSubscription(userId) {
  return Subscription.findOne({ user: userId, status: "active" }).sort({
    createdAt: -1,
  });
}

export async function subscribeToPlan(planId) {
  const session = await requireUser();
  const lang = getLang();
  if (!isObjectId(planId)) return { ok: false, error: t(lang, "errors.planGone") };
  try {
    await connectToDB();
    const plan = await Product.findById(planId).lean();
    if (!plan) return { ok: false, error: t(lang, "errors.planGone") };

    const existing = await currentSubscription(session.user.id);
    const stillRunning = existing && existing.endsAt > new Date();
    if (stillRunning && String(existing.plan) === String(plan._id)) {
      return { ok: false, error: t(lang, "errors.alreadySubscribed") };
    }
    // Switching plans (or re-subscribing after expiry) closes the
    // old row as history instead of deleting it.
    if (existing) {
      existing.status = stillRunning ? "changed" : "cancelled";
      existing.cancelledAt = new Date();
      await existing.save();
    }
    const startedAt = new Date();
    await new Subscription({
      user: session.user.id,
      plan: plan._id,
      planTitle: plan.title,
      price: plan.price,
      status: "active",
      startedAt,
      endsAt: subscriptionEnd(startedAt),
    }).save();
  } catch (error) {
    console.error("subscribeToPlan failed:", error?.message || error);
    return { ok: false, error: t(lang, "errors.subscribeFailed") };
  }
  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { ok: true, days: SUBSCRIPTION_DAYS };
}

export async function cancelSubscription() {
  const session = await requireUser();
  const lang = getLang();
  try {
    await connectToDB();
    const existing = await currentSubscription(session.user.id);
    if (!existing) return { ok: false, error: t(lang, "errors.noSubscription") };
    existing.status = "cancelled";
    existing.cancelledAt = new Date();
    await existing.save();
  } catch (error) {
    console.error("cancelSubscription failed:", error?.message || error);
    return { ok: false, error: t(lang, "errors.subscribeFailed") };
  }
  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function renewSubscription() {
  const session = await requireUser();
  const lang = getLang();
  try {
    await connectToDB();
    const existing = await currentSubscription(session.user.id);
    if (!existing) return { ok: false, error: t(lang, "errors.noSubscription") };
    // Renewing early stacks on the remaining time; renewing after
    // expiry restarts from today. Price follows the plan's current
    // price when the plan still exists.
    const base = existing.endsAt > new Date() ? existing.endsAt : new Date();
    if (existing.endsAt <= new Date()) existing.startedAt = new Date();
    existing.endsAt = subscriptionEnd(base);
    const plan = await Product.findById(existing.plan).select("price title").lean();
    if (plan) {
      existing.price = plan.price;
      existing.planTitle = plan.title;
    }
    await existing.save();
  } catch (error) {
    console.error("renewSubscription failed:", error?.message || error);
    return { ok: false, error: t(lang, "errors.subscribeFailed") };
  }
  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { ok: true, days: SUBSCRIPTION_DAYS };
}

// A signed-in user editing their own details from the account page.
// Role and status are never taken from this form.
export async function updateProfile(formData) {
  const session = await requireUser();
  const lang = getLang();
  const email = text(formData.get("email")).toLowerCase();
  const phone = text(formData.get("phone"));
  const address = text(formData.get("address"));
  const password = String(formData.get("password") || "");
  if (email && !EMAIL_PATTERN.test(email)) {
    backWithError("/account#edit-details", t(lang, "errors.emailRule"));
  }
  if (password && password.length < 8) {
    backWithError("/account#edit-details", t(lang, "errors.newPasswordRule"));
  }
  try {
    await connectToDB();
    if (email) {
      const taken = await User.findOne({
        email,
        _id: { $ne: session.user.id },
      })
        .select("_id")
        .lean();
      if (taken) {
        backWithError("/account#edit-details", t(lang, "errors.duplicateAccount"));
      }
    }
    const update = { phone, address };
    if (email) update.email = email;
    if (password) update.password = await bcrypt.hash(password, 10);
    await User.findByIdAndUpdate(session.user.id, update, {
      runValidators: true,
    });
  } catch (error) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    console.error("updateProfile failed:", error?.message || error);
    backWithError("/account", t(lang, "errors.profileFailed"));
  }
  revalidatePath("/account");
  redirect("/account?toast=profile-updated");
}

// Persist customization to the account when signed in. Guests keep
// theirs in cookies/localStorage only, so this quietly no-ops.
export async function savePreferences(prefs) {
  const clean = sanitizePrefs(prefs);
  writePrefsCookies(clean);
  const session = await auth().catch(() => null);
  if (!session?.user?.id) return { ok: true, guest: true };
  try {
    await connectToDB();
    await User.findByIdAndUpdate(session.user.id, { preferences: clean, preferencesSaved: true });
  } catch (error) {
    console.error("savePreferences failed:", error?.message || error);
  }
  return { ok: true };
}

// Only internal paths may be used as a post-login destination,
// and dashboard paths only for administrators.
function safeDestination(callbackUrl, isAdmin) {
  const fallback = isAdmin ? "/dashboard" : "/account";
  const target = text(callbackUrl);
  if (
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.includes("\\") ||
    [...target].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)
  ) {
    return fallback;
  }
  if (/^\/dashboard(\/|$|\?)/.test(target) && !isAdmin) return fallback;
  if (target === "/login" || target === "/register") return fallback;
  return target;
}

export async function authenticate(_prevState, formData) {
  const lang = getLang();
  const username = text(formData.get("username"));
  const password = String(formData.get("password") || "");
  const callbackUrl = text(formData.get("callbackUrl"));
  if (!username || !password) return t(lang, "errors.enterCredentials");

  try {
    await signIn("credentials", { username, password, redirect: false });
  } catch (error) {
    if (
      error?.type === "CredentialsSignin" ||
      error?.message?.includes("CredentialsSignin")
    ) {
      return t(lang, "errors.wrongCredentials");
    }
    throw error;
  }

  // The password is verified at this point; read the role and the
  // saved customization, then send each person to the right home:
  // administrators to the dashboard, clients to their account page.
  let user = null;
  try {
    await connectToDB();
    user = await User.findOne({ username: usernamePattern(username) })
      .select("isAdmin username preferences preferencesSaved")
      .lean();
    if (user?.preferencesSaved && user?.preferences) {
      writePrefsCookies(user.preferences);
    }
  } catch (error) {
    // Sign-in already succeeded; a preferences read failure must
    // not turn it into an error page.
    console.error("authenticate preferences failed:", error?.message || error);
  }
  const destination = safeDestination(callbackUrl, !!user?.isAdmin);
  const separator = destination.includes("?") ? "&" : "?";
  redirect(
    `${destination}${separator}welcome=${encodeURIComponent(user?.username || username)}`
  );
}

export async function registerUser(_prevState, formData) {
  const lang = getLang();
  const fields = {
    username: text(formData.get("username")),
    email: text(formData.get("email")).toLowerCase(),
    password: String(formData.get("password") || ""),
    phone: text(formData.get("phone")),
  };
  const problem = validateAccount(lang, fields, { passwordRequired: true });
  if (problem) return problem;

  try {
    await connectToDB();
    if (await accountExists(fields.username, fields.email)) {
      return t(lang, "errors.duplicateAccountShort");
    }

    // The very first account owns the project and becomes the
    // administrator; everyone after that registers as a client.
    const isFirstAccount = (await User.countDocuments()) === 0;
    await new User({
      username: fields.username,
      email: fields.email,
      password: await bcrypt.hash(fields.password, 10),
      phone: fields.phone,
      isAdmin: isFirstAccount,
      isActive: true,
      preferences: getPrefs(),
      preferencesSaved: true,
    }).save();
  } catch (error) {
    if (isDuplicate(error)) return t(lang, "errors.duplicateAccountShort");
    console.error("registerUser failed:", error?.message || error);
    return t(lang, "errors.registerFailed");
  }
  redirect("/login?registered=1&toast=registered");
}

export async function logout() {
  await signOut({ redirectTo: "/?toast=logged-out" });
}
