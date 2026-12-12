"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Copies the address. The result ("Copied" or "Copy failed") is announced by a status region
 * beside the button, not inside it: a button's children are presentational, so a live region
 * there is not reliably read out. The region stays empty until a copy is attempted.
 */
export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<"" | "Copied" | "Copy failed">("");
  const timer = useRef(0);
  const last = useRef("");
  useEffect(() => () => clearTimeout(timer.current), []);

  const report = (message: "Copied" | "Copy failed") => {
    clearTimeout(timer.current);
    // VoiceOver skips a message identical to the previous one; a no-break space makes it differ.
    const text = message === last.current ? `${message}\u00A0` : message;
    last.current = text;
    setStatus("");
    requestAnimationFrame(() => setStatus(text as typeof status));
    timer.current = window.setTimeout(() => setStatus(""), 2000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      report("Copied");
    } catch {
      report("Copy failed"); // clipboard access denied or unavailable: say so instead of failing silently
    }
  };

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        data-copy-email
        onClick={copy}
        className="inline-flex min-h-11 items-center border border-navy px-4 text-[15px] transition-colors duration-[160ms] hover:bg-navy hover:text-blue"
      >
        Copy email
      </button>
      {/* A solid chip beside the button, so the contact path never runs through the words. It
          fades rather than unmounting: the status region has to stay in the tree to be read. */}
      <span
        role="status"
        className={`pointer-events-none absolute top-1/2 left-full ml-3 -translate-y-1/2 bg-navy px-2 py-1 text-[13px] whitespace-nowrap text-paper transition-opacity duration-[160ms] ${
          status ? "opacity-100" : "opacity-0"
        }`}
      >
        {status}
      </span>
    </span>
  );
}
