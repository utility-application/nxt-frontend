"use server";

import { redirect } from "next/navigation";
import { backend, errorsFrom, type FormState } from "@/lib/backend";
import {
    clearSession,
    getRefreshToken,
    setSession,
    type Tokens,
} from "@/lib/session";

function read(formData: FormData, key: string) {
    return String(formData.get(key) ?? "").trim();
}

export async function login(
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
    const email = read(formData, "email").toLowerCase();
    const password = String(formData.get("password") ?? "");
    const values = { email };

    if (!email || !password) {
        return { message: "Enter your email and password.", fields: {}, values };
    }

    const res = await backend<Tokens>("/api/v1/auth/login/", {
        body: { email, password },
    });

    if (!res.ok) {
        if (res.status === 401) {
            return {
                message: "That email and password don’t match.",
                fields: {},
                values,
            };
        }
        return { ...errorsFrom(res.data), values };
    }

    await setSession(res.data);
    redirect("/");
}

export async function register(
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
    const values = {
        first_name: read(formData, "first_name"),
        last_name: read(formData, "last_name"),
        email: read(formData, "email").toLowerCase(),
        phone_number: read(formData, "phone_number").replace(/[\s-]/g, ""),
    };
    const password = String(formData.get("password") ?? "");

    const body: Record<string, string> = { ...values, password };
    if (!values.phone_number) delete body.phone_number;

    const res = await backend<{ tokens: Tokens }>("/api/v1/auth/register/", {
        body,
    });

    if (!res.ok) return { ...errorsFrom(res.data), values };

    await setSession(res.data.tokens);
    redirect("/");
}

export async function logout() {
    const refresh = await getRefreshToken();
    if (refresh) {
        await backend("/api/v1/auth/logout/", { body: { refresh } });
    }
    await clearSession();
    redirect("/login");
}