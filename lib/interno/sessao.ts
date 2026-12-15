import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { conferirSenha, HASH_FALSO } from "./senha";

// Area interna da Opus. Usuario e senha individuais no banco da plataforma (DATABASE_URL);
// a sessao tambem fica no banco, entao da para derrubar o acesso de alguem na hora
// (npm run usuario troca a senha e apaga as sessoes dele). O repositorio e publico:
// nenhum segredo no codigo.
export const COOKIE = "opus_interno";
const DURACAO_S = 60 * 60 * 24 * 7; // 7 dias
const MAX_FALHAS = 5;
const TRAVA_MIN = 15;

export type Usuario = { id: number; login: string; nome: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

type ResultadoLogin = { ok: true; token: string; maxAge: number } | { ok: false; travado?: boolean };

export async function entrar(loginBruto: string, senha: string): Promise<ResultadoLogin> {
  const login = loginBruto.trim().toLowerCase();
  const r = await db().query(
    `SELECT usuario.id, usuario.senha_hash, usuario.ativo, usuario.bloqueado_ate > now() AS travado
       FROM usuario WHERE usuario.login = $1`,
    [login],
  );
  const u = r.rows[0];
  const confere = await conferirSenha(senha, u?.senha_hash ?? HASH_FALSO);
  if (!u || !u.ativo) return { ok: false };
  if (u.travado) return { ok: false, travado: true };

  if (!confere) {
    await db().query(
      `UPDATE usuario SET falhas = usuario.falhas + 1,
              bloqueado_ate = CASE WHEN usuario.falhas + 1 >= $2 THEN now() + make_interval(mins => $3) ELSE NULL END
        WHERE usuario.id = $1`,
      [u.id, MAX_FALHAS, TRAVA_MIN],
    );
    return { ok: false };
  }

  const token = randomBytes(32).toString("base64url");
  await db().query("UPDATE usuario SET falhas = 0, bloqueado_ate = NULL WHERE usuario.id = $1", [u.id]);
  await db().query(
    "INSERT INTO sessao (token_hash, usuario_id, expira_em) VALUES ($1, $2, now() + make_interval(secs => $3))",
    [hashToken(token), u.id, DURACAO_S],
  );
  // Faxina barata: sessoes vencidas saem a cada login.
  await db().query("DELETE FROM sessao WHERE sessao.expira_em < now()");
  return { ok: true, token, maxAge: DURACAO_S };
}

export async function lerSessao(token: string | undefined): Promise<Usuario | null> {
  if (!token) return null;
  const r = await db().query(
    `SELECT usuario.id, usuario.login, usuario.nome
       FROM sessao JOIN usuario ON usuario.id = sessao.usuario_id
      WHERE sessao.token_hash = $1 AND sessao.expira_em > now() AND usuario.ativo`,
    [hashToken(token)],
  );
  return r.rows[0] ?? null;
}

export async function sair(token: string | undefined) {
  if (token) await db().query("DELETE FROM sessao WHERE sessao.token_hash = $1", [hashToken(token)]);
}

/** Usuario logado (Server Component / Server Action) ou null. */
export async function usuarioAtual() {
  return lerSessao((await cookies()).get(COOKIE)?.value);
}

/** Usuario logado ou redireciona para o login. Chamar em toda pagina e toda Server Action do interno. */
export async function exigirUsuario() {
  const u = await usuarioAtual();
  if (!u) redirect("/interno");
  return u;
}
