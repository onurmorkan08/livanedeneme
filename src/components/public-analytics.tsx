"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

const publicPages = new Set(["/", "/about", "/contact", "/projects", "/service-areas", "/services"]);

export function PublicAnalytics() {
  const pathname = usePathname();

  if (!publicPages.has(pathname)) return null;

  return <Script src="/analytics-consent.js" strategy="afterInteractive" />;
}
