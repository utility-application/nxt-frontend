"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard blocked: the token is still on screen to copy by hand.
        }
    }

    return (
        <button
            type="button"
            onClick={copy}
            className="rounded-full bg-soft px-4 py-1.5 text-sm font-semibold text-burgundy"
        >
            {copied ? "Copied" : "Copy token"}
        </button>
    );
}