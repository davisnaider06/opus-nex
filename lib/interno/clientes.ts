import { db } from "./db";
import { centavos, fichaFormVazia, fichaParaForm, montarFicha, reais, soDigitos, PRODUTOS, STATUS, type ClienteForm, type Ficha } from "./ficha";

// Acesso ao banco da plataforma para clientes. SQL sem alias de tabela (regra da casa).

export type Erros = Record<string, string>;

export type ClienteValido = {
  slug: string;
  nome: string;
  nicho: string;
  responsavel_nome: string;
  responsavel_whatsapp: string;
  responsavel_email: string;
  documento: string;
  produtos: string[];
  setup_centavos: number | null;
  mensal_centavos: number | null;
  dia_vencimento: number | null;
  fechado_em: string;
  status: string;
  observacoes: string;
  ficha: Ficha | null;
};

export function validar(f: ClienteForm): { erros: Erros } | { dados: ClienteValido } {
  const erros: Erros = {};
  const slug = f.slug.trim();
  if (!f.nome.trim()) erros.nome = "Informe o nome do negócio.";
  if (!/^[a-z0-9-]+$/.test(slug)) erros.slug = "Só minúsculas, números e hífen.";
  if (!f.responsavel_nome.trim()) erros.responsavel_nome = "Informe o nome do responsável.";
  const zap = soDigitos(f.responsavel_whatsapp);
  if (!/^\d{12,13}$/.test(zap)) erros.responsavel_whatsapp = "Com 55 e DDD, ex.: 5512999998888.";
  const email = f.responsavel_email.trim();
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erros.responsavel_email = "E-mail inválido.";
  const doc = soDigitos(f.documento);
  if (doc && doc.length !== 11 && doc.length !== 14) erros.documento = "CPF (11) ou CNPJ (14 dígitos).";
  const setup = centavos(f.setup), mensal = centavos(f.mensal);
  if (Number.isNaN(setup)) erros.setup = "Valor inválido.";
  if (Number.isNaN(mensal)) erros.mensal = "Valor inválido.";
  const dia = f.dia_vencimento.trim() ? Number(f.dia_vencimento) : null;
  if (dia !== null && !(Number.isInteger(dia) && dia >= 1 && dia <= 28)) erros.dia_vencimento = "Dia de 1 a 28.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fechado_em)) erros.fechado_em = "Data inválida.";
  if (!STATUS.some(([v]) => v === f.status)) erros.status = "Status inválido.";
  const produtos = f.produtos.filter((p) => PRODUTOS.some(([v]) => v === p));
  if (Object.keys(erros).length) return { erros };

  return {
    dados: {
      slug,
      nome: f.nome.trim(),
      nicho: f.nicho.trim(),
      responsavel_nome: f.responsavel_nome.trim(),
      responsavel_whatsapp: zap,
      responsavel_email: email,
      documento: doc,
      produtos,
      setup_centavos: setup,
      mensal_centavos: mensal,
      dia_vencimento: dia,
      fechado_em: f.fechado_em,
      status: f.status,
      observacoes: f.observacoes.trim(),
      ficha: f.ficha ? montarFicha(f.ficha, { slug, name: f.nome.trim(), niche: f.nicho.trim() }) : null,
    },
  };
}

const COLUNAS = `cliente.id, cliente.slug, cliente.nome, cliente.nicho, cliente.responsavel_nome, cliente.responsavel_whatsapp,
  cliente.responsavel_email, cliente.documento, cliente.produtos, cliente.setup_centavos, cliente.mensal_centavos,
  cliente.dia_vencimento, to_char(cliente.fechado_em, 'YYYY-MM-DD') AS fechado_em, cliente.status, cliente.observacoes,
  cliente.ficha, cliente.ficha_publicada_em, cliente.atualizado_em`;

