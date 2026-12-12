import { NextResponse, type NextRequest } from "next/server";
const langs = ["pt", "en"];
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (langs.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const cookie = req.cookies.get("lang")?.value;
  const accept = req.headers.get("accept-language") || "";
  const lang = cookie && langs.includes(cookie) ? cookie : accept.toLowerCase().startsWith("en") ? "en" : "pt";
  return NextResponse.redirect(new URL(`/${lang}${pathname === "/" ? "" : pathname}`, req.url));
}
export const config = { matcher: ["/((?!_next|api|form|interno|.*\\..*|sitemap.xml|robots.txt|llms.txt).*)"] };
