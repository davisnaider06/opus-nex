// Aplica db/migrations/*.sql em ordem, uma vez cada. Uso: DATABASE_URL=... npm run db:migrar
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("defina DATABASE_URL");
const db = new pg.Client({ connectionString: url });
await db.connect();
await db.query("CREATE TABLE IF NOT EXISTS migracao (nome text PRIMARY KEY, aplicada_em timestamptz NOT NULL DEFAULT now())");
const feitas = new Set((await db.query("SELECT migracao.nome FROM migracao")).rows.map((r) => r.nome));
const dir = new URL("../db/migrations/", import.meta.url);
for (const nome of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  if (feitas.has(nome)) continue;
  await db.query("BEGIN");
  try {
    await db.query(readFileSync(new URL(nome, dir), "utf8"));
    await db.query("INSERT INTO migracao (nome) VALUES ($1)", [nome]);
    await db.query("COMMIT");
    console.log("aplicada", nome);
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
}
await db.end();
console.log("banco em dia");
