import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAppUrl } from "@/lib/utils";

/**
 * Only same-origin paths are allowed. `//evil.com`, `/\evil.com`, `https://evil.com`
 * and control-character tricks (browsers strip tabs/newlines, so `/\t/evil.com`
 * becomes `//evil.com`) all fall back to /login. This also matters for the
 * relative redirect below, where `//evil.com` would be protocol-relative.
 */
function safeNextPath(next: string | null): string {
  const fallback = "/login";
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return fallback;

  const base = "http://internal.invalid";
  let url: URL;
  try {
    url = new URL(next, base);
  } catch {
    return fallback;
  }
  if (url.origin !== base) return fallback;

  // Dot segments can normalize "/.//evil.com" into "//evil.com".
  const path = url.pathname + url.search + url.hash;
  return path.startsWith("//") ? fallback : path;
}

export async function GET(request: NextRequest) {
  const nextPath = safeNextPath(request.nextUrl.searchParams.get("next"));
  const appUrl = getAppUrl();

  (await cookies()).delete("token");

  if (!appUrl) {
    // No APP_URL configured: relative redirect, browser resolves against its own origin.
    redirect(nextPath);
  }

  return NextResponse.redirect(new URL(nextPath, appUrl));
}
