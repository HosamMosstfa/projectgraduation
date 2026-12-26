// Shared subscription rules for server actions and client UI.
// A plan subscription runs for one month from the day it starts;
// renewing adds another month on top of the remaining time.
export const SUBSCRIPTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function subscriptionEnd(start) {
  return new Date(new Date(start).getTime() + SUBSCRIPTION_DAYS * DAY_MS);
}

// "active" | "expired" | "cancelled" | "changed"
export function subscriptionStatus(subscription, now = new Date()) {
  if (!subscription) return null;
  if (subscription.status === "cancelled") return "cancelled";
  if (subscription.status === "changed") return "changed";
  return new Date(subscription.endsAt) > now ? "active" : "expired";
}

export function daysRemaining(subscription, now = new Date()) {
  if (!subscription) return 0;
  const diff = new Date(subscription.endsAt).getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / DAY_MS));
}

export function periodProgress(subscription, now = new Date()) {
  if (!subscription) return 0;
  const start = new Date(subscription.startedAt).getTime();
  const end = new Date(subscription.endsAt).getTime();
  if (end <= start) return 100;
  const ratio = (now.getTime() - start) / (end - start);
  return Math.min(100, Math.max(0, Math.round(ratio * 100)));
}
