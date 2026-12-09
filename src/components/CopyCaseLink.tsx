"use client";

import { useState } from "react";

export default function CopyCaseLink() {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      const url = new URL(window.location.href);
      url.hash = "";
      url.search = "";
      await navigator.clipboard.writeText(url.href);
      setStatus("Case study link copied.");
    } catch {
      setStatus("Copy the page address from your browser to share it.");
    }
  }

  return (
    <div>
      <button type="button" onClick={copy} className="min-h-11 border border-navy px-4 text-[16px] font-medium hover:bg-navy hover:text-white">
        Copy case study link
      </button>
      <p role="status" className="mt-1 text-[14px]">{status}</p>
    </div>
  );
}
