"use client";

import { useEffect, useState } from "react";

export function PwaInstallHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(!window.isSecureContext);
  }, []);

  if (!show) return null;

  return (
    <div className="border-b border-amber-500/40 bg-amber-950/90 px-4 py-2 text-center text-xs leading-snug text-amber-100 sm:text-sm">
      <strong className="font-semibold">Install needs HTTPS.</strong> Chrome will
      not offer &quot;Install app&quot; on <code className="rounded bg-black/30 px-1">http://…</code>{" "}
      (for example your computer&apos;s LAN address). Deploy the site (e.g. Vercel)
      or use <code className="rounded bg-black/30 px-1">next dev --experimental-https</code>{" "}
      on desktop and open the <code className="rounded bg-black/30 px-1">https://</code> URL.
    </div>
  );
}
