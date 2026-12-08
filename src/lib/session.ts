import { cookies } from "next/headers";
import {
    ACCESS_COOKIE,
    ACCESS_MAX_AGE,
    REFRESH_COOKIE,
    REFRESH_MAX_AGE,
    cookieBase,
} from "./constants";

export type Tokens = { access: string; refresh: string };

export async function setSession(tokens: Tokens) {
    const jar = await cookies();
    jar.set(ACCESS_COOKIE, tokens.access, { ...cookieBase, maxAge: ACCESS_MAX_AGE });
    jar.set(REFRESH_COOKIE, tokens.refresh, { ...cookieBase, maxAge: REFRESH_MAX_AGE });
}

export async function clearSession() {
    const jar = await cookies();
    jar.delete(ACCESS_COOKIE);
    jar.delete(REFRESH_COOKIE);
}

export async function getRefreshToken() {
    const jar = await cookies();
    return jar.get(REFRESH_COOKIE)?.value;
}