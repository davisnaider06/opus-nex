import type { Ficha } from "./ficha";

// Cliente da API de admin do opus-agents. So roda no servidor: o token de admin
// (AGENTS_ADMIN_TOKEN) nunca vai para o navegador.
type Resultado = { ok: true } | { ok: false; erro: string; issues?: { campo: string; erro: string }[] };

export async function publicarFicha(ficha: Ficha): Promise<Resultado> {
  const base = process.env.AGENTS_API_URL;
  const token = process.env.AGENTS_ADMIN_TOKEN;
  if (!base || !token) return { ok: false, erro: "AGENTS_API_URL ou AGENTS_ADMIN_TOKEN não configurados na Vercel." };

  let res: Response;
  try {
    res = await fetch(`${base.replace(/\/$/, "")}/admin/fichas/${encodeURIComponent(ficha.slug)}`, {
      method: "PUT",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(ficha),
      cache: "no-store",
      // O Render free dorme: a primeira chamada pode levar ~50 s para acordar.
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { ok: false, erro: "O servidor do agente não respondeu (pode estar acordando). Tente publicar de novo em 1 minuto." };
  }
  if (res.ok) return { ok: true };
  const corpo = await res.json().catch(() => ({}));
  if (res.status === 400) return { ok: false, erro: "O agente recusou a ficha.", issues: corpo.issues };
  if (res.status === 409) return { ok: false, erro: "Esse número de WhatsApp já está em uso por outro cliente do agente." };
  if (res.status === 401) return { ok: false, erro: "Token do agente inválido (AGENTS_ADMIN_TOKEN)." };
  return { ok: false, erro: `Erro ${res.status} no servidor do agente.` };
}
