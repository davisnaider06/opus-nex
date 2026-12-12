import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, credenciaisValidas, criarSessao } from "@/lib/interno/sessao";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const nome = String(form.get("nome") || "");
  const senha = String(form.get("senha") || "");

  if (!credenciaisValidas(nome, senha)) {
    await new Promise((r) => setTimeout(r, 800)); // freia tentativa e erro
    return NextResponse.redirect(new URL("/interno?erro=1", req.url), 303);
  }

  const { valor, maxAge } = criarSessao(nome);
  const res = NextResponse.redirect(new URL("/interno", req.url), 303);
  res.cookies.set(COOKIE, valor, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/interno", maxAge });
  return res;
}
