export function isValidPhone(phone: string) {
  return /^(?:\+234|234|0)[789][01]\d{8}$/.test(phone.replace(/[\s-]/g, ""));
}

export function newKey() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export function amountError(value: number, limits: { min: number; max: number }) {
  if (Number.isInteger(value) && value >= limits.min && value <= limits.max) return null;
  return `Enter an amount between ₦${limits.min.toLocaleString("en-NG")} and ₦${limits.max.toLocaleString("en-NG")}.`;
}
