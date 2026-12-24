"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { login, register } from "@/lib/auth-actions";
import type { FormState } from "@/lib/backend";
import Brand from "@/components/Brand";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

const initial: FormState = { fields: {}, values: {} };

const COPY = {
  login: {
    title: "Welcome back",
    lead: "Sign in to manage your wallet and payments.",
    submit: "Sign in",
    switchText: "New to Gbam?",
    switchLink: { href: "/register", label: "Create an account" },
  },
  register: {
    title: "Create your account",
    lead: "Pay for airtime, data, electricity and TV from one wallet.",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLink: { href: "/login", label: "Sign in" },
  },
};

function PasswordField({ autoComplete, error }: { autoComplete: string; error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      label="Password"
      name="password"
      type={show ? "text" : "password"}
      autoComplete={autoComplete}
      required
      error={error}
      containerClassName="mb-5"
      end={
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-pressed={show}
          className="rounded-full px-1 text-small font-semibold text-accent"
        >
          {show ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const copy = COPY[mode];
  const [state, action, pending] = useActionState(isRegister ? register : login, initial);
  const { fields, values } = state;

  return (
    <div className="relative w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-card">
      <Brand size="sm" className="absolute top-6 right-6" />
      <h1 className="mt-10 mb-1.5 text-title font-bold">{copy.title}</h1>
      <p className="mb-6 text-muted">{copy.lead}</p>

      <form action={action}>
        {state.message && <Alert className="mb-4">{state.message}</Alert>}

        {isRegister && (
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="First name"
              name="first_name"
              autoComplete="given-name"
              required
              defaultValue={values.first_name}
              error={fields.first_name}
              containerClassName="mb-4"
            />
            <TextField
              label="Last name"
              name="last_name"
              autoComplete="family-name"
              required
              defaultValue={values.last_name}
              error={fields.last_name}
              containerClassName="mb-4"
            />
          </div>
        )}

        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          defaultValue={values.email}
          error={fields.email}
          containerClassName="mb-4"
        />

        {isRegister && (
          <TextField
            label="Phone number (optional)"
            name="phone_number"
            type="tel"
            autoComplete="tel"
            placeholder="0801 234 5678"
            defaultValue={values.phone_number}
            error={fields.phone_number}
            containerClassName="mb-4"
          />
        )}

        <PasswordField autoComplete={isRegister ? "new-password" : "current-password"} error={fields.password} />

        <Button type="submit" block disabled={pending}>
          {pending ? "Please wait…" : copy.submit}
        </Button>
      </form>

      <p className="mt-5 text-center">
        {copy.switchText}{" "}
        <Link href={copy.switchLink.href} className="font-semibold text-accent">
          {copy.switchLink.label}
        </Link>
      </p>

      <p className="mt-4 text-center text-small text-muted">
        Failed purchases are refunded to your wallet automatically.
      </p>
    </div>
  );
}