/** Grava (cria se nao tem id). Devolve o id, ou "slug" se o identificador ja existe. */
export async function gravar(id: number | undefined, c: ClienteValido, usuarioId: number): Promise<number | "slug"> {
  const v = [
    c.nome, c.nicho, c.responsavel_nome, c.responsavel_whatsapp, c.responsavel_email, c.documento, c.produtos,
    c.setup_centavos, c.mensal_centavos, c.dia_vencimento, c.fechado_em, c.status, c.observacoes,
    c.ficha ? JSON.stringify(c.ficha) : null, usuarioId,
  ];
  try {
    if (id) {
      // O slug nao muda depois de criado: e a chave do cliente no agente.
      const r = await db().query(
        `UPDATE cliente SET nome = $1, nicho = $2, responsavel_nome = $3, responsavel_whatsapp = $4, responsavel_email = $5,
                documento = $6, produtos = $7, setup_centavos = $8, mensal_centavos = $9, dia_vencimento = $10,
                fechado_em = $11, status = $12, observacoes = $13, ficha = $14, atualizado_por = $15, atualizado_em = now()
          WHERE cliente.id = $16 RETURNING cliente.id`,
        [...v, id],
      );
      return r.rows[0].id;
    }
    const r = await db().query(
      `INSERT INTO cliente (nome, nicho, responsavel_nome, responsavel_whatsapp, responsavel_email, documento, produtos,
                            setup_centavos, mensal_centavos, dia_vencimento, fechado_em, status, observacoes, ficha,
                            criado_por, atualizado_por, slug)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $15, $16) RETURNING cliente.id`,
      [...v, c.slug],
    );
    return r.rows[0].id;
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "23505") return "slug";
    throw e;
  }
}

export async function marcarPublicada(id: number) {
  await db().query("UPDATE cliente SET ficha_publicada_em = now() WHERE cliente.id = $1", [id]);
}

export async function listar() {
  const r = await db().query(
    `SELECT cliente.id, cliente.nome, cliente.slug, cliente.nicho, cliente.status, cliente.produtos, cliente.mensal_centavos,
            cliente.responsavel_nome, cliente.ficha IS NOT NULL AS tem_ficha, cliente.ficha_publicada_em,
            cliente.atualizado_em, usuario.nome AS atualizado_por
       FROM cliente JOIN usuario ON usuario.id = cliente.atualizado_por
      ORDER BY cliente.atualizado_em DESC`,
  );
  return r.rows as {
    id: number; nome: string; slug: string; nicho: string; status: string; produtos: string[]; mensal_centavos: number | null;
    responsavel_nome: string; tem_ficha: boolean; ficha_publicada_em: Date | null; atualizado_em: Date; atualizado_por: string;
  }[];
}

/** Cliente no formato do formulario, para editar. */
export async function lerParaForm(id: number): Promise<{ form: ClienteForm; publicadaEm: Date | null; atualizadoEm: Date } | null> {
  const r = await db().query(`SELECT ${COLUNAS} FROM cliente WHERE cliente.id = $1`, [id]);
  const c = r.rows[0];
  if (!c) return null;
  return {
    publicadaEm: c.ficha_publicada_em,
    atualizadoEm: c.atualizado_em,
    form: {
      id: c.id,
      slug: c.slug,
      nome: c.nome,
      nicho: c.nicho,
      responsavel_nome: c.responsavel_nome,
      responsavel_whatsapp: c.responsavel_whatsapp,
      responsavel_email: c.responsavel_email,
      documento: c.documento,
      produtos: c.produtos,
      setup: reais(c.setup_centavos),
      mensal: reais(c.mensal_centavos),
      dia_vencimento: c.dia_vencimento ? String(c.dia_vencimento) : "",
      fechado_em: c.fechado_em,
      status: c.status,
      observacoes: c.observacoes,
      ficha: c.ficha ? fichaParaForm(c.ficha) : null,
    },
  };
}

export const clienteFormVazio = (): ClienteForm => ({
  slug: "",
  nome: "",
  nicho: "",
  responsavel_nome: "",
  responsavel_whatsapp: "",
  responsavel_email: "",
  documento: "",
  produtos: ["secretaria"],
  setup: "",
  mensal: "",
  dia_vencimento: "",
  fechado_em: new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }),
  status: "fechado",
  observacoes: "",
  ficha: fichaFormVazia(),
});
