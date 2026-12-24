"use server";

import { redirect } from "next/navigation";
import { type FormState, errorsFrom } from "./backend";
import { authed } from "./data";
import { type Tokens, setSession } from "./session";

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const current = String(formData.get("current_password") ?? "");
  const next = String(formData.get("new_password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");
  const fields: Record<string, string> = {};

  if (!current) fields.current_password = "Enter your current password.";
  if (next.length < 8) fields.new_password = "Use at least 8 characters.";
  else if (next === current) fields.new_password = "Choose a password you haven’t used here.";
  if (confirm !== next) fields.confirm_password = "This doesn’t match your new password.";
  if (Object.keys(fields).length) return { fields, values: {} };

  const res = await authed<{ tokens: Tokens }>("/api/v1/auth/password/", {
    body: { current_password: current, new_password: next },
  });

  if (!res.ok) {
    if (res.status === 404) {
      return { message: "Changing your password isn’t available yet. Please try again later.", fields: {}, values: {} };
    }
    if (res.status === 429) {
      return { message: "Too many attempts. Wait a minute and try again.", fields: {}, values: {} };
    }
    return { ...errorsFrom(res.data), values: {} };
  }

  await setSession(res.data.tokens);
  redirect("/profile?updated=password");
}

const WEAK_PINS = new Set(["1234", "4321", "0123", "3210", "1122", "1212", "2580", "0852"]);

function pinFormatError(pin: string) {
  if (!/^\d{4}$/.test(pin)) return "Your PIN must be exactly 4 digits.";
  if (/^(\d)\1{3}$/.test(pin) || WEAK_PINS.has(pin)) return "That PIN is too easy to guess. Choose another.";
  return "";
}

export async function setTransactionPin(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const pin = String(formData.get("pin") ?? "");
  const confirm = String(formData.get("confirm_pin") ?? "");
  const fields: Record<string, string> = {};

  if (!password) fields.password = "Enter your account password.";
  const formatError = pinFormatError(pin);
  if (formatError) fields.pin = formatError;
  else if (confirm !== pin) fields.confirm_pin = "The two PINs don’t match.";
  if (Object.keys(fields).length) return { fields, values: {} };

  const res = await authed<{ has_pin: boolean }>("/api/v1/auth/pin/", { body: { password, pin } });

  if (!res.ok) {
    if (res.status === 404) {
      return { message: "Setting a PIN isn’t available yet. Please try again later.", fields: {}, values: {} };
    }
    if (res.status === 429) {
      return { message: "Too many attempts. Wait a minute and try again.", fields: {}, values: {} };
    }
    return { ...errorsFrom(res.data), values: {} };
  }

  redirect("/profile?updated=pin");
}
