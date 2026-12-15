import pg from "pg";

// Banco da plataforma interna (Neon). Um pool por instancia da funcao na Vercel;
// use a URL "pooled" do Neon para nao estourar conexoes quando a Vercel escala.
const global = globalThis as unknown as { opusPool?: pg.Pool };

export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL nao configurada");
  global.opusPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return global.opusPool;
}
