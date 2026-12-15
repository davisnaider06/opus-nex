import Link from "next/link";
import type { Usuario } from "@/lib/interno/sessao";

export function Topo({ usuario, atual }: { usuario: Usuario; atual: "clientes" | "calculadora" }) {
  const aba = (href: string, nome: string, ativo: boolean) => (
    <Link href={href} className={`rounded-lg px-3 py-2 ${ativo ? "bg-graphite text-pure" : "text-tech hover:text-pure"}`}>{nome}</Link>
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 text-sm">
      <div className="flex items-center gap-3">
        <span className="wordmark mr-2">OPUS NEX</span>
        {aba("/interno/clientes", "Clientes", atual === "clientes")}
        {aba("/interno", "Calculadora", atual === "calculadora")}
      </div>
      <form method="post" action="/interno/sair" className="flex items-center gap-3">
        <span className="text-tech">Olá, {usuario.nome}</span>
        <button className="btn-ghost rounded-lg px-3 py-2">Sair</button>
      </form>
    </div>
  );
}
