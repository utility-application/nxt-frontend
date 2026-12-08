export const ACCESS_COOKIE = "gbam_access";
export const REFRESH_COOKIE = "gbam_refresh";

export const ACCESS_MAX_AGE = 60 * 14;
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export const cookieBase = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};