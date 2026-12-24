"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";

type Props = {
  label?: string;
  name?: string;
  autoComplete: string;
  error?: string;
  containerClassName?: string;
};

export default function PasswordField({
  label = "Password",
  name = "password",
  autoComplete,
  error,
  containerClassName = "mb-5",
}: Props) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      label={label}
      name={name}
      type={show ? "text" : "password"}
      autoComplete={autoComplete}
      required
      error={error}
      containerClassName={containerClassName}
      end={
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-pressed={show}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="rounded-full px-1 text-small font-semibold text-accent"
        >
          {show ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
