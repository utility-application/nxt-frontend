import { NextResponse, type NextRequest } from "next/server";
import {
    ACCESS_COOKIE,
    ACCESS_MAX_AGE,
    REFRESH_COOKIE,
    REFRESH_MAX_AGE,
    cookieBase,
} from "@/lib/constants";

type Tokens = { access: string; refresh: string };
type Refreshed =
    | { kind: "ok"; tokens: Tokens }
    | { kind: "rejected" }
    | { kind: "down" };

const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
const PUBLIC_PATHS = ["/login", "/register"];


const inflight = new Map<string, Promise<Refreshed>>();

function refreshTokens(refresh: string): Promise<Refreshed> {
    let pending = inflight.get(refresh);
    if (!pending) {
        pending = fetch(`${BACKEND}/api/v1/auth/refresh/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh }),
            cache: "no-store",
        })
            .then(async (res): Promise<Refreshed> => {
                if (!res.ok) return { kind: "rejected" };
                const data = await res.json();
                return data.access && data.refresh
                    ? { kind: "ok", tokens: { access: data.access, refresh: data.refresh } }
                    : { kind: "rejected" };
            })
            .catch((): Refreshed => ({ kind: "down" }));
        inflight.set(refresh, pending);
        setTimeout(() => inflight.delete(refresh), 15_000);
    }
    return pending;
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isPublic = PUBLIC_PATHS.some(
        (path) => pathname === path || pathname.startsWith(`${path}/`),
    );

    const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
    const access = request.cookies.get(ACCESS_COOKIE)?.value;
    let fresh: Tokens | null = null;
    let sessionDead = false;


    if (refresh && !access) {
        const result = await refreshTokens(refresh);
        if (result.kind === "ok") fresh = result.tokens;
        else if (result.kind === "rejected") sessionDead = true;
    }

    const signedIn = !sessionDead && Boolean(access || refresh);

    let response: NextResponse;
    if (!signedIn && !isPublic) {
        response = NextResponse.redirect(new URL("/login", request.url));
    } else if (signedIn && isPublic) {
        response = NextResponse.redirect(new URL("/", request.url));
    } else {
        const headers = new Headers(request.headers);
        if (fresh) {
            // Let this same request's server code see the new tokens too.
            request.cookies.set(ACCESS_COOKIE, fresh.access);
            request.cookies.set(REFRESH_COOKIE, fresh.refresh);
            headers.set("cookie", request.cookies.toString());
        }
        response = NextResponse.next({ request: { headers } });
    }

    if (fresh) {
        response.cookies.set(ACCESS_COOKIE, fresh.access, {
            ...cookieBase,
            maxAge: ACCESS_MAX_AGE,
        });
        response.cookies.set(REFRESH_COOKIE, fresh.refresh, {
            ...cookieBase,
            maxAge: REFRESH_MAX_AGE,
        });
    }
    if (sessionDead) {
        response.cookies.delete(ACCESS_COOKIE);
        response.cookies.delete(REFRESH_COOKIE);
    }
    return response;
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};