import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/interno/sessao";

export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/interno", req.url), 303);
  res.cookies.set(COOKIE, "", { path: "/interno", maxAge: 0 });
  return res;
}
