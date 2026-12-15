import { NextRequest, NextResponse } from "next/server";

// First-party, aggregate event counts; no visitor identifiers, raw URLs or form values.
const allowed = new Set(["pageview","quote_confirmation_page","inquiry_form_started","inquiry_submit_attempt","phone_click","email_click","whatsapp_click","inquiry_cta_click","project_click","service_click","scroll_25","scroll_50","scroll_75","scroll_90"]);
const types = new Set(["home","blog","projects","inquiry","confirmation","public_content"]);
const empty = () => new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
// Geographic eligibility only. Never return an IP address or a visitor identifier.
export async function GET(req: NextRequest) {
  const enabled = req.headers.get("x-vercel-ip-country") === "US" &&
    req.headers.get("sec-gpc") !== "1" &&
    req.cookies.get("livane_analytics")?.value !== "denied";
  return NextResponse.json({ enabled }, { headers: { "Cache-Control": "private, no-store" } });
}
export async function POST(req: NextRequest) {
  if (req.headers.get("x-vercel-ip-country") !== "US" || req.headers.get("sec-gpc") === "1" ||
      req.cookies.get("livane_analytics")?.value === "denied") return empty();
  const origin = req.headers.get("origin");
  if (!origin || !["https://livanerenovation.com","https://www.livanerenovation.com"].includes(origin)) return empty();
  try {
    const raw = await req.text();
    if (raw.length > 2048) return empty();
    const payload = JSON.parse(raw);
    if (!types.has(payload.type) || !Array.isArray(payload.events) || payload.events.length > 25) return empty();
    const counts: Record<string, number> = {};
    for (const name of payload.events) {
      if (typeof name === "string" && allowed.has(name)) counts[name] = (counts[name] || 0) + 1;
    }
    if (Object.keys(counts).length) console.log("LIVANE_PUBLIC_COUNTS " + JSON.stringify({ pageType: payload.type, counts }));
  } catch { /* Malformed analytics input is ignored. */ }
  return empty();
}
