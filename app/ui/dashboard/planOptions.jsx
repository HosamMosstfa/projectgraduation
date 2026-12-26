import { t } from "../../lib/i18n.jsx";

export const ageGroups = [
  { value: "Early Childhood", label: "Early Childhood (0–5 years)" },
  { value: "Middle Childhood", label: "Middle Childhood (6–11 years)" },
  { value: "Adolescence", label: "Adolescence (12–18 years)" },
  { value: "Youth and Adults", label: "Youth and Adults (18+ years)" },
];

export const planDays = [
  { value: "sat-tues", label: "Saturday – Tuesday" },
  { value: "sun-wed", label: "Sunday – Wednesday" },
  { value: "mon-thur", label: "Monday – Thursday" },
];

export const planTimes = [
  { value: "1pm-to-3pm", label: "1 PM – 3 PM" },
  { value: "4pm-to-6pm", label: "4 PM – 6 PM" },
  { value: "7pm-to-9pm", label: "7 PM – 9 PM" },
];

export const planPrices = [50, 70, 100, 120];

// Older plans stored the age group as a [prefix] inside the
// description. Read it back so editing them stays lossless.
export function legacyCategory(product) {
  if (product?.cat) return product.cat;
  const match = String(product?.desc || "").match(/^\[([^\]]+)\]\s*/);
  return match ? match[1] : "";
}

export function cleanDescription(product) {
  return String(product?.desc || "").replace(/^\[[^\]]+\]\s*/, "");
}


const OPTION_LISTS = { ageGroups, days: planDays, times: planTimes };

// Stored values never change with language; only the label does.
export function planOptionLabel(lang, kind, value) {
  const list = OPTION_LISTS[kind] || [];
  const index = list.findIndex((item) => item.value === value);
  if (index === -1) return value;
  const labels = t(lang, `planOptions.${kind}`);
  return Array.isArray(labels) ? labels[index] || list[index].label : list[index].label;
}
