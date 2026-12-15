import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, sair } from "@/lib/interno/sessao";

export async function POST(req: NextRequest) {
  await sair(req.cookies.get(COOKIE)?.value);
  const res = NextResponse.redirect(new URL("/interno", req.url), 303);
  res.cookies.set(COOKIE, "", { path: "/interno", maxAge: 0 });
  return res;
}
