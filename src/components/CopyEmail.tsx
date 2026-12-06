"use client";

import { useEffect, useRef, useState } from "react";

/** Copies the address; the label reads "Copied" for 1.6s. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // no clipboard access: leave the label alone rather than claim it worked
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      data-copy-email
      onClick={copy}
      className="inline-flex min-h-11 items-center border border-navy px-4 text-[15px] transition-colors duration-[160ms] hover:bg-navy hover:text-blue"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
    </button>
  );
}
