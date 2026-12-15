import Link from "next/link";
import { clienteFormVazio } from "@/lib/interno/clientes";
import { exigirUsuario } from "@/lib/interno/sessao";
import { Topo } from "../../Topo";
import { FormCliente } from "../FormCliente";

export const dynamic = "force-dynamic";

export default async function NovoCliente() {
  const usuario = await exigirUsuario();
  return (
    <main className="min-h-dvh">
      <Topo usuario={usuario} atual="clientes" />
      <div className="mx-auto max-w-4xl px-4 pt-8">
        <Link href="/interno/clientes" className="text-sm text-tech hover:text-pure">← Clientes</Link>
        <h1 className="mt-2 text-2xl" style={{ fontFamily: "'Space Grotesk Variable', system-ui" }}>Novo cliente</h1>
      </div>
      <FormCliente inicial={clienteFormVazio()} novo />
    </main>
  );
}
