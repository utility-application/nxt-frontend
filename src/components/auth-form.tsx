"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, register } from "@/lib/auth-actions";
import type { FormState } from "@/lib/backend";
import { Brand } from "./brand";

const initial: FormState = { fields: {}, values: {} };

const inputClass =
    "min-h-12 w-full rounded-xl border bg-cream px-3.5 outline-none focus-visible:ring-2 focus-visible:ring-burgundy/30";

function borderFor(error?: string) {
    return error ? "border-danger" : "border-line focus-visible:border-burgundy";
}

function Field({
    label,
    name,
    type = "text",
    autoComplete,
    placeholder,
    defaultValue,
    error,
    required = true,
}: {
    label: string;
    name: string;
    type?: string;
    autoComplete?: string;
    placeholder?: string;
    defaultValue?: string;
    error?: string;
    required?: boolean;
}) {
    return (
        <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            <input
                name={name}
                type={type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                defaultValue={defaultValue}
                required={required}
                aria-invalid={error ? true : undefined}
                className={`${inputClass} ${borderFor(error)}`}
            />
            {error && <span className="mt-1 block text-sm text-danger">{error}</span>}
        </label>
    );
}

function PasswordField({
    autoComplete,
    error,
}: {
    autoComplete: string;
    error?: string;
}) {
    const [show, setShow] = useState(false);
    return (
        <label className="mb-5 block">
            <span className="mb-1.5 block text-sm font-medium">Password</span>
            <span className="relative block">
                <input
                    name="password"
                    type={show ? "text" : "password"}
                    autoComplete={autoComplete}
                    required
                    aria-invalid={error ? true : undefined}
                    className={`${inputClass} pr-16 ${borderFor(error)}`}
                />
                <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute inset-y-0 right-3 text-sm font-semibold text-burgundy"
                >
                    {show ? "Hide" : "Show"}
                </button>
            </span>
            {error && <span className="mt-1 block text-sm text-danger">{error}</span>}
        </label>
    );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
    const isRegister = mode === "register";
    const [state, action, pending] = useActionState(
        isRegister ? register : login,
        initial,
    );
    const { fields, values } = state;

    return (
        <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-[0_12px_40px_rgba(42,26,29,0.10)]">
            <Brand />
            <h1 className="mb-1.5 mt-7 text-[1.65rem] font-bold leading-tight tracking-tight">
                {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mb-6 text-muted">
                {isRegister
                    ? "Pay for airtime, data, electricity and TV from one wallet."
                    : "Sign in to manage your wallet and payments."}
            </p>

            <button
                type="button"
                disabled
                className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-xl border border-line bg-surface font-semibold opacity-60"
            >
                <span
                    aria-hidden="true"
                    className="grid size-5 place-items-center rounded-full border-[1.5px] border-muted text-xs font-bold"
                >
                    G
                </span>
                Continue with Google (coming soon)
            </button>

            <div className="my-5 flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                or use your email
            </div>

            <form action={action}>
                {state.message && (
                    <p
                        role="alert"
                        className="mb-4 rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
                    >
                        {state.message}
                    </p>
                )}

                {isRegister && (
                    <div className="grid grid-cols-2 gap-3">
                        <Field
                            label="First name"
                            name="first_name"
                            autoComplete="given-name"
                            defaultValue={values.first_name}
                            error={fields.first_name}
                        />
                        <Field
                            label="Last name"
                            name="last_name"
                            autoComplete="family-name"
                            defaultValue={values.last_name}
                            error={fields.last_name}
                        />
                    </div>
                )}

                <Field
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    defaultValue={values.email}
                    error={fields.email}
                />

                {isRegister && (
                    <Field
                        label="Phone number (optional)"
                        name="phone_number"
                        type="tel"
                        autoComplete="tel"
                        placeholder="0801 234 5678"
                        defaultValue={values.phone_number}
                        error={fields.phone_number}
                        required={false}
                    />
                )}

                <PasswordField
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    error={fields.password}
                />

                <button
                    type="submit"
                    disabled={pending}
                    className="min-h-12 w-full rounded-xl bg-burgundy font-semibold text-cream hover:bg-burgundy-dark disabled:opacity-60"
                >
                    {pending
                        ? "Please wait…"
                        : isRegister
                            ? "Create account"
                            : "Sign in"}
                </button>
            </form>

            <p className="mt-5 text-center">
                {isRegister ? (
                    <>
                        Already have an account?{" "}
                        <Link href="/login" className="font-semibold text-burgundy">
                            Sign in
                        </Link>
                    </>
                ) : (
                    <>
                        New to Gbam?{" "}
                        <Link href="/register" className="font-semibold text-burgundy">
                            Create an account
                        </Link>
                    </>
                )}
            </p>

            <p className="mt-4 text-center text-[0.8125rem] text-muted">
                Failed purchases are refunded to your wallet automatically.
            </p>
        </div>
    );
}