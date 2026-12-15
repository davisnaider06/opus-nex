// Cria um usuario da area interna ou troca a senha dele (e derruba as sessoes abertas).
// Uso: DATABASE_URL=... npm run usuario -- olavo "Olavo"
// A senha e pedida no terminal (ou lida de SENHA), para nao ficar no historico do shell.
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { promisify } from "node:util";
import pg from "pg";

const [login, nome] = process.argv.slice(2);
if (!login || !/^[a-z0-9._-]+$/.test(login)) throw new Error('uso: npm run usuario -- <login> ["Nome"]');
if (!process.env.DATABASE_URL) throw new Error("defina DATABASE_URL");

let senha = process.env.SENHA;
if (!senha) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  senha = await rl.question("Senha (min. 10 caracteres): ");
  rl.close();
}
if (senha.length < 10) throw new Error("senha curta demais");

// Mesmo formato de lib/interno/senha.ts
const sal = randomBytes(16);
const hash = await promisify(scrypt)(senha, sal, 64, { N: 16384, r: 8, p: 1 });
const senhaHash = `scrypt$16384$8$1$${sal.toString("base64url")}$${hash.toString("base64url")}`;

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const r = await db.query(
  `INSERT INTO usuario (login, nome, senha_hash) VALUES ($1, $2, $3)
   ON CONFLICT (login) DO UPDATE SET senha_hash = EXCLUDED.senha_hash, falhas = 0, bloqueado_ate = NULL, ativo = true
   RETURNING usuario.id`,
  [login, nome || login[0].toUpperCase() + login.slice(1), senhaHash],
);
await db.query("DELETE FROM sessao WHERE sessao.usuario_id = $1", [r.rows[0].id]);
await db.end();
console.log(`usuario ${login} pronto`);
