import Link from "next/link";
import { listar } from "@/lib/interno/clientes";
import { PRODUTOS, STATUS, reais } from "@/lib/interno/ficha";
import { exigirUsuario } from "@/lib/interno/sessao";
import { Topo } from "../Topo";

export const dynamic = "force-dynamic";

const nomeDe = (lista: readonly (readonly [string, string])[], v: string) => lista.find(([x]) => x === v)?.[1] ?? v;
const data = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

export default async function Clientes() {
  const usuario = await exigirUsuario();
  const clientes = await listar();

  return (
    <main className="min-h-dvh">
      <Topo usuario={usuario} atual="clientes" />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl" style={{ fontFamily: "'Space Grotesk Variable', system-ui" }}>Clientes</h1>
          <Link href="/interno/clientes/new" className="btn-pure rounded-lg px-4 py-2.5 font-semibold">+ Novo cliente</Link>
        </div>

        {clientes.length === 0 ? (
          <p className="mt-10 text-tech">Nenhum cliente cadastrado ainda.</p>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-graphite text-tech">
                <tr>
                  <th className="px-4 py-3 font-normal">Cliente</th>
                  <th className="px-4 py-3 font-normal">Status</th>
                  <th className="px-4 py-3 font-normal">Contratou</th>
                  <th className="px-4 py-3 font-normal">Mensal</th>
                  <th className="px-4 py-3 font-normal">Secretária</th>
                  <th className="px-4 py-3 font-normal">Última alteração</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id} className="border-t border-line hover:bg-graphite/60">
                    <td className="px-4 py-3">
                      <Link href={`/interno/clientes/${c.id}`} className="font-semibold hover:text-cyan">{c.nome}</Link>
                      <div className="text-xs text-tech">{c.nicho || "—"} · {c.responsavel_nome}</div>
                    </td>
                    <td className="px-4 py-3">{nomeDe(STATUS, c.status)}</td>
                    <td className="px-4 py-3 text-tech">{c.produtos.map((p) => nomeDe(PRODUTOS, p)).join(", ") || "—"}</td>
                    <td className="px-4 py-3">{c.mensal_centavos == null ? "—" : `R$ ${reais(c.mensal_centavos)}`}</td>
                    <td className="px-4 py-3 text-tech">
                      {!c.tem_ficha ? "—" : c.ficha_publicada_em ? `publicada ${data(c.ficha_publicada_em)}` : "rascunho"}
                    </td>
                    <td className="px-4 py-3 text-tech">{data(c.atualizado_em)} · {c.atualizado_por}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
