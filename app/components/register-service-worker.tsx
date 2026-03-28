"use client";

import { useEffect } from "react";

/**
 * Chrome only treats the site as installable on a *secure origin* (HTTPS or
 * http://localhost). Opening http://<your-lan-ip>:3000 from your phone will
 * not register a service worker, so Install / Add to Home Screen will not appear.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (!window.isSecureContext) return;

    const isProd = process.env.NODE_ENV === "production";
    const host = window.location.hostname;
    const isLocalhost =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "[::1]" ||
      host.endsWith(".localhost");

    if (!isProd && !isLocalhost) return;

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
