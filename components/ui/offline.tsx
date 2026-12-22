"use client";

import { useEffect } from "react";

/** Registers public/sw.js, which lets the app open with no internet. Not in development, where it would serve old code. */
export default function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // Without it (private browsing, blocked storage) the app still works online.
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
