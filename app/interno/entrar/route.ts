import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, entrar } from "@/lib/interno/sessao";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const r = await entrar(String(form.get("nome") || ""), String(form.get("senha") || ""));

  if (!r.ok) {
    await new Promise((ok) => setTimeout(ok, 800)); // freia tentativa e erro
    return NextResponse.redirect(new URL(`/interno?erro=${r.travado ? "travado" : "1"}`, req.url), 303);
  }

  const res = NextResponse.redirect(new URL("/interno", req.url), 303);
  res.cookies.set(COOKIE, r.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/interno", maxAge: r.maxAge });
  return res;
}
