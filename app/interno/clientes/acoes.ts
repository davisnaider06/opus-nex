"use server";

import { redirect } from "next/navigation";
import { publicarFicha } from "@/lib/interno/agentes";
import { gravar, marcarPublicada, validar, type Erros } from "@/lib/interno/clientes";
import type { ClienteForm } from "@/lib/interno/ficha";
import { exigirUsuario } from "@/lib/interno/sessao";

export type Estado = {
  id?: number; // preenchido depois do primeiro insert, para o reenvio virar update
  erros?: Erros;
  aviso?: string;
  issues?: { campo: string; erro: string }[];
};

export async function salvarCliente(anterior: Estado, formData: FormData): Promise<Estado> {
  // Toda Server Action e um endpoint publico: confere a sessao aqui, nao so na pagina.
  const usuario = await exigirUsuario();

  let f: ClienteForm;
  try {
    f = JSON.parse(String(formData.get("dados")));
  } catch {
    return { ...anterior, aviso: "Formulário inválido." };
  }
  const publicar = formData.get("publicar") === "1";
  const id = anterior.id ?? (Number(formData.get("id")) || undefined);

  const v = validar(f);
  if ("erros" in v) return { id, erros: v.erros, aviso: "Confira os campos marcados." };

  // 1) Grava o cliente (e o rascunho da ficha) no banco da plataforma.
  const salvo = await gravar(id, v.dados, usuario.id);
  if (salvo === "slug") return { id, erros: { slug: "Já existe um cliente com esse identificador." }, aviso: "Confira os campos marcados." };

  // 2) Se pediu, publica a ficha no agente. Se falhar, o cliente ja esta salvo e da para tentar de novo.
  if (publicar) {
    if (!v.dados.ficha) return { id: salvo, aviso: "Cliente salvo. Não há secretária configurada para publicar." };
    const r = await publicarFicha(v.dados.ficha);
    if (!r.ok) return { id: salvo, aviso: `Cliente salvo, mas a secretária não foi publicada. ${r.erro}`, issues: r.issues };
    await marcarPublicada(salvo);
  }

  redirect(`/interno/clientes/${salvo}?ok=${publicar ? "publicado" : "salvo"}`);
}
