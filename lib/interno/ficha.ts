// Ficha da secretaria do WhatsApp: formato do opus-agents (docs/ficha.md la) e o formato
// do formulario. Sem dependencia de servidor: o formulario (cliente) e a action (servidor) usam.

export type Ficha = {
  slug: string;
  name: string;
  niche: string;
  agent_name: string;
  timezone: string;
  slot_step_min: number;
  min_notice_min: number;
  booking_horizon_days: number;
  handoff_timeout_min: number;
  business_hours: Record<string, [string, string][]>;
  knowledge_base: string;
  services: { name: string; duration_min: number; price_cents: number | null }[];
  professionals: string[];
  owner_whatsapp?: string;
  channel: "meta" | "twilio";
  twilio_from?: string;
  whatsapp_phone_number_id?: string;
  tone: string;
  booking_fields: string[];
  handoff_topics: string[];
  extra_rules: string;
  scheduling: boolean;
  health: boolean;
};

// Decisao do Davi (16/12/2026): a secretaria se chama Stella em todos os clientes.
export const NOME_SECRETARIA = "Stella";

export const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export type Dia = { aberto: boolean; abre1: string; fecha1: string; abre2: string; fecha2: string };

export type FichaForm = {
  owner_whatsapp: string;
  channel: "meta" | "twilio";
  twilio_from: string;
  whatsapp_phone_number_id: string;
  dias: Dia[]; // 0 = segunda ... 6 = domingo
  scheduling: boolean;
  services: { name: string; duration_min: string; preco: string }[];
  professionals: string; // um por linha
  knowledge_base: string;
  tone: string;
  booking_fields: string; // um por linha
  handoff_topics: string; // um por linha
  extra_rules: string;
  health: boolean;
  slot_step_min: string;
  min_notice_min: string;
  booking_horizon_days: string;
  handoff_timeout_min: string;
};

const diaUtil: Dia = { aberto: true, abre1: "09:00", fecha1: "12:00", abre2: "13:00", fecha2: "18:00" };
const fechado: Dia = { aberto: false, abre1: "", fecha1: "", abre2: "", fecha2: "" };

export const fichaFormVazia = (): FichaForm => ({
  owner_whatsapp: "",
  channel: "twilio",
  twilio_from: "",
  whatsapp_phone_number_id: "",
  dias: [diaUtil, diaUtil, diaUtil, diaUtil, diaUtil, { ...diaUtil, abre2: "", fecha2: "", fecha1: "13:00" }, fechado].map((d) => ({ ...d })),
  scheduling: true,
  services: [{ name: "", duration_min: "30", preco: "" }],
  professionals: "",
  knowledge_base: "",
  tone: "",
  booking_fields: "",
  handoff_topics: "",
  extra_rules: "",
  health: false,
  slot_step_min: "30",
  min_notice_min: "60",
  booking_horizon_days: "30",
  handoff_timeout_min: "120",
});

export const soDigitos = (s: string) => s.replace(/\D/g, "");
const linhas = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

/** "1.500,50" | "1500" | "R$ 45" -> centavos; vazio -> null; invalido -> NaN. */
export function centavos(s: string): number | null {
  const limpo = s.replace(/r\$|\s/gi, "");
  if (!limpo) return null;
  // Com virgula, ou no formato 3.000 / 1.500.000, o ponto e separador de milhar.
  const br = limpo.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(limpo);
  const n = Number(br ? limpo.replace(/\./g, "").replace(",", ".") : limpo);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
}

