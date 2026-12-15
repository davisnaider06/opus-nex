import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, lerSessao } from "@/lib/interno/sessao";
import { calculadoraHtml } from "@/lib/interno/calculadora-html";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await lerSessao(req.cookies.get(COOKIE)?.value))) {
    return NextResponse.redirect(new URL("/interno", req.url));
  }
  return new NextResponse(calculadoraHtml, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-frame-options": "SAMEORIGIN",
    },
  });
}
