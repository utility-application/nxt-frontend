import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, type ApiResult } from "./backend";
import { ACCESS_COOKIE } from "./constants";

export async function authed<T>(
    path: string,
    options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<ApiResult<T>> {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (!token) redirect("/api/auth/signout");

    const res = await backend<T>(path, { ...options, token });
    if (res.status === 401) redirect("/api/auth/signout");
    return res;
}