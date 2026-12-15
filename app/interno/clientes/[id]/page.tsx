import Link from "next/link";
import { notFound } from "next/navigation";
import { lerParaForm } from "@/lib/interno/clientes";
import { exigirUsuario } from "@/lib/interno/sessao";
import { Topo } from "../../Topo";
import { FormCliente } from "../FormCliente";

export const dynamic = "force-dynamic";

const quando = (d: Date) => d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

export default async function EditarCliente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const usuario = await exigirUsuario();
  const id = Number((await params).id);
  const { ok } = await searchParams;
  const c = Number.isInteger(id) && id > 0 ? await lerParaForm(id) : null;
  if (!c) notFound();

  return (
    <main className="min-h-dvh">
      <Topo usuario={usuario} atual="clientes" />
      <div className="mx-auto max-w-4xl px-4 pt-8">
        <Link href="/interno/clientes" className="text-sm text-tech hover:text-pure">← Clientes</Link>
        <h1 className="mt-2 text-2xl" style={{ fontFamily: "'Space Grotesk Variable', system-ui" }}>{c.form.nome}</h1>
        <p className="mt-1 text-sm text-tech">
          Secretária: {c.form.ficha ? (c.publicadaEm ? `publicada em ${quando(c.publicadaEm)}` : "rascunho, ainda não publicada") : "não contratada"}
          {c.publicadaEm && c.atualizadoEm > c.publicadaEm && " · há alterações depois da última publicação"}
        </p>
        {ok && (
          <p role="status" className="mt-4 rounded-xl border border-cyan/40 bg-cyan/10 p-3 text-sm">
            {ok === "publicado" ? "Salvo e publicado no agente." : "Salvo."}
          </p>
        )}
      </div>
      {/* key: remonta o formulario com os dados novos depois de salvar */}
      <FormCliente key={c.atualizadoEm.toISOString()} inicial={c.form} novo={false} />
    </main>
  );
}
