import { cookies } from "next/headers";
import { COOKIE, lerSessao } from "@/lib/interno/sessao";

export const dynamic = "force-dynamic";

export default async function Interno({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const nome = lerSessao((await cookies()).get(COOKIE)?.value);
  const { erro } = await searchParams;

  if (!nome) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <form method="post" action="/interno/entrar" className="w-full max-w-sm rounded-2xl border border-line bg-graphite p-6">
          <p className="wordmark text-sm">OPUS NEX</p>
          <h1 className="mt-4 text-2xl" style={{ fontFamily: "'Space Grotesk Variable', system-ui" }}>Área interna</h1>
          <label className="mt-6 block text-sm text-tech">
            Nome
            <input name="nome" autoComplete="username" required className="mt-1 block w-full rounded-lg border border-line bg-ink px-3 py-3 text-base text-pure outline-none focus:border-cyan" />
          </label>
          <label className="mt-4 block text-sm text-tech">
            Senha
            <input name="senha" type="password" autoComplete="current-password" required className="mt-1 block w-full rounded-lg border border-line bg-ink px-3 py-3 text-base text-pure outline-none focus:border-cyan" />
          </label>
          {erro && <p className="mt-4 text-sm text-red-400">Nome ou senha incorretos.</p>}
          <button className="btn-pure mt-6 w-full rounded-lg py-3 font-semibold">Entrar</button>
        </form>
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 text-sm">
        <span className="wordmark">OPUS NEX</span>
        <form method="post" action="/interno/sair" className="flex items-center gap-3">
          <span className="text-tech">Olá, {nome[0].toUpperCase() + nome.slice(1)}</span>
          <button className="btn-ghost rounded-lg px-3 py-2">Sair</button>
        </form>
      </div>
      <iframe src="/interno/calculadora" title="Calculadora de margem" className="w-full flex-1 border-0 bg-white" />
    </main>
  );
}
