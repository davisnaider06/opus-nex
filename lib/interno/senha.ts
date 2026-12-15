import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// scrypt vem no Node: sem biblioteca nova. Custo N=16384 leva ~50 ms por tentativa,
// o que torna adivinhar senha em massa caro mesmo se o banco vazar.
// Formato: scrypt$N$r$p$sal$hash (o mesmo que scripts/usuario.mjs grava).

function derivar(senha: string, sal: Buffer, opts: ScryptOptions) {
  return new Promise<Buffer>((ok, erro) => scrypt(senha, sal, 64, opts, (e, k) => (e ? erro(e) : ok(k))));
}

export async function gerarHash(senha: string) {
  const sal = randomBytes(16);
  const hash = await derivar(senha, sal, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${sal.toString("base64url")}$${hash.toString("base64url")}`;
}

export async function conferirSenha(senha: string, guardado: string) {
  const [alg, n, r, p, sal, hash] = guardado.split("$");
  if (alg !== "scrypt" || !sal || !hash) return false;
  const esperado = Buffer.from(hash, "base64url");
  const calculado = await derivar(senha, Buffer.from(sal, "base64url"), { N: Number(n), r: Number(r), p: Number(p) });
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

// Hash fixo para gastar o mesmo tempo quando o login nao existe (nao entrega quais logins existem).
export const HASH_FALSO = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$" + "A".repeat(86);
