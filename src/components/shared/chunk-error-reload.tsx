"use client";

import { useEffect } from "react";

// A rebuild/redeploy changes every static chunk's filename. Anyone with the previous
// build's HTML still open in a tab (or served a stale cached copy) will try to load a
// chunk that no longer exists, throwing ChunkLoadError - which crashed straight to the
// global error page and, in the login form's case, let a plain HTML form fall back to a
// GET submission (credentials in the URL). A one-time automatic reload fetches the
// current build instead of showing an error, so a redeploy is invisible to anyone
// mid-session. Guarded by sessionStorage so a genuinely broken deploy reloads once, not
// in an infinite loop.
export function ChunkErrorReload() {
  useEffect(() => {
    const RELOAD_KEY = "taxcorn-chunk-reload";

    function isChunkError(message: unknown): boolean {
      const text = String(message ?? "");
      return /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module/i.test(text);
    }

    function handleStaleChunk() {
      if (sessionStorage.getItem(RELOAD_KEY)) return; // already tried once this session
      sessionStorage.setItem(RELOAD_KEY, "1");
      window.location.reload();
    }

    function onError(event: ErrorEvent) {
      if (isChunkError(event.message) || isChunkError(event.error?.message)) handleStaleChunk();
    }
    function onRejection(event: PromiseRejectionEvent) {
      if (isChunkError(event.reason?.message) || isChunkError(event.reason)) handleStaleChunk();
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
