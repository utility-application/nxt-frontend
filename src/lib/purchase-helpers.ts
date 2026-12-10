export const NETWORKS = [
    { id: "mtn", label: "MTN" },
    { id: "airtel", label: "Airtel" },
    { id: "glo", label: "Glo" },
    { id: "9mobile", label: "9mobile" },
];

export function isValidPhone(phone: string) {
    return /^(?:\+234|234|0)[789][01]\d{8}$/.test(phone.replace(/[\s-]/g, ""));
}

export function newKey() {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}