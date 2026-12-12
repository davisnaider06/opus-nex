import { createHmac, timingSafeEqual } from "node:crypto";

// Área interna da Opus. A senha vem de INTERNO_SENHA (variável de ambiente na Vercel),
// nunca do código: o repositório é público.
export const COOKIE = "opus_interno";
export const USUARIOS = ["davi", "olavo"];
const DURACAO_S = 60 * 60 * 24 * 7; // 7 dias

function chave() {
  return process.env.INTERNO_SENHA || "";
}

function assinar(dado: string) {
  return createHmac("sha256", chave()).update(dado).digest("base64url");
}

function iguais(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function credenciaisValidas(nome: string, senha: string) {
  const s = chave();
  if (!s) return false; // sem senha configurada, ninguém entra
  return USUARIOS.includes(nome.trim().toLowerCase()) && iguais(senha, s);
}

export function criarSessao(nome: string) {
  const dado = `${nome.trim().toLowerCase()}.${Math.floor(Date.now() / 1000) + DURACAO_S}`;
  return { valor: `${dado}.${assinar(dado)}`, maxAge: DURACAO_S };
}

// Devolve o nome do usuário se o cookie for válido e não expirado.
export function lerSessao(valor: string | undefined) {
  if (!valor || !chave()) return null;
  const [nome, exp, sig] = valor.split(".");
  if (!nome || !exp || !sig) return null;
  if (!iguais(sig, assinar(`${nome}.${exp}`))) return null;
  if (Number(exp) < Date.now() / 1000 || !USUARIOS.includes(nome)) return null;
  return nome;
}