export const reais = (c: number | null | undefined) =>
  c == null ? "" : (c / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formulario -> ficha do opus-agents. A validacao de verdade e a da API do agente. */
export function montarFicha(f: FichaForm, base: { slug: string; name: string; niche: string }): Ficha {
  const business_hours: Record<string, [string, string][]> = {};
  f.dias.forEach((d, i) => {
    const turnos: [string, string][] = [];
    if (d.aberto && d.abre1 && d.fecha1) turnos.push([d.abre1, d.fecha1]);
    if (d.aberto && d.abre2 && d.fecha2) turnos.push([d.abre2, d.fecha2]);
    business_hours[String(i + 1)] = turnos;
  });
  const ficha: Ficha = {
    slug: base.slug,
    name: base.name,
    niche: base.niche || "outro",
    agent_name: NOME_SECRETARIA,
    timezone: "America/Sao_Paulo",
    slot_step_min: Number(f.slot_step_min) || 30,
    min_notice_min: Number(f.min_notice_min) || 0,
    booking_horizon_days: Number(f.booking_horizon_days) || 30,
    handoff_timeout_min: Number(f.handoff_timeout_min) || 120,
    business_hours,
    knowledge_base: f.knowledge_base.trim(),
    services: f.services
      .filter((s) => s.name.trim())
      .map((s) => {
        const c = centavos(s.preco);
        return { name: s.name.trim(), duration_min: Number(s.duration_min) || 0, price_cents: c === null || Number.isNaN(c) ? null : c };
      }),
    professionals: linhas(f.professionals),
    channel: f.channel,
    tone: f.tone.trim(),
    booking_fields: linhas(f.booking_fields),
    handoff_topics: linhas(f.handoff_topics),
    extra_rules: f.extra_rules.trim(),
    scheduling: f.scheduling,
    health: f.health,
  };
  if (soDigitos(f.owner_whatsapp)) ficha.owner_whatsapp = soDigitos(f.owner_whatsapp);
  if (f.channel === "twilio" && soDigitos(f.twilio_from)) ficha.twilio_from = soDigitos(f.twilio_from);
  if (f.channel === "meta" && soDigitos(f.whatsapp_phone_number_id)) ficha.whatsapp_phone_number_id = soDigitos(f.whatsapp_phone_number_id);
  return ficha;
}

/** Ficha gravada -> formulario (para editar). */
export function fichaParaForm(x: Ficha): FichaForm {
  return {
    owner_whatsapp: x.owner_whatsapp ?? "",
    channel: x.channel,
    twilio_from: x.twilio_from ?? "",
    whatsapp_phone_number_id: x.whatsapp_phone_number_id ?? "",
    dias: DIAS.map((_, i) => {
      const t = x.business_hours[String(i + 1)] ?? [];
      return { aberto: t.length > 0, abre1: t[0]?.[0] ?? "", fecha1: t[0]?.[1] ?? "", abre2: t[1]?.[0] ?? "", fecha2: t[1]?.[1] ?? "" };
    }),
    scheduling: x.scheduling,
    services: x.services.length
      ? x.services.map((s) => ({ name: s.name, duration_min: String(s.duration_min), preco: reais(s.price_cents) }))
      : [{ name: "", duration_min: "30", preco: "" }],
    professionals: x.professionals.join("\n"),
    knowledge_base: x.knowledge_base,
    tone: x.tone,
    booking_fields: x.booking_fields.join("\n"),
    handoff_topics: x.handoff_topics.join("\n"),
    extra_rules: x.extra_rules,
    health: x.health,
    slot_step_min: String(x.slot_step_min),
    min_notice_min: String(x.min_notice_min),
    booking_horizon_days: String(x.booking_horizon_days),
    handoff_timeout_min: String(x.handoff_timeout_min),
  };
}

// ---- Cliente (dados comerciais, banco da plataforma) ----

export const PRODUTOS = [
  ["secretaria", "Secretária no WhatsApp"],
  ["site", "Site / posicionamento"],
  ["revops", "RevOps"],
  ["ibarber", "iBarber"],
  ["atlas", "Atlas Hub"],
] as const;

export const STATUS = [
  ["fechado", "Fechado"],
  ["implantando", "Implantando"],
  ["no_ar", "No ar"],
  ["pausado", "Pausado"],
  ["cancelado", "Cancelado"],
] as const;

export type ClienteForm = {
  id?: number;
  slug: string;
  nome: string;
  nicho: string;
  responsavel_nome: string;
  responsavel_whatsapp: string;
  responsavel_email: string;
  documento: string;
  produtos: string[];
  setup: string;
  mensal: string;
  dia_vencimento: string;
  fechado_em: string;
  status: string;
  observacoes: string;
  ficha: FichaForm | null; // null = sem secretaria
};

export const slugDe = (nome: string) =>
  nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
