const BASE = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

export type ApiResult<T> =
    | { ok: true; status: number; data: T }
    | { ok: false; status: number; data: unknown };

export type FormState = {
    message?: string;
    fields: Record<string, string>;
    values: Record<string, string>;
};

type Options = {
    method?: string;
    body?: unknown;
    token?: string;
    headers?: Record<string, string>;
};

export async function backend<T>(
    path: string,
    options: Options = {},
): Promise<ApiResult<T>> {
    try {
        const res = await fetch(`${BASE}${path}`, {
            method: options.method ?? (options.body ? "POST" : "GET"),
            headers: {
                "Content-Type": "application/json",
                ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
                ...options.headers,
            },
            body: options.body ? JSON.stringify(options.body) : undefined,
            cache: "no-store",
        });

        const text = await res.text();
        let data: unknown = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = { detail: "Unexpected response from the server." };
        }

        return res.ok
            ? { ok: true, status: res.status, data: data as T }
            : { ok: false, status: res.status, data };
    } catch {
        return {
            ok: false,
            status: 0,
            data: { detail: "We couldn’t reach the server. Please try again." },
        };
    }
}


export function errorsFrom(data: unknown): Pick<FormState, "message" | "fields"> {
    const fields: Record<string, string> = {};
    let message: string | undefined;

    if (data && typeof data === "object") {
        for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
            const text = Array.isArray(value)
                ? value.join(" ")
                : typeof value === "string"
                    ? value
                    : "";
            if (!text) continue;
            if (key === "detail" || key === "non_field_errors") message = text;
            else fields[key] = text;
        }
    }

    if (!message && Object.keys(fields).length === 0) {
        message = "Something went wrong. Please try again.";
    }
    return { message, fields };
}